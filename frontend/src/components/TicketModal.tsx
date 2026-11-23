"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { CheckCircle2, Download, ExternalLink, MapPin, ShieldCheck, Ticket, X } from "lucide-react";
import { TicketData, formatKickoff, formatRupiah } from "@/lib/api";

interface TicketModalProps {
  tickets: TicketData[];
  totalIdr?: number;
  onClose: () => void;
}

export async function downloadTicketPassPng(ticket: TicketData, qrDataUrl: string): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background putih bersih + bingkai luar
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header Navy + strip Sport Emerald
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, canvas.width, 118);
  ctx.fillStyle = "#059669";
  ctx.fillRect(0, 114, canvas.width, 8);

  ctx.fillStyle = "#ffffff";
  ctx.font = '800 38px "Barlow Condensed", system-ui, sans-serif';
  ctx.fillText("GARUDAFUTSAL · OFFICIAL E-TICKET PASS", 44, 62);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${ticket.match.competition} · Indonesia Futsal Arena`, 44, 94);

  // Match & Details
  ctx.fillStyle = "#059669";
  ctx.font = '800 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PERTANDINGAN RESMI", 44, 168);

  ctx.fillStyle = "#0f172a";
  ctx.font = '800 44px "Barlow Condensed", system-ui, sans-serif';
  ctx.fillText(`${ticket.match.homeTeam.toUpperCase()} vs ${ticket.match.awayTeam.toUpperCase()}`, 44, 218);

  ctx.fillStyle = "#475569";
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(formatKickoff(ticket.match.kickoffAt), 44, 250);

  // 4 Kotak Kursi
  const boxes = [
    { label: "PINTU", value: ticket.block.gate.replace("PINTU ", ""), highlight: false },
    { label: "BLOK", value: ticket.block.blockCode, highlight: false },
    { label: "BARIS", value: String(ticket.seat.rowNo), highlight: false },
    { label: "KURSI", value: String(ticket.seat.seatNo), highlight: true },
  ];
  boxes.forEach((b, idx) => {
    const x = 44 + idx * 150;
    const y = 282;
    ctx.fillStyle = b.highlight ? "#fff7ed" : "#f8fafc";
    ctx.strokeStyle = b.highlight ? "#ea580c" : "#cbd5e1";
    ctx.lineWidth = b.highlight ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, y, 134, 92, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = b.highlight ? "#c2410c" : "#64748b";
    ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(b.label, x + 67, y + 30);

    ctx.fillStyle = b.highlight ? "#ea580c" : "#0f172a";
    ctx.font = '800 32px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText(b.value, x + 67, y + 70);
    ctx.textAlign = "left";
  });

  // Info Pemegang
  ctx.fillStyle = "#64748b";
  ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("PEMEGANG TIKET", 44, 424);
  ctx.fillStyle = "#0f172a";
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(ticket.buyerName, 44, 456);
  ctx.fillStyle = "#475569";
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${ticket.buyerEmail}  ·  Lunas ${formatRupiah(ticket.priceIdr)}`, 44, 486);

  ctx.fillStyle = "#059669";
  ctx.font = '700 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`KODE: ${ticket.ticketCode}  ·  HMAC-SHA256 VERIFIED`, 44, 524);

  // QR Box kanan
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(686, 166, 232, 290, 18);
  ctx.stroke();

  if (qrDataUrl) {
    const img = new Image();
    img.src = qrDataUrl;
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });
    ctx.drawImage(img, 706, 184, 192, 192);
  }
  ctx.fillStyle = "#0f172a";
  ctx.font = '800 16px "Barlow Condensed", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("PINDAI DI PINTU MASUK", 802, 408);
  ctx.fillStyle = "#64748b";
  ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(ticket.block.gate, 802, 434);

  const link = document.createElement("a");
  link.download = `E-Ticket-${ticket.ticketCode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function TicketModal({ tickets, totalIdr, onClose }: TicketModalProps) {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [qrUrl, setQrUrl] = useState<string>("");

  const ticket = tickets[activeIdx] || tickets[0];
  const grandTotal = totalIdr ?? tickets.reduce((sum, t) => sum + t.priceIdr, 0);

  useEffect(() => {
    if (!ticket) return;
    const payload = JSON.stringify({
      code: ticket.ticketCode,
      sig: ticket.qrSignatureHmac,
      gate: ticket.block.gate,
      seat: ticket.seat.id,
    });
    QRCode.toDataURL(payload, { width: 220, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [ticket]);

  if (!ticket) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      data-testid="eticket-modal"
    >
      <div className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b-4 border-[#059669]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#059669] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold tracking-wide uppercase leading-none">
                {tickets.length > 1 ? `${tickets.length} E-Ticket Resmi Terbit` : "E-Ticket Resmi Terbit"}
              </h2>
              <p className="text-xs text-slate-300 mt-1 tabular-nums">
                Lunas {formatRupiah(grandTotal)} · Siap dipindai di pintu masuk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
            aria-label="Tutup tiket"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Multi-Ticket Switcher Tabs jika memesan 2-4 kursi sekaligus */}
        {tickets.length > 1 && (
          <div className="bg-slate-50 border-b border-slate-200 px-5 py-2 flex items-center gap-1.5 overflow-x-auto">
            {tickets.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold tabular-nums transition cursor-pointer whitespace-nowrap ${
                  idx === activeIdx
                    ? "bg-[#ea580c] text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                Tiket {idx + 1} · B{t.seat.rowNo} K{t.seat.seatNo}
              </button>
            ))}
          </div>
        )}

        <div className="p-5 space-y-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
              {ticket.match.competition}
            </div>
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 mt-0.5 uppercase">
              {ticket.match.homeTeam} vs {ticket.match.awayTeam}
            </h3>
            <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>
                Indonesia Futsal Arena · {formatKickoff(ticket.match.kickoffAt)}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wide">Pintu</div>
              <div className="font-display text-sm font-extrabold text-slate-900 mt-0.5">
                {ticket.block.gate.replace("PINTU ", "")}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wide">Blok</div>
              <div className="font-display text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                {ticket.block.blockCode}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wide">Baris</div>
              <div className="font-display text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                {ticket.seat.rowNo}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-500 font-bold tracking-wide">Kursi</div>
              <div className="font-display text-base font-extrabold text-[#ea580c] mt-0.5 tabular-nums">
                {ticket.seat.seatNo}
              </div>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-300 pt-4 flex items-center gap-4">
            <div className="w-32 h-32 rounded-xl border border-slate-200 bg-white flex items-center justify-center shrink-0 p-1.5">
              {qrUrl ? (
                <img src={qrUrl} alt="QR Code E-Ticket" className="w-full h-full object-contain" />
              ) : (
                <Ticket className="w-8 h-8 text-slate-300" />
              )}
            </div>
            <div className="space-y-1.5 text-xs min-w-0">
              <div
                className="font-display font-extrabold text-slate-900 text-base tracking-wide break-all tabular-nums"
                data-testid="eticket-code"
              >
                {ticket.ticketCode}
              </div>
              <div className="text-slate-600">
                Pemegang: <strong className="text-slate-900">{ticket.buyerName}</strong>
              </div>
              <div className="text-slate-500 truncate">{ticket.buyerEmail}</div>
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                <span>HMAC-SHA256 Terverifikasi</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              data-testid="btn-download-pass"
              onClick={() => downloadTicketPassPng(ticket, qrUrl)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-3 py-2 text-xs font-extrabold text-slate-900 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Pass PNG</span>
            </button>
            <Link
              href={`/verify?code=${encodeURIComponent(ticket.ticketCode)}&sig=${encodeURIComponent(ticket.qrSignatureHmac)}`}
              data-testid="link-verify-ticket"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#059669] hover:bg-[#047857] px-3 py-2.5 text-xs font-extrabold text-white transition"
            >
              <span>Uji Gate Verifier</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
