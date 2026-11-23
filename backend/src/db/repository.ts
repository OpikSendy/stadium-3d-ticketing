import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import {
  BlockSpec,
  MatchSpec,
  SEED_MATCHES,
  SeatSpec,
  VENUE_SUGBK,
  generateSugbkGeometry,
} from "../stadium/geometry";

export type SeatStatus = "FREE" | "HELD" | "SOLD";

export interface SeatWithStatus extends SeatSpec {
  status: SeatStatus;
  heldByMe?: boolean;
  holdId?: string;
}

export interface HoldRecord {
  id: string;
  matchId: string;
  seatId: string;
  sessionToken: string;
  expiresAt: string;
}

export interface TicketRecord {
  id: string;
  orderId: string;
  matchId: string;
  seatId: string;
  ticketCode: string;
  qrSignatureHmac: string;
  issuedAt: string;
  buyerName: string;
  buyerEmail: string;
  priceIdr: number;
  match: MatchSpec;
  block: BlockSpec;
  seat: SeatSpec;
}

const HOLD_TTL_MS = 10 * 60 * 1000;
const QR_HMAC_SECRET = process.env.QR_HMAC_SECRET || "garudaseat-sugbk-hmac-secret-2026";

function signTicket(ticketCode: string, matchId: string, seatId: string): string {
  return crypto
    .createHmac("sha256", QR_HMAC_SECRET)
    .update(`${ticketCode}:${matchId}:${seatId}`)
    .digest("hex")
    .slice(0, 24);
}

// Seed deterministik beberapa kursi terjual agar peta stadion & foreground POV tampak 1:1 dengan Mock UI
function isInitiallySold(matchId: string, seat: SeatSpec): boolean {
  // Pastikan kursi showcase utama (Blok T-1 Baris 2 Kursi 7) dan tetangga kirinya FREE,
  // sementara tetangga kanan (Baris 2 Kursi 8) dan kiri-depan (Baris 1 Kursi 6) SOLD (abu-abu) persis seperti Mock UI!
  if (seat.id === "blk-t-1-r2-s7" || seat.id === "blk-t-1-r2-s6" || seat.id === "blk-t-1-r1-s7" || seat.id === "blk-t-1-r1-s8") {
    return false;
  }
  if (seat.id === "blk-t-1-r2-s8" || seat.id === "blk-t-1-r1-s6") {
    return true;
  }
  const hash = crypto.createHash("md5").update(`${matchId}:${seat.id}`).digest();
  return hash[0] < 68;
}

export class StadiumRepository {
  private pool: Pool | null = null;
  public engine: "postgres" | "memory" = "memory";

  private readonly geometry = generateSugbkGeometry();
  private readonly blockById = new Map<string, BlockSpec>();
  private readonly seatById = new Map<string, SeatSpec>();
  private readonly seatsByBlock = new Map<string, SeatSpec[]>();

  // In-memory fallback state (dipakai otomatis bila PostgreSQL lokal belum aktif)
  private readonly memSold = new Map<string, Set<string>>();
  private readonly memHolds = new Map<string, HoldRecord>();
  private readonly memTickets = new Map<string, TicketRecord>();

  constructor() {
    for (const blk of this.geometry.blocks) {
      this.blockById.set(blk.id, blk);
      this.seatsByBlock.set(blk.id, []);
    }
    for (const seat of this.geometry.seats) {
      this.seatById.set(seat.id, seat);
      this.seatsByBlock.get(seat.blockId)?.push(seat);
    }
    for (const match of SEED_MATCHES) {
      const soldSet = new Set<string>();
      for (const seat of this.geometry.seats) {
        if (isInitiallySold(match.id, seat)) {
          soldSet.add(seat.id);
        }
      }
      this.memSold.set(match.id, soldSet);
    }
  }

