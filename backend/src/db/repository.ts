import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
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
  expiresAt?: string;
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
  checkedInAt?: string | null;
  buyerName: string;
  buyerEmail: string;
  priceIdr: number;
  match: MatchSpec;
  block: BlockSpec;
  seat: SeatSpec;
}

export interface CheckoutResult {
  orderId: string;
  totalIdr: number;
  tickets: TicketRecord[];
  ticket: TicketRecord;
}

export interface VerifyTicketResult {
  valid: boolean;
  reason?: string;
  alreadyCheckedIn: boolean;
  checkedInAt: string | null;
  ticket: TicketRecord | null;
}

export const MAX_SEATS_PER_ORDER = 4;
const HOLD_TTL_MS = 10 * 60 * 1000;
const QR_HMAC_SECRET = process.env.QR_HMAC_SECRET || "garudaseat-sugbk-hmac-secret-2026";

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex").slice(0, 12);
}

export function signTicket(ticketCode: string, matchId: string, seatId: string): string {
  return crypto
    .createHmac("sha256", QR_HMAC_SECRET)
    .update(`${ticketCode}:${matchId}:${seatId}`)
    .digest("hex")
    .slice(0, 24);
}

function verifySignatureSafe(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Seed deterministik beberapa kursi terjual agar peta stadion & foreground POV tampak realistis
function isInitiallySold(matchId: string, seat: SeatSpec): boolean {
  if (
    seat.id === "blk-t-1-r2-s5" ||
    seat.id === "blk-t-1-r2-s6" ||
    seat.id === "blk-t-1-r2-s7" ||
    seat.id === "blk-t-1-r1-s7" ||
    seat.id === "blk-t-1-r1-s8"
  ) {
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

  // In-memory atomic fallback state (aktif otomatis bila PostgreSQL port 5432 belum menyala)
  private readonly memSold = new Map<string, Set<string>>();
  private readonly memHolds = new Map<string, HoldRecord>();
  private readonly memTickets = new Map<string, TicketRecord>();
  private readonly memOrdersByIdem = new Map<string, CheckoutResult>();
  private readonly memCheckIns: Array<{
    ticketCode: string;
    buyerName: string;
    blockCode: string;
    rowNo: number;
    seatNo: number;
    gate: string;
    checkedInAt: string;
  }> = [];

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
      const sold = new Set<string>();
      for (const seat of this.geometry.seats) {
        if (isInitiallySold(match.id, seat)) {
          sold.add(seat.id);
        }
      }
      this.memSold.set(match.id, sold);
    }

    // Riwayat awal contoh check-in realistis (nama autentik Indonesia) pada kursi yang sudah terjual
    const now = Date.now();
    this.memCheckIns.push(
      {
        ticketCode: "IFA-BTS-BSP-B-1-R1-S4",
        buyerName: "Cut Mutia",
        blockCode: "B-1",
        rowNo: 1,
        seatNo: 4,
        gate: "PINTU VIP-A",
        checkedInAt: new Date(now - 6 * 60 * 1000).toISOString(),
      },
      {
        ticketCode: "IFA-BTS-BSP-T-2-R3-S2",
        buyerName: "I Made Suardana",
        blockCode: "T-2",
        rowNo: 3,
        seatNo: 2,
        gate: "PINTU TIMUR-B",
        checkedInAt: new Date(now - 9 * 60 * 1000).toISOString(),
      },
      {
        ticketCode: "IFA-BTS-BSP-U-1-R2-S9",
        buyerName: "Satjan Lingga",
        blockCode: "U-1",
        rowNo: 2,
        seatNo: 9,
        gate: "PINTU UTARA-C",
        checkedInAt: new Date(now - 12 * 60 * 1000).toISOString(),
      },
    );
  }

  async init(options: { forceMemory?: boolean } = {}): Promise<void> {
    if (options.forceMemory || (process.env.VERCEL && !process.env.DATABASE_URL)) {
      this.engine = "memory";
      this.pool = null;
      return;
    }

    const dbUrl =
      process.env.DATABASE_URL || "postgresql://garuda:garuda123@127.0.0.1:5432/stadium_ticketing";
    try {
      const pool = new Pool({ connectionString: dbUrl, connectionTimeoutMillis: 2500 });
      await pool.query("SELECT 1");
      const currentDir = path.dirname(fileURLToPath(import.meta.url));
      const schemaPath = fs.existsSync(path.join(currentDir, "schema.sql"))
        ? path.join(currentDir, "schema.sql")
        : path.resolve(process.cwd(), "src/db/schema.sql");
      const schemaSql = fs.readFileSync(schemaPath, "utf8");
      await pool.query(schemaSql);
      // Migrasi aman non-destruktif untuk database PG yang sudah ada sebelumnya
      await pool.query("ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key TEXT UNIQUE");
      await pool.query("ALTER TABLE tickets ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ");
      await pool.query(
        "CREATE INDEX IF NOT EXISTS idx_seat_holds_session ON seat_holds (match_id, session_token)",
      );
      this.pool = pool;
      this.engine = "postgres";
      await this.seedPostgres();
      console.log("[DB] Connected to PostgreSQL 18 & schema migrated.");
    } catch (err: any) {
      console.warn(
        `[DB] PostgreSQL unavailable (${err?.message || "connection refused"}). Running on In-Memory Atomic Store fallback.`,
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
        `INSERT INTO venues (id, slug, name, city, capacity) VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, capacity = EXCLUDED.capacity`,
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
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (id) DO UPDATE SET base_price_idr = EXCLUDED.base_price_idr, center_x = EXCLUDED.center_x, center_y = EXCLUDED.center_y, center_z = EXCLUDED.center_z`,
          [b.id, b.venueId, b.standCode, b.standLabel, b.blockCode, b.tier, b.gate, b.basePriceIdr, b.centerX, b.centerY, b.centerZ],
        );
      }
      for (const s of this.geometry.seats) {
        await client.query(
          `INSERT INTO seats (id, block_id, row_no, seat_no, pos_x, pos_y, pos_z) VALUES ($1,$2,$3,$4,$5,$6,$7)
           ON CONFLICT (id) DO UPDATE SET pos_x = EXCLUDED.pos_x, pos_y = EXCLUDED.pos_y, pos_z = EXCLUDED.pos_z`,
          [s.id, s.blockId, s.rowNo, s.seatNo, s.posX, s.posY, s.posZ],
        );
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  private purgeExpiredMemHolds(): Array<{ matchId: string; seatId: string }> {
    const now = Date.now();
    const expired: Array<{ matchId: string; seatId: string }> = [];
    for (const [key, hold] of this.memHolds.entries()) {
      if (new Date(hold.expiresAt).getTime() <= now) {
        this.memHolds.delete(key);
        expired.push({ matchId: hold.matchId, seatId: hold.seatId });
      }
    }
    return expired;
  }

  /**
   * Dipanggil background sweeper tiap 5 detik untuk membersihkan hold expired
   * dan mengembalikan daftar kursi agar SSE dapat mem-broadcast SEAT_FREE.
   */
  async purgeAndReturnExpiredHolds(): Promise<Array<{ matchId: string; seatId: string }>> {
    if (this.pool) {
      const res = await this.pool.query(
        "DELETE FROM seat_holds WHERE expires_at <= NOW() RETURNING match_id, seat_id",
      );
      return res.rows.map((r) => ({ matchId: r.match_id, seatId: r.seat_id }));
    }
    return this.purgeExpiredMemHolds();
  }

  // Helper khusus automated test untuk memverifikasi alur expiry secara deterministik
  expireHoldsForSessionNow(matchId: string, sessionToken: string): void {
    const pastIso = new Date(Date.now() - 1000).toISOString();
    for (const hold of this.memHolds.values()) {
      if (hold.matchId === matchId && hold.sessionToken === sessionToken) {
        hold.expiresAt = pastIso;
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
          expiresAt: hold.expiresAt,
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
          expiresAt: hold.expiresAt,
        };
      }
      return { ...seat, status: "FREE" };
    });
  }

  /**
   * ATOMIC MULTI-SEAT HOLD SYNC (1 transaksi, 0 race condition):
   * Menyelaraskan daftar kursi pilihan sesi (0..4 kursi) secara atomik:
   * - Melepas hold lama milik sesi ini yang tidak ada di `seatIds`
   * - Mengunci/memperpanjang TTL 10 menit untuk seluruh `seatIds` baru
   * - Rollback penuh (409 Conflict) bila ada 1 saja kursi yang sudah SOLD atau ditahan sesi lain
   */
  async syncSessionHolds(
    matchId: string,
    rawSeatIds: string[],
    sessionToken: string,
  ): Promise<{ holds: HoldRecord[]; releasedSeatIds: string[]; holderHash: string }> {
    const match = SEED_MATCHES.find((m) => m.id === matchId);
    if (!match) {
      const err: any = new Error("Pertandingan tidak ditemukan.");
      err.status = 404;
      throw err;
    }

    const seatIds = Array.from(new Set(rawSeatIds.map((s) => String(s).trim()).filter(Boolean)));
    if (seatIds.length > MAX_SEATS_PER_ORDER) {
      const err: any = new Error(`Maksimal ${MAX_SEATS_PER_ORDER} kursi per pesanan.`);
      err.status = 400;
      throw err;
    }
    for (const sid of seatIds) {
      if (!this.seatById.has(sid)) {
        const err: any = new Error(`Kursi ${sid} tidak ditemukan.`);
        err.status = 404;
        throw err;
      }
    }

    const expiresAt = new Date(Date.now() + HOLD_TTL_MS).toISOString();
    const holderHash = hashSessionToken(sessionToken);

    if (this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND expires_at <= NOW()", [matchId]);

        // Ambil daftar kursi yang saat ini dipegang oleh sesi ini
        const myCurrentRes = await client.query(
          "SELECT id, seat_id FROM seat_holds WHERE match_id = $1 AND session_token = $2 FOR UPDATE",
          [matchId, sessionToken],
        );
        const currentBySeat = new Map<string, string>();
        for (const row of myCurrentRes.rows) {
          currentBySeat.set(row.seat_id, row.id);
        }

        const desiredSet = new Set(seatIds);

        // Kunci & validasi setiap kursi target secara berurutan (deterministic order mencegah deadlock)
        const sortedTargets = [...seatIds].sort();
        for (const sid of sortedTargets) {
          const soldCheck = await client.query(
            "SELECT 1 FROM tickets WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
            [matchId, sid],
          );
          if (soldCheck.rowCount && soldCheck.rowCount > 0) {
            const err: any = new Error("Salah satu kursi sudah terjual.");
            err.status = 409;
            throw err;
          }
          const holdCheck = await client.query(
            "SELECT id, session_token FROM seat_holds WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
            [matchId, sid],
          );
          if (holdCheck.rowCount && holdCheck.rows[0].session_token !== sessionToken) {
            const err: any = new Error("Kursi sedang ditahan oleh penonton lain. Silakan pilih kursi lain.");
            err.status = 409;
            throw err;
          }
        }

        // Lepas kursi lama milik sesi ini yang tidak lagi dipilih
        const releasedSeatIds: string[] = [];
        for (const [oldSeatId, oldHoldId] of currentBySeat.entries()) {
          if (!desiredSet.has(oldSeatId)) {
            await client.query("DELETE FROM seat_holds WHERE id = $1", [oldHoldId]);
            releasedSeatIds.push(oldSeatId);
          }
        }

        // Upsert seluruh kursi target dengan TTL 10 menit seragam
        const holds: HoldRecord[] = [];
        for (const sid of seatIds) {
          const existingId = currentBySeat.get(sid);
          if (existingId) {
            await client.query("UPDATE seat_holds SET expires_at = $1 WHERE id = $2", [expiresAt, existingId]);
            holds.push({ id: existingId, matchId, seatId: sid, sessionToken, expiresAt });
          } else {
            const holdId = `hold-${crypto.randomBytes(8).toString("hex")}`;
            await client.query(
              "INSERT INTO seat_holds (id, match_id, seat_id, session_token, expires_at) VALUES ($1,$2,$3,$4,$5)",
              [holdId, matchId, sid, sessionToken, expiresAt],
            );
            holds.push({ id: holdId, matchId, seatId: sid, sessionToken, expiresAt });
          }
        }

        await client.query("COMMIT");
        return { holds, releasedSeatIds, holderHash };
      } catch (e) {
        await client.query("ROLLBACK");
        throw e;
      } finally {
        client.release();
      }
    }

    // In-memory atomic fallback (single-threaded synchronous validation + mutation)
    this.purgeExpiredMemHolds();
    const soldSet = this.memSold.get(matchId);

    for (const sid of seatIds) {
      if (soldSet?.has(sid)) {
        const err: any = new Error("Salah satu kursi sudah terjual.");
        err.status = 409;
        throw err;
      }
      const existing = this.memHolds.get(`${matchId}:${sid}`);
      if (existing && existing.sessionToken !== sessionToken) {
        const err: any = new Error("Kursi sedang ditahan oleh penonton lain. Silakan pilih kursi lain.");
        err.status = 409;
        throw err;
      }
    }

    const desiredSet = new Set(seatIds);
    const releasedSeatIds: string[] = [];
    for (const [key, hold] of this.memHolds.entries()) {
      if (hold.matchId === matchId && hold.sessionToken === sessionToken && !desiredSet.has(hold.seatId)) {
        this.memHolds.delete(key);
        releasedSeatIds.push(hold.seatId);
      }
    }

    const holds: HoldRecord[] = [];
    for (const sid of seatIds) {
      const key = `${matchId}:${sid}`;
      const existing = this.memHolds.get(key);
      if (existing) {
        existing.expiresAt = expiresAt;
        holds.push({ ...existing });
      } else {
        const record: HoldRecord = {
          id: `hold-${crypto.randomBytes(8).toString("hex")}`,
          matchId,
          seatId: sid,
          sessionToken,
          expiresAt,
        };
        this.memHolds.set(key, record);
        holds.push({ ...record });
      }
    }

    return { holds, releasedSeatIds, holderHash };
  }

  async holdSeat(matchId: string, seatId: string, sessionToken: string): Promise<HoldRecord> {
    const res = await this.syncSessionHolds(matchId, [seatId], sessionToken);
    return res.holds[0];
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

  /**
   * ATOMIC MULTI-SEAT CHECKOUT (1..4 kursi) dengan dukungan Idempotency-Key
   */
  async checkout(payload: {
    matchId: string;
    seatId?: string;
    seatIds?: string[];
    sessionToken: string;
    buyerName: string;
    buyerEmail: string;
    idempotencyKey?: string;
  }): Promise<CheckoutResult> {
    const idemKey = payload.idempotencyKey?.trim() || "";
    if (idemKey) {
      const cached = this.memOrdersByIdem.get(idemKey);
      if (cached) return cached;
      if (this.pool) {
        const existingOrder = await this.loadOrderByIdempotencyKey(idemKey);
        if (existingOrder) {
          this.memOrdersByIdem.set(idemKey, existingOrder);
          return existingOrder;
        }
      }
    }

    const match = SEED_MATCHES.find((m) => m.id === payload.matchId);
    if (!match) {
      const err: any = new Error("Pertandingan tidak ditemukan.");
      err.status = 404;
      throw err;
    }

    const rawIds = payload.seatIds?.length
      ? payload.seatIds
      : payload.seatId
        ? [payload.seatId]
        : [];
    const seatIds = Array.from(new Set(rawIds.map((s) => String(s).trim()).filter(Boolean)));
    if (seatIds.length === 0 || seatIds.length > MAX_SEATS_PER_ORDER) {
      const err: any = new Error(`Pilih antara 1 hingga ${MAX_SEATS_PER_ORDER} kursi untuk checkout.`);
      err.status = 400;
      throw err;
    }

    const seatSpecs = seatIds.map((sid) => {
      const seat = this.seatById.get(sid);
      if (!seat) {
        const err: any = new Error(`Kursi ${sid} tidak valid.`);
        err.status = 404;
        throw err;
      }
      const block = this.blockById.get(seat.blockId)!;
      return { seat, block };
    });

    const totalIdr = seatSpecs.reduce((sum, item) => sum + item.block.basePriceIdr, 0);
    const orderId = `ord-${crypto.randomBytes(6).toString("hex")}`;
    const issuedAt = new Date().toISOString();

    const preparedTickets: TicketRecord[] = seatSpecs.map(({ seat, block }) => {
      const ticketId = `tkt-${crypto.randomBytes(6).toString("hex")}`;
      const ticketCode = `IFA-${match.homeCode}-${match.awayCode}-${block.blockCode}-R${seat.rowNo}-S${seat.seatNo}`;
      const qrSignatureHmac = signTicket(ticketCode, match.id, seat.id);
      return {
        id: ticketId,
        orderId,
        matchId: match.id,
        seatId: seat.id,
        ticketCode,
        qrSignatureHmac,
        issuedAt,
        checkedInAt: null,
        buyerName: payload.buyerName,
        buyerEmail: payload.buyerEmail,
        priceIdr: block.basePriceIdr,
        match,
        block,
        seat,
      };
    });

    if (this.pool) {
      const client = await this.pool.connect();
      try {
        await client.query("BEGIN");
        await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND expires_at <= NOW()", [match.id]);

        const sortedSeatIds = [...seatIds].sort();
        for (const sid of sortedSeatIds) {
          const soldCheck = await client.query(
            "SELECT 1 FROM tickets WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
            [match.id, sid],
          );
          if (soldCheck.rowCount && soldCheck.rowCount > 0) {
            const err: any = new Error("Salah satu kursi sudah dibeli oleh penonton lain.");
            err.status = 409;
            throw err;
          }
          const holdCheck = await client.query(
            "SELECT session_token FROM seat_holds WHERE match_id = $1 AND seat_id = $2 FOR UPDATE",
            [match.id, sid],
          );
          if (holdCheck.rowCount && holdCheck.rows[0].session_token !== payload.sessionToken) {
            const err: any = new Error("Kursi sedang dikunci oleh sesi lain.");
            err.status = 409;
            throw err;
          }
        }

        await client.query(
          "INSERT INTO orders (id, match_id, buyer_name, buyer_email, total_idr, idempotency_key, status) VALUES ($1,$2,$3,$4,$5,$6,'PAID')",
          [orderId, match.id, payload.buyerName, payload.buyerEmail, totalIdr, idemKey || null],
        );

        for (const t of preparedTickets) {
          await client.query(
            "INSERT INTO tickets (id, order_id, match_id, seat_id, ticket_code, qr_signature_hmac, issued_at) VALUES ($1,$2,$3,$4,$5,$6,$7)",
            [t.id, t.orderId, t.matchId, t.seatId, t.ticketCode, t.qrSignatureHmac, t.issuedAt],
          );
          await client.query("DELETE FROM seat_holds WHERE match_id = $1 AND seat_id = $2", [
            t.matchId,
            t.seatId,
          ]);
        }

        await client.query("COMMIT");
      } catch (e: any) {
        await client.query("ROLLBACK");
        if (idemKey && e?.code === "23505") {
          const existingOrder = await this.loadOrderByIdempotencyKey(idemKey);
          if (existingOrder) return existingOrder;
        }
        throw e;
      } finally {
        client.release();
      }
    } else {
      this.purgeExpiredMemHolds();
      const soldSet = this.memSold.get(match.id) || new Set<string>();

      for (const sid of seatIds) {
        if (soldSet.has(sid)) {
          const err: any = new Error("Salah satu kursi sudah dibeli oleh penonton lain.");
          err.status = 409;
          throw err;
        }
        const existingHold = this.memHolds.get(`${match.id}:${sid}`);
        if (existingHold && existingHold.sessionToken !== payload.sessionToken) {
          const err: any = new Error("Kursi sedang dikunci oleh sesi lain.");
          err.status = 409;
          throw err;
        }
      }

      for (const sid of seatIds) {
        soldSet.add(sid);
        this.memHolds.delete(`${match.id}:${sid}`);
      }
      this.memSold.set(match.id, soldSet);
    }

    for (const t of preparedTickets) {
      this.memTickets.set(t.ticketCode, t);
    }

    const result: CheckoutResult = {
      orderId,
      totalIdr,
      tickets: preparedTickets,
      ticket: preparedTickets[0],
    };
    if (idemKey) {
      this.memOrdersByIdem.set(idemKey, result);
    }
    return result;
  }

  private async loadOrderByIdempotencyKey(idemKey: string): Promise<CheckoutResult | null> {
    if (!this.pool) return null;
    const ordRes = await this.pool.query(
      "SELECT id, match_id, buyer_name, buyer_email, total_idr FROM orders WHERE idempotency_key = $1",
      [idemKey],
    );
    if (!ordRes.rowCount) return null;
    const ord = ordRes.rows[0];
    const tktRes = await this.pool.query(
      "SELECT id, order_id, match_id, seat_id, ticket_code, qr_signature_hmac, issued_at, checked_in_at FROM tickets WHERE order_id = $1 ORDER BY issued_at ASC",
      [ord.id],
    );
    const match = SEED_MATCHES.find((m) => m.id === ord.match_id)!;
    const tickets: TicketRecord[] = tktRes.rows.map((r) => {
      const seat = this.seatById.get(r.seat_id)!;
      const block = this.blockById.get(seat.blockId)!;
      return {
        id: r.id,
        orderId: r.order_id,
        matchId: r.match_id,
        seatId: r.seat_id,
        ticketCode: r.ticket_code,
        qrSignatureHmac: r.qr_signature_hmac,
        issuedAt: new Date(r.issued_at).toISOString(),
        checkedInAt: r.checked_in_at ? new Date(r.checked_in_at).toISOString() : null,
        buyerName: ord.buyer_name,
        buyerEmail: ord.buyer_email,
        priceIdr: block.basePriceIdr,
        match,
        block,
        seat,
      };
    });
    if (!tickets.length) return null;
    return { orderId: ord.id, totalIdr: ord.total_idr, tickets, ticket: tickets[0] };
  }

  async getTicket(ticketCode: string): Promise<TicketRecord | null> {
    const cleanCode = ticketCode.trim().toUpperCase();
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT t.id, t.order_id, t.match_id, t.seat_id, t.ticket_code, t.qr_signature_hmac, t.issued_at, t.checked_in_at,
                o.buyer_name, o.buyer_email
         FROM tickets t
         JOIN orders o ON o.id = t.order_id
         WHERE UPPER(t.ticket_code) = $1`,
        [cleanCode],
      );
      if (!res.rowCount) return null;
      const r = res.rows[0];
      const match = SEED_MATCHES.find((m) => m.id === r.match_id);
      const seat = this.seatById.get(r.seat_id);
      if (!match || !seat) return null;
      const block = this.blockById.get(seat.blockId)!;
      return {
        id: r.id,
        orderId: r.order_id,
        matchId: r.match_id,
        seatId: r.seat_id,
        ticketCode: r.ticket_code,
        qrSignatureHmac: r.qr_signature_hmac,
        issuedAt: new Date(r.issued_at).toISOString(),
        checkedInAt: r.checked_in_at ? new Date(r.checked_in_at).toISOString() : null,
        buyerName: r.buyer_name,
        buyerEmail: r.buyer_email,
        priceIdr: block.basePriceIdr,
        match,
        block,
        seat,
      };
    }

    for (const [code, ticket] of this.memTickets.entries()) {
      if (code.toUpperCase() === cleanCode) return ticket;
    }
    return null;
  }

  /**
   * Verifikasi kriptografi HMAC-SHA256 & status check-in untuk halaman /verify Gate Scanner.
   */
  async verifyTicket(ticketCode: string, providedSig?: string): Promise<VerifyTicketResult> {
    const ticket = await this.getTicket(ticketCode);
    if (!ticket) {
      return {
        valid: false,
        reason: "Kode tiket tidak terdaftar di sistem Indonesia Futsal Arena.",
        alreadyCheckedIn: false,
        checkedInAt: null,
        ticket: null,
      };
    }

    const expectedSig = signTicket(ticket.ticketCode, ticket.matchId, ticket.seatId);
    const sigToCheck = providedSig?.trim() || ticket.qrSignatureHmac;
    if (!verifySignatureSafe(expectedSig, sigToCheck)) {
      return {
        valid: false,
        reason: "Tanda tangan digital HMAC-SHA256 tidak cocok (tiket terindikasi palsu/dimodifikasi).",
        alreadyCheckedIn: Boolean(ticket.checkedInAt),
        checkedInAt: ticket.checkedInAt || null,
        ticket,
      };
    }

    return {
      valid: true,
      alreadyCheckedIn: Boolean(ticket.checkedInAt),
      checkedInAt: ticket.checkedInAt || null,
      ticket,
    };
  }

  /**
   * Catat check-in penonton masuk stadion secara atomik (mencegah 1 QR dipakai masuk 2x).
   */
  async checkInTicket(ticketCode: string, providedSig?: string): Promise<VerifyTicketResult> {
    const verification = await this.verifyTicket(ticketCode, providedSig);
    if (!verification.valid || !verification.ticket) {
      const err: any = new Error(verification.reason || "Tiket tidak valid.");
      err.status = 404;
      throw err;
    }

    const t = verification.ticket;
    const nowIso = new Date().toISOString();

    if (this.pool) {
      const upd = await this.pool.query(
        "UPDATE tickets SET checked_in_at = $1 WHERE id = $2 AND checked_in_at IS NULL RETURNING checked_in_at",
        [nowIso, t.id],
      );
      if (!upd.rowCount) {
        const refreshed = await this.getTicket(t.ticketCode);
        const err: any = new Error("Tiket ini sudah pernah dipakai masuk sebelumnya.");
        err.status = 409;
        err.ticket = refreshed;
        throw err;
      }
      t.checkedInAt = new Date(upd.rows[0].checked_in_at).toISOString();
    } else {
      if (t.checkedInAt) {
        const err: any = new Error("Tiket ini sudah pernah dipakai masuk sebelumnya.");
        err.status = 409;
        err.ticket = t;
        throw err;
      }
      t.checkedInAt = nowIso;
    }

    this.memCheckIns.unshift({
      ticketCode: t.ticketCode,
      buyerName: t.buyerName,
      blockCode: t.block.blockCode,
      rowNo: t.seat.rowNo,
      seatNo: t.seat.seatNo,
      gate: t.block.gate,
      checkedInAt: t.checkedInAt!,
    });
    if (this.memCheckIns.length > 20) this.memCheckIns.length = 20;

    return {
      valid: true,
      alreadyCheckedIn: true,
      checkedInAt: t.checkedInAt!,
      ticket: t,
    };
  }

  async listRecentCheckIns(limit = 8) {
    if (this.pool) {
      const res = await this.pool.query(
        `SELECT t.ticket_code, o.buyer_name, b.block_code, s.row_no, s.seat_no, b.gate, t.checked_in_at
         FROM tickets t
         JOIN orders o ON o.id = t.order_id
         JOIN seats s ON s.id = t.seat_id
         JOIN blocks b ON b.id = s.block_id
         WHERE t.checked_in_at IS NOT NULL
         ORDER BY t.checked_in_at DESC
         LIMIT $1`,
        [limit],
      );
      if (res.rowCount && res.rowCount > 0) {
        return res.rows.map((r) => ({
          ticketCode: r.ticket_code,
          buyerName: r.buyer_name,
          blockCode: r.block_code,
          rowNo: r.row_no,
          seatNo: r.seat_no,
          gate: r.gate,
          checkedInAt: new Date(r.checked_in_at).toISOString(),
        }));
      }
    }
    return this.memCheckIns.slice(0, limit);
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
