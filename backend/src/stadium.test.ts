import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import type { Server } from "node:http";
import { StadiumRepository } from "./db/repository";
import { createApp } from "./index";

let server: Server;
let baseUrl: string;
let repo: StadiumRepository;

const MATCH_ID = "match-pfl-final";

beforeAll(async () => {
  repo = new StadiumRepository();
  await repo.init({ forceMemory: true });
  const { app } = createApp(repo);
  await new Promise<void>((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address() as { port: number };
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe("GarudaFutsal 3D Backend — Concurrency, Atomic Hold, Idempotency & Gate Verify", () => {
  test("1. Concurrency race: 2 sesi rebutan 1 kursi -> tepat 1 sukses (200) & 1 ditolak (409)", async () => {
    const targetSeat = "blk-t-1-r2-s7";
    const [resA, resB] = await Promise.all([
      fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Session-Token": "sess-race-a" },
        body: JSON.stringify({ seatIds: [targetSeat] }),
      }),
      fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-Session-Token": "sess-race-b" },
        body: JSON.stringify({ seatIds: [targetSeat] }),
      }),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 409]);

    // Lepas hold pemenang agar tes berikutnya bersih
    const winnerToken = resA.status === 200 ? "sess-race-a" : "sess-race-b";
    await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": winnerToken },
      body: JSON.stringify({ seatIds: [] }),
    });
  });

  test("2. Atomic multi-seat hold (1..4 kursi), pelepasan kursi lama otomatis & batas maksimal 4", async () => {
    const token = "sess-group-1";

    // Pilih 3 kursi sekaligus
    const hold3 = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({ seatIds: ["blk-t-1-r2-s5", "blk-t-1-r2-s6", "blk-t-1-r2-s7"] }),
    });
    expect(hold3.status).toBe(200);
    const data3 = await hold3.json();
    expect(data3.holds).toHaveLength(3);
    expect(data3.releasedSeatIds).toHaveLength(0);

    // Lepas kursi tengah (s6) secara atomik -> s6 otomatis jadi FREE untuk sesi lain
    const hold2 = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({ seatIds: ["blk-t-1-r2-s5", "blk-t-1-r2-s7"] }),
    });
    expect(hold2.status).toBe(200);
    const data2 = await hold2.json();
    expect(data2.releasedSeatIds).toEqual(["blk-t-1-r2-s6"]);

    // Sesi lain sekarang langsung bisa mengambil s6
    const takeFreed = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": "sess-other" },
      body: JSON.stringify({ seatIds: ["blk-t-1-r2-s6"] }),
    });
    expect(takeFreed.status).toBe(200);

    // Tolak > 4 kursi
    const hold5 = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({
        seatIds: [
          "blk-t-1-r2-s5",
          "blk-t-1-r2-s7",
          "blk-t-1-r1-s7",
          "blk-t-1-r1-s8",
          "blk-t-1-r2-s1",
        ],
      }),
    });
    expect(hold5.status).toBe(400);
  });

  test("3. Refresh recovery & background expiry sweeper melepas hold kedaluwarsa", async () => {
    const token = "sess-refresh-test";
    await fetch(`${baseUrl}/api/matches/${MATCH_ID}/my-holds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({ seatIds: ["blk-t-1-r1-s7"] }),
    });

    // Simulasi F5 refresh: fetch GET /seats dengan X-Session-Token yang sama
    const res = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/seats`, {
      headers: { "X-Session-Token": token },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    const mySeat = body.seats.find((s: any) => s.id === "blk-t-1-r1-s7");
    expect(mySeat.status).toBe("HELD");
    expect(mySeat.heldByMe).toBe(true);
    expect(typeof mySeat.expiresAt).toBe("string");
    expect(body.mySessionHash.length).toBeGreaterThan(6);

    // Simulasi kedaluwarsa + sweeper
    repo.expireHoldsForSessionNow(MATCH_ID, token);
    const expired = await repo.purgeAndReturnExpiredHolds();
    expect(expired.some((e) => e.seatId === "blk-t-1-r1-s7")).toBe(true);

    const afterExpiry = await fetch(`${baseUrl}/api/matches/${MATCH_ID}/seats`, {
      headers: { "X-Session-Token": token },
    }).then((r) => r.json());
    const freedSeat = afterExpiry.seats.find((s: any) => s.id === "blk-t-1-r1-s7");
    expect(freedSeat.status).toBe("FREE");
  });

  test("4. Idempotent multi-seat checkout + Gate HMAC verification & anti-duplicate check-in", async () => {
    const token = "sess-group-1"; // Masih memegang s5 dan s7 dari tes #2
    const idemKey = "idem-order-group-001";

    const payload = {
      matchId: MATCH_ID,
      seatIds: ["blk-t-1-r2-s5", "blk-t-1-r2-s7"],
      buyerName: "Bagus Tri Wicaksono",
      buyerEmail: "bagus.wicaksono@example.id",
    };

    const pay1 = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Token": token,
        "Idempotency-Key": idemKey,
      },
      body: JSON.stringify(payload),
    });
    expect(pay1.status).toBe(201);
    const order1 = await pay1.json();
    expect(order1.tickets).toHaveLength(2);
    expect(order1.totalIdr).toBe(170_000);

    // Retry dengan Idempotency-Key yang sama -> wajib mengembalikan order & kode tiket identik (tidak 409)
    const pay2 = await fetch(`${baseUrl}/api/orders/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Token": token,
        "Idempotency-Key": idemKey,
      },
      body: JSON.stringify(payload),
    });
    expect(pay2.status).toBe(201);
    const order2 = await pay2.json();
    expect(order2.orderId).toBe(order1.orderId);
    expect(order2.tickets[0].ticketCode).toBe(order1.tickets[0].ticketCode);

    const code = order1.tickets[0].ticketCode;
    const validSig = order1.tickets[0].qrSignatureHmac;

    // Verifikasi valid
    const vOk = await fetch(`${baseUrl}/api/tickets/${code}/verify?sig=${validSig}`).then((r) => r.json());
    expect(vOk.valid).toBe(true);
    expect(vOk.alreadyCheckedIn).toBe(false);

    // Verifikasi signature palsu ditolak
    const vBad = await fetch(`${baseUrl}/api/tickets/${code}/verify?sig=palsu123456`).then((r) => r.json());
    expect(vBad.valid).toBe(false);

    // Check-in pertama sukses
    const ci1 = await fetch(`${baseUrl}/api/tickets/${code}/check-in`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sig: validSig }),
    });
    expect(ci1.status).toBe(200);
    const ci1Body = await ci1.json();
    expect(ci1Body.alreadyCheckedIn).toBe(true);

    // Check-in kedua pada tiket yang sama wajib ditolak 409 Conflict (anti duplikat masuk!)
    const ci2 = await fetch(`${baseUrl}/api/tickets/${code}/check-in`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sig: validSig }),
    });
    expect(ci2.status).toBe(409);
  });
});
