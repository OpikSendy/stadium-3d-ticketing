"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CheckCircle2, MapPin, ShieldCheck, Ticket, X } from "lucide-react";
import { TicketData, formatKickoff, formatRupiah } from "@/lib/api";

interface TicketModalProps {
  ticket: TicketData;
  onClose: () => void;
}

export function TicketModal({ ticket, onClose }: TicketModalProps) {
  const [qrUrl, setQrUrl] = useState<string>("");

  useEffect(() => {
    const payload = JSON.stringify({
      code: ticket.ticketCode,
      sig: ticket.qrSignatureHmac,
      gate: ticket.block.gate,
      seat: ticket.seat.id,
    });
    QRCode.toDataURL(payload, { width: 184, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [ticket]);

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
                E-Ticket Resmi Terbit
              </h2>
              <p className="text-xs text-slate-300 mt-1 tabular-nums">
                Lunas {formatRupiah(ticket.priceIdr)} · Siap dipindai di pintu masuk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
            aria-label="Tutup tiket"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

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
              <div className="font-display font-extrabold text-slate-900 text-base tracking-wide break-all tabular-nums">
                {ticket.ticketCode}
              </div>
              <div className="text-slate-600">
                Pemegang: <strong className="text-slate-900">{ticket.buyerName}</strong>
              </div>
              <div className="text-slate-500 truncate">{ticket.buyerEmail}</div>
              <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                <span>Tanda Tangan Digital Terverifikasi</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2">
            Pintu arena dibuka 90 menit sebelum kick-off. Tunjukkan QR Code ini di {ticket.block.gate}.
          </p>
        </div>
      </div>
    </div>
  );
}
