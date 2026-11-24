"use client";

import React, { useEffect, useRef, useState } from "react";
import { Map as MapIcon, Minus } from "lucide-react";
import type { ArenaZoneId, CameraTelemetry } from "./ArenaCollisionBounds";

interface ArenaMiniMapProps {
  activeZone: ArenaZoneId;
  onSelectZone: (zone: ArenaZoneId) => void;
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  hidden?: boolean;
}

// Proyeksi linier 1:1 kompleks V10 (X: -24.2..+24.2m, Z: -60.4..+48.0m) -> SVG 220x208
function worldToSvg(x: number, z: number): { sx: number; sy: number } {
  const sx = 14 + ((x - -24.2) / 48.4) * 192;
  const sy = 10 + ((z - -60.4) / 108.4) * 188;
  return {
    sx: Math.max(10, Math.min(210, sx)),
    sy: Math.max(8, Math.min(198, sy)),
  };
}

export function ArenaMiniMap({
  activeZone,
  onSelectZone,
  cameraTelemetryRef,
  hidden = false,
}: ArenaMiniMapProps) {
  const [expanded, setExpanded] = useState<boolean>(true);
  const markerGroupRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    if (!expanded || hidden) return;
    let rafId = 0;

    const updateMarker = () => {
      const el = markerGroupRef.current;
      const t = cameraTelemetryRef.current;
      if (el && t) {
        const { sx, sy } = worldToSvg(t.x, t.z);
        const deg = (-t.yawRad * 180) / Math.PI;
        el.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${deg.toFixed(1)})`);
      }
      rafId = window.requestAnimationFrame(updateMarker);
    };

    rafId = window.requestAnimationFrame(updateMarker);
    return () => window.cancelAnimationFrame(rafId);
  }, [expanded, hidden, cameraTelemetryRef]);

  if (hidden) return null;

  const isHomeActive =
    activeZone === "HOME_LOCKER" || activeZone === "HOME_GYM" || activeZone === "HOME_SPA";
  const isAwayActive =
    activeZone === "AWAY_LOCKER" || activeZone === "AWAY_GYM" || activeZone === "AWAY_SPA";
  const isLobbyActive =
    activeZone === "MAIN_LOBBY" ||
    activeZone === "WEST_PROMENADE" ||
    activeZone === "UNDERSTAND_CORRIDOR";
  const isHubActive =
    activeZone === "PLAYER_TUNNEL" ||
    activeZone === "VIP_WEST" ||
    activeZone === "VIP_EAST" ||
    activeZone === "SECURITY_CENTER";

  if (!expanded) {
    return (
      <aside className="fixed bottom-5 left-4 z-20" data-testid="arena-minimap-collapsed">
        <button
          type="button"
          data-testid="btn-expand-minimap"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-xl border border-white/95 hover:border-[#0f172a] px-4 py-2 text-xs font-bold text-slate-900 shadow-[0_12px_30px_rgba(15,23,42,0.14)] transition cursor-pointer"
        >
          <MapIcon className="w-3.5 h-3.5 text-[#059669]" />
          <span>Peta Kompleks</span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      data-testid="arena-minimap"
      className="fixed bottom-5 left-4 z-20 hidden lg:block w-[354px] rounded-[20px] bg-white/88 backdrop-blur-xl border border-white/95 p-3.5 shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-center justify-between mb-2.5 px-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-900">
          Peta Kompleks Terhubung
        </span>
        <button
          type="button"
          data-testid="btn-collapse-minimap"
          aria-label="Perkecil Peta"
          onClick={() => setExpanded(false)}
          className="w-6 h-6 rounded-full bg-slate-100/90 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Layout Horizontal 2-Kolom Minimalis (1:1 Mockup Target: CAD Monokrom Kiri + 4 Pill Bersih Kanan!) */}
      <div className="grid grid-cols-[148px_1fr] gap-3 items-center">
        {/* KIRI: Sketsa CAD Monokrom Bersih (Klik Ruangan Langsung!) */}
        <div className="rounded-2xl bg-slate-50/90 border border-slate-200/90 p-1.5 overflow-hidden">
          <svg viewBox="0 0 220 208" className="w-full h-[154px] block select-none">
            {/* Sayap Utara Terpadu (48.4m x 25.8m: z = -60.4 .. -34.6) */}
            <rect x="14" y="10" width="192" height="54" rx="4" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />

            {/* Home Spa & Sauna (Kiri Atas) */}
            <rect
              x="17"
              y="13"
              width="66"
              height="21"
              rx="2"
              data-testid="minimap-svg-home-spa"
              onClick={() => onSelectZone("HOME_SPA")}
              className="cursor-pointer"
              fill={activeZone === "HOME_SPA" ? "#fef3c7" : "#f8fafc"}
              stroke={activeZone === "HOME_SPA" ? "#d97706" : "#475569"}
              strokeWidth={activeZone === "HOME_SPA" ? "1.6" : "0.95"}
            />

            {/* Home Physio & Mini-Gym Terpisah (Kiri Luar Bawah) */}
            <rect
              x="17"
              y="36"
              width="20"
              height="25"
              rx="2"
              data-testid="minimap-svg-home-gym"
              onClick={() => onSelectZone("HOME_GYM")}
              className="cursor-pointer"
              fill={activeZone === "HOME_GYM" ? "#fde68a" : "#f1f5f9"}
              stroke={activeZone === "HOME_GYM" ? "#d97706" : "#475569"}
              strokeWidth={activeZone === "HOME_GYM" ? "1.6" : "0.95"}
            />
            {/* Home L-Shape Locker & Tactical (Kiri Dalam Bawah) */}
            <rect
              x="39"
              y="36"
              width="44"
              height="25"
              rx="2"
              data-testid="minimap-svg-home-locker"
              onClick={() => onSelectZone("HOME_LOCKER")}
              className="cursor-pointer"
              fill={activeZone === "HOME_LOCKER" ? "#fee2e2" : "#f8fafc"}
              stroke={activeZone === "HOME_LOCKER" ? "#dc2626" : "#475569"}
              strokeWidth={activeZone === "HOME_LOCKER" ? "1.6" : "0.95"}
            />

            {/* Away Spa & Sauna (Kanan Atas) */}
            <rect
              x="137"
              y="13"
              width="66"
              height="21"
              rx="2"
              data-testid="minimap-svg-away-spa"
              onClick={() => onSelectZone("AWAY_SPA")}
              className="cursor-pointer"
              fill={activeZone === "AWAY_SPA" ? "#e0f2fe" : "#f8fafc"}
              stroke={activeZone === "AWAY_SPA" ? "#0284c7" : "#475569"}
              strokeWidth={activeZone === "AWAY_SPA" ? "1.6" : "0.95"}
            />

            {/* Away L-Shape Locker & Tactical (Kanan Dalam Bawah) */}
            <rect
              x="137"
              y="36"
              width="44"
              height="25"
              rx="2"
              data-testid="minimap-svg-away-locker"
              onClick={() => onSelectZone("AWAY_LOCKER")}
              className="cursor-pointer"
              fill={activeZone === "AWAY_LOCKER" ? "#dbeafe" : "#f8fafc"}
              stroke={activeZone === "AWAY_LOCKER" ? "#2563eb" : "#475569"}
              strokeWidth={activeZone === "AWAY_LOCKER" ? "1.6" : "0.95"}
            />
            {/* Away Physio & Mini-Gym Terpisah (Kanan Luar Bawah) */}
            <rect
              x="183"
              y="36"
              width="20"
              height="25"
              rx="2"
              data-testid="minimap-svg-away-gym"
              onClick={() => onSelectZone("AWAY_GYM")}
              className="cursor-pointer"
              fill={activeZone === "AWAY_GYM" ? "#fde68a" : "#f1f5f9"}
              stroke={activeZone === "AWAY_GYM" ? "#d97706" : "#475569"}
              strokeWidth={activeZone === "AWAY_GYM" ? "1.6" : "0.95"}
            />

            {/* Mix Zone T-Junction Hub (Tengah) */}
            <rect
              x="85"
              y="36"
              width="50"
              height="25"
              rx="2"
              data-testid="minimap-svg-tunnel"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#d1fae5" : "#f1f5f9"}
              stroke={activeZone === "PLAYER_TUNNEL" ? "#059669" : "#475569"}
              strokeWidth={activeZone === "PLAYER_TUNNEL" ? "1.6" : "0.95"}
            />

            {/* Security & CCTV Command Center (Tengah Atas — Balik Mix Zone!) */}
            <rect
              x="85"
              y="13"
              width="50"
              height="21"
              rx="2"
              data-testid="minimap-svg-security"
              onClick={() => onSelectZone("SECURITY_CENTER")}
              className="cursor-pointer"
              fill={activeZone === "SECURITY_CENTER" ? "#bae6fd" : "#e2e8f0"}
              stroke={activeZone === "SECURITY_CENTER" ? "#0284c7" : "#475569"}
              strokeWidth={activeZone === "SECURITY_CENTER" ? "1.6" : "0.95"}
            />

            {/* Penanda 7 Pintu Terbuka Sayap Utara (Spa, Physio/Gym, Mix Zone & Security RFID) */}
            <line x1="42" y1="35" x2="53" y2="35" stroke="#059669" strokeWidth="2.4" />
            <line x1="167" y1="35" x2="178" y2="35" stroke="#059669" strokeWidth="2.4" />
            <line x1="38" y1="38" x2="38" y2="45" stroke="#059669" strokeWidth="2.2" />
            <line x1="182" y1="38" x2="182" y2="45" stroke="#059669" strokeWidth="2.2" />
            <line x1="84" y1="43" x2="84" y2="53" stroke="#059669" strokeWidth="2.4" />
            <line x1="136" y1="43" x2="136" y2="53" stroke="#059669" strokeWidth="2.4" />
            <line x1="104" y1="35" x2="116" y2="35" stroke="#059669" strokeWidth="2.4" />

            {/* Main Arena Bowl Bersudut Melengkung (Garis CAD Presisi) */}
            <g
              data-testid="minimap-svg-arena"
              onClick={() => onSelectZone("MAIN_ARENA")}
              className="cursor-pointer"
            >
              <rect
                x="14"
                y="66"
                width="192"
                height="124"
                rx="18"
                fill={activeZone === "MAIN_ARENA" ? "#eff6ff" : "#ffffff"}
                stroke="#0f172a"
                strokeWidth="1.6"
              />
              {/* Promenade Mall 5.6m & 4 Kantong Tangga Gate Recessed (GATE A..D) */}
              <rect x="21" y="73" width="178" height="106" rx="10" fill="none" stroke="#10b981" strokeWidth="1.0" strokeDasharray="3 2" />
              <rect x="37" y="73" width="11" height="9" rx="1.5" fill="#d1fae5" stroke="#059669" strokeWidth="0.95" />
              <rect x="172" y="73" width="11" height="9" rx="1.5" fill="#d1fae5" stroke="#059669" strokeWidth="0.95" />
              <rect x="37" y="168" width="11" height="9" rx="1.5" fill="#d1fae5" stroke="#059669" strokeWidth="0.95" />
              <rect x="172" y="168" width="11" height="9" rx="1.5" fill="#d1fae5" stroke="#059669" strokeWidth="0.95" />
              {/* Garis Undakan Tribun Timur & Barat (3 Blok B1-B3 & T1-T3 + 2 Tangga Aisle!) */}
              <rect x="27" y="88" width="24" height="76" fill="none" stroke="#334155" strokeWidth="0.9" />
              <line x1="33" y1="88" x2="33" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="39" y1="88" x2="39" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="45" y1="88" x2="45" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="27" y1="113" x2="51" y2="113" stroke="#0f172a" strokeWidth="1.1" />
              <line x1="27" y1="139" x2="51" y2="139" stroke="#0f172a" strokeWidth="1.1" />
              <rect x="169" y="88" width="24" height="76" fill="none" stroke="#334155" strokeWidth="0.9" />
              <line x1="175" y1="88" x2="175" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="181" y1="88" x2="181" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="187" y1="88" x2="187" y2="164" stroke="#cbd5e1" strokeWidth="0.7" />
              <line x1="169" y1="113" x2="193" y2="113" stroke="#0f172a" strokeWidth="1.1" />
              <line x1="169" y1="139" x2="193" y2="139" stroke="#0f172a" strokeWidth="1.1" />
              {/* Grand Mall Main Entrance Atrium 44m + Natural Drop-Off Forecourt (Klik Langsung!) */}
              <rect
                x="26"
                y="184"
                width="168"
                height="13"
                rx="3"
                data-testid="minimap-svg-lobby"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone("MAIN_LOBBY");
                }}
                className="cursor-pointer"
                fill={activeZone === "MAIN_LOBBY" ? "#10b981" : "#d1fae5"}
                stroke="#059669"
                strokeWidth="1.25"
              />
              <path d="M 48 202 Q 110 196 172 202" fill="none" stroke="#64748b" strokeWidth="1.1" />
              {/* 4 Flush Corner Pitchside VIP Suites (+1.70m, Klik Langsung!) */}
              {[
                [51, 86],
                [155, 86],
                [51, 152],
                [155, 152],
              ].map(([vx, vy], vi) => (
                <rect
                  key={`mvip-${vi}`}
                  x={vx}
                  y={vy}
                  width="14"
                  height="11"
                  rx="2"
                  data-testid={vi === 1 ? "minimap-svg-corner-vip" : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectZone("CORNER_VIP");
                  }}
                  className="cursor-pointer"
                  fill={activeZone === "CORNER_VIP" ? "#f59e0b" : "#fef3c7"}
                  stroke="#d97706"
                  strokeWidth="1.1"
                />
              ))}
              {/* Tribun Selatan */}
              <rect x="58" y="164" width="104" height="14" fill="none" stroke="#334155" strokeWidth="0.9" />
              {/* Lapangan Futsal FIFA CAD Line-Art */}
              <rect x="70" y="90" width="80" height="68" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="70" y1="124" x2="150" y2="124" stroke="#0f172a" strokeWidth="0.85" />
              <circle cx="110" cy="124" r="9.5" fill="none" stroke="#0f172a" strokeWidth="0.85" />
              <path d="M 94 90 A 14 14 0 0 0 126 90" fill="none" stroke="#0f172a" strokeWidth="0.85" />
              <path d="M 94 158 A 14 14 0 0 1 126 158" fill="none" stroke="#0f172a" strokeWidth="0.85" />
            </g>

            {/* Lorong GARUDA ARENA & Twin VIP Hospitality Lounges (Z-order di atas Bowl agar tajam & bisa diklik!) */}
            <rect
              x="100"
              y="61"
              width="20"
              height="27"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#d1fae5" : "#ffffff"}
              stroke="#0f172a"
              strokeWidth="1.15"
            />
            <rect
              x="67"
              y="61"
              width="31"
              height="16"
              rx="2"
              data-testid="minimap-svg-vip-west"
              onClick={() => onSelectZone("VIP_WEST")}
              className="cursor-pointer"
              fill={activeZone === "VIP_WEST" ? "#fef3c7" : "#fffbeb"}
              stroke={activeZone === "VIP_WEST" ? "#d97706" : "#64748b"}
              strokeWidth={activeZone === "VIP_WEST" ? "1.5" : "0.95"}
            />
            <rect
              x="122"
              y="61"
              width="31"
              height="16"
              rx="2"
              data-testid="minimap-svg-vip-east"
              onClick={() => onSelectZone("VIP_EAST")}
              className="cursor-pointer"
              fill={activeZone === "VIP_EAST" ? "#fef3c7" : "#fffbeb"}
              stroke={activeZone === "VIP_EAST" ? "#d97706" : "#64748b"}
              strokeWidth={activeZone === "VIP_EAST" ? "1.5" : "0.95"}
            />
            <line x1="99" y1="63" x2="99" y2="70" stroke="#059669" strokeWidth="2.2" />
            <line x1="121" y1="63" x2="121" y2="70" stroke="#059669" strokeWidth="2.2" />

            {/* Hotspot Klik Langsung: Broadcast & Commentator Booth (Concourse Barat +4.20m) */}
            <rect
              x="16"
              y="113"
              width="9"
              height="28"
              rx="2"
              data-testid="minimap-svg-commentator"
              onClick={() => onSelectZone("COMMENTATOR_BOOTH")}
              className="cursor-pointer"
              fill={activeZone === "COMMENTATOR_BOOTH" ? "#dc2626" : "#fee2e2"}
              stroke="#b91c1c"
              strokeWidth="1.2"
            />

            {/* Indikator Kamera Real-Time + FOV Cone (RAF Ref -> 0 React re-render) */}
            <g ref={markerGroupRef} transform="translate(110 176) rotate(180)">
              <path d="M 0 0 L -13 30 L 13 30 Z" fill="rgba(234,88,12,0.3)" />
              <circle cx="0" cy="0" r="4.2" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          </svg>
        </div>

        {/* KANAN: 4 Tombol Pill Minimalis + Sub-Nav Kontekstual Saat Di Dalam Suite */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            data-testid="zone-nav-main_arena"
            onClick={() => onSelectZone("MAIN_ARENA")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              activeZone === "MAIN_ARENA"
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Arena Utama
          </button>

          <button
            type="button"
            data-testid="zone-nav-main_lobby"
            onClick={() => onSelectZone("MAIN_LOBBY")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              isLobbyActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Lobby &amp; Lorong Utama
          </button>
          {isLobbyActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-lobby_desk"
                onClick={() => onSelectZone("MAIN_LOBBY")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "MAIN_LOBBY"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Main Lobby
              </button>
              <button
                type="button"
                data-testid="zone-nav-west_promenade"
                onClick={() => onSelectZone("WEST_PROMENADE")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "WEST_PROMENADE"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Lorong B
              </button>
              <button
                type="button"
                data-testid="zone-nav-understand"
                onClick={() => onSelectZone("UNDERSTAND_CORRIDOR")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "UNDERSTAND_CORRIDOR"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Lorong T
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-corner_vip"
            onClick={() => onSelectZone("CORNER_VIP")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              activeZone === "CORNER_VIP"
                ? "bg-[#d97706] text-white shadow-sm"
                : "bg-amber-50/85 text-amber-950 border border-amber-200/90 hover:border-amber-400"
            }`}
          >
            VIP Corner Suite
          </button>

          <button
            type="button"
            data-testid="zone-nav-player_tunnel"
            onClick={() => onSelectZone("PLAYER_TUNNEL")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              isHubActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Lorong &amp; Mix Zone
          </button>
          {isHubActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-vip_west"
                onClick={() => onSelectZone("VIP_WEST")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "VIP_WEST"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                VIP W
              </button>
              <button
                type="button"
                data-testid="zone-nav-vip_east"
                onClick={() => onSelectZone("VIP_EAST")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "VIP_EAST"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                VIP E
              </button>
              <button
                type="button"
                data-testid="zone-nav-security_center"
                onClick={() => onSelectZone("SECURITY_CENTER")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "SECURITY_CENTER"
                    ? "bg-[#0284c7] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                CCTV
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-home_suite"
            onClick={() => onSelectZone("HOME_LOCKER")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              isHomeActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Suite Home (BTS)
          </button>
          {isHomeActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-home_locker"
                onClick={() => onSelectZone("HOME_LOCKER")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "HOME_LOCKER"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Locker
              </button>
              <button
                type="button"
                data-testid="zone-nav-home_gym"
                onClick={() => onSelectZone("HOME_GYM")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "HOME_GYM"
                    ? "bg-[#d97706] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Gym
              </button>
              <button
                type="button"
                data-testid="zone-nav-home_spa"
                onClick={() => onSelectZone("HOME_SPA")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "HOME_SPA"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sauna
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-away_suite"
            onClick={() => onSelectZone("AWAY_LOCKER")}
            className={`w-full rounded-full px-3 py-1.5 text-[11.5px] font-bold transition cursor-pointer ${
              isAwayActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Suite Away (BSP)
          </button>
          {isAwayActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-away_locker"
                onClick={() => onSelectZone("AWAY_LOCKER")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "AWAY_LOCKER"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Locker
              </button>
              <button
                type="button"
                data-testid="zone-nav-away_gym"
                onClick={() => onSelectZone("AWAY_GYM")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "AWAY_GYM"
                    ? "bg-[#d97706] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Gym
              </button>
              <button
                type="button"
                data-testid="zone-nav-away_spa"
                onClick={() => onSelectZone("AWAY_SPA")}
                className={`rounded-full py-1 text-[9.5px] font-bold transition cursor-pointer ${
                  activeZone === "AWAY_SPA"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sauna
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
