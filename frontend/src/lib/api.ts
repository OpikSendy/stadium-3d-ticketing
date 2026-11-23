export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4100";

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
}

export interface TicketData {
  id: string;
  orderId: string;
  ticketCode: string;
  qrSignatureHmac: string;
  issuedAt: string;
  buyerName: string;
  buyerEmail: string;
  priceIdr: number;
  match: MatchItem;
  block: BlockSummary;
  seat: SeatItem;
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
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }) + " WIB";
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

export async function fetchAllSeats(matchId: string): Promise<SeatItem[]> {
  const res = await fetch(`${API_BASE}/api/matches/${matchId}/seats`, {
    headers: { "X-Session-Token": getSessionToken() },
  });
  if (!res.ok) throw new Error("Gagal memuat data kursi 3D.");
  const data = await res.json();
  return data.seats || [];
}

export async function holdSeatApi(matchId: string, seatId: string): Promise<{ id: string; expiresAt: string }> {
  const res = await fetch(`${API_BASE}/api/matches/${matchId}/holds`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Token": getSessionToken(),
    },
    body: JSON.stringify({ seatId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Gagal mengunci kursi.");
  return data.hold;
}

export async function releaseHoldApi(holdId: string): Promise<void> {
  await fetch(`${API_BASE}/api/holds/${holdId}`, {
    method: "DELETE",
    headers: { "X-Session-Token": getSessionToken() },
  }).catch(() => {});
}

export async function checkoutApi(payload: {
  matchId: string;
  seatId: string;
  buyerName: string;
  buyerEmail: string;
}): Promise<TicketData> {
  const res = await fetch(`${API_BASE}/api/orders/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Session-Token": getSessionToken(),
    },
    body: JSON.stringify({ ...payload, sessionToken: getSessionToken() }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Checkout gagal.");
  return data.ticket;
}
