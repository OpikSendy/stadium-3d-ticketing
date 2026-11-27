"use client";

import React, { useEffect, useRef, useState } from "react";
import { Map as MapIcon, Minus } from "lucide-react";
import {
  ArenaZoneId,
  CameraTelemetry,
  isExteriorZone,
} from "./ArenaCollisionBounds";

interface ArenaMiniMapProps {
  activeZone: ArenaZoneId;
  onSelectZone: (zone: ArenaZoneId) => void;
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  hidden?: boolean;
}

// Proyeksi isotropik 1:1 Kampus V15 (X: -102..+112m, Z: -82..+136m) -> SVG 220x218
function worldToSvg(x: number, z: number): { sx: number; sy: number } {
  const sx = 106 + x * 0.84;
  const sy = 90 + (z - 16) * 0.84;
  return {
    sx: Math.max(8, Math.min(212, sx)),
    sy: Math.max(8, Math.min(210, sy)),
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
    activeZone === "UNDERSTAND_CORRIDOR" ||
    activeZone === "MUSHOLA_PAVILION" ||
    activeZone === "FNB_PAVILION";
  const isPlayerHubActive =
    activeZone === "PLAYER_TUNNEL" ||
    activeZone === "SECURITY_CENTER" ||
    activeZone === "COMMENTATOR_BOOTH";
  const isExtActive = isExteriorZone(activeZone);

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
      className="fixed bottom-5 left-4 z-20 hidden lg:block w-[372px] rounded-[20px] bg-white/88 backdrop-blur-xl border border-white/95 p-3.5 shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
    >
      <div className="flex items-center justify-between mb-2.5 px-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-900">
          Peta Kampus &amp; Stadion V15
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

      <div className="grid grid-cols-[154px_1fr] gap-3 items-center">
        {/* KIRI: Master Site Plan CAD Interaktif V15 */}
        <div className="rounded-2xl bg-slate-50/95 border border-slate-200/90 p-1.5 overflow-hidden">
          <svg viewBox="0 0 220 218" className="w-full h-[176px] block select-none">
            {/* Latar Tapak Hijau Luar */}
            <rect
              x="6"
              y="6"
              width="208"
              height="206"
              rx="10"
              data-testid="minimap-svg-exterior"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill={isExtActive ? "#dcfce7" : "#f1f5f9"}
              stroke="#cbd5e1"
              strokeWidth="0.8"
            />

            {/* Jalan Raya Arteri 4-Lajur */}
            <rect x="6" y="170.7" width="208" height="13.4" fill="#334155" />
            <line x1="6" y1="177.4" x2="214" y2="177.4" stroke="#facc15" strokeWidth="0.9" />
            {/* Main Boulevard Selatan */}
            <rect
              x="101.6"
              y="142.0"
              width="8.8"
              height="29.0"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#475569"
            />
            <line x1="106" y1="143" x2="106" y2="170" stroke="#f8fafc" strokeWidth="0.6" strokeDasharray="2 2" />

            {/* Pagar Perimeter & Portal Gerbang Utama Selatan */}
            <rect
              x="33.8"
              y="20.3"
              width="152.9"
              height="128.5"
              rx="6"
              fill="none"
              stroke="#475569"
              strokeWidth="1.2"
              strokeDasharray="3 1.5"
            />
            <rect
              x="97.5"
              y="147.2"
              width="17.0"
              height="3.4"
              rx="1"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#059669"
            />

            {/* Ring Road 2-Lajur Ber-Fillet */}
            <rect
              x="42.2"
              y="27.8"
              width="136.1"
              height="110.9"
              rx="17"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="none"
              stroke="#475569"
              strokeWidth="7"
            />
            <rect
              x="42.2"
              y="27.8"
              width="136.1"
              height="110.9"
              rx="17"
              fill="none"
              stroke="#f8fafc"
              strokeWidth="0.6"
              strokeDasharray="2.5 2.2"
            />
            <rect
              x="45.8"
              y="31.4"
              width="128.9"
              height="103.7"
              rx="12"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="0.5"
            />

            {/* South Collector Road P1 (X = +68.0 -> sx = 163.1) */}
            <rect x="159.9" y="116.0" width="6.4" height="19.5" fill="#475569" />

            {/* BARAT: Drop-Off Bus Tim + Dual Gatehouse */}
            <rect
              x="50.6"
              y="54.3"
              width="11.4"
              height="44.5"
              rx="1.8"
              onClick={() => onSelectZone("EXTERIOR_BUS_BAY")}
              className="cursor-pointer"
              fill={activeZone === "EXTERIOR_BUS_BAY" ? "#fecaca" : "#cbd5e1"}
              stroke="#64748b"
              strokeWidth="0.7"
            />
            <rect x="46.2" y="55.5" width="4.5" height="3.2" rx="0.6" fill="#0f172a" />
            <rect x="46.2" y="94.2" width="4.5" height="3.2" rx="0.6" fill="#0f172a" />
            <rect x="57.4" y="64.4" width="2.2" height="9.8" rx="0.7" fill="#334155" />
            <rect x="57.4" y="78.8" width="2.2" height="9.8" rx="0.7" fill="#ffffff" stroke="#dc2626" strokeWidth="0.6" />

            {/* NW Security & CCTV */}
            <rect
              x="62.7"
              y="50.9"
              width="7.6"
              height="5.6"
              rx="1"
              data-testid="minimap-svg-security"
              onClick={() => onSelectZone("SECURITY_CENTER")}
              className="cursor-pointer"
              fill={activeZone === "SECURITY_CENTER" ? "#0284c7" : "#bae6fd"}
              stroke="#0369a1"
              strokeWidth="0.8"
            />

            {/* Podium BOH Barat */}
            <rect x="61.9" y="56.3" width="15.5" height="40.5" rx="1.6" fill="#ffffff" stroke="#0f172a" strokeWidth="0.9" />
            <rect
              x="62.2"
              y="56.7"
              width="14.2"
              height="14.2"
              rx="1"
              data-testid="minimap-svg-away-locker"
              onClick={() => onSelectZone("AWAY_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("AWAY_") ? "#dbeafe" : "#f8fafc"}
              stroke={activeZone.startsWith("AWAY_") ? "#2563eb" : "#475569"}
              strokeWidth="0.8"
            />
            <rect
              x="62.5"
              y="73.7"
              width="9.3"
              height="5.7"
              rx="0.7"
              data-testid="minimap-svg-tunnel"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fde68a" : "#f5f5f4"}
              stroke="#78716c"
              strokeWidth="0.8"
            />
            <rect
              x="71.8"
              y="71.5"
              width="5.6"
              height="10.0"
              rx="0.7"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fde68a" : "#f5f5f4"}
              stroke="#78716c"
              strokeWidth="0.8"
            />
            <rect
              x="62.2"
              y="82.2"
              width="14.2"
              height="14.2"
              rx="1"
              data-testid="minimap-svg-home-locker"
              onClick={() => onSelectZone("HOME_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("HOME_") ? "#fee2e2" : "#f8fafc"}
              stroke={activeZone.startsWith("HOME_") ? "#dc2626" : "#475569"}
              strokeWidth="0.8"
            />

            {/* V15: Paviliun Mushola Mandiri (Barat-Daya) + Lorong Kaca */}
            <rect
              x="72.8"
              y="102.2"
              width="4.7"
              height="3.4"
              onClick={() => onSelectZone("MUSHOLA_PAVILION")}
              className="cursor-pointer"
              fill="#a7f3d0"
              stroke="#059669"
              strokeWidth="0.6"
            />
            <rect
              x="61.9"
              y="100.9"
              width="10.9"
              height="12.6"
              rx="1.4"
              data-testid="minimap-svg-mushola"
              onClick={() => onSelectZone("MUSHOLA_PAVILION")}
              className="cursor-pointer"
              fill={activeZone === "MUSHOLA_PAVILION" ? "#059669" : "#d1fae5"}
              stroke="#047857"
              strokeWidth="0.9"
            />

            {/* TENGAH: MAIN ARENA 68m x 88m + 4 Sudut 45° + 2 Lift Core Gate C/D */}
            <g data-testid="minimap-svg-arena" onClick={() => onSelectZone("MAIN_ARENA")} className="cursor-pointer">
              <rect
                x="77.4"
                y="39.6"
                width="57.2"
                height="73.9"
                rx="7"
                fill={activeZone === "MAIN_ARENA" ? "#eff6ff" : "#ffffff"}
                stroke="#0f172a"
                strokeWidth="1.3"
              />
              <rect
                x="80.8"
                y="43.0"
                width="50.4"
                height="67.2"
                rx="5"
                fill="none"
                stroke="#a87c51"
                strokeWidth="0.8"
                strokeDasharray="2.2 1.6"
              />
              <rect x="97.6" y="59.8" width="16.8" height="33.6" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="0.9" />
              <line x1="97.6" y1="76.6" x2="114.4" y2="76.6" stroke="#1e3a8a" strokeWidth="0.7" />
              <circle cx="106" cy="76.6" r="3.1" fill="none" stroke="#1e3a8a" strokeWidth="0.7" />
              {/* 2 Marker Lift Panoramik di Core Gate C & D */}
              <rect x="86.5" y="103.6" width="2.2" height="2.2" fill="#059669" />
              <rect x="123.3" y="103.6" width="2.2" height="2.2" fill="#059669" />
            </g>

            {/* Ramp Pemain, Commentator & Sky-VIP */}
            <rect x="77.4" y="74.8" width="16.2" height="3.6" onClick={() => onSelectZone("PLAYER_TUNNEL")} className="cursor-pointer" fill={activeZone === "PLAYER_TUNNEL" ? "#fbbf24" : "#e7e5e4"} stroke="#78716c" strokeWidth="0.8" />
            <rect x="77.9" y="69.0" width="3.7" height="15.1" rx="0.7" data-testid="minimap-svg-commentator" onClick={() => onSelectZone("COMMENTATOR_BOOTH")} className="cursor-pointer" fill={activeZone === "COMMENTATOR_BOOTH" ? "#dc2626" : "#fee2e2"} stroke="#b91c1c" strokeWidth="0.7" />
            <rect x="126.4" y="61.5" width="7.7" height="30.2" rx="1.3" data-testid="minimap-svg-sky-vip" onClick={() => onSelectZone("SKY_VIP_RESTO")} className="cursor-pointer" fill={activeZone === "SKY_VIP_RESTO" ? "#d97706" : "#fef3c7"} stroke="#b45309" strokeWidth="1.1" />

            {/* SELATAN: Atrium Selatan */}
            <rect
              x="84.2"
              y="113.5"
              width="43.7"
              height="8.4"
              rx="1.6"
              data-testid="minimap-svg-lobby"
              onClick={() => onSelectZone("MAIN_LOBBY")}
              className="cursor-pointer"
              fill={activeZone === "MAIN_LOBBY" ? "#b48352" : "#f5ebe0"}
              stroke="#8c6239"
              strokeWidth="1.0"
            />

            {/* V15: Garuda Food & Coffee Hall 30x20m (Tenggara) + Lorong Kaca */}
            <rect
              x="127.8"
              y="117.0"
              width="4.3"
              height="3.4"
              onClick={() => onSelectZone("FNB_PAVILION")}
              className="cursor-pointer"
              fill="#fde68a"
              stroke="#d97706"
              strokeWidth="0.6"
            />
            <rect
              x="132.0"
              y="117.0"
              width="25.2"
              height="16.8"
              rx="1.6"
              data-testid="minimap-svg-fnb"
              onClick={() => onSelectZone("FNB_PAVILION")}
              className="cursor-pointer"
              fill={activeZone === "FNB_PAVILION" ? "#d97706" : "#fef3c7"}
              stroke="#b45309"
              strokeWidth="0.9"
            />

            {/* Walking Spines */}
            <rect x="103.5" y="31.0" width="5.0" height="8.6" fill="#fde68a" opacity="0.85" />
            <rect x="134.6" y="75.0" width="40.5" height="3.2" fill="#fde68a" opacity="0.85" />
            <rect x="45.8" y="75.0" width="5.0" height="3.2" fill="#fde68a" opacity="0.85" />

            {/* Pocket Parks */}
            <rect x="84.3" y="124.2" width="11.4" height="6.4" rx="1.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="116.3" y="124.2" width="11.4" height="6.4" rx="1.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="48.8" y="39.8" width="11.1" height="7.2" rx="1.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.6" />
            <rect x="48.8" y="103.6" width="11.1" height="7.2" rx="1.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.6" />

            {/* SW: Parkir Motor P2 */}
            <rect
              x="51.4"
              y="117.7"
              width="23.5"
              height="11.8"
              rx="2.0"
              onClick={() => onSelectZone("EXTERIOR_MOTO_PARK")}
              className="cursor-pointer"
              fill={activeZone === "EXTERIOR_MOTO_PARK" ? "#bae6fd" : "#e0f2fe"}
              stroke="#0284c7"
              strokeWidth="0.9"
            />

            {/* TIMUR: Parkir Mobil P1 */}
            <rect
              x="140.4"
              y="37.1"
              width="33.3"
              height="79.0"
              rx="2.6"
              onClick={() => onSelectZone("EXTERIOR_CAR_PARK")}
              className="cursor-pointer"
              fill={activeZone === "EXTERIOR_CAR_PARK" ? "#bae6fd" : "#cbd5e1"}
              stroke="#475569"
              strokeWidth="0.9"
            />
            <rect x="156.1" y="54.7" width="2.0" height="17.2" rx="0.7" fill="#86efac" stroke="#16a34a" strokeWidth="0.5" />
            <rect x="156.1" y="81.6" width="2.0" height="17.2" rx="0.7" fill="#86efac" stroke="#16a34a" strokeWidth="0.5" />
            <rect x="143.2" y="47.2" width="12.2" height="2.2" rx="0.7" fill="#86efac" stroke="#16a34a" strokeWidth="0.5" />
            <rect x="143.2" y="103.5" width="12.2" height="2.2" rx="0.7" fill="#86efac" stroke="#16a34a" strokeWidth="0.5" />

            {/* Indikator Kamera Real-Time + FOV Cone */}
            <g ref={markerGroupRef} transform="translate(106 184) rotate(180)">
              <path d="M 0 0 L -10 22 L 10 22 Z" fill="rgba(234,88,12,0.3)" />
              <circle cx="0" cy="0" r="3.8" fill="#ea580c" stroke="#ffffff" strokeWidth="1.4" />
            </g>
          </svg>
        </div>

        {/* KANAN: Navigasi Zona V15 Rapi & Terstruktur */}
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
            Lobby, Lorong &amp; Paviliun
          </button>
          {isLobbyActive && (
            <div className="grid grid-cols-3 gap-1 px-0.5">
              <button
                type="button"
                data-testid="zone-nav-lobby_desk"
                onClick={() => onSelectZone("MAIN_LOBBY")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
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
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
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
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "UNDERSTAND_CORRIDOR"
                    ? "bg-[#8c6239] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Lorong T
              </button>
              <button
                type="button"
                data-testid="zone-nav-mushola"
                onClick={() => onSelectZone("MUSHOLA_PAVILION")}
                className={`col-span-1 rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "MUSHOLA_PAVILION"
                    ? "bg-[#059669] text-white"
                    : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                Mushola
              </button>
              <button
                type="button"
                data-testid="zone-nav-fnb"
                onClick={() => onSelectZone("FNB_PAVILION")}
                className={`col-span-2 rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "FNB_PAVILION"
                    ? "bg-[#d97706] text-white"
                    : "bg-amber-50 text-amber-950 hover:bg-amber-100"
                }`}
              >
                Food &amp; Coffee Hall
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
              isExtActive
                ? "bg-[#059669] text-white shadow-sm"
                : "bg-emerald-50/85 text-emerald-950 border border-emerald-200/90 hover:border-emerald-400"
            }`}
          >
            Parkir &amp; Taman Luar
          </button>
          {isExtActive && (
            <div className="grid grid-cols-4 gap-1 px-0.5">
              <button
                type="button"
                onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "EXTERIOR_CAMPUS"
                    ? "bg-[#059669] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Gerbang
              </button>
              <button
                type="button"
                onClick={() => onSelectZone("EXTERIOR_CAR_PARK")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "EXTERIOR_CAR_PARK"
                    ? "bg-[#0284c7] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Mobil P1
              </button>
              <button
                type="button"
                onClick={() => onSelectZone("EXTERIOR_MOTO_PARK")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "EXTERIOR_MOTO_PARK"
                    ? "bg-[#d97706] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Motor P2
              </button>
              <button
                type="button"
                onClick={() => onSelectZone("EXTERIOR_BUS_BAY")}
                className={`rounded-full py-1 text-[8.5px] font-bold transition cursor-pointer ${
                  activeZone === "EXTERIOR_BUS_BAY"
                    ? "bg-[#dc2626] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Bus Tim
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}