"use client";

import React, { useEffect, useMemo } from "react";
import {
  createConcretePbrSet,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";

/**
 * V11-2: WEST MIDFIELD PROFESSIONAL PLAYER WALK-OUT TUNNEL (SLOPED DOWNWARD RAMP +0.85m -> 0.00m)
 * + RELOCATED WEST MATCHDAY MIX ZONE 4-WAY HUB (x = -33.25 .. -26.00, y = +0.85m)!
 * - Konsep Gate Sederhana Beraksen Batu Arena (#d6d3cd) & Kisi Kayu Oak Hangat (#a67b51), nol warna neon/hitam mencolok!
 * - Terletak tepat di tengah Tribun Barat di bawah Commentator Skybox (+6.55m), di antara Bench Home & Bench Away!
 * - Ramp menurun profesional (-4.34°: dari elevasi Mix Zone +0.85m melandai turun ke tepi lapangan y = 0.00m)!
 */
export function ArenaCorridorsMesh({
  activeZone,
  isCutawayOverview = false,
}: {
  isDaylight: boolean;
  activeZone: ArenaZoneId;
  isCutawayOverview?: boolean;
}) {
  const concretePbr = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(true, 5, 2, "wall") : null),
    [],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const playerPortalSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA ARENA  ·  PLAYER ENTRANCE", {
            width: 1024,
            height: 112,
            bg: "#dcd7cf",
            fg: "#292524",
            fontSize: 40,
          })
        : null,
    [],
  );
  const homeHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("HOME  ·  BINTANG TIMUR", {
            width: 768,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 42,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const awayHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("AWAY  ·  BLACK STEEL", {
            width: 768,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 42,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const securityHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("SECURITY, REFEREE & CCTV", {
            width: 820,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 40,
            border: "#94a3b8",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      oakTex?.dispose();
      playerPortalSignTex?.dispose();
      homeHeaderTex?.dispose();
      awayHeaderTex?.dispose();
      securityHeaderTex?.dispose();
    };
  }, [concretePbr, oakTex, playerPortalSignTex, homeHeaderTex, awayHeaderTex, securityHeaderTex]);

  const inTunnelOrMix = activeZone === "PLAYER_TUNNEL";

  // Kisi kayu vertikal sepanjang dinding terowongan menurun (x = -25.6 .. -15.1)
  const ribXs = useMemo(() => {
    const arr: number[] = [];
    for (let x = -25.5; x <= -15.1; x += 0.38) {
      arr.push(Number(x.toFixed(2)));
    }
    return arr;
  }, []);

  // Sudut ramp menurun dari Mix Zone (x=-26.0, y=+0.85m) ke Lapangan (x=-14.8, y=0.00m)
  const rampSlopeZ = -Math.atan2(0.85, 11.2);

  return (
    <group>
      {/* ==================== 1. WEST MIDFIELD SLOPED PLAYER WALK-OUT GATE & TUNNEL (x: -26.0 -> -14.8, y: +0.85 -> 0.00m) ==================== */}
      <group>
        {/* Ramp Beton Batu Halus Anti-Selip Menurun Landai (-4.34°: tinggi +0.85m di Barat -> 0.00m rata lapangan!) */}
        <group position={[-20.4, 0.425, 0]} rotation={[0, 0, rampSlopeZ]}>
          <mesh position={[0, -0.09, 0]} receiveShadow>
            <boxGeometry args={[11.4, 0.18, 4.36]} />
            <meshStandardMaterial color="#d6d3cd" map={concretePbr?.map} roughness={0.68} />
          </mesh>
          {/* Warm 3000K Grazing Cove Light Lembut di Kaki Dinding Kiri & Kanan Ramp (Tidak Mencolok!) */}
          {[-2.04, 2.04].map((zl, li) => (
            <mesh key={`rcove-${li}`} position={[0, 0.02, zl]}>
              <boxGeometry args={[11.1, 0.035, 0.05]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
          {/* Handrail Stainless Steel Kiri & Kanan Mengikuti Kemiringan Ramp Menurun */}
          {[-1.98, 1.98].map((zr, ri) => (
            <mesh key={`rhr-${ri}`} position={[0, 0.96, zr]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 10.6, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
            </mesh>
          ))}
        </group>

        {/* Wedge Beton Pendukung di Bawah Ramp agar 100% Solid Tanpa Rongga */}
        <mesh position={[-23.2, 0.22, 0]}>
          <boxGeometry args={[5.6, 0.44, 4.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>

        {/* Dinding Beton Penutup Kiri & Kanan Terowongan (z = ±2.22, x = -26.0 .. -14.85, y = 0 .. 3.55m) */}
        {[-2.22, 2.22].map((zw, wi) => (
          <mesh key={`ptw-${wi}`} position={[-20.42, 1.78, zw]} receiveShadow>
            <boxGeometry args={[11.2, 3.56, 0.22]} />
            <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.78} />
          </mesh>
        ))}

        {/* Lapisan Kisi Kayu Oak Hangat di Dinding Dalam & Plafon Terowongan (1:1 Mockup Item 2 Panel 3!) */}
        <mesh position={[-20.4, 3.44, 0]}>
          <boxGeometry args={[11.25, 0.14, 4.42]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.54} />
        </mesh>
        {ribXs.map((rx, ri) => (
          <React.Fragment key={`prib-${ri}`}>
            <mesh position={[rx, 1.74, -2.08]}>
              <boxGeometry args={[0.14, 3.38, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
            <mesh position={[rx, 1.74, 2.08]}>
              <boxGeometry args={[0.14, 3.38, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
          </React.Fragment>
        ))}
        {/* Downlights Hangat 3000K Terbenam di Plafon Kayu Terowongan */}
        {[-24.2, -21.6, -19.0, -16.4].map((lx, li) => (
          <mesh key={`ptdl-${li}`} position={[lx, 3.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.11, 12]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
        ))}

        {/* ==================== BINGKAI PORTAL GATE PEMAIN BARAT SEDERHANA (BATU ARENA & KAYU HANGAT DI DEPAN COMMENTATOR!) ==================== */}
        <group position={[-14.84, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          {/* 2 Pilar Batu Arena Pracetak Kiri & Kanan */}
          {[-2.36, 2.36].map((xp, pi) => (
            <mesh key={`ppier-${pi}`} position={[xp, 1.82, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 3.64, 0.42]} />
              <meshStandardMaterial color="#d8d4cc" map={concretePbr?.map} roughness={0.76} />
            </mesh>
          ))}
          {/* Lintel Batu Arena Sederhana Tepat di Bawah Baris 5 (+3.64m) */}
          <mesh position={[0, 3.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.1, 0.36, 0.44]} />
            <meshStandardMaterial color="#d8d4cc" map={concretePbr?.map} roughness={0.76} />
          </mesh>
          {/* Inner Reveal Kisi Kayu Oak Hangat */}
          {[-2.12, 2.12].map((xr, ri) => (
            <mesh key={`prev-${ri}`} position={[xr, 1.66, -0.02]}>
              <boxGeometry args={[0.1, 3.32, 0.38]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 3.27, -0.02]}>
            <boxGeometry args={[4.34, 0.08, 0.38]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.5} />
          </mesh>
          {playerPortalSignTex && (
            <mesh position={[0, 3.48, 0.23]}>
              <planeGeometry args={[3.8, 0.28]} />
              <meshBasicMaterial map={playerPortalSignTex} />
            </mesh>
          )}
        </group>

        {/* Pagar Pengaman Stainless Rapi di Tepi Atas Bukaan Gate Pemain (Melindungi Baris 1-4 Samping!) */}
        {[-2.38, 2.38].map((zg, gi) => (
          <group key={`pnotchr-${gi}`} position={[-17.1, 3.68, zg]}>
            <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 4.5, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            {[-2.1, 0, 2.1].map((xp, pi) => (
              <mesh key={`pnp-${pi}`} position={[xp, 0.2, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.44, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Kanopi Atap Penghubung Terowongan di Antara Dinding Stadion Barat (x=-24.2) & Mix Zone Barat (x=-26.0) */}
        <mesh position={[-25.1, 3.68, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.24, 4.8]} />
          <meshStandardMaterial color="#d6d3cd" map={concretePbr?.map} roughness={0.78} />
        </mesh>
      </group>

      {/* ==================== 2. WEST MATCHDAY MIX ZONE 4-WAY HUB (Dirotasi 90° ke Sisi Barat, Elevasi +0.85m!) ==================== */}
      <group position={[18.2, 0.85, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* Lantai Batu Terrazzo Abu-Hangat Mix Zone + Garis Pandu Kalem Menuju Ramp Pemain */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -47.8]} receiveShadow>
          <planeGeometry args={[12.8, 7.2]} />
          <meshStandardMaterial color="#cfcabe" roughness={0.54} metalness={0.06} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -47.8]}>
          <planeGeometry args={[0.14, 7.2]} />
          <meshBasicMaterial color="#8c7a6b" />
        </mesh>

        {/* Plafon Mix Zone + Warm Cove 3000K (Terbuka saat Cutaway Overview!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 2.82, -47.8]}>
              <boxGeometry args={[13.0, 0.14, 7.4]} />
              <meshStandardMaterial color="#e5e0d8" roughness={0.78} />
            </mesh>
            <mesh position={[0, 2.73, -44.36]}>
              <boxGeometry args={[12.2, 0.05, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 2.73, -51.28]}>
              <boxGeometry args={[12.2, 0.05, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {/* Dinding Timur Mix Zone (z_local = -44.20 -> x_world = -26.00) Mengapit Mulut Ramp Pemain (lebar 4.36m terbuka!) */}
        <mesh position={[-4.3, 1.82, -44.2]} receiveShadow>
          <boxGeometry args={[4.2, 3.64, 0.28]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[4.3, 1.82, -44.2]} receiveShadow>
          <boxGeometry args={[4.2, 3.64, 0.28]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {playerPortalSignTex && (
          <mesh position={[0, 2.68, -44.36]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[4.2, 0.42]} />
            <meshBasicMaterial map={playerPortalSignTex} />
          </mesh>
        )}

        {/* Dinding Barat Mix Zone (z_local = -51.45 -> x_world = -33.25) dengan Pintu ke Security & Referee Center */}
        <mesh position={[-3.7, 1.82, -51.45]} receiveShadow>
          <boxGeometry args={[5.5, 3.64, 0.28]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[3.7, 1.82, -51.45]} receiveShadow>
          <boxGeometry args={[5.5, 3.64, 0.28]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.16, -51.45]}>
          <boxGeometry args={[1.9, 0.96, 0.28]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {[-0.95, 0.95].map((xp, i) => (
          <mesh key={`secf-${i}`} position={[xp, 1.34, -51.45]}>
            <boxGeometry args={[0.1, 2.68, 0.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.5} />
          </mesh>
        ))}
        {securityHeaderTex && (
          <mesh position={[0, 2.96, -51.28]}>
            <planeGeometry args={[2.75, 0.4]} />
            <meshBasicMaterial map={securityHeaderTex} />
          </mesh>
        )}

        {/* Portal Selatan Mix Zone: HOME · BINTANG TIMUR */}
        <mesh position={[-6.4, 1.82, -50.175]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 4.35]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[-6.4, 1.82, -44.9]}>
          <boxGeometry args={[0.26, 3.64, 1.4]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[-6.4, 3.16, -46.8]}>
          <boxGeometry args={[0.26, 0.96, 2.4]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {homeHeaderTex && (
          <mesh position={[-6.24, 2.96, -46.8]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.55, 0.4]} />
            <meshBasicMaterial map={homeHeaderTex} />
          </mesh>
        )}
        {[-48.0, -45.6].map((zp, i) => (
          <mesh key={`hf-${i}`} position={[-6.4, 1.34, zp]}>
            <boxGeometry args={[0.3, 2.68, 0.1]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.5} />
          </mesh>
        ))}

        {/* Portal Utara Mix Zone: AWAY · BLACK STEEL */}
        <mesh position={[6.4, 1.82, -50.175]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 4.35]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[6.4, 1.82, -44.9]}>
          <boxGeometry args={[0.26, 3.64, 1.4]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[6.4, 3.16, -46.8]}>
          <boxGeometry args={[0.26, 0.96, 2.4]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {awayHeaderTex && (
          <mesh position={[6.24, 2.96, -46.8]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[2.55, 0.4]} />
            <meshBasicMaterial map={awayHeaderTex} />
          </mesh>
        )}
        {[-48.0, -45.6].map((zp, i) => (
          <mesh key={`af-${i}`} position={[6.4, 1.34, zp]}>
            <boxGeometry args={[0.3, 2.68, 0.1]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.5} />
          </mesh>
        ))}

        {inTunnelOrMix && (
          <>
            <pointLight position={[0, 2.6, -47.5]} intensity={36} distance={20} color="#fff7ed" />
            <pointLight position={[0, 2.4, -39.0]} intensity={28} distance={18} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
