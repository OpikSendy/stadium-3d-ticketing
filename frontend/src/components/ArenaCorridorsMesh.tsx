"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBrushedHeaderTexture,
  createConcretePbrSet,
  createSignTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";
import { ArenaVipLoungeMesh } from "./ArenaVipLoungeMesh";

/**
 * Zona C v7 — Lorong Pemain Berkubah Putih "GARUDA ARENA" (z: -44.2 .. -25.2)
 * + Twin Glazed VIP Hospitality Suites berpintu kaca terbuka (ArenaVipLoungeMesh)
 * + Grand Matchday Mix Zone 4-Way Hub (Home BTS, Away BSP, Tunnel, & Security RFID Door!)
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
  const securityHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("SECURITY & CCTV COMMAND") : null),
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

  // Kubah Atap Putih Ikonik di Atas Lorong GARUDA ARENA + Sculpted Semicircular Arch Tympanum (Zero Hollow Gap!)
  const { whiteVaultGeom, archLunetteGeom, garudaCrestTex } = useMemo(() => {
    const geom = new THREE.CylinderGeometry(2.65, 2.65, 19.2, 24, 1, true, 0, Math.PI);
    geom.rotateZ(Math.PI / 2);
    geom.rotateY(Math.PI / 2);

    // Panel setengah lingkaran penuh menutup 100% rongga tepat di atas fascia GARUDA ARENA!
    const lShape = new THREE.Shape();
    lShape.absarc(0, 0, 2.52, 0, Math.PI, false);
    lShape.closePath();
    const lunette = new THREE.ShapeGeometry(lShape, 28);

    let crestTex: THREE.CanvasTexture | null = null;
    if (typeof document !== "undefined") {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 512;
      const g = c.getContext("2d");
      if (g) {
        g.clearRect(0, 0, 512, 512);
        g.fillStyle = "#0f172a";
        g.beginPath();
        g.arc(256, 256, 236, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#f59e0b";
        g.lineWidth = 18;
        g.beginPath();
        g.arc(256, 256, 222, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = "#10b981";
        g.lineWidth = 6;
        g.beginPath();
        g.arc(256, 256, 196, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = "#fbbf24";
        g.beginPath();
        g.moveTo(256, 112);
        g.lineTo(368, 198);
        g.lineTo(318, 218);
        g.lineTo(256, 170);
        g.lineTo(194, 218);
        g.lineTo(144, 198);
        g.closePath();
        g.fill();
        g.fillStyle = "#f8fafc";
        g.font = '900 58px "Barlow Condensed", system-ui, sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("GARUDA", 256, 286);
        g.fillStyle = "#6ee7b7";
        g.font = '700 28px "Barlow Condensed", system-ui, sans-serif';
        g.fillText("FUTSAL ARENA", 256, 342);
        crestTex = new THREE.CanvasTexture(c);
        crestTex.colorSpace = THREE.SRGBColorSpace;
      }
    }
    return { whiteVaultGeom: geom, archLunetteGeom: lunette, garudaCrestTex: crestTex };
  }, []);

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      garudaHeaderTex?.dispose();
      homeHeaderTex?.dispose();
      awayHeaderTex?.dispose();
      securityHeaderTex?.dispose();
      wallEmblemTex?.dispose();
      whiteVaultGeom.dispose();
      archLunetteGeom.dispose();
      garudaCrestTex?.dispose();
    };
  }, [
    concretePbr,
    garudaHeaderTex,
    homeHeaderTex,
    awayHeaderTex,
    securityHeaderTex,
    wallEmblemTex,
    whiteVaultGeom,
    archLunetteGeom,
    garudaCrestTex,
  ]);

  const inTunnelOrMix = activeZone === "PLAYER_TUNNEL";

  // Plafon slat akustik di dalam lorong (z = -43.8 .. -25.6)
  const slatZs: number[] = [];
  for (let z = -43.8; z <= -25.6; z += 0.36) {
    slatZs.push(Number(z.toFixed(2)));
  }

  return (
    <group>
      {/* ==================== 1. LORONG PEMAIN UTAMA "GARUDA ARENA" (z: -44.2..-25.2) ==================== */}
      <group>
        {/* Kubah Atap Putih Melengkung Eksterior Lorong (Naik ke y=4.15 -> apex 6.80m!) */}
        <mesh geometry={whiteVaultGeom} position={[0, 4.15, -34.7]} receiveShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.35} metalness={0.08} side={THREE.DoubleSide} />
        </mesh>
        {/* Facia Depan Kubah Putih "GARUDA ARENA" tepat di bawah setengah lingkaran (y = 3.84 -> 3.48..4.20m!) */}
        {garudaHeaderTex && (
          <mesh position={[0, 3.84, -25.05]}>
            <planeGeometry args={[5.15, 0.72]} />
            <meshBasicMaterial map={garudaHeaderTex} />
          </mesh>
        )}

        {/* SCULPTED ARCHITECTURAL SEMICIRCULAR ARCH TYMPANUM (y = 4.18..6.78m — NOL RONGGA KOSONG DI ATAS GARUDA ARENA!) */}
        <group position={[0, 4.18, -25.1]}>
          {/* Ring Busur Matte-Charcoal + Warm Inner LED Arch Halo */}
          <mesh position={[0, 0, 0.04]}>
            <torusGeometry args={[2.6, 0.075, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#181c24" metalness={0.68} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <torusGeometry args={[2.48, 0.03, 8, 32, Math.PI]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {/* Kaca Gelap Arsitektural Menutup Penuh Setengah Lingkaran (Rapat ke Fascia GARUDA ARENA!) */}
          <mesh geometry={archLunetteGeom} position={[0, 0, -0.02]}>
            <meshStandardMaterial
              color="#1e293b"
              transparent
              opacity={0.86}
              roughness={0.26}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Sirip Vertikal Kayu Oak/Emas Simetris di Dalam Busur */}
          {[-2.1, -1.8, -1.5, -1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1].map((lx, li) => {
            const finH = Math.sqrt(Math.max(0, 2.46 * 2.46 - lx * lx)) - 0.08;
            if (finH <= 0.12) return null;
            return (
              <mesh key={`afin-${li}`} position={[lx, finH / 2 + 0.02, 0.02]}>
                <boxGeometry args={[0.06, finH, 0.1]} />
                <meshStandardMaterial color="#c89558" roughness={0.48} />
              </mesh>
            );
          })}
          {/* Transom Bawah Rapat di Atas GARUDA ARENA */}
          <mesh position={[0, 0.04, 0.04]}>
            <boxGeometry args={[5.2, 0.08, 0.14]} />
            <meshStandardMaterial color="#181c24" metalness={0.68} roughness={0.28} />
          </mesh>
          {/* Medali Emblem GARUDA FUTSAL ARENA Bercahaya di Pusat Setengah Lingkaran */}
          <mesh position={[0, 1.38, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.68, 0.68, 0.1, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.28} />
          </mesh>
          {garudaCrestTex && (
            <mesh position={[0, 1.38, 0.12]}>
              <circleGeometry args={[0.66, 24]} />
              <meshBasicMaterial map={garudaCrestTex} transparent />
            </mesh>
          )}
        </group>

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

        {/* Handrail Stainless Steel Kiri & Kanan Lorong (Berhenti rapi di z = -41.4 agar bebas bukaan Pintu VIP!) */}
        {[-2.34, 2.34].map((xRail, ri) => (
          <group key={`rail-${ri}`}>
            <mesh position={[xRail, 0.98, -33.5]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 15.6, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
            </mesh>
            {[-41.0, -38.4, -35.8, -33.2, -30.4, -27.4].map((zBr, bi) => (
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

        {/* ==================== 2. TWIN GLAZED VIP HOSPITALITY SUITES BERPINTU KACA TERBUKA (V7-3!) ==================== */}
        <ArenaVipLoungeMesh isCutawayOverview={isCutawayOverview} activeZone={activeZone} />
      </group>

      {/* ==================== 3. GRAND MATCHDAY MIX ZONE T-JUNCTION HUB (x: -6.4..+6.4, z: -51.4..-44.2) ==================== */}
      <group>
        {/* Lantai Karet Sport Mix Zone + Garis Pandu V-Shape Emerald Menyatukan Home & Away ke Lorong! */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -47.8]} receiveShadow>
          <planeGeometry args={[12.8, 7.2]} />
          <meshStandardMaterial color="#232a35" roughness={0.5} metalness={0.14} />
        </mesh>
        {/* Garis Tengah Lurus */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -47.8]}>
          <planeGeometry args={[0.14, 7.2]} />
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
            <mesh position={[0, 3.62, -47.8]}>
              <boxGeometry args={[13.0, 0.14, 7.4]} />
              <meshStandardMaterial color="#d8d2c8" roughness={0.78} />
            </mesh>
            <mesh position={[0, 3.52, -44.32]}>
              <boxGeometry args={[12.4, 0.07, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[0, 3.52, -51.28]}>
              <boxGeometry args={[12.4, 0.07, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[-6.28, 3.52, -47.8]}>
              <boxGeometry args={[0.08, 0.07, 7.0]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[6.28, 3.52, -47.8]}>
              <boxGeometry args={[0.08, 0.07, 7.0]} />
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

        {/* Dinding Utara Mix Zone (z = -51.45) dengan BUKAAN PINTU RFID NYATA ke Security & CCTV Command Center (x: -0.95..+0.95!) */}
        <mesh position={[-3.7, 1.82, -51.45]} receiveShadow>
          <boxGeometry args={[5.5, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[3.7, 1.82, -51.45]} receiveShadow>
          <boxGeometry args={[5.5, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[0, 3.16, -51.45]}>
          <boxGeometry args={[1.9, 0.96, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Kusen Baja + Strip LED Cyan + Pintu Kaca Frosted Terbuka + RFID Reader Hijau */}
        {[-0.95, 0.95].map((xp, i) => (
          <React.Fragment key={`secf-${i}`}>
            <mesh position={[xp, 1.34, -51.45]}>
              <boxGeometry args={[0.08, 2.68, 0.3]} />
              <meshStandardMaterial color="#181c24" metalness={0.68} roughness={0.32} />
            </mesh>
            <mesh position={[xp + (i === 0 ? 0.05 : -0.05), 1.34, -51.29]}>
              <boxGeometry args={[0.04, 2.56, 0.04]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </React.Fragment>
        ))}
        {/* Daun Pintu Kaca Frosted Terbuka ke Dalam Ruang Security */}
        <mesh position={[1.02, 1.32, -52.12]}>
          <boxGeometry args={[0.05, 2.58, 1.24]} />
          <meshStandardMaterial
            color="#cbd5e1"
            transparent
            opacity={0.38}
            roughness={0.22}
            metalness={0.2}
            depthWrite={false}
          />
        </mesh>
        {/* RFID Card Reader Menyala Hijau di Kanan Pintu */}
        <mesh position={[1.22, 1.3, -51.28]}>
          <boxGeometry args={[0.14, 0.24, 0.06]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[1.22, 1.36, -51.24]}>
          <boxGeometry args={[0.08, 0.04, 0.02]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        {securityHeaderTex && (
          <mesh position={[0, 3.04, -51.28]}>
            <planeGeometry args={[2.75, 0.44]} />
            <meshStandardMaterial map={securityHeaderTex} metalness={0.55} roughness={0.28} />
          </mesh>
        )}

        {/* --- PORTAL BARAT TERBUKA: HOME · BINTANG TIMUR (x = -6.40, Bukaan Pintu z = -48.0..-45.6!) --- */}
        {/* Memanjang kontinyu z = -48.0 .. -52.35 (overlap 15cm ke dinding Spa z = -52.20 -> NOL CELAH ke CCTV!) */}
        <mesh position={[-6.4, 1.82, -50.175]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 4.35]} />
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
        {/* Memanjang kontinyu z = -48.0 .. -52.35 (overlap 15cm ke dinding Spa z = -52.20 -> NOL CELAH ke CCTV!) */}
        <mesh position={[6.4, 1.82, -50.175]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 4.35]} />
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
    </group>
  );
}
