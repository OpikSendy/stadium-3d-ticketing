"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBrushedHeaderTexture,
  createConcretePbrSet,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";

function GateBadge({
  text,
  position,
  rotation,
}: {
  text: string;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture(text, {
      width: 512,
      height: 112,
      bg: "#0f172a",
      fg: "#f8fafc",
      fontSize: 54,
      border: "#10b981",
    });
  }, [text]);

  useEffect(() => () => tex?.dispose(), [tex]);
  if (!tex) return null;

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[2.35, 0.52]} />
      <meshBasicMaterial map={tex} />
    </mesh>
  );
}

/**
 * 1 Unit VIP Hospitality Lounge Berkaca (mengapit kedua sisi Lorong GARUDA ARENA: z = -44.0 .. -34.8).
 * Terlihat dramatis di Stage 1 Cutaway Overview DAN terlihat nyata lewat kaca dari dalam Lorong!
 */
function GlazedVipLoungeUnit({
  xSide,
  oakWoodTex,
  isCutawayOverview,
}: {
  xSide: -1 | 1;
  oakWoodTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  // x spans ±2.50 .. ±11.20 (width 8.70m, center ±6.85m), z spans -44.0 .. -34.8 (length 9.2m, center -39.4)
  const cx = xSide * 6.85;
  const glassX = xSide * 2.52;
  const outerX = xSide * 11.15;

  return (
    <group>
      {/* Lantai Kayu Oak Hangat VIP Lounge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.02, -39.4]} receiveShadow>
        <planeGeometry args={[8.7, 9.2]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#d6b287" roughness={0.48} />
      </mesh>

      {/* Dinding Kaca Floor-to-Ceiling Menghadap ke Dalam Lorong Pemain */}
      <mesh position={[glassX, 1.78, -39.4]} rotation={[0, xSide > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <planeGeometry args={[9.0, 3.4]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.14}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {[-43.8, -41.6, -39.4, -37.2, -35.0].map((zm, i) => (
        <mesh key={`vmul-${i}`} position={[glassX, 1.78, zm]}>
          <boxGeometry args={[0.09, 3.52, 0.09]} />
          <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[glassX, 0.08, -39.4]}>
        <boxGeometry args={[0.12, 0.16, 9.2]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[glassX, 3.48, -39.4]}>
        <boxGeometry args={[0.12, 0.12, 9.2]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>

      {/* 3 Dinding Kayu Oak Hangat Pembungkus Lounge */}
      <mesh position={[outerX, 1.76, -39.4]}>
        <boxGeometry args={[0.24, 3.52, 9.3]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.6} />
      </mesh>
      <mesh position={[cx, 1.76, -44.0]}>
        <boxGeometry args={[8.7, 3.52, 0.24]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.6} />
      </mesh>
      <mesh position={[cx, 1.76, -34.8]}>
        <boxGeometry args={[8.7, 3.52, 0.24]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.6} />
      </mesh>

      {/* Plafon Lounge + Strip Lampu Hangat (Terbuka otomatis saat Cutaway Overview agar isi lounge terlihat jelas!) */}
      {!isCutawayOverview && (
        <>
          <mesh position={[cx, 3.5, -39.4]}>
            <boxGeometry args={[8.7, 0.12, 9.2]} />
            <meshStandardMaterial color="#ece5db" roughness={0.75} />
          </mesh>
          {[-42.0, -39.4, -36.8].map((zl, i) => (
            <mesh key={`vl-${i}`} position={[cx, 3.42, zl]}>
              <boxGeometry args={[5.8, 0.04, 0.12]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
        </>
      )}

      {/* 2 Klaster Kursi Lounge Kulit Taupe + Meja Kopi Marmer Bundar (Persis Cutaway Render!) */}
      {[-41.5, -37.2].map((zClust, ci) => (
        <group key={`clust-${ci}`} position={[xSide * 6.5, 0, zClust]}>
          {/* Meja Kopi Bundar */}
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.62, 0.62, 0.08, 16]} />
            <meshStandardMaterial color="#272e3a" roughness={0.32} metalness={0.25} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.14, 0.24, 0.34, 12]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* 3 Armchair Lounge Melingkar */}
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, ai) => (
            <group
              key={`arm-${ai}`}
              position={[Math.cos(ang) * 1.48, 0, Math.sin(ang) * 1.48]}
              rotation={[0, -ang - Math.PI / 2, 0]}
            >
              <mesh position={[0, 0.32, 0]}>
                <boxGeometry args={[0.82, 0.32, 0.78]} />
                <meshStandardMaterial color="#6e665c" roughness={0.76} />
              </mesh>
              <mesh position={[0, 0.62, -0.28]}>
                <boxGeometry args={[0.82, 0.56, 0.22]} />
                <meshStandardMaterial color="#5c554c" roughness={0.76} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Zona C v6 — Lorong Pemain Berkubah Putih "GARUDA ARENA" (z: -44.2 .. -25.2)
 * + Twin Glazed VIP Concourse Lounges (z: -44.0 .. -34.8)
 * + Grand Matchday Mix Zone T-Junction Hub (x: -6.4..+6.4, z: -50.2..-44.2)
 *   dengan 2 Portal Terbuka "HOME · BINTANG TIMUR" (Kiri/Barat) & "AWAY · BLACK STEEL" (Kanan/Timur)!
 */
export function ArenaCorridorsMesh({
  isDaylight,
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
  const oakWoodTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 3, 2) : null),
    [],
  );
  const garudaHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("GARUDA ARENA") : null),
    [],
  );
  const homeHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("HOME · BINTANG TIMUR") : null),
    [],
  );
  const awayHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("AWAY · BLACK STEEL") : null),
    [],
  );
  const wallEmblemTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture("GARUDA ARENA", {
      width: 1024,
      height: 192,
      bg: "transparent",
      fg: "#1e242c",
      fontSize: 132,
    });
  }, []);

  // Kubah Atap Putih Ikonik di Atas Lorong GARUDA ARENA (Terlihat di Cutaway Overview seperti target render!)
  const whiteVaultGeom = useMemo(() => {
    const geom = new THREE.CylinderGeometry(2.65, 2.65, 19.2, 20, 1, true, 0, Math.PI);
    geom.rotateZ(Math.PI / 2);
    geom.rotateY(Math.PI / 2);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      oakWoodTex?.dispose();
      garudaHeaderTex?.dispose();
      homeHeaderTex?.dispose();
      awayHeaderTex?.dispose();
      wallEmblemTex?.dispose();
      whiteVaultGeom.dispose();
    };
  }, [
    concretePbr,
    oakWoodTex,
    garudaHeaderTex,
    homeHeaderTex,
    awayHeaderTex,
    wallEmblemTex,
    whiteVaultGeom,
  ]);

  const inTunnelOrMix = activeZone === "PLAYER_TUNNEL";

  // Plafon slat akustik di dalam lorong (z = -43.8 .. -25.6)
  const slatZs: number[] = [];
  for (let z = -43.8; z <= -25.6; z += 0.36) {
    slatZs.push(Number(z.toFixed(2)));
  }

  const vomitories: Array<{ label: string; xSign: -1 | 1; zSign: -1 | 1 }> = [
    { label: "PINTU VIP-A", xSign: -1, zSign: -1 },
    { label: "PINTU TIMUR-B", xSign: 1, zSign: -1 },
    { label: "PINTU SELATAN-C", xSign: 1, zSign: 1 },
    { label: "PINTU BARAT-D", xSign: -1, zSign: 1 },
  ];

  return (
    <group>
      {/* ==================== 1. LORONG PEMAIN UTAMA "GARUDA ARENA" (z: -44.2..-25.2) ==================== */}
      <group>
        {/* Kubah Atap Putih Melengkung Eksterior Lorong (Persis Cutaway Render Target!) */}
        <mesh geometry={whiteVaultGeom} position={[0, 3.68, -34.7]} castShadow receiveShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.08} side={THREE.DoubleSide} />
        </mesh>
        {/* Facia Depan Kubah Putih menghadap Lapangan */}
        {garudaHeaderTex && (
          <mesh position={[0, 3.75, -25.05]}>
            <planeGeometry args={[4.8, 0.72]} />
            <meshBasicMaterial map={garudaHeaderTex} />
          </mesh>
        )}

        {/* Lantai Karet Sport Arang Gelap + Garis Pandu Tengah Emerald-Putih */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -34.7]} receiveShadow>
          <planeGeometry args={[5.0, 19.2]} />
          <meshStandardMaterial color="#232a35" roughness={0.5} metalness={0.14} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.023, -34.7]}>
          <planeGeometry args={[0.14, 19.0]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* Emerald Floor Cove LED Strips di Kaki Dinding Kiri & Kanan */}
        {[-2.38, 2.38].map((xLed, i) => (
          <group key={`fled-${i}`} position={[xLed, 0.036, -34.7]}>
            <mesh>
              <boxGeometry args={[0.07, 0.05, 18.8]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xLed < 0 ? 0.2 : -0.2, -0.015, 0]}>
              <planeGeometry args={[0.42, 18.6]} />
              <meshBasicMaterial color="#10b981" transparent opacity={0.22} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Dinding Beton Bawah Tribun (z = -34.8 .. -25.2) di Kiri & Kanan Lorong */}
        <mesh position={[-2.56, 1.78, -30.0]} receiveShadow>
          <boxGeometry args={[0.24, 3.56, 9.6]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[2.56, 1.78, -30.0]} receiveShadow>
          <boxGeometry args={[0.24, 3.56, 9.6]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>

        {/* Emblem Dinding 3D "GARUDA ARENA" di sisi kanan lorong bagian depan */}
        {wallEmblemTex && (
          <group position={[-2.42, 2.02, -30.0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0.02, -0.02, -0.01]}>
              <planeGeometry args={[5.1, 0.96]} />
              <meshBasicMaterial map={wallEmblemTex} color="#090d16" transparent opacity={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <planeGeometry args={[5.1, 0.96]} />
              <meshBasicMaterial map={wallEmblemTex} transparent />
            </mesh>
          </group>
        )}

        {/* Handrail Stainless Steel Kiri & Kanan Sepanjang Lorong */}
        {[-2.34, 2.34].map((xRail, ri) => (
          <group key={`rail-${ri}`}>
            <mesh position={[xRail, 0.98, -34.7]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 18.4, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
            </mesh>
            {[-42.6, -39.6, -36.6, -33.6, -30.6, -27.6].map((zBr, bi) => (
              <mesh key={bi} position={[xRail + (xRail < 0 ? -0.06 : 0.06), 0.98, zBr]}>
                <boxGeometry args={[0.12, 0.03, 0.03]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Plafon Linear Acoustic Slat Gelap + Warm Ceiling Cove LED */}
        <mesh position={[0, 3.58, -34.7]}>
          <boxGeometry args={[5.1, 0.12, 19.0]} />
          <meshStandardMaterial color="#272c35" roughness={0.8} />
        </mesh>
        {slatZs.map((zs, idx) => (
          <mesh key={`slat-${idx}`} position={[0, 3.47, zs]}>
            <boxGeometry args={[4.76, 0.08, 0.11]} />
            <meshStandardMaterial color="#38404d" roughness={0.68} metalness={0.2} />
          </mesh>
        ))}
        {[-2.38, 2.38].map((xc, i) => (
          <mesh key={`cled-${i}`} position={[xc, 3.46, -34.7]}>
            <boxGeometry args={[0.08, 0.06, 18.8]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        ))}
        {[-41.5, -38.5, -35.5, -32.5, -29.5, -26.8].map((zl, i) => (
          <mesh key={`tbar-${i}`} position={[0, 3.42, zl]}>
            <boxGeometry args={[3.4, 0.04, 0.08]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
        ))}

        {/* Pintu Kaca Ganda Frameless Terbuka di Mulut Selatan Menuju Lapangan (z = -25.4) */}
        <group position={[0, 0, -25.4]}>
          <mesh position={[0, 3.48, 0]}>
            <boxGeometry args={[5.0, 0.08, 0.12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.28} />
          </mesh>
          {[-1, 1].map((s, di) => (
            <group key={`door-${di}`}>
              <mesh position={[s * 1.95, 1.72, 0]}>
                <boxGeometry args={[1.05, 3.42, 0.04]} />
                <meshStandardMaterial color="#cbd5e1" transparent opacity={0.2} roughness={0.05} metalness={0.25} depthWrite={false} />
              </mesh>
              <mesh position={[s * 1.42, 1.72, 0.56]}>
                <boxGeometry args={[0.04, 3.38, 1.1]} />
                <meshStandardMaterial color="#e2e8f0" transparent opacity={0.24} roughness={0.05} metalness={0.25} depthWrite={false} />
              </mesh>
              <mesh position={[s * 1.38, 1.25, 0.92]}>
                <cylinderGeometry args={[0.016, 0.016, 0.72, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
              </mesh>
            </group>
          ))}
        </group>

        {/* ==================== 2. TWIN GLAZED VIP CONCOURSE LOUNGES (KIRI & KANAN LORONG!) ==================== */}
        <GlazedVipLoungeUnit xSide={-1} oakWoodTex={oakWoodTex} isCutawayOverview={isCutawayOverview} />
        <GlazedVipLoungeUnit xSide={1} oakWoodTex={oakWoodTex} isCutawayOverview={isCutawayOverview} />
      </group>

      {/* ==================== 3. GRAND MATCHDAY MIX ZONE T-JUNCTION HUB (x: -6.4..+6.4, z: -50.2..-44.2) ==================== */}
      <group>
        {/* Lantai Karet Sport Mix Zone + Garis Pandu V-Shape Emerald Menyatukan Home & Away ke Lorong! */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -47.2]} receiveShadow>
          <planeGeometry args={[12.8, 6.0]} />
          <meshStandardMaterial color="#232a35" roughness={0.5} metalness={0.14} />
        </mesh>
        {/* Garis Tengah Lurus */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -47.2]}>
          <planeGeometry args={[0.14, 6.0]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        {/* Garis V-Shape dari Pintu Home (-6.4, -46.8) & Away (+6.4, -46.8) menuju Mulut Lorong (0, -44.2) */}
        <mesh rotation={[-Math.PI / 2, 0, 0.39]} position={[-3.2, 0.024, -45.5]}>
          <planeGeometry args={[6.9, 0.12]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, -0.39]} position={[3.2, 0.024, -45.5]}>
          <planeGeometry args={[6.9, 0.12]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* Plafon Mix Zone + Warm Perimeter Cove LED (Terbuka saat Cutaway Overview!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 3.62, -47.2]}>
              <boxGeometry args={[13.0, 0.14, 6.2]} />
              <meshStandardMaterial color="#d8d2c8" roughness={0.78} />
            </mesh>
            <mesh position={[0, 3.52, -44.32]}>
              <boxGeometry args={[12.4, 0.07, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 3.52, -50.08]}>
              <boxGeometry args={[12.4, 0.07, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[-6.28, 3.52, -47.2]}>
              <boxGeometry args={[0.08, 0.07, 5.8]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[6.28, 3.52, -47.2]}>
              <boxGeometry args={[0.08, 0.07, 5.8]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {/* Dinding Selatan Mix Zone (z = -44.20) mengapit Mulut Lorong GARUDA ARENA (x: -2.5..+2.5 TERBUKA!) */}
        <mesh position={[-4.45, 1.82, -44.2]} receiveShadow>
          <boxGeometry args={[3.9, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[4.45, 1.82, -44.2]} receiveShadow>
          <boxGeometry args={[3.9, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Header Brushed Steel "GARUDA ARENA" tepat di atas mulut lorong (menghadap Mix Zone -Z!) */}
        {garudaHeaderTex && (
          <mesh position={[0, 3.24, -44.36]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[5.2, 0.68]} />
            <meshStandardMaterial map={garudaHeaderTex} metalness={0.55} roughness={0.28} />
          </mesh>
        )}

        {/* Dinding Utara Mix Zone (z = -50.25) memisahkan Ruang Wasit/Medis di belakangnya */}
        <mesh position={[0, 1.82, -50.25]} receiveShadow>
          <boxGeometry args={[13.0, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>

        {/* --- PORTAL BARAT TERBUKA: HOME · BINTANG TIMUR (x = -6.40, Bukaan Pintu z = -48.0..-45.6!) --- */}
        {/* Segmen dinding Utara & Selatan pengapit bukaan pintu Home */}
        <mesh position={[-6.4, 1.82, -49.15]}>
          <boxGeometry args={[0.26, 3.64, 2.3]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[-6.4, 1.82, -44.9]}>
          <boxGeometry args={[0.26, 3.64, 1.4]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Header di atas pintu Home (y = 2.68..3.64) + Plakat Brushed Steel + Strip LED Crimson */}
        <mesh position={[-6.4, 3.16, -46.8]}>
          <boxGeometry args={[0.26, 0.96, 2.4]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {homeHeaderTex && (
          <mesh position={[-6.24, 3.04, -46.8]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.6, 0.44]} />
            <meshStandardMaterial map={homeHeaderTex} metalness={0.55} roughness={0.28} />
          </mesh>
        )}
        {/* Kusen Hitam + Strip Vertikal LED Crimson (Persis Mockup Mix Zone!) */}
        {[-48.0, -45.6].map((zp, i) => (
          <React.Fragment key={`hcrim-${i}`}>
            <mesh position={[-6.4, 1.34, zp]}>
              <boxGeometry args={[0.3, 2.68, 0.08]} />
              <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[-6.24, 1.34, zp + (i === 0 ? 0.05 : -0.05)]}>
              <boxGeometry args={[0.04, 2.58, 0.04]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Daun Pintu Arsitektural Terbuka 90° ke Dalam Home Locker */}
        <mesh position={[-7.02, 1.32, -45.7]}>
          <boxGeometry args={[1.15, 2.62, 0.06]} />
          <meshStandardMaterial color="#2c323d" roughness={0.55} />
        </mesh>

        {/* --- PORTAL TIMUR TERBUKA: AWAY · BLACK STEEL (x = +6.40, Bukaan Pintu z = -48.0..-45.6!) --- */}
        <mesh position={[6.4, 1.82, -49.15]}>
          <boxGeometry args={[0.26, 3.64, 2.3]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[6.4, 1.82, -44.9]}>
          <boxGeometry args={[0.26, 3.64, 1.4]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[6.4, 3.16, -46.8]}>
          <boxGeometry args={[0.26, 0.96, 2.4]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {awayHeaderTex && (
          <mesh position={[6.24, 3.04, -46.8]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[2.6, 0.44]} />
            <meshStandardMaterial map={awayHeaderTex} metalness={0.55} roughness={0.28} />
          </mesh>
        )}
        {/* Kusen Hitam + Strip Vertikal LED Cobalt Blue (Persis Mockup Mix Zone!) */}
        {[-48.0, -45.6].map((zp, i) => (
          <React.Fragment key={`acob-${i}`}>
            <mesh position={[6.4, 1.34, zp]}>
              <boxGeometry args={[0.3, 2.68, 0.08]} />
              <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[6.24, 1.34, zp + (i === 0 ? 0.05 : -0.05)]}>
              <boxGeometry args={[0.04, 2.58, 0.04]} />
              <meshBasicMaterial color="#3b82f6" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Daun Pintu Arsitektural Terbuka 90° ke Dalam Away Locker */}
        <mesh position={[7.02, 1.32, -45.7]}>
          <boxGeometry args={[1.15, 2.62, 0.06]} />
          <meshStandardMaterial color="#2c323d" roughness={0.55} />
        </mesh>

        {/* Proximity Light Pool Khusus Lorong & Mix Zone (Maks 3 PointLight Aktif -> 60 FPS!) */}
        {inTunnelOrMix && (
          <>
            <pointLight position={[0, 3.15, -47.2]} intensity={38} distance={20} color="#fff7ed" />
            <pointLight position={[0, 3.05, -36.5]} intensity={28} distance={18} color="#fffbeb" />
            <pointLight position={[5.6, 2.95, -39.4]} intensity={26} distance={14} color="#fde68a" />
          </>
        )}
      </group>

      {/* ==================== 4. EMPAT SIGNAGE VOMITORY PENONTON ELEGAN ==================== */}
      {!isCutawayOverview &&
        vomitories.map((v, idx) => (
          <group
            key={`vom-${idx}`}
            position={[v.xSign * 21.8, 5.45, v.zSign * 31.8]}
            rotation={[0, v.xSign * v.zSign * (Math.PI / 4), 0]}
          >
            <GateBadge
              text={v.label}
              position={[0, 0.4, 0]}
              rotation={[0, v.zSign < 0 ? 0 : Math.PI, 0]}
            />
          </group>
        ))}
    </group>
  );
}
