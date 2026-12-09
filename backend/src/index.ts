import "dotenv/config";
import cors from "cors";
import express, { Request, Response } from "express";
import { StadiumRepository, hashSessionToken } from "./db/repository";

export function createApp(repo: StadiumRepository) {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());

  // SSE clients per matchId untuk broadcast perubahan status kursi real-time
  const sseClients = new Map<string, Set<Response>>();

  function broadcastSeatEvent(
    matchId: string,
    event: {
      type: string;
      seatId: string;
      status: string;
      holderHash?: string;
      expiresAt?: string;
    },
  ) {
    const clients = sseClients.get(matchId);
    if (!clients || !clients.size) return;
    const payload = `data: ${JSON.stringify(event)}\n\n`;
    for (const res of clients) {
      res.write(payload);
    }
  }

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, engine: repo.engine, venue: repo.getVenue().name });
  });

  app.get("/api/matches", async (_req, res, next) => {
    try {
      const matches = await repo.listMatches();
      res.json({ matches });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/matches/:matchId/availability", async (req, res, next) => {
    try {
      const data = await repo.getAvailability(req.params.matchId);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/matches/:matchId/seats", async (req, res, next) => {
    try {
      const sessionToken = String(req.headers["x-session-token"] || "");
      const seats = await repo.getAllSeatsForMatch(req.params.matchId, sessionToken);
      const mySessionHash = sessionToken ? hashSessionToken(sessionToken) : "";
      res.json({ seats, mySessionHash });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/matches/:matchId/blocks/:blockId/seats", async (req, res, next) => {
    try {
      const sessionToken = String(req.headers["x-session-token"] || "");
      const data = await repo.getBlockSeats(req.params.matchId, req.params.blockId, sessionToken);
      res.json(data);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/matches/:matchId/seats/stream", (req: Request, res: Response) => {
    const { matchId } = req.params;
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();
    res.write(`data: ${JSON.stringify({ type: "CONNECTED", matchId })}\n\n`);

    if (!sseClients.has(matchId)) sseClients.set(matchId, new Set());
    sseClients.get(matchId)!.add(res);

    req.on("close", () => {
      sseClients.get(matchId)?.delete(res);
    });
  });

  // ATOMIC MULTI-SEAT HOLD SYNC (0..4 kursi dalam 1 transaksi server)
  app.put("/api/matches/:matchId/my-holds", async (req, res, next) => {
    try {
      const seatIds = Array.isArray(req.body?.seatIds) ? req.body.seatIds : [];
      const sessionToken = String(req.headers["x-session-token"] || req.body?.sessionToken || "").trim();
      if (!sessionToken) {
        return res.status(400).json({ error: "X-Session-Token wajib diisi." });
      }
      const { holds, releasedSeatIds, holderHash } = await repo.syncSessionHolds(
        req.params.matchId,
        seatIds,
        sessionToken,
      );

      for (const releasedId of releasedSeatIds) {
        broadcastSeatEvent(req.params.matchId, {
          type: "SEAT_FREE",
          seatId: releasedId,
          status: "FREE",
        });
      }
      for (const h of holds) {
        broadcastSeatEvent(req.params.matchId, {
          type: "SEAT_HELD",
          seatId: h.seatId,
          status: "HELD",
          holderHash,
          expiresAt: h.expiresAt,
        });
      }

      res.json({ holds, releasedSeatIds, holderHash });
    } catch (err) {
      next(err);
    }
  });

  // Legacy single-seat hold (backward compatibility)
  app.post("/api/matches/:matchId/holds", async (req, res, next) => {
    try {
      const seatId = String(req.body?.seatId || "").trim();
      const sessionToken = String(req.headers["x-session-token"] || req.body?.sessionToken || "").trim();
      if (!seatId || !sessionToken) {
        return res.status(400).json({ error: "seatId dan sessionToken wajib diisi." });
      }
      const { holds, releasedSeatIds, holderHash } = await repo.syncSessionHolds(
        req.params.matchId,
        [seatId],
        sessionToken,
      );
      for (const rel of releasedSeatIds) {
        broadcastSeatEvent(req.params.matchId, { type: "SEAT_FREE", seatId: rel, status: "FREE" });
      }
      const hold = holds[0];
      broadcastSeatEvent(req.params.matchId, {
        type: "SEAT_HELD",
        seatId,
        status: "HELD",
        holderHash,
        expiresAt: hold.expiresAt,
      });
      res.status(201).json({ hold, holderHash });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/holds/:holdId", async (req, res, next) => {
    try {
      const sessionToken = String(req.headers["x-session-token"] || "").trim();
      const released = await repo.releaseHold(req.params.holdId, sessionToken);
      if (released) {
        broadcastSeatEvent(released.matchId, {
          type: "SEAT_FREE",
          seatId: released.seatId,
          status: "FREE",
        });
      }
      res.json({ ok: true, released });
    } catch (err) {
      next(err);
    }
  });

  // ATOMIC MULTI-SEAT CHECKOUT dengan Idempotency-Key
  app.post("/api/orders/checkout", async (req, res, next) => {
    try {
      const matchId = String(req.body?.matchId || "").trim();
      const seatId = req.body?.seatId ? String(req.body.seatId).trim() : undefined;
      const seatIds = Array.isArray(req.body?.seatIds) ? req.body.seatIds : undefined;
      const sessionToken = String(req.headers["x-session-token"] || req.body?.sessionToken || "").trim();
      const idempotencyKey = String(req.headers["idempotency-key"] || req.body?.idempotencyKey || "").trim();
      const buyerName = String(req.body?.buyerName || "").trim();
      const buyerEmail = String(req.body?.buyerEmail || "").trim();

      if (!matchId || (!seatId && (!seatIds || seatIds.length === 0)) || !sessionToken || !buyerName || !buyerEmail) {
        return res.status(400).json({ error: "Lengkapi kursi, nama, dan email pembeli sebelum checkout." });
      }

      const result = await repo.checkout({
        matchId,
        seatId,
        seatIds,
        sessionToken,
        buyerName,
        buyerEmail,
        idempotencyKey: idempotencyKey || undefined,
      });

      for (const t of result.tickets) {
        broadcastSeatEvent(matchId, { type: "SEAT_SOLD", seatId: t.seatId, status: "SOLD" });
      }

      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  // Gate Verifier & Anti-Duplicate Check-In Endpoints
  app.get("/api/tickets/:ticketCode/verify", async (req, res, next) => {
    try {
      const sig = req.query.sig ? String(req.query.sig) : undefined;
      const result = await repo.verifyTicket(req.params.ticketCode, sig);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/tickets/:ticketCode/check-in", async (req, res, next) => {
    try {
      const sig = req.body?.sig ? String(req.body.sig) : undefined;
      const result = await repo.checkInTicket(req.params.ticketCode, sig);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/check-ins/recent", async (_req, res, next) => {
    try {
      const items = await repo.listRecentCheckIns(8);
      res.json({ checkIns: items });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/tickets/:ticketCode", async (req, res, next) => {
    try {
      const ticket = await repo.getTicket(req.params.ticketCode);
      if (!ticket) return res.status(404).json({ error: "E-Ticket tidak ditemukan." });
      res.json({ ticket });
    } catch (err) {
      next(err);
    }
  });

  app.use((err: any, _req: Request, res: Response, _next: any) => {
    const status = Number(err?.status) || 500;
    res.status(status).json({
      error: err?.message || "Terjadi kesalahan pada server.",
      ...(err?.ticket ? { ticket: err.ticket } : {}),
    });
  });

  return { app, broadcastSeatEvent };
}

// Shared instance untuk Vercel Serverless / Express export
const sharedRepo = new StadiumRepository();
let initPromise: Promise<void> | null = null;

function ensureRepoInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = sharedRepo.init();
  }
  return initPromise;
}

const { app: defaultApp, broadcastSeatEvent: defaultBroadcast } = createApp(sharedRepo);

// Pastikan repository siap pada setiap cold start serverless sebelum masuk ke route
const serverlessApp = express();
serverlessApp.use(async (_req, _res, next) => {
  try {
    await ensureRepoInitialized();
    next();
  } catch (err) {
    next(err);
  }
});
serverlessApp.use(defaultApp);

export default serverlessApp;

// Jalankan server & background expiry sweeper hanya saat file dieksekusi langsung di lokal (bukan saat di-import oleh Vercel atau bun test)
const isDirectMain = Boolean((import.meta as { main?: boolean }).main);
if (!process.env.VERCEL && isDirectMain) {
  const PORT = Number(process.env.PORT) || 4100;

  ensureRepoInitialized().then(() => {
    // Background sweeper tiap 5 detik: otomatis melepas hold expired & broadcast SEAT_FREE via SSE
    setInterval(async () => {
      try {
        const expired = await sharedRepo.purgeAndReturnExpiredHolds();
        for (const item of expired) {
          defaultBroadcast(item.matchId, {
            type: "SEAT_FREE",
            seatId: item.seatId,
            status: "FREE",
          });
        }
      } catch {}
    }, 5000);

    defaultApp.listen(PORT, "0.0.0.0", () => {
      console.log(`GarudaFutsal 3D API running at http://127.0.0.1:${PORT} (engine=${sharedRepo.engine})`);
    });
  });
}