  async init(): Promise<void> {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      console.log("[DB] DATABASE_URL tidak diset — berjalan dengan In-Memory Atomic Store.");
      return;
    }
    try {
      const pool = new Pool({ connectionString: dbUrl, connectionTimeoutMillis: 2500 });
      await pool.query("SELECT 1");
      const schemaPath = path.resolve(__dirname, "schema.sql");
      const sql = fs.readFileSync(schemaPath, "utf8");
      await pool.query(sql);
      this.pool = pool;
      this.engine = "postgres";
      await this.seedPostgres();
      console.log("[DB] Terhubung ke PostgreSQL & schema SUGBK siap.");
    } catch (err) {
      console.warn(
        `[DB] PostgreSQL belum aktif (${(err as Error).message}) — fallback ke In-Memory Atomic Store.`,
      );
      this.pool = null;
      this.engine = "memory";
    }
  }

  private async seedPostgres(): Promise<void> {
    if (!this.pool) return;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO venues (id, slug, name, city, capacity) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (id) DO NOTHING`,
        [VENUE_SUGBK.id, VENUE_SUGBK.slug, VENUE_SUGBK.name, VENUE_SUGBK.city, VENUE_SUGBK.capacity],
      );
      for (const m of SEED_MATCHES) {
        await client.query(
          `INSERT INTO matches (id, venue_id, competition, home_code, home_team, away_code, away_team, kickoff_at, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
          [m.id, m.venueId, m.competition, m.homeCode, m.homeTeam, m.awayCode, m.awayTeam, m.kickoffAt, m.status],
        );
      }
      for (const b of this.geometry.blocks) {
        await client.query(
          `INSERT INTO blocks (id, venue_id, stand_code, stand_label, block_code, tier, gate, base_price_idr, center_x, center_y, center_z)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
          [b.id, b.venueId, b.standCode, b.standLabel, b.blockCode, b.tier, b.gate, b.basePriceIdr, b.centerX, b.centerY, b.centerZ],
        );
      }
      const existingSeats = await client.query("SELECT COUNT(*)::int AS cnt FROM seats");
      if (existingSeats.rows[0].cnt === 0) {
        for (const s of this.geometry.seats) {
          await client.query(
            `INSERT INTO seats (id, block_id, row_no, seat_no, pos_x, pos_y, pos_z) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING`,
            [s.id, s.blockId, s.rowNo, s.seatNo, s.posX, s.posY, s.posZ],
          );
        }
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  private purgeExpiredMemHolds() {
    const now = Date.now();
    for (const [key, hold] of this.memHolds.entries()) {
      if (new Date(hold.expiresAt).getTime() <= now) {
        this.memHolds.delete(key);
      }
    }
  }

  getVenue() {
    return VENUE_SUGBK;
  }

  async listMatches() {
    const out = [];
    for (const m of SEED_MATCHES) {
      const avail = await this.getAvailability(m.id);
      const totalFree = avail.blocks.reduce((sum, b) => sum + b.freeCount, 0);
      const minPrice = Math.min(...avail.blocks.map((b) => b.basePriceIdr));
      out.push({ ...m, venue: VENUE_SUGBK, freeSeats: totalFree, minPriceIdr: minPrice });
    }
    return out;
  }

  async getAvailability(matchId: string) {
    const match = SEED_MATCHES.find((m) => m.id === matchId);
    if (!match) {
      const err: any = new Error("Pertandingan tidak ditemukan.");
      err.status = 404;
      throw err;
    }

    const soldSet = await this.getSoldSet(matchId);
    const heldMap = await this.getActiveHoldsMap(matchId);

    const blocks = this.geometry.blocks.map((blk) => {
      const blockSeats = this.seatsByBlock.get(blk.id) || [];
      let soldCount = 0;
      let heldCount = 0;
      for (const s of blockSeats) {
        if (soldSet.has(s.id)) soldCount++;
        else if (heldMap.has(s.id)) heldCount++;
      }
      const totalCount = blockSeats.length;
      const freeCount = Math.max(0, totalCount - soldCount - heldCount);
      return { ...blk, totalCount, freeCount, heldCount, soldCount };
    });

    const standsMap = new Map<string, any>();
    for (const b of blocks) {
      const existing = standsMap.get(b.standCode) || {
        standCode: b.standCode,
        standLabel: b.standLabel,
        gate: b.gate,
        minPriceIdr: b.basePriceIdr,
        freeCount: 0,
        totalCount: 0,
      };
      existing.minPriceIdr = Math.min(existing.minPriceIdr, b.basePriceIdr);
      existing.freeCount += b.freeCount;
      existing.totalCount += b.totalCount;
      standsMap.set(b.standCode, existing);
    }

    return {
      match,
      venue: VENUE_SUGBK,
      stands: [...standsMap.values()],
      blocks,
    };
  }

  async getBlockSeats(matchId: string, blockId: string, sessionToken?: string): Promise<{ block: BlockSpec; seats: SeatWithStatus[] }> {
    const block = this.blockById.get(blockId);
    if (!block) {
      const err: any = new Error("Blok tribun tidak ditemukan.");
      err.status = 404;
      throw err;
    }
    const soldSet = await this.getSoldSet(matchId);
    const heldMap = await this.getActiveHoldsMap(matchId);
    const list = (this.seatsByBlock.get(blockId) || []).map((seat) => {
      if (soldSet.has(seat.id)) {
        return { ...seat, status: "SOLD" as SeatStatus };
      }
      const hold = heldMap.get(seat.id);
      if (hold) {
        return {
          ...seat,
          status: "HELD" as SeatStatus,
          heldByMe: Boolean(sessionToken && hold.sessionToken === sessionToken),
          holdId: hold.id,
        };
      }
      return { ...seat, status: "FREE" as SeatStatus };
    });
    return { block, seats: list };
  }

  async getAllSeatsForMatch(matchId: string, sessionToken?: string): Promise<SeatWithStatus[]> {
    const soldSet = await this.getSoldSet(matchId);
    const heldMap = await this.getActiveHoldsMap(matchId);
    return this.geometry.seats.map((seat) => {
      if (soldSet.has(seat.id)) return { ...seat, status: "SOLD" };
      const hold = heldMap.get(seat.id);
      if (hold) {
        return {
          ...seat,
          status: "HELD",
          heldByMe: Boolean(sessionToken && hold.sessionToken === sessionToken),
          holdId: hold.id,
        };
      }
      return { ...seat, status: "FREE" };
    });
  }

  async holdSeat(matchId: string, seatId: string, sessionToken: string): Promise<HoldRecord> {
    const seat = this.seatById.get(seatId);
    if (!seat) {
      const err: any = new Error("Kursi tidak ditemukan.");
      err.status = 404;
      throw err;
    }
    const expiresAt = new Date(Date.now() + HOLD_TTL_MS).toISOString();
    const holdId = `hold-${crypto.randomBytes(8).toString("hex")}`;

    if (this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND expires_at <= NOW()", [matchId]);
        const soldCheck = await client.query(
          "SELECT 1 FROM tickets WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
          [matchId, seatId],
        );
        if (soldCheck.rowCount && soldCheck.rowCount > 0) {
          const err: any = new Error("Kursi sudah terjual.");
          err.status = 409;
          throw err;
        }
        const existingHold = await client.query(
          "SELECT id, session_token, expires_at FROM seat_holds WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
          [matchId, seatId],
        );
        if (existingHold.rowCount && existingHold.rowCount > 0) {
          const row = existingHold.rows[0];
          if (row.session_token !== sessionToken) {
            const err: any = new Error("Kursi sedang ditahan oleh penonton lain. Silakan pilih kursi lain.");
            err.status = 409;
            throw err;
          }
          await client.query("UPDATE seat_holds SET expires_at = $1 WHERE id = $2", [expiresAt, row.id]);
          await client.query("COMMIT");
          return { id: row.id, matchId, seatId, sessionToken, expiresAt };
        }
        await client.query(
          "INSERT INTO seat_holds (id, match_id, seat_id, session_token, expires_at) VALUES ($1,$2,$3,$4,$5)",
          [holdId, matchId, seatId, sessionToken, expiresAt],
        );
        await client.query("COMMIT");
        return { id: holdId, matchId, seatId, sessionToken, expiresAt };
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    }

    // In-memory atomic fallback
    this.purgeExpiredMemHolds();
    const soldSet = this.memSold.get(matchId);
    if (soldSet?.has(seatId)) {
      const err: any = new Error("Kursi sudah terjual.");
      err.status = 409;
      throw err;
    }
    const key = `${matchId}:${seatId}`;
    const existing = this.memHolds.get(key);
    if (existing) {
      if (existing.sessionToken !== sessionToken) {
        const err: any = new Error("Kursi sedang ditahan oleh penonton lain. Silakan pilih kursi lain.");
        err.status = 409;
        throw err;
      }
      existing.expiresAt = expiresAt;
      return existing;
    }
    const record: HoldRecord = { id: holdId, matchId, seatId, sessionToken, expiresAt };
    this.memHolds.set(key, record);
    return record;
  }

  async releaseHold(holdId: string, sessionToken: string): Promise<{ matchId: string; seatId: string } | null> {
    if (this.pool) {
      const res = await this.pool.query(
        "DELETE FROM seat_holds WHERE id = $1 AND session_token = $2 RETURNING match_id, seat_id",
        [holdId, sessionToken],
      );
      if (!res.rowCount) return null;
      return { matchId: res.rows[0].match_id, seatId: res.rows[0].seat_id };
    }
    for (const [key, hold] of this.memHolds.entries()) {
      if (hold.id === holdId && hold.sessionToken === sessionToken) {
        this.memHolds.delete(key);
        return { matchId: hold.matchId, seatId: hold.seatId };
      }
    }
    return null;
  }

  async checkout(payload: {
    matchId: string;
    seatId: string;
    sessionToken: string;
    buyerName: string;
    buyerEmail: string;
  }): Promise<TicketRecord> {
    const match = SEED_MATCHES.find((m) => m.id === payload.matchId);
    const seat = this.seatById.get(payload.seatId);
    if (!match || !seat) {
      const err: any = new Error("Data pertandingan atau kursi tidak valid.");
      err.status = 404;
      throw err;
    }
    const block = this.blockById.get(seat.blockId)!;
    const orderId = `ord-${crypto.randomBytes(6).toString("hex")}`;
    const ticketId = `tkt-${crypto.randomBytes(6).toString("hex")}`;
    const ticketCode = `IFA-${match.homeCode}-${match.awayCode}-${block.blockCode}-R${seat.rowNo}-S${seat.seatNo}`;
    const qrSignatureHmac = signTicket(ticketCode, match.id, seat.id);
    const issuedAt = new Date().toISOString();

    if (this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND expires_at <= NOW()", [match.id]);
        const soldCheck = await client.query(
          "SELECT 1 FROM tickets WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
          [match.id, seat.id],
        );
        if (soldCheck.rowCount && soldCheck.rowCount > 0) {
          const err: any = new Error("Kursi sudah dibeli oleh penonton lain.");
          err.status = 409;
          throw err;
        }
        const holdCheck = await client.query(
          "SELECT session_token FROM seat_holds WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
          [match.id, seat.id],
        );
        if (holdCheck.rowCount && holdCheck.rows[0].session_token !== payload.sessionToken) {
          const err: any = new Error("Kursi sedang dikunci oleh sesi lain.");
          err.status = 409;
          throw err;
        }
        await client.query(
          "INSERT INTO orders (id, match_id, buyer_name, buyer_email, total_idr, status) VALUES ($1,$2,$3,$4,$5,'PAID')",
          [orderId, match.id, payload.buyerName, payload.buyerEmail, block.basePriceIdr],
        );
        await client.query(
          "INSERT INTO tickets (id, order_id, match_id, seat_id, ticket_code, qr_signature_hmac, issued_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
          [ticketId, orderId, match.id, seat.id, ticketCode, qrSignatureHmac, issuedAt],
        );
        await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND seat_id = $2", [match.id, seat.id]);
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    } else {
      this.purgeExpiredMemHolds();
      const soldSet = this.memSold.get(match.id) || new Set<string>();
      if (soldSet.has(seat.id)) {
        const err: any = new Error("Kursi sudah dibeli oleh penonton lain.");
        err.status = 409;
        throw err;
      }
      const key = `${match.id}:${seat.id}`;
      const existingHold = this.memHolds.get(key);
      if (existingHold && existingHold.sessionToken !== payload.sessionToken) {
        const err: any = new Error("Kursi sedang dikunci oleh sesi lain.");
        err.status = 409;
        throw err;
      }
      soldSet.add(seat.id);
      this.memSold.set(match.id, soldSet);
      this.memHolds.delete(key);
    }

    const ticket: TicketRecord = {
      id: ticketId,
      orderId,
      matchId: match.id,
      seatId: seat.id,
      ticketCode,
      qrSignatureHmac,
      issuedAt,
      buyerName: payload.buyerName,
      buyerEmail: payload.buyerEmail,
      priceIdr: block.basePriceIdr,
      match,
      block,
      seat,
    };
    this.memTickets.set(ticketCode, ticket);
    return ticket;
  }

  getTicket(ticketCode: string): TicketRecord | null {
    return this.memTickets.get(ticketCode) || null;
  }

  private async getSoldSet(matchId: string): Promise<Set<string>> {
    if (this.pool) {
      const res = await this.pool.query("SELECT seat_id FROM tickets WHERE match_id = $1", [matchId]);
      return new Set(res.rows.map((r) => r.seat_id));
    }
    return this.memSold.get(matchId) || new Set<string>();
  }

  private async getActiveHoldsMap(matchId: string): Promise<Map<string, HoldRecord>> {
    const map = new Map<string, HoldRecord>();
    if (this.pool) {
      await this.pool.query("DELETE FROM seat_holds WHERE match_id = $1 AND expires_at <= NOW()", [matchId]);
      const res = await this.pool.query(
        "SELECT id, match_id, seat_id, session_token, expires_at FROM seat_holds WHERE match_id = $1 AND expires_at > NOW()",
        [matchId],
      );
      for (const r of res.rows) {
        map.set(r.seat_id, {
          id: r.id,
          matchId: r.match_id,
          seatId: r.seat_id,
          sessionToken: r.session_token,
          expiresAt: new Date(r.expires_at).toISOString(),
        });
      }
      return map;
    }
    this.purgeExpiredMemHolds();
    for (const hold of this.memHolds.values()) {
      if (hold.matchId === matchId) {
        map.set(hold.seatId, hold);
      }
    }
    return map;
  }
}
