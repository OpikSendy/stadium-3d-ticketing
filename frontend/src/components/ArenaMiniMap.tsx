"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compass, Map as MapIcon, Minus } from "lucide-react";
import type { ArenaZoneId, CameraTelemetry } from "./ArenaCollisionBounds";

interface ArenaMiniMapProps {
  activeZone: ArenaZoneId;
  onSelectZone: (zone: ArenaZoneId) => void;
  cameraTelemetryRef: React.MutableRefObject<CameraTelemetry>;
  hidden?: boolean;
}

// Proyeksi linier koordinat dunia nyata 3D (X: -38..+24m, Z: -45..+35m) ke kanvas SVG 320x200
function worldToSvg(x: number, z: number): { sx: number; sy: number } {
  const sx = 12 + ((x - -38) / (24 - -38)) * 296;
  const sy = 10 + ((z - -45) / (35 - -45)) * 180;
  return {
    sx: Math.max(10, Math.min(310, sx)),
    sy: Math.max(8, Math.min(192, sy)),
  };
}

const ZONE_BUTTONS: Array<{ id: ArenaZoneId; label: string }> = [
  { id: "MAIN_ARENA", label: "Arena Utama" },
  { id: "PLAYER_TUNNEL", label: "Lorong Pemain" },
  { id: "LOCKER_MEETING", label: "Locker & Meeting" },
  { id: "SHOWER_SAUNA", label: "Shower & Sauna" },
];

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
        // Konversi arah pandang world (sin(yaw), cos(yaw)) ke sudut derajat SVG (0° = +Y / Selatan)
        const deg = (-t.yawRad * 180) / Math.PI;
        el.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${deg.toFixed(1)})`);
      }
      rafId = window.requestAnimationFrame(updateMarker);
    };

    rafId = window.requestAnimationFrame(updateMarker);
    return () => window.cancelAnimationFrame(rafId);
  }, [expanded, hidden, cameraTelemetryRef]);

  if (hidden) return null;

  if (!expanded) {
    return (
      <aside className="fixed bottom-5 left-4 z-20" data-testid="arena-minimap-collapsed">
        <button
          type="button"
          data-testid="btn-expand-minimap"
          onClick={() => setExpanded(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-900/15 hover:border-[#059669] px-3.5 py-2 text-xs font-extrabold text-slate-900 shadow-[0_10px_28px_rgba(15,23,42,0.16)] transition cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-[#059669]" />
          <MapIcon className="w-3.5 h-3.5 text-[#059669]" />
          <span>Peta Kompleks</span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      data-testid="arena-minimap"
      className="fixed bottom-5 left-4 z-20 hidden lg:block w-[306px] rounded-2xl bg-white/95 backdrop-blur-md border border-slate-900/15 p-2.5 shadow-[0_16px_40px_rgba(15,23,42,0.18)]"
    >
      <div className="flex items-center justify-between mb-2 px-0.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#059669]" />
          <span className="font-display text-sm font-extrabold uppercase tracking-wide text-slate-900">
            Peta Kompleks Arena
          </span>
        </div>
        <button
          type="button"
          data-testid="btn-collapse-minimap"
          onClick={() => setExpanded(false)}
          className="inline-flex items-center gap-1 rounded-full bg-slate-100 hover:bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600 transition cursor-pointer"
        >
          <span>Perkecil</span>
          <Minus className="w-3 h-3" />
        </button>
      </div>

      {/* Sketsa Blueprint SVG Interaktif (Skala Presisi 1:1 dengan Koordinat 3D) */}
      <div className="rounded-xl bg-[#0b1324] border border-slate-700/80 p-1.5 overflow-hidden">
        <svg viewBox="0 0 320 200" className="w-full h-[148px] block select-none">
          {/* Grid tipis blueprint */}
          <defs>
            <pattern id="mmGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.10)" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="320" height="200" fill="url(#mmGrid)" />

          {/* Garis Koridor Penghubung BOH -> Lorong Pemain */}
          <path
            d="M 48 52 L 48 25 L 182 25"
            fill="none"
            stroke="#10b981"
            strokeWidth="5"
            strokeOpacity="0.26"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 48 52 L 48 25 L 182 25"
            fill="none"
            stroke="#34d399"
            strokeWidth="1.2"
            strokeDasharray="3,3"
          />

          {/* ZONA E: SHOWER & SAUNA (x: -36.5..-24.5, z: -26..-16) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="minimap-svg-sauna"
            onClick={() => onSelectZone("SHOWER_SAUNA")}
            className="cursor-pointer"
          >
            <rect
              x="16"
              y="52"
              width="62"
              height="30"
              rx="4"
              fill={activeZone === "SHOWER_SAUNA" ? "#92400e" : "#451a03"}
              stroke={activeZone === "SHOWER_SAUNA" ? "#fbbf24" : "#b45309"}
              strokeWidth={activeZone === "SHOWER_SAUNA" ? "2" : "1.2"}
            />
            <text x="47" y="65" fill="#fef3c7" fontSize="7.5" fontWeight="800" textAnchor="middle">
              SHOWER &amp;
            </text>
            <text x="47" y="75" fill="#fde68a" fontSize="7.5" fontWeight="800" textAnchor="middle">
              SAUNA CEDAR
            </text>
          </g>

          {/* ZONA D: LOCKER & MEETING ROOM (x: -36.5..-24.5, z: -15.5..-2.5) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="minimap-svg-locker"
            onClick={() => onSelectZone("LOCKER_MEETING")}
            className="cursor-pointer"
          >
            <rect
              x="16"
              y="88"
              width="62"
              height="40"
              rx="4"
              fill={activeZone === "LOCKER_MEETING" ? "#065f46" : "#064e3b"}
              stroke={activeZone === "LOCKER_MEETING" ? "#34d399" : "#059669"}
              strokeWidth={activeZone === "LOCKER_MEETING" ? "2" : "1.2"}
            />
            <text x="47" y="106" fill="#d1fae5" fontSize="7.5" fontWeight="800" textAnchor="middle">
              LOCKER HOME
            </text>
            <text x="47" y="117" fill="#a7f3d0" fontSize="7" fontWeight="700" textAnchor="middle">
              &amp; MEETING 75&quot;
            </text>
          </g>

          {/* Away Locker Reference Box */}
          <rect x="16" y="134" width="62" height="32" rx="4" fill="#172554" stroke="#3b82f6" strokeWidth="1" opacity="0.72" />
          <text x="47" y="153" fill="#bfdbfe" fontSize="7" fontWeight="700" textAnchor="middle">
            LOCKER AWAY
          </text>

          {/* ZONA C: LORONG PEMAIN GARUDA ARENA + VIP LOUNGE (x: -2.5..+8.8, z: -44..-25.2) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="minimap-svg-tunnel"
            onClick={() => onSelectZone("PLAYER_TUNNEL")}
            className="cursor-pointer"
          >
            <rect
              x="182"
              y="11"
              width="24"
              height="45"
              rx="3"
              fill={activeZone === "PLAYER_TUNNEL" ? "#065f46" : "#0f2922"}
              stroke={activeZone === "PLAYER_TUNNEL" ? "#34d399" : "#10b981"}
              strokeWidth={activeZone === "PLAYER_TUNNEL" ? "2" : "1.2"}
            />
            <rect
              x="208"
              y="11"
              width="28"
              height="26"
              rx="3"
              fill="#422006"
              fillOpacity="0.65"
              stroke="#d97706"
              strokeWidth="0.9"
            />
            <text x="222" y="26" fill="#fde68a" fontSize="6.2" fontWeight="800" textAnchor="middle">
              VIP
            </text>
            <text x="194" y="26" fill="#a7f3d0" fontSize="6.5" fontWeight="800" textAnchor="middle">
              TUNNEL
            </text>
          </g>

          {/* ZONA A & B: MAIN ARENA BUILDING (x: -23..+23, z: -33.5..+33.5) */}
          <g
            role="button"
            tabIndex={0}
            data-testid="minimap-svg-arena"
            onClick={() => onSelectZone("MAIN_ARENA")}
            className="cursor-pointer"
          >
            <rect
              x="86"
              y="36"
              width="216"
              height="152"
              rx="8"
              fill="#162238"
              stroke={activeZone === "MAIN_ARENA" ? "#38bdf8" : "#94a3b8"}
              strokeWidth={activeZone === "MAIN_ARENA" ? "2" : "1.3"}
            />
            {/* 4 Tribun +1.70m */}
            <rect x="93" y="56" width="24" height="106" rx="3" fill="#1e40af" opacity="0.72" />
            <rect x="271" y="56" width="24" height="106" rx="3" fill="#1e40af" opacity="0.72" />
            <rect x="122" y="42" width="58" height="18" rx="3" fill="#1e40af" opacity="0.72" />
            <rect x="208" y="42" width="58" height="18" rx="3" fill="#1e40af" opacity="0.72" />
            <rect x="122" y="164" width="144" height="18" rx="3" fill="#1e40af" opacity="0.72" />
            {/* Lapangan FIFA Biru */}
            <rect x="146" y="66" width="96" height="90" rx="2" fill="#2563eb" stroke="#ffffff" strokeWidth="1.2" />
            <line x1="146" y1="111" x2="242" y2="111" stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="194" cy="111" r="11" fill="none" stroke="#ffffff" strokeWidth="0.9" />
            {/* Bench Dugouts Barat */}
            <rect x="128" y="78" width="7" height="22" rx="1.5" fill="#10b981" />
            <rect x="128" y="122" width="7" height="22" rx="1.5" fill="#64748b" />
          </g>

          {/* Indikator Kamera Real-Time + FOV Cone (Update via RAF DOM Ref, 0 React re-render!) */}
          <g ref={markerGroupRef} transform="translate(212 178) rotate(180)">
            <path d="M 0 0 L -14 34 L 14 34 Z" fill="rgba(234,88,12,0.38)" />
            <circle cx="0" cy="0" r="4.2" fill="#ea580c" stroke="#ffffff" strokeWidth="1.6" />
          </g>
        </svg>
      </div>

      {/* 4 Pill Navigasi Langsung Antar Zona (Tanpa Mode Toggle Kaku!) */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {ZONE_BUTTONS.map((z) => {
          const isCurrent = activeZone === z.id;
          return (
            <button
              key={z.id}
              type="button"
              data-testid={`zone-nav-${z.id.toLowerCase()}`}
              onClick={() => onSelectZone(z.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                isCurrent
                  ? "border-[#059669] bg-emerald-50 text-[#065f46]"
                  : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-400 hover:bg-white"
              }`}
            >
              {isCurrent && <Compass className="w-3 h-3 text-[#059669] shrink-0" />}
              <span className="truncate">{z.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
