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

// Proyeksi isotropik 1:1 Kampus V12 (220m x 195m: X -110..+110m, Z -90..+105m) -> SVG 220x208
function worldToSvg(x: number, z: number): { sx: number; sy: number } {
  const sx = 110 + x * 0.9;
  const sy = 100 + (z - 7.5) * 0.9;
  return {
    sx: Math.max(8, Math.min(212, sx)),
    sy: Math.max(8, Math.min(200, sy)),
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
        el.setAttribute(
          "transform",
          `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${deg.toFixed(1)})`,
        );
      }
      rafId = window.requestAnimationFrame(updateMarker);
    };

    rafId = window.requestAnimationFrame(updateMarker);
    return () => window.cancelAnimationFrame(rafId);
  }, [expanded, hidden, cameraTelemetryRef]);

  if (hidden) return null;

  const isSuiteActive =
    activeZone === "HOME_LOCKER" ||
    activeZone === "HOME_GYM" ||
    activeZone === "HOME_SPA" ||
    activeZone === "AWAY_LOCKER" ||
    activeZone === "AWAY_GYM" ||
    activeZone === "AWAY_SPA";
  const isLobbyActive =
    activeZone === "MAIN_LOBBY" ||
    activeZone === "WEST_PROMENADE" ||
    activeZone === "UNDERSTAND_CORRIDOR";
  const isPlayerHubActive =
    activeZone === "PLAYER_TUNNEL" ||
    activeZone === "SECURITY_CENTER" ||
    activeZone === "COMMENTATOR_BOOTH";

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
      className="fixed bottom-5 left-4 z-20 hidden lg:block w-[362px] rounded-[20px] bg-white/88 backdrop-blur-xl border border-white/95 p-3.5 shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-center justify-between mb-2.5 px-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-900">
          Peta Kampus &amp; Stadion V12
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

      <div className="grid grid-cols-[152px_1fr] gap-3 items-center">
        {/* KIRI: Master Site Plan CAD Interaktif V12 (220m x 195m Campus + 68x88m Curved Stadium) */}
        <div className="rounded-2xl bg-slate-50/95 border border-slate-200/90 p-1.5 overflow-hidden">
          <svg viewBox="0 0 220 208" className="w-full h-[168px] block select-none">
            {/* Batas Tapak Kampus Natural 220m x 195m */}
            <rect
              x="11"
              y="12"
              width="198"
              height="176"
              rx="10"
              data-testid="minimap-svg-exterior"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill={activeZone === "EXTERIOR_CAMPUS" ? "#dcfce7" : "#f1f5f9"}
              stroke="#94a3b8"
              strokeWidth="0.9"
            />

            {/* Jalan Raya Ring Road Ber-Fillet Halus (8.4m, R=18m) */}
            <rect
              x="37.8"
              y="37.3"
              width="153.4"
              height="126.4"
              rx="20"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="none"
              stroke="#475569"
              strokeWidth="7.5"
            />
            <rect
              x="37.8"
              y="37.3"
              width="153.4"
              height="126.4"
              rx="20"
              fill="none"
              stroke="#f8fafc"
              strokeWidth="0.7"
              strokeDasharray="3 2.5"
            />
            {/* Area Kampus Interior di dalam Ring Road */}
            <rect
              x="41.6"
              y="41.1"
              width="145.8"
              height="118.8"
              rx="14"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="0.6"
            />

            {/* BARAT: Drop-Off Bus Tim (x=-56.5m) + Lorong Lurus Bus-ke-Locker + Suites + Security NW */}
            <rect
              x="50.6"
              y="71.6"
              width="12.2"
              height="43.2"
              rx="2"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="0.7"
            />
            <rect x="57.9" y="80.2" width="2.4" height="10.6" rx="0.8" fill="#334155" />
            <rect
              x="57.9"
              y="95.7"
              width="2.4"
              height="10.6"
              rx="0.8"
              fill="#ffffff"
              stroke="#dc2626"
              strokeWidth="0.7"
            />

            {/* Relokasi Ruang Security & CCTV (Sayap NW: x=-51.5..-42.5, z=-30.5..-23.8) */}
            <rect
              x="63.6"
              y="65.8"
              width="8.1"
              height="6.0"
              rx="1.2"
              data-testid="minimap-svg-security"
              onClick={() => onSelectZone("SECURITY_CENTER")}
              className="cursor-pointer"
              fill={activeZone === "SECURITY_CENTER" ? "#0284c7" : "#bae6fd"}
              stroke="#0369a1"
              strokeWidth="0.9"
            />

            {/* Podium Kompleks Pemain Barat */}
            <rect
              x="63.0"
              y="71.8"
              width="16.4"
              height="42.8"
              rx="1.8"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.0"
            />
            {/* Away Suite BSP (Barat-Utara) */}
            <rect
              x="63.3"
              y="72.2"
              width="15.0"
              height="15.0"
              rx="1.2"
              data-testid="minimap-svg-away-locker"
              onClick={() => onSelectZone("AWAY_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("AWAY_") ? "#dbeafe" : "#f8fafc"}
              stroke={activeZone.startsWith("AWAY_") ? "#2563eb" : "#475569"}
              strokeWidth="0.9"
            />
            {/* Lorong Lurus Bus-ke-Locker (6.8m) + Mix Zone (Barat Tengah) */}
            <rect
              x="63.6"
              y="90.2"
              width="9.0"
              height="6.1"
              rx="0.8"
              data-testid="minimap-svg-tunnel"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fde68a" : "#f5f5f4"}
              stroke="#78716c"
              strokeWidth="0.9"
            />
            <rect
              x="72.6"
              y="87.9"
              width="6.8"
              height="10.6"
              rx="0.8"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fde68a" : "#f5f5f4"}
              stroke="#78716c"
              strokeWidth="0.9"
            />
            {/* Home Suite BTS (Barat-Selatan) */}
            <rect
              x="63.3"
              y="99.3"
              width="15.0"
              height="15.0"
              rx="1.2"
              data-testid="minimap-svg-home-locker"
              onClick={() => onSelectZone("HOME_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("HOME_") ? "#fee2e2" : "#f8fafc"}
              stroke={activeZone.startsWith("HOME_") ? "#dc2626" : "#475569"}
              strokeWidth="0.9"
            />

            {/* TENGAH: MAIN ARENA 68m x 88m (Curved Corners R=8.5m) */}
            <g
              data-testid="minimap-svg-arena"
              onClick={() => onSelectZone("MAIN_ARENA")}
              className="cursor-pointer"
            >
              <rect
                x="79.4"
                y="53.6"
                width="61.2"
                height="79.2"
                rx="7.6"
                fill={activeZone === "MAIN_ARENA" ? "#eff6ff" : "#ffffff"}
                stroke="#0f172a"
                strokeWidth="1.4"
              />
              {/* Ring Grand Concourse 7.8m */}
              <rect
                x="83.0"
                y="57.2"
                width="54.0"
                height="72.0"
                rx="5.5"
                fill="none"
                stroke="#a87c51"
                strokeWidth="0.9"
                strokeDasharray="2.5 1.8"
              />
              {/* Lapangan Futsal FIFA 40m x 20m */}
              <rect x="101" y="75.2" width="18" height="36" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="1.0" />
              <line x1="101" y1="93.2" x2="119" y2="93.2" stroke="#1e3a8a" strokeWidth="0.7" />
              <circle cx="110" cy="93.2" r="3.4" fill="none" stroke="#1e3a8a" strokeWidth="0.7" />
            </g>

            {/* Ramp Pemain Barat (-4.2 deg) */}
            <rect
              x="79.4"
              y="91.3"
              width="17.3"
              height="3.9"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fbbf24" : "#e7e5e4"}
              stroke="#78716c"
              strokeWidth="0.9"
            />

            {/* Commentator Suite Barat (+8.20m, 18m x 4.4m) */}
            <rect
              x="79.9"
              y="85.1"
              width="4.0"
              height="16.2"
              rx="0.8"
              data-testid="minimap-svg-commentator"
              onClick={() => onSelectZone("COMMENTATOR_BOOTH")}
              className="cursor-pointer"
              fill={activeZone === "COMMENTATOR_BOOTH" ? "#dc2626" : "#fee2e2"}
              stroke="#b91c1c"
              strokeWidth="0.8"
            />

            {/* Sky-Lounge VIP Timur (+8.20m, 36m x 9.2m termasuk Balkon Kantilever 3.4m) */}
            <rect
              x="131.8"
              y="77.0"
              width="8.3"
              height="32.4"
              rx="1.5"
              data-testid="minimap-svg-sky-vip"
              onClick={() => onSelectZone("SKY_VIP_RESTO")}
              className="cursor-pointer"
              fill={activeZone === "SKY_VIP_RESTO" ? "#d97706" : "#fef3c7"}
              stroke="#b45309"
              strokeWidth="1.2"
            />

            {/* SELATAN: Atrium Selatan (Z=+44..+54m) & Main Entrance */}
            <rect
              x="86.6"
              y="132.8"
              width="46.8"
              height="9.0"
              rx="1.8"
              data-testid="minimap-svg-lobby"
              onClick={() => onSelectZone("MAIN_LOBBY")}
              className="cursor-pointer"
              fill={activeZone === "MAIN_LOBBY" ? "#b48352" : "#f5ebe0"}
              stroke="#8c6239"
              strokeWidth="1.1"
            />

            {/* 4 Taman Kecil (Pocket Parks) */}
            <rect x="86.8" y="144.3" width="12.2" height="6.8" rx="1.8" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.7" />
            <rect x="121.0" y="144.3" width="12.2" height="6.8" rx="1.8" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.7" />
            <rect x="48.7" y="53.8" width="11.9" height="7.7" rx="1.8" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.7" />
            <rect x="48.7" y="122.2" width="11.9" height="7.7" rx="1.8" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.7" />

            {/* SW: 44-Space Parkiran Motor Beratap Kanopi Lengkung */}
            <rect
              x="48.8"
              y="136.9"
              width="27.9"
              height="14.4"
              rx="2.5"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="0.9"
            />

            {/* TIMUR: 48-Bay Parkiran Mobil + 4 Pulau Pohon Rindang */}
            <rect
              x="146.9"
              y="50.9"
              width="35.6"
              height="84.6"
              rx="3"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#cbd5e1"
              stroke="#475569"
              strokeWidth="0.9"
            />
            <rect x="163.7" y="69.8" width="2.2" height="18.5" rx="0.8" fill="#86efac" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="163.7" y="98.6" width="2.2" height="18.5" rx="0.8" fill="#86efac" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="149.8" y="61.8" width="13.1" height="2.4" rx="0.8" fill="#86efac" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="149.8" y="122.1" width="13.1" height="2.4" rx="0.8" fill="#86efac" stroke="#16a34a" strokeWidth="0.6" />

            {/* Indikator Kamera Real-Time + FOV Cone */}
            <g ref={markerGroupRef} transform="translate(110 196) rotate(180)">
              <path d="M 0 0 L -10 22 L 10 22 Z" fill="rgba(234,88,12,0.3)" />
              <circle cx="0" cy="0" r="3.8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.4" />
            </g>
          </svg>
        </div>

        {/* KANAN: Navigasi Zona V12 Lengkap & Rapi */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            data-testid="zone-nav-main_arena"
            onClick={() => onSelectZone("MAIN_ARENA")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              activeZone === "MAIN_ARENA"
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Arena Utama
          </button>

          <button
            type="button"
            data-testid="zone-nav-sky_vip_resto"
            onClick={() => onSelectZone("SKY_VIP_RESTO")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              activeZone === "SKY_VIP_RESTO"
                ? "bg-[#b45309] text-white shadow-sm"
                : "bg-amber-50/90 text-amber-950 border border-amber-300/90 hover:border-amber-500"
            }`}
          >
            Sky-VIP Bar &amp; Resto
          </button>

          <button
            type="button"
            data-testid="zone-nav-main_lobby"
            onClick={() => onSelectZone("MAIN_LOBBY")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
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
                    ? "bg-[#8c6239] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Main Gate
              </button>
              <button
                type="button"
                data-testid="zone-nav-west_promenade"
                onClick={() => onSelectZone("WEST_PROMENADE")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "WEST_PROMENADE"
                    ? "bg-[#8c6239] text-white"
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
                    ? "bg-[#8c6239] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Booth &amp; Mushola
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-player_tunnel"
            onClick={() => onSelectZone("PLAYER_TUNNEL")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              isPlayerHubActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Gate Pemain Barat
          </button>
          {isPlayerHubActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-ramp_mix"
                onClick={() => onSelectZone("PLAYER_TUNNEL")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "PLAYER_TUNNEL"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Ramp
              </button>
              <button
                type="button"
                data-testid="zone-nav-security_center"
                onClick={() => onSelectZone("SECURITY_CENTER")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "SECURITY_CENTER"
                    ? "bg-[#0284c7] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                CCTV
              </button>
              <button
                type="button"
                data-testid="zone-nav-commentator"
                onClick={() => onSelectZone("COMMENTATOR_BOOTH")}
                className={`rounded-full py-1 text-[9px] font-bold transition cursor-pointer ${
                  activeZone === "COMMENTATOR_BOOTH"
                    ? "bg-[#dc2626] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Skybox
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-team_suites"
            onClick={() => onSelectZone("HOME_LOCKER")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              isSuiteActive
                ? "bg-[#0f172a] text-white shadow-sm"
                : "bg-white/90 text-slate-800 border border-slate-200/90 hover:border-slate-400"
            }`}
          >
            Suite Tim (BTS · BSP)
          </button>
          {isSuiteActive && (
            <div className="grid grid-cols-4 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-home_locker"
                onClick={() => onSelectZone("HOME_LOCKER")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "HOME_LOCKER"
                    ? "bg-[#dc2626] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                BTS
              </button>
              <button
                type="button"
                data-testid="zone-nav-home_gym"
                onClick={() => onSelectZone("HOME_GYM")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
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
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "HOME_SPA"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Sauna
              </button>
              <button
                type="button"
                data-testid="zone-nav-away_locker"
                onClick={() => onSelectZone("AWAY_LOCKER")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone.startsWith("AWAY_")
                    ? "bg-[#2563eb] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                BSP
              </button>
            </div>
          )}

          <button
            type="button"
            data-testid="zone-nav-exterior_campus"
            onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
            className={`w-full rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              activeZone === "EXTERIOR_CAMPUS"
                ? "bg-[#059669] text-white shadow-sm"
                : "bg-emerald-50/85 text-emerald-950 border border-emerald-200/90 hover:border-emerald-400"
            }`}
          >
            Parkir &amp; Taman Luar
          </button>
        </div>
      </div>
    </aside>
  );
}
