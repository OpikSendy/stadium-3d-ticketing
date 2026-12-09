export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "" : "http://127.0.0.1:4100");
export const MAX_SEATS_PER_ORDER = 4;

export interface MatchItem {
  id: string;
  competition: string;
  homeCode: string;
  homeTeam: string;
  awayCode: string;
  awayTeam: string;
  kickoffAt: string;
  freeSeats: number;
  minPriceIdr: number;
  venue: { id: string; name: string; city: string; capacity: number };
}

export interface StandSummary {
  standCode: "NORTH" | "SOUTH" | "EAST" | "WEST";
  standLabel: string;
  gate: string;
  minPriceIdr: number;
  freeCount: number;
  totalCount: number;
}

export interface BlockSummary {
  id: string;
  standCode: "NORTH" | "SOUTH" | "EAST" | "WEST";
  standLabel: string;
  blockCode: string;
  tier: string;
  gate: string;
  basePriceIdr: number;
  centerX: number;
  centerY: number;
  centerZ: number;
  totalCount: number;
  freeCount: number;
  heldCount: number;
  soldCount: number;
}

export interface SeatItem {
  id: string;
  blockId: string;
  rowNo: number;
  seatNo: number;
  posX: number;
  posY: number;
  posZ: number;
  status: "FREE" | "HELD" | "SOLD";
  heldByMe?: boolean;
  holdId?: string;
  expiresAt?: string;
}

export interface HoldItem {
  id: string;
  matchId: string;
  seatId: string;
  sessionToken: string;
  expiresAt: string;
}

export interface TicketData {
  id: string;
  orderId: string;
  ticketCode: string;
  qrSignatureHmac: string;
  issuedAt: string;
  checkedInAt?: string | null;
  buyerName: string;
  buyerEmail: string;
  priceIdr: number;
  match: MatchItem;
  block: BlockSummary;
  seat: SeatItem;
}

export interface CheckoutResponse {
  orderId: string;
  totalIdr: number;
  tickets: TicketData[];
  ticket: TicketData;
}

export interface VerifyTicketResponse {
  valid: boolean;
  reason?: string;
  alreadyCheckedIn: boolean;
  checkedInAt: string | null;
  ticket: TicketData | null;
}

export interface RecentCheckInItem {
  ticketCode: string;
  buyerName: string;
  blockCode: string;
  rowNo: number;
  seatNo: number;
  gate: string;
  checkedInAt: string;
}

export function getSessionToken(): string {
  if (typeof window === "undefined") return "ssr";
  const key = "garudaseat_session_token";
  let token = window.sessionStorage.getItem(key);
  if (!token) {
    token = `sess-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    window.sessionStorage.setItem(key, token);
  }
  return token;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function formatKickoff(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

export function formatCountdown(remainingSec: number): string {
  const clamped = Math.max(0, Math.floor(remainingSec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export async function fetchHealth(): Promise<{ ok: boolean; engine: "postgres" | "memory"; venue: string }> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error("Server tidak merespons.");
  return res.json();
}

export async function fetchMatches(): Promise<MatchItem[]> {
  const res = await fetch(`${API_BASE}/api/matches`);
  if (!res.ok) throw new Error("Gagal memuat daftar pertandingan.");
  const data = await res.json();
  return data.matches || [];
}

export async function fetchAvailability(matchId: string): Promise<{
  stands: StandSummary[];
  blocks: BlockSummary[];
}> {
  const res = await fetch(`${API_BASE}/api/matches/${matchId}/availability`);
  if (!res.ok) throw new Error("Gagal memuat ketersediaan stadion.");
  return res.json();
}

export async function fetchAllSeats(matchId: string): Promise<{
  seats: SeatItem[];
  mySessionHash: string;
}> {
  const res = await fetch(`${API_BASE}/api/matches/${matchId}/seats`, {
    headers: { "X-Session-Token": getSessionToken() },
  });
  if (!res.ok) throw new Error("Gagal memuat data kursi 3D.");
  const data = await res.json();
  return {
    seats: data.seats || [],
    mySessionHash: data.mySessionHash || "",
  };
}

export async function syncMyHoldsApi(
  matchId: string,
  seatIds: string[],
): Promise<{ holds: HoldItem[]; releasedSeatIds: string[]; holderHash: string }> {
  const res = await fetch(`${API_BASE}/api/matches/${matchId}/my-holds`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Token": getSessionToken(),
    },
    body: JSON.stringify({ seatIds }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Gagal menyinkronkan kunci kursi.");
  return data;
}

export async function checkoutApi(payload: {
  matchId: string;
  seatIds: string[];
  buyerName: string;
  buyerEmail: string;
  idempotencyKey: string;
}): Promise<CheckoutResponse> {
  const res = await fetch(`${API_BASE}/api/orders/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Token": getSessionToken(),
      "Idempotency-Key": payload.idempotencyKey,
    },
    body: JSON.stringify({
      matchId: payload.matchId,
      seatIds: payload.seatIds,
      buyerName: payload.buyerName,
      buyerEmail: payload.buyerEmail,
      sessionToken: getSessionToken(),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Checkout gagal.");
  return data;
}

export async function verifyTicketApi(ticketCode: string, sig?: string): Promise<VerifyTicketResponse> {
  const q = sig ? `?sig=${encodeURIComponent(sig)}` : "";
  const res = await fetch(`${API_BASE}/api/tickets/${encodeURIComponent(ticketCode.trim())}/verify${q}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Gagal memverifikasi tiket.");
  return data;
}

export async function checkInTicketApi(ticketCode: string, sig?: string): Promise<VerifyTicketResponse> {
  const res = await fetch(`${API_BASE}/api/tickets/${encodeURIComponent(ticketCode.trim())}/check-in`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sig }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: any = new Error(data.error || "Gagal mencatat check-in.");
    err.status = res.status;
    err.ticket = data.ticket;
    throw err;
  }
  return data;
}

export async function fetchRecentCheckInsApi(): Promise<RecentCheckInItem[]> {
  const res = await fetch(`${API_BASE}/api/check-ins/recent`);
  if (!res.ok) return [];
  const data = await res.json().catch(() => ({}));
  return data.checkIns || [];
}
