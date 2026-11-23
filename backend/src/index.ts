import "dotenv/config";
import cors from "cors";
import express, { Request, Response } from "express";
import { StadiumRepository } from "./db/repository";

const PORT = Number(process.env.PORT) || 4100;
const app = express();
const repo = new StadiumRepository();

app.disable("x-powered-by");
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// SSE clients per matchId untuk broadcast perubahan status kursi real-time
const sseClients = new Map<string, Set<Response>>();

function broadcastSeatEvent(matchId: string, event: { type: string; seatId: string; status: string }) {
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
    res.json({ seats });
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

app.post("/api/matches/:matchId/holds", async (req, res, next) => {
  try {
    const seatId = String(req.body?.seatId || "").trim();
    const sessionToken = String(req.headers["x-session-token"] || req.body?.sessionToken || "").trim();
    if (!seatId || !sessionToken) {
      return res.status(400).json({ error: "seatId dan sessionToken wajib diisi." });
    }
    const hold = await repo.holdSeat(req.params.matchId, seatId, sessionToken);
    broadcastSeatEvent(req.params.matchId, { type: "SEAT_HELD", seatId, status: "HELD" });
    res.status(201).json({ hold });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/holds/:holdId", async (req, res, next) => {
  try {
    const sessionToken = String(req.headers["x-session-token"] || "").trim();
    const released = await repo.releaseHold(req.params.holdId, sessionToken);
    if (released) {
      broadcastSeatEvent(released.matchId, { type: "SEAT_FREE", seatId: released.seatId, status: "FREE" });
    }
    res.json({ ok: true, released });
  } catch (err) {
    next(err);
  }
});

app.post("/api/orders/checkout", async (req, res, next) => {
  try {
    const matchId = String(req.body?.matchId || "").trim();
    const seatId = String(req.body?.seatId || "").trim();
    const sessionToken = String(req.headers["x-session-token"] || req.body?.sessionToken || "").trim();
    const buyerName = String(req.body?.buyerName || "").trim();
    const buyerEmail = String(req.body?.buyerEmail || "").trim();
    if (!matchId || !seatId || !sessionToken || !buyerName || !buyerEmail) {
      return res.status(400).json({ error: "Lengkapi nama dan email pembeli sebelum checkout." });
    }
    const ticket = await repo.checkout({ matchId, seatId, sessionToken, buyerName, buyerEmail });
    broadcastSeatEvent(matchId, { type: "SEAT_SOLD", seatId, status: "SOLD" });
    res.status(201).json({ ticket });
  } catch (err) {
    next(err);
  }
});

app.get("/api/tickets/:ticketCode", (req, res) => {
  const ticket = repo.getTicket(req.params.ticketCode);
  if (!ticket) return res.status(404).json({ error: "E-Ticket tidak ditemukan." });
  res.json({ ticket });
});

app.use((err: any, _req: Request, res: Response, _next: any) => {
  const status = Number(err?.status) || 500;
  res.status(status).json({ error: err?.message || "Terjadi kesalahan pada server." });
});

repo.init().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`GarudaSeat 3D API running at http://127.0.0.1:${PORT} (engine=${repo.engine})`);
  });
});
