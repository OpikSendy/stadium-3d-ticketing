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

// Proyeksi linier 1:1 Kampus V11 (X: -64..+64m, Z: -46..+62m) -> SVG 220x208
function worldToSvg(x: number, z: number): { sx: number; sy: number } {
  const sx = 10 + ((x - -64.0) / 128.0) * 200;
  const sy = 8 + ((z - -46.0) / 108.0) * 192;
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
          Peta Kampus &amp; Stadion V11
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
        {/* KIRI: Master Site Plan CAD Interaktif V11 (1:1 Master Blueprint!) */}
        <div className="rounded-2xl bg-slate-50/95 border border-slate-200/90 p-1.5 overflow-hidden">
          <svg viewBox="0 0 220 208" className="w-full h-[168px] block select-none">
            {/* Jalan Raya Ring Road Mengelilingi Kampus */}
            <rect
              x="6"
              y="6"
              width="208"
              height="196"
              rx="10"
              data-testid="minimap-svg-exterior"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill={activeZone === "EXTERIOR_CAMPUS" ? "#e2e8f0" : "#f1f5f9"}
              stroke="#64748b"
              strokeWidth="1.2"
            />
            <rect
              x="12"
              y="12"
              width="196"
              height="184"
              rx="6"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="0.9"
              strokeDasharray="3 2"
            />

            {/* BARAT: Drop-Off Bus Tim + Kompleks Pemain Barat (Away Utara, Mix/CCTV Tengah, Home Selatan) */}
            <rect
              x="15"
              y="42"
              width="22"
              height="92"
              rx="3"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#cbd5e1"
              stroke="#64748b"
              strokeWidth="0.9"
            />
            {/* 2 Bus Tim di Barat */}
            <rect x="28" y="55" width="6" height="22" rx="1" fill="#334155" />
            <rect x="28" y="99" width="6" height="22" rx="1" fill="#ffffff" stroke="#dc2626" strokeWidth="0.8" />

            {/* Podium Kompleks Pemain Barat */}
            <rect x="42" y="45" width="28" height="86" rx="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.2" />
            {/* Away Suite BSP (Utara Barat) */}
            <rect
              x="44"
              y="47"
              width="24"
              height="27"
              rx="1.5"
              data-testid="minimap-svg-away-locker"
              onClick={() => onSelectZone("AWAY_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("AWAY_") ? "#dbeafe" : "#f8fafc"}
              stroke={activeZone.startsWith("AWAY_") ? "#2563eb" : "#475569"}
              strokeWidth="1.0"
            />
            {/* Security CCTV + Mix Zone (Tengah Barat) */}
            <rect
              x="44"
              y="76"
              width="11"
              height="24"
              rx="1.5"
              data-testid="minimap-svg-security"
              onClick={() => onSelectZone("SECURITY_CENTER")}
              className="cursor-pointer"
              fill={activeZone === "SECURITY_CENTER" ? "#bae6fd" : "#e2e8f0"}
              stroke="#475569"
              strokeWidth="0.9"
            />
            <rect
              x="56"
              y="76"
              width="12"
              height="24"
              rx="1.5"
              data-testid="minimap-svg-tunnel"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fde68a" : "#f5f5f4"}
              stroke="#78716c"
              strokeWidth="1.0"
            />
            {/* Home Suite BTS (Selatan Barat) */}
            <rect
              x="44"
              y="102"
              width="24"
              height="27"
              rx="1.5"
              data-testid="minimap-svg-home-locker"
              onClick={() => onSelectZone("HOME_LOCKER")}
              className="cursor-pointer"
              fill={activeZone.startsWith("HOME_") ? "#fee2e2" : "#f8fafc"}
              stroke={activeZone.startsWith("HOME_") ? "#dc2626" : "#475569"}
              strokeWidth="1.0"
            />

            {/* TENGAH: MAIN ARENA BOWL + NATURAL CONCOURSE KELILING */}
            <g
              data-testid="minimap-svg-arena"
              onClick={() => onSelectZone("MAIN_ARENA")}
              className="cursor-pointer"
            >
              <rect
                x="72"
                y="28"
                width="76"
                height="120"
                rx="12"
                fill={activeZone === "MAIN_ARENA" ? "#eff6ff" : "#ffffff"}
                stroke="#0f172a"
                strokeWidth="1.5"
              />
              {/* Ring Lorong Utama Natural */}
              <rect
                x="76"
                y="32"
                width="68"
                height="112"
                rx="8"
                fill="none"
                stroke="#a87c51"
                strokeWidth="1.0"
                strokeDasharray="3 2"
              />
              {/* Lapangan Futsal FIFA */}
              <rect x="88" y="48" width="44" height="80" fill="#dbeafe" stroke="#1e3a8a" strokeWidth="1.1" />
              <line x1="88" y1="88" x2="132" y2="88" stroke="#1e3a8a" strokeWidth="0.8" />
              <circle cx="110" cy="88" r="7" fill="none" stroke="#1e3a8a" strokeWidth="0.8" />
            </g>

            {/* Ramp Gate Pemain Barat Menurun (Tembus ke Tengah Lapangan!) */}
            <rect
              x="68"
              y="83"
              width="20"
              height="10"
              onClick={() => onSelectZone("PLAYER_TUNNEL")}
              className="cursor-pointer"
              fill={activeZone === "PLAYER_TUNNEL" ? "#fbbf24" : "#e7e5e4"}
              stroke="#78716c"
              strokeWidth="1.1"
            />

            {/* Commentator Skybox Barat (+6.55m) */}
            <rect
              x="73"
              y="69"
              width="6"
              height="12"
              rx="1"
              data-testid="minimap-svg-commentator"
              onClick={() => onSelectZone("COMMENTATOR_BOOTH")}
              className="cursor-pointer"
              fill={activeZone === "COMMENTATOR_BOOTH" ? "#dc2626" : "#fee2e2"}
              stroke="#b91c1c"
              strokeWidth="0.9"
            />

            {/* TIMUR ATAS TRIBUN (+6.55m): ELEVATED AC SKY-LOUNGE VIP BAR & RESTO + BALKON! */}
            <rect
              x="139"
              y="66"
              width="13"
              height="44"
              rx="2"
              data-testid="minimap-svg-sky-vip"
              onClick={() => onSelectZone("SKY_VIP_RESTO")}
              className="cursor-pointer"
              fill={activeZone === "SKY_VIP_RESTO" ? "#d97706" : "#fef3c7"}
              stroke="#b45309"
              strokeWidth="1.35"
            />

            {/* SELATAN: Main Entrance Kayu & Atrium + 2 Taman Kecil + Parkir Motor Beratap */}
            <rect
              x="80"
              y="148"
              width="60"
              height="14"
              rx="2.5"
              data-testid="minimap-svg-lobby"
              onClick={() => onSelectZone("MAIN_LOBBY")}
              className="cursor-pointer"
              fill={activeZone === "MAIN_LOBBY" ? "#b48352" : "#f5ebe0"}
              stroke="#8c6239"
              strokeWidth="1.2"
            />
            {/* 2 Taman Kecil Selatan */}
            <rect x="74" y="166" width="24" height="16" rx="2.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.9" />
            <rect x="122" y="166" width="24" height="16" rx="2.5" fill="#bbf7d0" stroke="#16a34a" strokeWidth="0.9" />
            {/* Parkiran Motor Beratap SW */}
            <rect
              x="16"
              y="162"
              width="50"
              height="24"
              rx="3"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#e0f2fe"
              stroke="#0284c7"
              strokeWidth="1.0"
            />

            {/* TIMUR: Parkiran Mobil Luas + Pulau Pohon Rindang */}
            <rect
              x="156"
              y="22"
              width="46"
              height="164"
              rx="4"
              onClick={() => onSelectZone("EXTERIOR_CAMPUS")}
              className="cursor-pointer"
              fill="#cbd5e1"
              stroke="#475569"
              strokeWidth="1.0"
            />
            <rect x="176" y="38" width="6" height="44" rx="2" fill="#86efac" stroke="#16a34a" strokeWidth="0.7" />
            <rect x="176" y="102" width="6" height="48" rx="2" fill="#86efac" stroke="#16a34a" strokeWidth="0.7" />

            {/* Indikator Kamera Real-Time + FOV Cone */}
            <g ref={markerGroupRef} transform="translate(110 176) rotate(180)">
              <path d="M 0 0 L -11 26 L 11 26 Z" fill="rgba(234,88,12,0.3)" />
              <circle cx="0" cy="0" r="4.0" fill="#ea580c" stroke="#ffffff" strokeWidth="1.5" />
            </g>
          </svg>
        </div>

        {/* KANAN: Navigasi Zona V11 Lengkap & Rapi */}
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
