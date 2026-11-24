"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createSignTexture } from "./ArenaTextures";
import { createTubeFromPoints, getBeveledPadGeometry } from "./OrganicFurnitureGeometry";

/**
 * 1 Bilik Walk-In Slate Rain Shower Terstruktur:
 * Overhead rain head, handheld wand + selang melengkung (TubeGeometry), mixer termostatik,
 * ceruk rak sabun berlampu hangat (recessed niche + botol), dan panel kaca frameless berengsel krom!
 */
function StructuredRainShowerBay({
  xPos,
  slateTex,
}: {
  xPos: number;
  slateTex: THREE.CanvasTexture | null;
}) {
  const hoseGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [0, 1.24, -59.9],
          [0.06, 0.94, -59.84],
          [0.24, 0.88, -59.86],
          [0.32, 1.32, -59.88],
        ],
        0.011,
        16,
      ),
    [],
  );

  useEffect(() => () => hoseGeom.dispose(), [hoseGeom]);

  return (
    <group>
      {/* Panel Kaca Frameless Depan + 2 Engsel Krom + Handle */}
      <mesh position={[xPos, 1.32, -57.72]}>
        <boxGeometry args={[1.52, 2.58, 0.032]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      {[0.48, 2.18].map((yh, hi) => (
        <mesh key={`hinge-${hi}`} position={[xPos - 0.74, yh, -57.72]}>
          <boxGeometry args={[0.07, 0.09, 0.05]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
        </mesh>
      ))}
      <mesh position={[xPos + 0.62, 1.22, -57.68]}>
        <cylinderGeometry args={[0.012, 0.012, 0.34, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Overhead Rainfall Shower Arm & Square Matte-Black Rain Head */}
      <mesh position={[xPos, 2.66, -59.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.82, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[xPos, 2.61, -59.1]}>
        <boxGeometry args={[0.38, 0.035, 0.38]} />
        <meshStandardMaterial color="#111827" metalness={0.82} roughness={0.24} />
      </mesh>

      {/* Ceruk Rak Sabun Berlampu Hangat (Recessed Wall Niche) + 2 Botol Sampo */}
      <group position={[xPos, 1.62, -59.98]}>
        <mesh>
          <boxGeometry args={[0.88, 0.38, 0.14]} />
          <meshStandardMaterial map={slateTex || undefined} color="#282f3a" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.16, 0.04]}>
          <boxGeometry args={[0.8, 0.025, 0.04]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        <mesh position={[-0.14, -0.04, 0.03]}>
          <cylinderGeometry args={[0.036, 0.038, 0.22, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[0.04, -0.05, 0.03]}>
          <cylinderGeometry args={[0.036, 0.038, 0.2, 10]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
      </group>

      {/* Dial Mixer Termostatik + Selang Fleksibel + Handheld Shower Wand */}
      <mesh position={[xPos, 1.24, -59.98]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 14]} />
        <meshStandardMaterial color="#181c24" metalness={0.85} roughness={0.24} />
      </mesh>
      <mesh geometry={hoseGeom} position={[xPos, 0, 0]}>
        <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[xPos + 0.32, 1.38, -59.87]}>
        <cylinderGeometry args={[0.026, 0.018, 0.2, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.24} />
      </mesh>
    </group>
  );
}

/**
 * Sunken Stone-Tiled Cold Plunge Pool dengan Bibir Bullnose, Anak Tangga Turun,
 * Pegangan Masuk Stainless U-Rail (TubeGeometry), Air Turquoise Bercahaya & Display 8°C!
 */
function SunkenColdPlungeTub({
  position,
  s,
  slateTex,
  tempTex,
}: {
  position: [number, number, number];
  s: -1 | 1;
  slateTex: THREE.CanvasTexture | null;
  tempTex: THREE.CanvasTexture | null;
}) {
  const copingGeom = useMemo(() => getBeveledPadGeometry(2.68, 0.14, 1.78, 0.18, 0.04), []);
  const uRailGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [-0.85, 0.72, 0.65],
          [-0.85, 1.38, 0.65],
          [-0.45, 1.38, 0.12],
          [-0.2, 0.88, -0.35],
          [-0.2, 0.42, -0.35],
        ],
        0.024,
        24,
      ),
    [],
  );

  useEffect(() => () => uRailGeom.dispose(), [uRailGeom]);

  return (
    <group position={position}>
      {/* Bodi Batu Slate Bak Cold Plunge + Bibir Coping Membulat */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.56, 0.72, 1.66]} />
        <meshStandardMaterial map={slateTex || undefined} color="#454f5d" roughness={0.54} />
      </mesh>
      <mesh geometry={copingGeom} position={[0, 0.73, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={slateTex || undefined} color="#586372" roughness={0.44} />
      </mesh>
      {/* Cekungan Air Icy Turquoise Bercahaya + 2 Anak Tangga Terendam */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.805, 0]}>
        <planeGeometry args={[2.18, 1.28]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#0284c7"
          emissiveIntensity={0.44}
          roughness={0.06}
          metalness={0.22}
        />
      </mesh>
      {/* Anak tangga batu anti-slip di tepi masuk */}
      <mesh position={[s * 0.78, 0.56, 0]}>
        <boxGeometry args={[0.45, 0.22, 1.24]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.35} roughness={0.2} />
      </mesh>
      {/* Pegangan Masuk Curved Stainless Steel U-Rail */}
      <mesh geometry={uRailGeom} scale={[s, 1, 1]}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
      </mesh>
      {/* Display Suhu Digital "8°C" */}
      {tempTex && (
        <mesh position={[0, 0.62, 0.84]}>
          <planeGeometry args={[0.52, 0.24]} />
          <meshBasicMaterial map={tempTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Sculpted Natural Nordic Cedar Sauna Cabin (100% Berskirting Vertikal ke Lantai — NOL Papan Melayang!):
 * - Bangku L-Shape 2 tingkat dengan skirting slat vertikal penuh sampai lantai di kedua sayap
 * - Sandaran slat ergonomis + warm amber indirect LED + 3 Wooden Cedar Headrests
 * - Tungku Pilar Silinder Batu Vulkanik Harvia + tumpukan 24 batu basal 3D + pagar pengaman kayu melengkung
 * - Ember kayu cedar + gayung + jam pasir dinding + termometer kuningan + kaca frameless berpintu!
 */
function SculptedNordicCedarSauna({
  s,
  cedarTex,
  isCutawayOverview,
}: {
  s: -1 | 1;
  cedarTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const headrestGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.08, 0.28, 0.05, 0.025), []);

  // Tumpukan batu basal vulkanik 3D di atas tungku pilar Harvia
  const basaltOffsets = useMemo(
    () => [
      [-0.14, 0.05, -0.1],
      [0.12, 0.06, -0.12],
      [-0.02, 0.08, 0.02],
      [0.15, 0.04, 0.09],
      [-0.13, 0.05, 0.12],
      [0.04, 0.11, -0.06],
      [-0.08, 0.1, 0.06],
      [0.08, 0.09, 0.06],
      [0.0, 0.14, 0.0],
    ],
    [],
  );

  return (
    <group>
      {/* Lantai Kayu Cedar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 13.4, 0.032, -57.0]} receiveShadow>
        <planeGeometry args={[5.8, 5.8]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#cf8d4e" roughness={0.58} />
      </mesh>
      {!isCutawayOverview && (
        <mesh position={[s * 13.4, 2.94, -57.0]}>
          <boxGeometry args={[5.9, 0.14, 5.9]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#bf7c3e" roughness={0.62} />
        </mesh>
      )}

      {/* Dinding Belakang & Sisi Dalam Kayu Cedar Vertical Tongue-and-Groove */}
      <mesh position={[s * 13.4, 1.48, -59.94]} receiveShadow>
        <boxGeometry args={[5.8, 2.92, 0.14]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>
      <mesh position={[s * 10.5, 1.48, -57.0]} receiveShadow>
        <boxGeometry args={[0.14, 2.92, 5.9]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>

      {/* ==================== BANGKU L-SHAPE 2 TINGKAT SOLID BERSKIRTING PENUH SAMPAI LANTAI ==================== */}
      {/* Sayap Belakang (Utara): Upper Bench (y = 0.94) + Full Skirting ke Lower Bench (y = 0.48..0.94) */}
      <mesh position={[s * 13.4, 0.94, -59.32]} castShadow receiveShadow>
        <boxGeometry args={[5.52, 0.09, 0.96]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e2a566" roughness={0.5} />
      </mesh>
      <mesh position={[s * 13.4, 0.7, -58.88]} receiveShadow>
        <boxGeometry args={[5.48, 0.44, 0.08]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      {/* Lower Bench Utara (y = 0.48) + Full Solid Vertical Skirting sampai Lantai (y = 0.03..0.48 — ZERO MELAYANG!) */}
      <mesh position={[s * 13.4, 0.48, -58.44]} castShadow receiveShadow>
        <boxGeometry args={[5.52, 0.09, 0.82]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d69658" roughness={0.52} />
      </mesh>
      <mesh position={[s * 13.4, 0.24, -58.06]} receiveShadow>
        <boxGeometry args={[5.48, 0.45, 0.08]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#be7e42" roughness={0.6} />
      </mesh>

      {/* Sayap Samping (x = s * 11.15): Upper Bench + Lower Step + Full Vertical Skirting ke Lantai! */}
      <mesh position={[s * 11.12, 0.94, -56.6]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 0.09, 4.65]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e2a566" roughness={0.5} />
      </mesh>
      <mesh position={[s * 11.58, 0.7, -56.6]} receiveShadow>
        <boxGeometry args={[0.08, 0.44, 4.6]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      <mesh position={[s * 11.96, 0.48, -56.2]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 0.09, 3.8]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d69658" roughness={0.52} />
      </mesh>
      <mesh position={[s * 12.32, 0.24, -56.2]} receiveShadow>
        <boxGeometry args={[0.08, 0.45, 3.76]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#be7e42" roughness={0.6} />
      </mesh>

      {/* Sandaran Punggung Slat Ergonomis + Warm Amber Indirect Cove LED */}
      {[1.32, 1.46, 1.6].map((yb, bi) => (
        <React.Fragment key={`sback-${bi}`}>
          <mesh position={[s * 13.4, yb, -59.78]}>
            <boxGeometry args={[5.35, 0.09, 0.05]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
          <mesh position={[s * 10.66, yb, -56.6]}>
            <boxGeometry args={[0.05, 0.09, 4.35]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[s * 13.4, 1.72, -59.83]}>
        <boxGeometry args={[5.35, 0.06, 0.05]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>
      <mesh position={[s * 10.62, 1.72, -56.6]}>
        <boxGeometry args={[0.05, 0.06, 4.35]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      {/* 3 Bantal Kepala Kayu Cedar Berkontur (Wooden Headrests) */}
      <mesh geometry={headrestGeom} position={[s * 15.1, 1.03, -59.32]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh geometry={headrestGeom} position={[s * 12.4, 1.03, -59.32]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh
        geometry={headrestGeom}
        position={[s * 11.12, 1.03, -55.4]}
        rotation={[0.14, Math.PI / 2, 0]}
      >
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>

      {/* ==================== TUNGKU PILAR HARVIA BATU BASAL VULKANIK + PAGAR KAYU PENGAMAN ==================== */}
      <group position={[s * 14.95, 0.03, -55.55]}>
        {/* Bodi Silinder Jaring Baja Matte Charcoal */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.3, 1.08, 16]} />
          <meshStandardMaterial color="#1f242c" metalness={0.58} roughness={0.55} />
        </mesh>
        {/* Inti Bara Oranye Lembut di Puncak Tungku */}
        <mesh position={[0, 1.08, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.06, 14]} />
          <meshStandardMaterial color="#7c2d12" emissive="#ea580c" emissiveIntensity={0.65} roughness={0.9} />
        </mesh>
        {/* Tumpukan Batu Basal Vulkanik 3D Nyata */}
        {basaltOffsets.map(([bx, by, bz], ri) => (
          <mesh key={`rock-${ri}`} position={[bx, 1.08 + by, bz]} rotation={[ri * 0.7, ri * 1.1, 0]}>
            <icosahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial
              color="#2d333d"
              emissive="#c2410c"
              emissiveIntensity={ri % 3 === 0 ? 0.32 : 0.1}
              roughness={0.92}
            />
          </mesh>
        ))}
        {/* Pagar Pengaman Kayu Cedar Melengkung 2 Tingkat mengelilingi Tungku */}
        {[0.58, 0.94].map((yg, gi) => (
          <mesh key={`sgrd-${gi}`} position={[0, yg, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.028, 8, 22]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#df9f5e" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Ember Kayu Cedar + Gayung Sauna di Bangku Bawah */}
      <group position={[s * 12.1, 0.53, -57.65]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.28, 14]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#cf8a48" roughness={0.52} />
        </mesh>
        {/* Ring pengikat ember baja */}
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.138, 0.008, 6, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* Gagang gayung kayu */}
        <mesh position={[0.06, 0.28, 0]} rotation={[0, 0, -0.35]}>
          <cylinderGeometry args={[0.012, 0.014, 0.36, 8]} />
          <meshStandardMaterial color="#df9f5e" roughness={0.5} />
        </mesh>
      </group>

      {/* Termometer Kuningan Bundar + Jam Pasir Dinding */}
      <mesh position={[s * 14.4, 2.02, -59.84]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
        <meshStandardMaterial color="#c8a256" metalness={0.8} roughness={0.26} />
      </mesh>
      <mesh position={[s * 10.62, 1.98, -54.7]}>
        <boxGeometry args={[0.07, 0.32, 0.11]} />
        <meshStandardMaterial color="#df9f5e" roughness={0.5} />
      </mesh>

      {/* Dinding Kaca Frameless Sauna + Engsel Krom + Pegangan Pintu Kayu Cedar Vertikal */}
      <mesh position={[s * 13.4, 1.46, -54.08]}>
        <planeGeometry args={[5.8, 2.88]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.14}
          roughness={0.05}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[s * 16.3, 1.46, -57.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.8, 2.88]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.14}
          roughness={0.05}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Pegangan Pintu Kayu Cedar Vertikal */}
      <mesh position={[s * 16.34, 1.24, -55.3]}>
        <boxGeometry args={[0.05, 0.62, 0.05]} />
        <meshStandardMaterial color="#d49354" roughness={0.48} />
      </mesh>
    </group>
  );
}

/**
 * 1 Sayap Recovery Spa 4-Zona Terstruktur (Home BTS di Barat X < 0 | Away BSP di Timur X > 0):
 * 1. Dry Double Floating Stone Vanity + Oval Backlit Mirrors + Rolled Towels
 * 2. 3 Structured Walk-In Slate Rain Showers + Linear Trench Drain + Lit Soap Niches + Handheld Wands
 * 3. Sunken Tiled Cold Plunge Pool + Bullnose Coping + Stainless U-Rail + 8°C Display
 * 4. Sculpted Natural Nordic Cedar Sauna Cabin (Full Vertical Skirting + Harvia Pillar Stove + Bucket/Ladle)
 */
export function ArenaRecoverySpaMesh({
  side,
  slateTex,
  woodTex,
  cedarTex,
  isCutawayOverview,
}: {
  side: "home" | "away";
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  cedarTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const s = side === "home" ? -1 : 1;
  const isHome = side === "home";
  const cx = s * 15.1;
  const xOuter = s * 23.8;

  const tempTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("8°C", {
            width: 256,
            height: 112,
            bg: "#09111f",
            fg: "#67e8f9",
            fontSize: 64,
            border: "#38bdf8",
          })
        : null,
    [],
  );

  const faucetGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [0, 0, 0],
          [0, 0.22, 0],
          [-0.08, 0.28, 0],
          [-0.14, 0.2, 0],
        ],
        0.012,
        14,
      ),
    [],
  );

  useEffect(() => {
    return () => {
      tempTex?.dispose();
      faucetGeom.dispose();
    };
  }, [tempTex, faucetGeom]);

  return (
    <group>
      {/* Lantai Ubin Batu Slate Gelap + Linear Brushed Stainless Trench Drain Sepanjang 3 Shower */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.014, -56.2]} receiveShadow>
        <planeGeometry args={[17.4, 8.0]} />
        <meshStandardMaterial map={slateTex || undefined} color="#48505c" roughness={0.54} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 20.1, 0.022, -57.92]}>
        <planeGeometry args={[6.4, 0.16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.22} />
      </mesh>

      {/* Plafon Spa + Warm Recessed Downlights (Terbuka saat Cutaway Overview!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[cx, 3.6, -56.2]}>
            <boxGeometry args={[17.6, 0.14, 8.2]} />
            <meshStandardMaterial color="#dcd6cd" roughness={0.78} />
          </mesh>
          {[s * 21.8, s * 18.8, s * 13.8].map((dx, i) =>
            [-58.4, -54.6].map((dz, j) => (
              <mesh key={`spdl-${i}-${j}`} position={[dx, 3.51, dz]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.09, 12]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            )),
          )}
        </group>
      )}

      {/* 3 Dinding Ubin Batu Slate Pembungkus Recovery Spa */}
      <mesh position={[cx, 1.82, -60.2]} receiveShadow>
        <boxGeometry args={[17.6, 3.64, 0.28]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>
      <mesh position={[xOuter, 1.82, -56.2]} receiveShadow>
        <boxGeometry args={[0.28, 3.64, 8.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>
      <mesh position={[s * 6.4, 1.82, -56.2]} receiveShadow>
        <boxGeometry args={[0.26, 3.64, 8.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>

      {/* ==================== ZONA 1: DOUBLE FLOATING VANITY + OVAL BACKLIT MIRRORS + ROLLED TOWELS ==================== */}
      <group position={[s * 23.64, 0, -55.4]}>
        {/* Meja Batu Gelap Mengambang Menempel Dinding Luar + Rak Kayu Oak Bawah + Handuk Putih Bergulung */}
        <mesh position={[-s * 0.36, 0.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.24, 3.3]} />
          <meshStandardMaterial map={slateTex || undefined} color="#5f6a78" roughness={0.46} />
        </mesh>
        <mesh position={[-s * 0.36, 0.44, 0]}>
          <boxGeometry args={[0.62, 0.06, 3.1]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c49461" roughness={0.55} />
        </mesh>
        {/* 6 Handuk Putih Bergulung Rapi di Rak Bawah */}
        {[-1.08, -0.84, -0.6, 0.6, 0.84, 1.08].map((zt, ti) => (
          <mesh key={`twl-${ti}`} position={[-s * 0.36, 0.54, zt]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.072, 0.072, 0.42, 12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.88} />
          </mesh>
        ))}

        {/* 2 Wastafel + Kran Leher Angsa Hitam Matte + 2 Cermin Kapsul Backlit Halo */}
        {[-0.82, 0.82].map((zb, i) => (
          <group key={`van-${i}`} position={[-s * 0.36, 1.01, zb]}>
            <mesh>
              <boxGeometry args={[0.44, 0.045, 0.78]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.26} />
            </mesh>
            {/* Kran Leher Angsa Matte Black */}
            <mesh
              geometry={faucetGeom}
              position={[s * 0.18, 0.01, 0]}
              scale={[s, 1, 1]}
            >
              <meshStandardMaterial color="#0f172a" metalness={0.86} roughness={0.22} />
            </mesh>
            {/* Cermin Kapsul + Halo Backlit LED Hangat menempel rapi di dinding slate luar */}
            <mesh
              position={[s * 0.31, 0.94, 0]}
              rotation={[0, isHome ? Math.PI / 2 : -Math.PI / 2, 0]}
            >
              <planeGeometry args={[0.88, 1.38]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.08} />
            </mesh>
            <mesh
              position={[s * 0.33, 0.94, 0]}
              rotation={[0, isHome ? Math.PI / 2 : -Math.PI / 2, 0]}
            >
              <planeGeometry args={[0.98, 1.48]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== ZONA 2: 3 BILIK WALK-IN SLATE RAIN SHOWER TERSTRUKTUR ==================== */}
      <group>
        {/* 2 Dinding Partisi Batu Slate Penuh memisahkan 3 Bilik Shower */}
        {[s * 21.15, s * 19.0].map((xd, di) => (
          <mesh key={`shdiv-${di}`} position={[xd, 1.72, -58.95]} receiveShadow>
            <boxGeometry args={[0.18, 3.44, 2.35]} />
            <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
          </mesh>
        ))}
        <StructuredRainShowerBay xPos={s * 22.35} slateTex={slateTex} />
        <StructuredRainShowerBay xPos={s * 20.08} slateTex={slateTex} />
        <StructuredRainShowerBay xPos={s * 17.85} slateTex={slateTex} />
      </group>

      {/* ==================== ZONA 3: SUNKEN TILED COLD PLUNGE POOL + STAINLESS U-RAIL + 8°C ==================== */}
      <SunkenColdPlungeTub
        position={[s * 18.85, 0, -54.85]}
        s={s}
        slateTex={slateTex}
        tempTex={tempTex}
      />

      {/* ==================== ZONA 4: SCULPTED NATURAL NORDIC CEDAR SAUNA CABIN ==================== */}
      <SculptedNordicCedarSauna s={s} cedarTex={cedarTex} isCutawayOverview={isCutawayOverview} />
    </group>
  );
}
