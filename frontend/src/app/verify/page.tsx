"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  RecentCheckInItem,
  VerifyTicketResponse,
  checkInTicketApi,
  fetchHealth,
  fetchRecentCheckInsApi,
  formatKickoff,
  formatRupiah,
  verifyTicketApi,
} from "@/lib/api";
import { downloadTicketPassPng } from "@/components/TicketModal";

function formatTimeWib(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB"
  );
}

export default function GateVerifierPage() {
  const [inputCode, setInputCode] = useState<string>("");
  const [inputSig, setInputSig] = useState<string>("");
  const [verifying, setVerifying] = useState<boolean>(false);
  const [checkingIn, setCheckingIn] = useState<boolean>(false);
  const [result, setResult] = useState<VerifyTicketResponse | null>(null);
  const [qrPreview, setQrPreview] = useState<string>("");
  const [recentCheckIns, setRecentCheckIns] = useState<RecentCheckInItem[]>([]);
  const [dbEngine, setDbEngine] = useState<string>("dual-engine");
  const [actionMsg, setActionMsg] = useState<string>("");

  const refreshRecent = useCallback(async () => {
    const items = await fetchRecentCheckInsApi();
    setRecentCheckIns(items);
  }, []);

  const runVerification = useCallback(async (rawInput: string, explicitSig?: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    setVerifying(true);
    setActionMsg("");

    let code = trimmed;
    let sig = explicitSig?.trim() || "";

    // Mendukung paste langsung payload JSON dari QR scanner maupun kode tiket polos
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed.code) code = String(parsed.code);
        if (parsed.sig) sig = String(parsed.sig);
      } catch {}
    }

    try {
      const res = await verifyTicketApi(code, sig || undefined);
      setResult(res);
      setInputCode(code);
      setInputSig(sig);
    } catch (e: any) {
      setResult({
        valid: false,
        reason: e.message || "Gagal menghubungi server verifikasi.",
        alreadyCheckedIn: false,
        checkedInAt: null,
        ticket: null,
      });
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth()
      .then((h) => setDbEngine(h.engine === "postgres" ? "PostgreSQL 18 Aktif" : "In-Memory Atomic Aktif"))
      .catch(() => {});
    refreshRecent();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qCode = params.get("code") || "";
      const qSig = params.get("sig") || "";
      if (qCode) {
        setInputCode(qCode);
        setInputSig(qSig);
        runVerification(qCode, qSig);
      }
    }
  }, [refreshRecent, runVerification]);

  useEffect(() => {
    const ticket = result?.ticket;
    if (!ticket) {
      setQrPreview("");
      return;
    }
    const payload = JSON.stringify({
      code: ticket.ticketCode,
      sig: ticket.qrSignatureHmac,
      gate: ticket.block.gate,
      seat: ticket.seat.id,
    });
    QRCode.toDataURL(payload, { width: 180, margin: 1 })
      .then(setQrPreview)
      .catch(() => {});
  }, [result]);

  async function handleConfirmCheckIn() {
    if (!result?.ticket) return;
    setCheckingIn(true);
    setActionMsg("");
    try {
      const updated = await checkInTicketApi(
        result.ticket.ticketCode,
        inputSig || result.ticket.qrSignatureHmac,
      );
      setResult(updated);
      setActionMsg("Check-in penonton berhasil dicatat di sistem gerbang!");
      await refreshRecent();
    } catch (e: any) {
      if (e.status === 409 && e.ticket) {
        setResult({
          valid: true,
          alreadyCheckedIn: true,
          checkedInAt: e.ticket.checkedInAt || new Date().toISOString(),
          ticket: e.ticket,
        });
      }
      setActionMsg(e.message || "Tiket gagal di-check-in.");
    } finally {
      setCheckingIn(false);
    }
  }

  const ticket = result?.ticket || null;

  return (
    <div className="h-screen w-screen overflow-y-auto bg-[#f1f5f9] text-slate-900 flex flex-col">
      {/* TOP BAR SPORT THEME */}
      <header className="bg-white border-b border-slate-200 px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-stretch gap-3.5">
          <div className="w-1.5 rounded bg-[#059669]" />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-wide leading-none uppercase text-slate-900">
              GARUDAFUTSAL <span className="text-[#059669]">· GATE VERIFIER</span>
            </h1>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Indonesia Futsal Arena · Final Pro Futsal League · Petugas Pintu Masuk
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-bold text-emerald-900">
            <span className="w-2 h-2 rounded-full bg-[#059669]" />
            <span>{dbEngine} · HMAC-SHA256</span>
          </div>
          <Link
            href="/"
            data-testid="link-back-arena"
            className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-300 px-4 py-1.5 text-xs font-bold text-slate-800 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Peta 3D Arena</span>
          </Link>
        </div>
      </header>

      {/* MAIN 2-COLUMN WORKSPACE */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Scanner & Recent Scans */}
        <section className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-[0_8px_28px_rgba(15,23,42,0.06)] p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-extrabold uppercase text-slate-900">
              Pindai QR atau Masukkan Kode Tiket
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Validasi tanda tangan kriptografi E-Ticket &amp; status check-in gerbang stadion.
            </p>
          </div>

          {/* Scanner Viewfinder */}
          <div className="relative h-56 rounded-xl bg-[#0f172a] flex items-center justify-center overflow-hidden">
            <div className="absolute top-5 left-20 w-7 h-7 border-t-4 border-l-4 border-emerald-400 rounded-tl-md" />
            <div className="absolute top-5 right-20 w-7 h-7 border-t-4 border-r-4 border-emerald-400 rounded-tr-md" />
            <div className="absolute bottom-5 left-20 w-7 h-7 border-b-4 border-l-4 border-emerald-400 rounded-bl-md" />
            <div className="absolute bottom-5 right-20 w-7 h-7 border-b-4 border-r-4 border-emerald-400 rounded-br-md" />
            <div className="absolute left-24 right-24 top-1/2 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399]" />

            {qrPreview ? (
              <div className="w-36 h-36 rounded-xl bg-white p-2 shadow-xl">
                <img src={qrPreview} alt="QR Tiket Terpindai" className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-400">
                <QrCode className="w-12 h-12 text-slate-500" />
                <span className="text-xs font-semibold text-slate-300">
                  Masukkan kode tiket atau paste JSON QR di bawah
                </span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runVerification(inputCode, inputSig);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              data-testid="verify-code-input"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value);
                setInputSig("");
              }}
              placeholder="Contoh: IFA-BTS-BSP-T-1-R2-S7"
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 tabular-nums outline-none focus:border-[#059669] focus:bg-white"
            />
            <button
              type="submit"
              disabled={verifying}
              data-testid="btn-run-verify"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 px-5 py-2.5 text-sm font-extrabold text-white transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{verifying ? "..." : "Verifikasi"}</span>
            </button>
          </form>

          {/* Riwayat Check-In Terbaru */}
          <div className="border-t border-slate-200 pt-4">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Riwayat Check-In Terbaru
            </div>
            <div className="space-y-2" data-testid="recent-checkins-list">
              {recentCheckIns.map((item) => (
                <div
                  key={`${item.ticketCode}-${item.checkedInAt}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs"
                >
                  <div className="truncate">
                    <strong className="text-slate-900">{item.buyerName}</strong>{" "}
                    <span className="text-slate-500 tabular-nums">
                      · Blok {item.blockCode} · B{item.rowNo} K{item.seatNo}
                    </span>
                  </div>
                  <span className="text-[#059669] font-extrabold tabular-nums shrink-0">
                    Masuk {formatTimeWib(item.checkedInAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Official Verification Result Card */}
        <section
          className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-[0_8px_28px_rgba(15,23,42,0.06)] overflow-hidden"
          data-testid="verify-result-panel"
        >
          {!result ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 mx-auto flex items-center justify-center text-slate-500">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="font-display text-2xl font-extrabold uppercase text-slate-900">
                Siap Memverifikasi E-Ticket
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Masukkan kode tiket yang baru diterbitkan dari halaman checkout (atau klik tautan{" "}
                <strong>Uji Gate Verifier</strong> di E-Ticket Anda) untuk memvalidasi keaslian HMAC-SHA256 &amp; mencatat check-in.
              </p>
            </div>
          ) : result.valid && ticket ? (
            <>
              {/* Status Banner: Valid Ready vs Already Checked-In */}
              <div
                data-testid="verify-status-banner"
                className={`px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3 ${
                  result.alreadyCheckedIn ? "bg-amber-600" : "bg-[#059669]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    {result.alreadyCheckedIn ? (
                      <AlertTriangle className="w-5 h-5 text-white" />
                    ) : (
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    )}
                  </div>
                  <div>
                    <div className="font-display text-2xl font-extrabold tracking-wide uppercase leading-none">
                      {result.alreadyCheckedIn
                        ? `SUDAH CHECK-IN · ${ticket.block.gate}`
                        : `TIKET VALID · ${ticket.block.gate}`}
                    </div>
                    <p className="text-xs text-white/90 font-semibold mt-1">
                      {result.alreadyCheckedIn && result.checkedInAt
                        ? `Tercatat masuk pukul ${formatTimeWib(result.checkedInAt)} · Tolak masuk ulang (anti duplikat)`
                        : "Tanda tangan digital HMAC-SHA256 sah · Belum pernah dipakai masuk"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-950/25 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide">
                  {result.alreadyCheckedIn ? "TERPAKAI" : "SIAP CHECK-IN"}
                </span>
              </div>

              <div className="p-6 space-y-5">
                {actionMsg && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-900">
                    {actionMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#059669]">
                      {ticket.match.competition}
                    </div>
                    <h3 className="font-display text-3xl font-extrabold uppercase text-slate-900 leading-tight mt-0.5">
                      {ticket.match.homeTeam} vs {ticket.match.awayTeam}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 mt-1">
                      Indonesia Futsal Arena, Jakarta · {formatKickoff(ticket.match.kickoffAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Kode Tiket</div>
                    <div className="font-display text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {ticket.ticketCode}
                    </div>
                  </div>
                </div>

                {/* 4-Box Athletic Seat Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                    <div className="text-[11px] font-extrabold uppercase text-slate-500">Pintu</div>
                    <div className="font-display text-2xl font-extrabold text-slate-900 mt-0.5">
                      {ticket.block.gate.replace("PINTU ", "")}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                    <div className="text-[11px] font-extrabold uppercase text-slate-500">Blok</div>
                    <div className="font-display text-2xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {ticket.block.blockCode}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-center">
                    <div className="text-[11px] font-extrabold uppercase text-slate-500">Baris</div>
                    <div className="font-display text-2xl font-extrabold text-slate-900 mt-0.5 tabular-nums">
                      {ticket.seat.rowNo}
                    </div>
                  </div>
                  <div className="rounded-xl bg-orange-50 border-2 border-[#ea580c] p-3.5 text-center">
                    <div className="text-[11px] font-extrabold uppercase text-orange-700">Kursi</div>
                    <div className="font-display text-2xl font-extrabold text-[#ea580c] mt-0.5 tabular-nums">
                      {ticket.seat.seatNo}
                    </div>
                  </div>
                </div>

                {/* Holder & Payment Box */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-slate-500">Pemegang Tiket</div>
                    <div className="text-base font-extrabold text-slate-900 mt-0.5">{ticket.buyerName}</div>
                    <div className="text-xs font-semibold text-slate-600 mt-0.5">{ticket.buyerEmail}</div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-slate-500">Kategori &amp; Pembayaran</div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {ticket.block.standLabel} · {ticket.block.tier}
                    </div>
                    <div className="text-xs font-extrabold text-[#059669] tabular-nums mt-0.5">
                      Lunas · {formatRupiah(ticket.priceIdr)}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => downloadTicketPassPng(ticket, qrPreview)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-900 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh / Cetak Pass PNG</span>
                  </button>
                  <button
                    type="button"
                    data-testid="btn-confirm-checkin"
                    disabled={checkingIn || result.alreadyCheckedIn}
                    onClick={handleConfirmCheckIn}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#059669] hover:bg-[#047857] disabled:bg-slate-300 disabled:text-slate-600 px-5 py-3 text-xs sm:text-sm font-extrabold text-white transition cursor-pointer disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {result.alreadyCheckedIn
                        ? "Penonton Sudah Tercatat Masuk"
                        : checkingIn
                          ? "Mencatat Check-In..."
                          : "Konfirmasi Check-In Penonton Masuk"}
                    </span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div>
              <div
                data-testid="verify-status-banner"
                className="bg-red-600 text-white px-6 py-4 flex items-center gap-3"
              >
                <ShieldAlert className="w-7 h-7 shrink-0" />
                <div>
                  <div className="font-display text-2xl font-extrabold uppercase tracking-wide leading-none">
                    TIKET TIDAK VALID
                  </div>
                  <p className="text-xs text-red-100 font-semibold mt-1">{result.reason}</p>
                </div>
              </div>
              <div className="p-6 text-sm text-slate-600">
                Pastikan kode tiket benar atau pindai QR Code resmi dari E-Ticket GarudaFutsal 3D.
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
