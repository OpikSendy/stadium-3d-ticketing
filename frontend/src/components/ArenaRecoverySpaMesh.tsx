"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createSignTexture } from "./ArenaTextures";
import {
  PottedMonsteraPlant,
  createTubeFromPoints,
  getBeveledPadGeometry,
  getHollowRoundedFrameGeometry,
  getWaveLoungerGeometry,
} from "./OrganicFurnitureGeometry";

/**
 * V8 Item 2 — 1 Unit Kubikel Walk-In Slate Rain Shower Kompleks (Persis Studio Render `mock_v8_item2_shower_unit_3d.png`):
 * - Ceruk rak sabun tercekung berlampu LED hangat berisi 3 botol pump (shampoo, conditioner, body wash)
 * - Overhead square matte-black rainfall head 40cm + thermostatic dual-knob mixer + TubeGeometry hose & handheld wand
 * - Bangku sudut batu slate bertop kayu teak + linear slotted stainless trench drain + pintu kaca berengsel ajar!
 */
function V8IndividualRainShowerUnit({
  xPos,
  s,
  slateTex,
  woodTex,
}: {
  xPos: number;
  s: -1 | 1;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
}) {
  const hoseGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [0.08, 1.18, -59.92],
          [0.14, 0.86, -59.84],
          [0.34, 0.82, -59.86],
          [0.42, 1.32, -59.88],
        ],
        0.011,
        16,
      ),
    [],
  );

  useEffect(() => () => hoseGeom.dispose(), [hoseGeom]);

  return (
    <group>
      {/* Curb Batu Slate Rendah + Linear Slotted Stainless Trench Drain di Lantai Kubikel */}
      <mesh position={[xPos, 0.045, -57.72]} receiveShadow>
        <boxGeometry args={[1.96, 0.07, 0.1]} />
        <meshStandardMaterial map={slateTex || undefined} color="#3b434f" roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xPos, 0.025, -58.02]}>
        <planeGeometry args={[1.66, 0.14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
      </mesh>
      {/* Garis slot drain tipis */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xPos, 0.028, -58.02]}>
        <planeGeometry args={[1.54, 0.035]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>

      {/* Bingkai Atas Stabilizer Matte-Black + Panel Kaca Tetap Kiri + Pintu Kaca Berengsel Ajar Kanan */}
      <mesh position={[xPos, 2.58, -57.72]}>
        <boxGeometry args={[1.94, 0.05, 0.06]} />
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </mesh>
      {/* Panel kaca tetap sisi kiri */}
      <mesh position={[xPos - 0.52, 1.34, -57.72]}>
        <boxGeometry args={[0.88, 2.48, 0.03]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[xPos - 0.94, 1.34, -57.72]}>
        <boxGeometry args={[0.045, 2.52, 0.055]} />
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </mesh>
      {/* Pintu kaca berengsel terbuka sedikit (16° ajar!) dengan 2 engsel krom & handle matte-black */}
      <group position={[xPos + 0.94, 0, -57.72]} rotation={[0, -0.26, 0]}>
        <mesh position={[-0.48, 1.34, 0]}>
          <boxGeometry args={[0.96, 2.46, 0.032]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.25}
            roughness={0.05}
            metalness={0.25}
            depthWrite={false}
          />
        </mesh>
        {/* List bingkai pintu tipis */}
        <mesh position={[-0.95, 1.34, 0]}>
          <boxGeometry args={[0.03, 2.46, 0.042]} />
          <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
        </mesh>
        {[0.46, 2.16].map((yh, hi) => (
          <mesh key={`shng-${hi}`} position={[-0.02, yh, 0]}>
            <boxGeometry args={[0.075, 0.09, 0.055]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        {/* Gagang Pintu Vertikal + Standoff + Robe Hook */}
        <mesh position={[-0.84, 1.18, 0.05]}>
          <cylinderGeometry args={[0.013, 0.013, 0.42, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.22} />
        </mesh>
        {[1.02, 1.34].map((ys, si) => (
          <mesh key={`shst-${si}`} position={[-0.84, ys, 0.026]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.05, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
      </group>

      {/* Overhead Matte-Black Rainfall Shower Arm & 40cm Square Rain Head */}
      <mesh position={[xPos, 2.66, -59.52]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.88, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[xPos, 2.61, -59.08]} castShadow>
        <boxGeometry args={[0.4, 0.035, 0.4]} />
        <meshStandardMaterial color="#111827" metalness={0.84} roughness={0.22} />
      </mesh>

      {/* Ceruk Rak Sabun Tercekung Berlampu LED Hangat (Recessed Illuminated Niche + 3 Botol Pump) */}
      <group position={[xPos, 1.58, -59.98]}>
        <mesh>
          <boxGeometry args={[0.96, 0.42, 0.14]} />
          <meshStandardMaterial map={slateTex || undefined} color="#242a34" roughness={0.65} />
        </mesh>
        {/* Bingkai tipis niche */}
        <mesh position={[0, -0.2, 0.04]}>
          <boxGeometry args={[0.98, 0.035, 0.16]} />
          <meshStandardMaterial color="#3c4452" roughness={0.48} />
        </mesh>
        {/* Warm LED Strip di Langit-Langit Ceruk */}
        <mesh position={[0, 0.18, 0.04]}>
          <boxGeometry args={[0.88, 0.025, 0.04]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        {/* 3 Botol Pump (Shampoo Putih, Body Wash Arang, Conditioner Amber) */}
        {[
          { x: -0.24, h: 0.22, color: "#f8fafc" },
          { x: 0.0, h: 0.24, color: "#1e293b" },
          { x: 0.24, h: 0.2, color: "#b45309" },
        ].map((b, bi) => (
          <group key={`sbot-${bi}`} position={[b.x, -0.18 + b.h / 2, 0.04]}>
            <mesh>
              <cylinderGeometry args={[0.038, 0.04, b.h, 10]} />
              <meshStandardMaterial color={b.color} roughness={0.32} />
            </mesh>
            <mesh position={[0, b.h / 2 + 0.025, 0]}>
              <cylinderGeometry args={[0.012, 0.014, 0.05, 8]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Thermostatic Dual-Knob Mixer Plate + Slider Rail + Selang Fleksibel + Handheld Wand */}
      <group position={[xPos, 1.18, -59.98]}>
        <mesh>
          <boxGeometry args={[0.32, 0.12, 0.04]} />
          <meshStandardMaterial color="#181c24" metalness={0.86} roughness={0.22} />
        </mesh>
        {[-0.09, 0.09].map((xk, ki) => (
          <mesh key={`knb-${ki}`} position={[xk, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
      </group>
      {/* Vertical Handheld Slider Bar */}
      <mesh position={[xPos + 0.42, 1.48, -59.94]}>
        <cylinderGeometry args={[0.011, 0.011, 0.72, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh geometry={hoseGeom} position={[xPos, 0, 0]}>
        <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[xPos + 0.42, 1.4, -59.86]}>
        <cylinderGeometry args={[0.028, 0.018, 0.22, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Bangku Sudut Batu Slate + Dudukan Slat Kayu Teak (Built-In Shower Bench) */}
      <group position={[xPos - s * 0.56, 0, -59.56]}>
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.66, 0.42, 0.52]} />
          <meshStandardMaterial map={slateTex || undefined} color="#3d4654" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.055, 0.56]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c7955d" roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * V8 Item 1 — Bak Mandi Hydrotherapy Berongga Nyata (Persis Studio Render `mock_v8_item1_bath_hydrotherapy_3d.png`):
 * - Bodi berongga (ExtrudeGeometry + Path hole) + bibir bullnose membulat
 * - 2 Anak tangga batu terendam terlihat tembus melalui air icy-turquoise transparan + lampu LED bawah air + 2 jet nozzles
 * - Chrome waterfall filler spout + curved stainless U-rail + slatted teak entry step + bath caddy & 2 handuk gulung + display 8.0°C!
 */
function V8HollowHydrotherapyBath({
  position,
  s,
  slateTex,
  woodTex,
  tempTex,
}: {
  position: [number, number, number];
  s: -1 | 1;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  tempTex: THREE.CanvasTexture | null;
}) {
  const tubBodyGeom = useMemo(
    () => getHollowRoundedFrameGeometry(2.6, 1.72, 2.16, 1.28, 0.72, 0.16, 0.08, 0.022),
    [],
  );
  const copingGeom = useMemo(
    () => getHollowRoundedFrameGeometry(2.74, 1.84, 2.14, 1.26, 0.12, 0.2, 0.08, 0.036),
    [],
  );
  const uRailGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [-0.86, 0.72, 0.7],
          [-0.86, 1.42, 0.7],
          [-0.46, 1.42, 0.14],
          [-0.22, 0.88, -0.32],
          [-0.22, 0.36, -0.32],
        ],
        0.024,
        24,
      ),
    [],
  );

  useEffect(() => () => uRailGeom.dispose(), [uRailGeom]);

  return (
    <group position={position}>
      {/* Bodi Bak Mandi Berongga Nyata (Hollow Cavity!) + Bibir Bullnose Membulat */}
      <mesh geometry={tubBodyGeom} position={[0, 0.37, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={slateTex || undefined} color="#3d4654" roughness={0.52} />
      </mesh>
      <mesh geometry={copingGeom} position={[0, 0.74, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={slateTex || undefined} color="#586475" roughness={0.4} />
      </mesh>

      {/* Dasar Cekungan Bak Dalam (y = 0.08) + 2 Anak Tangga Batu Terendam */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <planeGeometry args={[2.16, 1.28]} />
        <meshStandardMaterial color="#163b4d" roughness={0.38} />
      </mesh>
      <mesh position={[s * 0.74, 0.22, 0]}>
        <boxGeometry args={[0.64, 0.28, 1.24]} />
        <meshStandardMaterial color="#275c73" roughness={0.35} />
      </mesh>
      <mesh position={[s * 0.88, 0.44, 0]}>
        <boxGeometry args={[0.36, 0.22, 1.24]} />
        <meshStandardMaterial color="#31708a" roughness={0.32} />
      </mesh>

      {/* 2 Lampu LED Bawah Air & 2 Chrome Hydrotherapy Jet Nozzles */}
      {[-0.55, 0.35].map((xj, ji) => (
        <React.Fragment key={`ujet-${ji}`}>
          <mesh position={[xj, 0.34, -0.62]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 14]} />
            <meshBasicMaterial color="#67e8f9" />
          </mesh>
          <mesh position={[xj, 0.48, -0.61]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Permukaan Air Icy-Turquoise Transparan Bercahaya (Anak Tangga & LED Bawah Air Tampak Nyata!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.68, 0]}>
        <planeGeometry args={[2.16, 1.28]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#0284c7"
          emissiveIntensity={0.48}
          transparent
          opacity={0.7}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Chrome Waterfall Filler Spout di Tepi Belakang Bak */}
      <group position={[0, 0.82, -0.78]}>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.24, 0.18, 0.14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.15, 0.14]}>
          <boxGeometry args={[0.22, 0.032, 0.24]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.94} roughness={0.12} />
        </mesh>
      </group>

      {/* Pegangan Masuk Curved Brushed-Stainless U-Rail */}
      <mesh geometry={uRailGeom} scale={[s, 1, 1]}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
      </mesh>

      {/* Tangga Kayu Teak Ber-Slat di Sisi Depan Bak */}
      <group position={[s * 0.56, 0, 1.06]}>
        <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.22, 0.36]} />
          <meshStandardMaterial map={woodTex || undefined} color="#bf8b54" roughness={0.5} />
        </mesh>
        {[-0.1, 0, 0.1].map((zs, si) => (
          <mesh key={`tsl-${si}`} position={[0, 0.23, zs]}>
            <boxGeometry args={[0.9, 0.022, 0.075]} />
            <meshStandardMaterial map={woodTex || undefined} color="#d4a068" roughness={0.48} />
          </mesh>
        ))}
      </group>

      {/* Nampan Kayu Teak Bath Caddy Melintang di Tepi Bak + 2 Handuk Putih Bergulung */}
      <group position={[-s * 0.72, 0.82, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.036, 1.48]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c8955d" roughness={0.48} />
        </mesh>
        {[-0.16, 0.16].map((zt, ti) => (
          <mesh key={`ctwl-${ti}`} position={[0, 0.09, zt]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.068, 0.068, 0.22, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.88} />
          </mesh>
        ))}
      </group>

      {/* Panel Display Suhu Digital "8.0°C · CHILL ON" */}
      {tempTex && (
        <mesh position={[0, 0.54, 0.875]}>
          <planeGeometry args={[0.64, 0.24]} />
          <meshBasicMaterial map={tempTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * V8 Item 3A — Kompleks Sauna Nordic Cedar 3-Tier (Persis Studio Render `mock_v8_item3_sauna_complex_3d.png` + Pintu Kaca Berbingkai!):
 * - Bangku L-Shape 3 Tingkat (0.34m / 0.74m / 1.15m) berskirting vertikal 100% rapat ke lantai
 * - Sandaran slat berlampu indirect amber cove LED + 3 bantal kayu cedar berkontur
 * - Tungku Pilar Harvia 18+ batu basal vulkanik menyala + 2 pagar kayu melengkung + Hanging Copper Steam Aroma Dripper!
 * - Pintu kaca berbingkai aluminium matte-black lengkap engsel krom & braket standoff stainless pada pegangan kayu (NOL gagang melayang!)
 */
function V8Complex3TierNordicSauna({
  s,
  cedarTex,
  isCutawayOverview,
}: {
  s: -1 | 1;
  cedarTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const headrestGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.08, 0.28, 0.05, 0.025), []);

  const basaltOffsets = useMemo(
    () => [
      [-0.16, 0.04, -0.12],
      [0.14, 0.05, -0.13],
      [-0.02, 0.07, 0.02],
      [0.16, 0.04, 0.1],
      [-0.15, 0.05, 0.13],
      [0.05, 0.11, -0.07],
      [-0.09, 0.1, 0.07],
      [0.09, 0.09, 0.07],
      [0.0, 0.15, 0.0],
      [-0.12, 0.08, -0.02],
      [0.12, 0.08, -0.02],
      [0.0, 0.07, -0.15],
      [0.0, 0.07, 0.15],
      [-0.06, 0.13, -0.05],
      [0.06, 0.13, 0.04],
      [-0.07, 0.12, 0.04],
      [0.07, 0.12, -0.05],
      [0.02, 0.17, -0.01],
    ],
    [],
  );

  // Rentang Sauna: x = s * 10.60 .. s * 16.40 (lebar 5.80m, pusat s * 13.50), z = -54.58 .. -60.05 (dalam 5.47m, pusat -57.32)
  const scx = s * 13.5;

  return (
    <group>
      {/* Lantai & Plafon Kayu Cedar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[scx, 0.032, -57.32]} receiveShadow>
        <planeGeometry args={[5.8, 5.48]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#cf8d4e" roughness={0.58} />
      </mesh>
      {!isCutawayOverview && (
        <mesh position={[scx, 2.94, -57.32]}>
          <boxGeometry args={[5.9, 0.14, 5.56]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#bf7c3e" roughness={0.62} />
        </mesh>
      )}

      {/* Dinding Belakang Utara & Dinding Pemisah Zona Cool-Down (x = s * 10.60) */}
      <mesh position={[scx, 1.48, -60.0]} receiveShadow>
        <boxGeometry args={[5.8, 2.92, 0.14]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>
      <mesh position={[s * 10.6, 1.48, -57.32]} receiveShadow>
        <boxGeometry args={[0.16, 2.92, 5.52]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>

      {/* ==================== BANGKU L-SHAPE 3 TINGKAT BERSKIRTING VERTIKAL PENUH SAMPAI LANTAI ==================== */}
      {/* Sayap Utara (Belakang): Tier 3 (1.15m), Tier 2 (0.74m), Tier 1 (0.34m) */}
      <mesh position={[scx, 1.15, -59.48]} castShadow receiveShadow>
        <boxGeometry args={[5.54, 0.08, 0.82]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e5aa6c" roughness={0.5} />
      </mesh>
      <mesh position={[scx, 0.94, -59.1]} receiveShadow>
        <boxGeometry args={[5.5, 0.39, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      <mesh position={[scx, 0.74, -58.78]} castShadow receiveShadow>
        <boxGeometry args={[5.54, 0.08, 0.68]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#dc9d5e" roughness={0.52} />
      </mesh>
      <mesh position={[scx, 0.54, -58.47]} receiveShadow>
        <boxGeometry args={[5.5, 0.39, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#bf7f43" roughness={0.6} />
      </mesh>
      <mesh position={[scx, 0.34, -58.18]} castShadow receiveShadow>
        <boxGeometry args={[5.54, 0.08, 0.56]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d49455" roughness={0.54} />
      </mesh>
      <mesh position={[scx, 0.18, -57.92]} receiveShadow>
        <boxGeometry args={[5.5, 0.32, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#b5763c" roughness={0.62} />
      </mesh>

      {/* Sayap Samping Dalam (x = s * 11.10 .. s * 12.60): Tier 3, Tier 2, Tier 1 Berskirting Penuh ke Lantai! */}
      <mesh position={[s * 11.12, 1.15, -56.95]} castShadow receiveShadow>
        <boxGeometry args={[0.82, 0.08, 4.32]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e5aa6c" roughness={0.5} />
      </mesh>
      <mesh position={[s * 11.5, 0.94, -56.95]} receiveShadow>
        <boxGeometry args={[0.07, 0.39, 4.28]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      <mesh position={[s * 11.82, 0.74, -56.7]} castShadow receiveShadow>
        <boxGeometry args={[0.66, 0.08, 3.82]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#dc9d5e" roughness={0.52} />
      </mesh>
      <mesh position={[s * 12.12, 0.54, -56.7]} receiveShadow>
        <boxGeometry args={[0.07, 0.39, 3.78]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#bf7f43" roughness={0.6} />
      </mesh>
      <mesh position={[s * 12.42, 0.34, -56.45]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.08, 3.3]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d49455" roughness={0.54} />
      </mesh>
      <mesh position={[s * 12.68, 0.18, -56.45]} receiveShadow>
        <boxGeometry args={[0.07, 0.32, 3.26]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#b5763c" roughness={0.62} />
      </mesh>

      {/* Sandaran Punggung Slat Ergonomis + Warm Amber Indirect Cove LED */}
      {[1.5, 1.64, 1.78].map((yb, bi) => (
        <React.Fragment key={`sback-${bi}`}>
          <mesh position={[scx, yb, -59.84]}>
            <boxGeometry args={[5.35, 0.09, 0.05]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
          <mesh position={[s * 10.76, yb, -56.95]}>
            <boxGeometry args={[0.05, 0.09, 4.15]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[scx, 1.9, -59.88]}>
        <boxGeometry args={[5.35, 0.06, 0.05]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>
      <mesh position={[s * 10.72, 1.9, -56.95]}>
        <boxGeometry args={[0.05, 0.06, 4.15]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      {/* 3 Bantal Kepala Kayu Cedar Berkontur */}
      <mesh geometry={headrestGeom} position={[s * 15.1, 1.23, -59.46]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh geometry={headrestGeom} position={[s * 12.5, 1.23, -59.46]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh
        geometry={headrestGeom}
        position={[s * 11.12, 1.23, -55.7]}
        rotation={[0.14, Math.PI / 2, 0]}
      >
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>

      {/* ==================== TUNGKU HARVIA BATU BASAL VULKANIK + HANGING COPPER STEAM DRIPPER ==================== */}
      <group position={[s * 15.2, 0.03, -56.05]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.31, 1.08, 16]} />
          <meshStandardMaterial color="#1f242c" metalness={0.6} roughness={0.52} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.06, 14]} />
          <meshStandardMaterial color="#7c2d12" emissive="#ea580c" emissiveIntensity={0.75} roughness={0.9} />
        </mesh>
        {basaltOffsets.map(([bx, by, bz], ri) => (
          <mesh key={`rock-${ri}`} position={[bx, 1.08 + by, bz]} rotation={[ri * 0.7, ri * 1.1, 0]}>
            <icosahedronGeometry args={[0.074, 0]} />
            <meshStandardMaterial
              color="#2d333d"
              emissive="#c2410c"
              emissiveIntensity={ri % 2 === 0 ? 0.36 : 0.12}
              roughness={0.92}
            />
          </mesh>
        ))}
        {/* Pagar Pengaman Kayu Cedar 2 Tingkat + 4 Tiang Vertikal */}
        {[0.58, 0.94].map((yg, gi) => (
          <mesh key={`sgrd-${gi}`} position={[0, yg, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.44, 0.028, 8, 24]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#df9f5e" roughness={0.5} />
          </mesh>
        ))}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, pi) => (
          <mesh key={`sgp-${pi}`} position={[Math.cos(ang) * 0.44, 0.5, Math.sin(ang) * 0.44]}>
            <cylinderGeometry args={[0.022, 0.022, 1.0, 8]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.55} />
          </mesh>
        ))}
        {/* Hanging Copper Steam Aroma Dripper Bowl tepat di atas Batu Panas */}
        <mesh position={[0, 2.38, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.08, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.82, 0]}>
          <cylinderGeometry args={[0.17, 0.07, 0.11, 18]} />
          <meshStandardMaterial color="#c87544" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>

      {/* Ember Kayu Cedar + Gayung Sauna di Bangku Bawah */}
      <group position={[s * 12.42, 0.38, -57.35]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.28, 14]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#cf8a48" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.138, 0.008, 6, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.06, 0.28, 0]} rotation={[0, 0, -0.35]}>
          <cylinderGeometry args={[0.012, 0.014, 0.36, 8]} />
          <meshStandardMaterial color="#df9f5e" roughness={0.5} />
        </mesh>
      </group>

      {/* Dual Dial Termometer & Higrometer Kuningan + Jam Pasir Dinding */}
      {[14.2, 14.65].map((xd, di) => (
        <mesh key={`sdial-${di}`} position={[s * xd, 2.15, -59.88]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.038, 16]} />
          <meshStandardMaterial color="#c8a256" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}
      <mesh position={[s * 10.72, 2.1, -55.2]}>
        <boxGeometry args={[0.07, 0.32, 0.11]} />
        <meshStandardMaterial color="#df9f5e" roughness={0.5} />
      </mesh>

      {/* ==================== DINDING & PINTU KACA SAUNA BERBINGKAI PENUH (ZERO FLOATING HANDLE!) ==================== */}
      {/* Bingkai Atas & Bawah Dinding Kaca Depan (z = -54.58) & Samping (x = s * 16.40) */}
      <mesh position={[scx, 2.88, -54.58]}>
        <boxGeometry args={[5.84, 0.08, 0.08]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      <mesh position={[s * 16.4, 2.88, -57.32]}>
        <boxGeometry args={[0.08, 0.08, 5.54]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      <mesh position={[s * 16.4, 0.06, -57.32]}>
        <boxGeometry args={[0.08, 0.08, 5.54]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      {/* Tiang Mullion Sudut & Kusen Pintu Kaca Depan (Pintu di x = s * 13.75 .. s * 14.85, z = -54.58!) */}
      {[10.65, 13.72, 14.88, 16.4].map((xm, mi) => (
        <mesh key={`smul-${mi}`} position={[s * xm, 1.46, -54.58]}>
          <boxGeometry args={[0.075, 2.88, 0.08]} />
          <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[s * 14.3, 2.38, -54.58]}>
        <boxGeometry args={[1.22, 0.07, 0.08]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      {/* Panel Kaca Tetap Depan & Samping */}
      <mesh position={[s * 12.18, 1.46, -54.58]}>
        <boxGeometry args={[3.0, 2.8, 0.028]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[s * 15.64, 1.46, -54.58]}>
        <boxGeometry args={[1.46, 2.8, 0.028]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[s * 16.4, 1.46, -57.32]}>
        <boxGeometry args={[0.028, 2.8, 5.44]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      {/* Daun Pintu Kaca Sauna Berbingkai Penuh + 2 Engsel Krom + Handle Kayu Ber-Standoff Stainless! */}
      <group position={[s * 14.3, 0, -54.58]}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[1.08, 2.32, 0.032]} />
          <meshStandardMaterial
            color="#fde68a"
            transparent
            opacity={0.26}
            roughness={0.06}
            metalness={0.24}
            depthWrite={false}
          />
        </mesh>
        {/* Bingkai Tipis Aluminium Perimeter Daun Pintu (agar Kaca Pintu Jelas Terbaca di Semua Sudut!) */}
        <mesh position={[0, 2.35, 0]}>
          <boxGeometry args={[1.1, 0.04, 0.045]} />
          <meshStandardMaterial color="#14181f" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[1.1, 0.04, 0.045]} />
          <meshStandardMaterial color="#14181f" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[-s * 0.53, 1.2, 0]}>
          <boxGeometry args={[0.04, 2.34, 0.045]} />
          <meshStandardMaterial color="#14181f" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[s * 0.53, 1.2, 0]}>
          <boxGeometry args={[0.04, 2.34, 0.045]} />
          <meshStandardMaterial color="#14181f" metalness={0.78} roughness={0.28} />
        </mesh>
        {/* 2 Engsel Krom Menempel Jelas di Kusen Kanan Pintu */}
        {[0.46, 2.0].map((yh, hi) => (
          <mesh key={`sdh-${hi}`} position={[s * 0.53, yh, 0]}>
            <boxGeometry args={[0.08, 0.09, 0.06]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        {/* Gagang Pintu Kayu Cedar dengan 2 Braket Standoff Stainless Bolting Langsung ke Kaca Pintu! */}
        <mesh position={[-s * 0.38, 1.18, 0.07]}>
          <boxGeometry args={[0.044, 0.54, 0.044]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#d49354" roughness={0.46} />
        </mesh>
        {[0.98, 1.38].map((ys, si) => (
          <mesh key={`sdst-${si}`} position={[-s * 0.38, ys, 0.032]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * V8 Item 3B — ZONA 5 BARU: POST-SAUNA COOL-DOWN & HYDRATION LOUNGE (x = s * 6.50 .. s * 10.50, z = -52.4 .. -60.0)
 * Menutup 100% ruang kosong 32.8 m² di samping Sauna v7!
 * - Stone Crushed Ice Fountain Basin (es biru bercahaya + corong es stainless)
 * - 2 Sculpted Ergonomic Wave Spa Loungers (Bezier Chaise Longue) + Meja Batu + Karafe Teh Herbal
 * - Kabinet Bathrobe & Handuk Hangat + Slat Dinding Kayu Cedar + Tanaman Indoor!
 */
function PostSaunaCoolDownLounge({
  s,
  slateTex,
  woodTex,
  cedarTex,
}: {
  s: -1 | 1;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  cedarTex: THREE.CanvasTexture | null;
}) {
  const waveGeom = useMemo(() => getWaveLoungerGeometry(0.68), []);
  const loungerRotY = s > 0 ? 0 : Math.PI;

  return (
    <group>
      {/* Aksen Dinding Slat Kayu Cedar Vertikal Hangat pada Dinding Pemisah CCTV (x = s * 6.58) */}
      {[-59.2, -58.5, -57.8, -57.1, -56.4, -55.7, -55.0, -54.3, -53.6].map((zs, i) => (
        <mesh key={`cdslat-${i}`} position={[s * 6.58, 1.72, zs]}>
          <boxGeometry args={[0.05, 3.36, 0.22]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#b87b44" roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[s * 6.62, 3.38, -56.4]}>
        <boxGeometry args={[0.05, 0.05, 6.2]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* 1. STONE CRUSHED ICE FOUNTAIN BASIN di Dinding Utara Cool-Down (x = s * 8.55, z = -59.25) */}
      <group position={[s * 8.55, 0, -59.25]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.5, 0.44, 0.88, 22]} />
          <meshStandardMaterial map={slateTex || undefined} color="#3a4350" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.89, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.055, 10, 22]} />
          <meshStandardMaterial color="#586475" roughness={0.38} />
        </mesh>
        {/* Gundukan Es Serut Bercahaya Biru Es */}
        <mesh position={[0, 0.92, 0]}>
          <coneGeometry args={[0.38, 0.24, 14]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={0.46}
            roughness={0.22}
          />
        </mesh>
        {/* Kolom & Corong Es Brushed Stainless */}
        <mesh position={[0, 1.24, -0.44]}>
          <boxGeometry args={[0.18, 0.86, 0.14]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.54, -0.18]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.044, 0.052, 0.42, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.15} />
        </mesh>
      </group>

      {/* 2. DUA ERGONOMIC SCULPTED WAVE SPA LOUNGERS (Bezier Chaise Longue!) */}
      {[-56.8, -54.55].map((zl, li) => (
        <group key={`wvl-${li}`} position={[s * 8.65, 0.02, zl]} rotation={[0, loungerRotY, 0]}>
          {/* Plinth Kayu Walnut Gelombang */}
          <mesh geometry={waveGeom} position={[0, 0.06, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={woodTex || undefined} color="#7d5636" roughness={0.48} />
          </mesh>
          {/* Bantalan Empuk Krem Mengikuti Kontur Gelombang */}
          <mesh geometry={waveGeom} position={[0, 0.14, 0]} scale={[0.98, 0.94, 0.94]} castShadow>
            <meshStandardMaterial color="#e8e2d8" roughness={0.86} />
          </mesh>
          {/* Bantal Leher Bolster di Kepala Lounger */}
          <mesh position={[-0.78, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.56, 12]} />
            <meshStandardMaterial color="#586a60" roughness={0.84} />
          </mesh>
          {/* 2 Kaki Baja Matte-Black Penyangga */}
          {[-0.52, 0.42].map((xl, ki) => (
            <mesh key={`wleg-${ki}`} position={[xl, 0.16, 0]}>
              <boxGeometry args={[0.07, 0.3, 0.56]} />
              <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3. MEJA BATU SAMPING + KARAFE TEH HERBAL & 2 CANGKIR KERAMIK di antara 2 Loungers */}
      <group position={[s * 8.45, 0.02, -55.68]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.24, 0.56, 18]} />
          <meshStandardMaterial map={slateTex || undefined} color="#47515e" roughness={0.45} />
        </mesh>
        {/* Karafe Kaca Teh Herbal Hangat */}
        <mesh position={[0, 0.69, 0]}>
          <cylinderGeometry args={[0.055, 0.075, 0.24, 12]} />
          <meshStandardMaterial color="#fcd34d" transparent opacity={0.62} roughness={0.12} />
        </mesh>
        {[-0.12, 0.12].map((xc, ci) => (
          <mesh key={`tcup-${ci}`} position={[xc, 0.6, 0.1]}>
            <cylinderGeometry args={[0.032, 0.028, 0.065, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* 4. KABINET BATHROBE, HANDUK & HYDRATION INFUSER + TANAMAN INDOOR */}
      <group position={[s * 7.05, 0.02, -56.0]}>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 1.92, 1.48]} />
          <meshStandardMaterial map={woodTex || undefined} color="#5e432d" roughness={0.55} />
        </mesh>
        {/* Rak Handuk Gulung & Jubah Mandi Putih */}
        {[0.52, 1.04, 1.54].map((yr, ri) => (
          <mesh key={`rbt-${ri}`} position={[s * 0.2, yr, 0]}>
            <boxGeometry args={[0.26, 0.22, 1.24]} />
            <meshStandardMaterial color={ri === 1 ? "#e2e8f0" : "#f8fafc"} roughness={0.88} />
          </mesh>
        ))}
      </group>
      <PottedMonsteraPlant position={[s * 7.22, 0.02, -53.05]} />
    </group>
  );
}

/**
 * 1 Sayap Recovery Spa 5-Zona Penuh V8 (Home BTS Barat X < 0 | Away BSP Timur X > 0, ZERO DEAD SPACE!):
 * 1. Dry Double Floating Vanity + Oval Backlit Mirrors + Slatted Teak Changing Bench + Heated Towel Warmer Rail
 * 2. 3 Individual Walk-In Slate Rain Shower Cubicles (Recessed Lit Niche, Teak Bench, Linear Drain, Hose, Ajar Glass Door)
 * 3. Hollow Sculpted Hydrotherapy Cold Plunge Bath (Submerged Steps, Jets, Waterfall Spout, U-Rail, Teak Step & 8.0°C)
 * 4. Complex 3-Tier Nordic Cedar Sauna (Harvia Stove, Copper Steam Dripper, Properly Framed Glass Door & Standoff Handle)
 * 5. NEW Post-Sauna Cool-Down Lounge (Crushed Ice Fountain + 2 Wave Spa Loungers + Tea Table + Bathrobe Cabinet!)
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
        ? createSignTexture("8.0°C · CHILL ON", {
            width: 384,
            height: 112,
            bg: "#09111f",
            fg: "#67e8f9",
            fontSize: 44,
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
      {/* Lantai Ubin Batu Slate Gelap Spa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.014, -56.2]} receiveShadow>
        <planeGeometry args={[17.4, 8.0]} />
        <meshStandardMaterial map={slateTex || undefined} color="#48505c" roughness={0.54} />
      </mesh>

      {/* Plafon Spa + Warm Recessed Downlights Mencakup Semua 5 Zona (Terbuka saat Cutaway!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[cx, 3.6, -56.2]}>
            <boxGeometry args={[17.6, 0.14, 8.2]} />
            <meshStandardMaterial color="#dcd6cd" roughness={0.78} />
          </mesh>
          {[s * 22.0, s * 18.6, s * 13.8, s * 8.6].map((dx, i) =>
            [-58.4, -54.0].map((dz, j) => (
              <mesh key={`spdl-${i}-${j}`} position={[dx, 3.51, dz]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.1, 12]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            )),
          )}
        </group>
      )}

      {/* 3 Dinding Ubin Batu Slate Pembungkus Recovery Spa (Menempel Rapat dengan Dinding CCTV x = ±6.40!) */}
      <mesh position={[cx, 1.82, -60.2]} receiveShadow>
        <boxGeometry args={[17.6, 3.64, 0.28]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>
      <mesh position={[xOuter, 1.82, -56.2]} receiveShadow>
        <boxGeometry args={[0.28, 3.64, 8.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>
      <mesh position={[s * 6.4, 1.82, -56.2]} receiveShadow>
        <boxGeometry args={[0.28, 3.64, 8.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>

      {/* ==================== ZONA 1: DOUBLE FLOATING VANITY + TEAK CHANGING BENCH + HEATED TOWEL RAIL ==================== */}
      <group position={[s * 23.64, 0, -54.8]}>
        <mesh position={[-s * 0.36, 0.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.24, 3.3]} />
          <meshStandardMaterial map={slateTex || undefined} color="#5f6a78" roughness={0.46} />
        </mesh>
        <mesh position={[-s * 0.36, 0.44, 0]}>
          <boxGeometry args={[0.62, 0.06, 3.1]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c49461" roughness={0.55} />
        </mesh>
        {[-1.08, -0.84, -0.6, 0.6, 0.84, 1.08].map((zt, ti) => (
          <mesh key={`twl-${ti}`} position={[-s * 0.36, 0.54, zt]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.072, 0.072, 0.42, 12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.88} />
          </mesh>
        ))}
        {[-0.82, 0.82].map((zb, i) => (
          <group key={`van-${i}`} position={[-s * 0.36, 1.01, zb]}>
            <mesh>
              <boxGeometry args={[0.44, 0.045, 0.78]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.26} />
            </mesh>
            <mesh geometry={faucetGeom} position={[s * 0.18, 0.01, 0]} scale={[s, 1, 1]}>
              <meshStandardMaterial color="#0f172a" metalness={0.86} roughness={0.22} />
            </mesh>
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

      {/* Slatted Teak Changing Bench + Wall-Mounted Heated Towel Warmer Rail (Dinding Selatan Zona 1) */}
      <group position={[s * 21.65, 0.02, -52.88]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.46, 0.07, 0.46]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c5945d" roughness={0.48} />
        </mesh>
        {[-0.6, 0.6].map((xb, bi) => (
          <mesh key={`tbleg-${bi}`} position={[xb, 0.22, 0]}>
            <boxGeometry args={[0.06, 0.44, 0.4]} />
            <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
          </mesh>
        ))}
        {/* Handuk bersih terlipat di atas bench */}
        <mesh position={[0.35, 0.53, 0]}>
          <boxGeometry args={[0.34, 0.11, 0.32]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
      </group>
      {/* Brushed-Stainless Heated Towel Warmer Rail di Dinding Selatan (z = -52.36) */}
      <group position={[s * 21.65, 1.56, -52.38]}>
        {[-0.36, 0.36].map((xr, ri) => (
          <mesh key={`twrv-${ri}`} position={[xr, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 1.05, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        {[-0.38, -0.14, 0.14, 0.38].map((yr, ri) => (
          <mesh key={`twrh-${ri}`} position={[0, yr, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.011, 0.011, 0.74, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        {/* 2 Handuk Putih Tergantung Hangat */}
        <mesh position={[-0.14, 0.2, -0.025]}>
          <boxGeometry args={[0.28, 0.42, 0.04]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[0.18, -0.18, -0.025]}>
          <boxGeometry args={[0.26, 0.38, 0.04]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
        </mesh>
      </group>

      {/* ==================== ZONA 2: 3 UNIT KUBIKEL WALK-IN SLATE RAIN SHOWER KOMPLEKS ==================== */}
      <group>
        {[s * 21.5, s * 19.4, s * 17.3].map((xd, di) => (
          <mesh key={`shdiv-${di}`} position={[xd, 1.72, -58.9]} receiveShadow>
            <boxGeometry args={[0.16, 3.44, 2.46]} />
            <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
          </mesh>
        ))}
        <V8IndividualRainShowerUnit xPos={s * 22.55} s={s} slateTex={slateTex} woodTex={woodTex} />
        <V8IndividualRainShowerUnit xPos={s * 20.45} s={s} slateTex={slateTex} woodTex={woodTex} />
        <V8IndividualRainShowerUnit xPos={s * 18.35} s={s} slateTex={slateTex} woodTex={woodTex} />
      </group>

      {/* ==================== ZONA 3: BAK MANDI HYDROTHERAPY BERONGGA NYATA (COLD PLUNGE 8.0°C) ==================== */}
      <V8HollowHydrotherapyBath
        position={[s * 18.65, 0, -54.78]}
        s={s}
        slateTex={slateTex}
        woodTex={woodTex}
        tempTex={tempTex}
      />

      {/* ==================== ZONA 4: KOMPLEKS SAUNA NORDIC CEDAR 3-TIER + COPPER DRIPPER ==================== */}
      <V8Complex3TierNordicSauna s={s} cedarTex={cedarTex} isCutawayOverview={isCutawayOverview} />

      {/* ==================== ZONA 5 BARU: POST-SAUNA COOL-DOWN LOUNGE (ICE FOUNTAIN & WAVE LOUNGERS!) ==================== */}
      <PostSaunaCoolDownLounge s={s} slateTex={slateTex} woodTex={woodTex} cedarTex={cedarTex} />
    </group>
  );
}
