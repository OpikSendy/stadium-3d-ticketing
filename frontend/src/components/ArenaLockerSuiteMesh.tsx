"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import {
  IlluminatedGlassFridge,
  getBeveledPadGeometry,
  getCurvedBackShellGeometry,
} from "./OrganicFurnitureGeometry";

/**
 * 1 Unit Kubikel Loker Pro Full-Height Berisi Lengkap:
 * Jersey tim 3D pada gantungan, Tas Duffel Gym di rak atas, handuk lipat, botol minum,
 * bantalan duduk & sandaran kulit jahit ber-bevel empuk, serta sepasang sepatu futsal di rak bawah!
 */
function DenseProLockerBay({
  position,
  rotationY = 0,
  woodTex,
  woodTint,
  cabinetColor,
  jerseyTex,
  accentColor,
  bootColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  cabinetColor: string;
  jerseyTex: THREE.CanvasTexture | null;
  accentColor: string;
  bootColor: string;
}) {
  const seatPadGeom = useMemo(() => getBeveledPadGeometry(0.86, 0.11, 0.56, 0.06, 0.03), []);
  const backPadGeom = useMemo(() => getBeveledPadGeometry(0.84, 0.08, 0.42, 0.06, 0.025), []);
  const duffelGeom = useMemo(() => getBeveledPadGeometry(0.56, 0.24, 0.34, 0.09, 0.055), []);
  const towelGeom = useMemo(() => getBeveledPadGeometry(0.28, 0.08, 0.24, 0.04, 0.02), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Panel Belakang & Pembatas Samping Kayu Full-Height */}
      <mesh position={[0, 1.76, -0.34]}>
        <boxGeometry args={[0.96, 3.52, 0.05]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[-0.47, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
      <mesh position={[0.47, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>

      {/* Kabinet Atas Tertutup + Kompartemen Tas Gym Terbuka */}
      <mesh position={[0, 2.98, 0.02]}>
        <boxGeometry args={[0.9, 1.04, 0.66]} />
        <meshStandardMaterial map={woodTex || undefined} color={cabinetColor} roughness={0.56} />
      </mesh>
      <mesh position={[0, 2.44, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[0, 2.04, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>

      {/* Tas Gym Duffel Berkontur + Handuk Lipat + Botol Minum di Rak Atas (y = 2.06..2.42) */}
      <mesh geometry={duffelGeom} position={[-0.1, 2.18, 0.02]} castShadow>
        <meshStandardMaterial color="#1f242e" roughness={0.78} />
      </mesh>
      <mesh position={[-0.1, 2.31, 0.02]}>
        <boxGeometry args={[0.24, 0.03, 0.05]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} />
      </mesh>
      <mesh position={[0.31, 2.18, 0.06]}>
        <cylinderGeometry args={[0.036, 0.038, 0.22, 8]} />
        <meshStandardMaterial color={accentColor} roughness={0.28} />
      </mesh>

      {/* Strip Warm Under-Cabinet Recessed LED */}
      <mesh position={[0, 2.0, 0.18]}>
        <boxGeometry args={[0.84, 0.026, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Batang Gantungan + Gantungan Kayu + Jersey Tim Bervolume */}
      <mesh position={[0, 1.88, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.88, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.26} />
      </mesh>
      <mesh position={[0, 1.81, -0.05]}>
        <boxGeometry args={[0.42, 0.024, 0.028]} />
        <meshStandardMaterial color="#a67c52" roughness={0.52} />
      </mesh>
      {jerseyTex && (
        <group position={[0, 1.44, -0.05]}>
          <mesh position={[0, 0, -0.014]}>
            <boxGeometry args={[0.52, 0.74, 0.026]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.66, 0.82]} />
            <meshStandardMaterial
              map={jerseyTex}
              transparent
              alphaTest={0.12}
              roughness={0.76}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Bantalan Dudukan & Sandaran Kulit Arang Empuk + Handuk Putih Lipat */}
      <mesh geometry={seatPadGeom} position={[0, 0.49, 0.06]} castShadow receiveShadow>
        <meshStandardMaterial color="#20242d" roughness={0.42} />
      </mesh>
      <mesh
        geometry={backPadGeom}
        position={[0, 0.74, -0.26]}
        rotation={[Math.PI / 2 - 0.08, 0, 0]}
      >
        <meshStandardMaterial color="#1c2028" roughness={0.44} />
      </mesh>
      <mesh geometry={towelGeom} position={[0.22, 0.58, 0.08]}>
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>

      {/* Papan Bench & Rak Sepatu Bawah + Sepasang Sepatu Futsal 3D */}
      <mesh position={[0, 0.41, 0]}>
        <boxGeometry args={[0.92, 0.05, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.92, 0.06, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
      {[-0.14, 0.14].map((xb, bi) => (
        <group key={`boot-${bi}`} position={[xb, 0.12, 0.06]}>
          {/* Sol karet putih anti-marking */}
          <mesh position={[0, -0.025, 0]}>
            <boxGeometry args={[0.11, 0.03, 0.27]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
          {/* Upper sepatu futsal berkontur */}
          <mesh position={[0, 0.025, -0.02]}>
            <boxGeometry args={[0.1, 0.08, 0.23]} />
            <meshStandardMaterial color={bootColor} roughness={0.48} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Kursi Briefing Taktik Organik Melengkung (Cangkang Melengkung Ergonomis + Dudukan Bevel Empuk).
 * Default rotationY = Math.PI agar bukaan kursi menghadap Utara (-Z, tepat ke Layar Taktik 75") dan sandaran di belakang (+Z)!
 */
function OrganicTacticalChair({
  position,
  rotationY = Math.PI,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.5, 0.075, 0.46, 0.12, 0.024), []);
  const backShell = useMemo(() => getCurvedBackShellGeometry(0.28, 0.045, 0.36, Math.PI * 0.85), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Kaki Cantilever Baja Matte Black */}
      {[-0.21, 0.21].map((lx, i) => (
        <React.Fragment key={`clg-${i}`}>
          <mesh position={[lx, 0.22, -0.17]}>
            <cylinderGeometry args={[0.014, 0.011, 0.44, 8]} />
            <meshStandardMaterial color="#111827" metalness={0.74} roughness={0.28} />
          </mesh>
          <mesh position={[lx, 0.22, 0.18]}>
            <cylinderGeometry args={[0.014, 0.011, 0.44, 8]} />
            <meshStandardMaterial color="#111827" metalness={0.74} roughness={0.28} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh geometry={seatGeom} position={[0, 0.45, 0.02]} castShadow>
        <meshStandardMaterial color="#1d222b" roughness={0.44} />
      </mesh>
      <mesh geometry={backShell} position={[0, 0.72, -0.1]} rotation={[-0.12, 0, 0]} castShadow>
        <meshStandardMaterial color="#151921" roughness={0.42} />
      </mesh>
    </group>
  );
}

/**
 * Pulau Tengah Ruang Ganti (Center Team Equipment Island):
 * Bangku kulit-kayu + Rak Stainless 3 Bola Futsal + Tumpukan Rompi Latihan + 2 Cooler Elektrolit Tim!
 */
function CenterTeamEquipmentIsland({
  position,
  woodTex,
  woodTint,
  accentColor,
}: {
  position: [number, number, number];
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  accentColor: string;
}) {
  const topPad = useMemo(() => getBeveledPadGeometry(2.35, 0.13, 1.05, 0.09, 0.04), []);
  const bibPad = useMemo(() => getBeveledPadGeometry(0.46, 0.11, 0.36, 0.06, 0.03), []);

  return (
    <group position={position}>
      {/* Bodi Kayu Island Bench */}
      <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.42, 0.98]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.55} />
      </mesh>
      {/* Bantalan Kulit Arang Empuk Atas */}
      <mesh geometry={topPad} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e222b" roughness={0.42} />
      </mesh>

      {/* Tumpukan Rompi Latihan (Training Bibs Biru & Kuning) */}
      <mesh geometry={bibPad} position={[-0.42, 0.59, -0.05]} rotation={[0, 0.08, 0]}>
        <meshStandardMaterial color="#2563eb" roughness={0.86} />
      </mesh>
      <mesh geometry={bibPad} position={[0.38, 0.59, 0.04]} rotation={[0, -0.06, 0]}>
        <meshStandardMaterial color="#eab308" roughness={0.86} />
      </mesh>

      {/* Rak Stainless + 3 Bola Futsal 3D di Sisi Depan Island */}
      <group position={[0, 0, 0.68]}>
        <mesh position={[-0.78, 0.26, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.78, 0.26, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 1.58, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 1.58, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {[-0.46, 0, 0.46].map((xb, bi) => (
          <group key={`ball-${bi}`} position={[xb, 0.24, 0]}>
            <mesh castShadow>
              <icosahedronGeometry args={[0.135, 2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.32} />
            </mesh>
            <mesh rotation={[0.4, bi * 0.9, 0.3]}>
              <torusGeometry args={[0.132, 0.012, 6, 16]} />
              <meshStandardMaterial color={accentColor} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2 Insulated Team Electrolyte Cooler Jugs + Deretan Botol Minum */}
      {[1.52, 1.98].map((xc, ci) => (
        <group key={`cool-${ci}`} position={[xc, 0, 0.12 - ci * 0.35]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.19, 0.56, 16]} />
            <meshStandardMaterial color={ci === 0 ? accentColor : "#1e3a8a"} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.06, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.32} />
          </mesh>
          {/* Botol minum di atas tutup */}
          {[-0.08, 0.08].map((xb, bi) => (
            <mesh key={`sb-${bi}`} position={[xb, 0.69, 0]}>
              <cylinderGeometry args={[0.032, 0.034, 0.18, 8]} />
              <meshStandardMaterial color={bi === 0 ? "#38bdf8" : "#ef4444"} roughness={0.28} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * Zona Fisioterapi & Pemanasan (Physio Massage Table, Rolling Medical Trolley & Indoor Spin Bike).
 */
function PhysioAndWarmupCorner({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const mattressGeom = useMemo(() => getBeveledPadGeometry(1.92, 0.14, 0.72, 0.09, 0.04), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Matras Karet Olahraga Hitam Anti-Selip */}
      <mesh position={[0, 0.018, 0]} receiveShadow>
        <boxGeometry args={[3.4, 0.02, 2.3]} />
        <meshStandardMaterial color="#1c2026" roughness={0.88} />
      </mesh>

      {/* Meja Pijat Fisioterapi (Physio Treatment Table) */}
      <group position={[-0.45, 0.02, 0.25]}>
        <mesh geometry={mattressGeom} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e232c" roughness={0.44} />
        </mesh>
        {/* Bantal Bolster Leher */}
        <mesh position={[0.78, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.54, 12]} />
          <meshStandardMaterial color="#2a303c" roughness={0.5} />
        </mesh>
        {[
          [-0.78, -0.26],
          [0.78, -0.26],
          [-0.78, 0.26],
          [0.78, 0.26],
        ].map(([lx, lz], i) => (
          <mesh key={`ptl-${i}`} position={[lx, 0.34, lz]}>
            <cylinderGeometry args={[0.024, 0.02, 0.68, 8]} />
            <meshStandardMaterial color="#9c7248" roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[1.52, 0.03, 0.48]} />
          <meshStandardMaterial color="#875f38" roughness={0.6} />
        </mesh>
      </group>

      {/* Troli Medis Beroda (Kotak P3K + Spray + Kinesio Tape) */}
      <group position={[-0.55, 0.02, -0.68]}>
        {[0.24, 0.76].map((sy, i) => (
          <mesh key={`trsh-${i}`} position={[0, sy, 0]} castShadow>
            <boxGeometry args={[0.66, 0.035, 0.44]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
          </mesh>
        ))}
        {[
          [-0.3, -0.19],
          [0.3, -0.19],
          [-0.3, 0.19],
          [0.3, 0.19],
        ].map(([lx, lz], i) => (
          <mesh key={`trl-${i}`} position={[lx, 0.42, lz]}>
            <cylinderGeometry args={[0.012, 0.012, 0.82, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.22} />
          </mesh>
        ))}
        {/* Kotak P3K + Botol Ice Spray */}
        <mesh position={[-0.14, 0.88, 0]}>
          <boxGeometry args={[0.26, 0.18, 0.18]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[-0.14, 0.88, 0.095]}>
          <boxGeometry args={[0.09, 0.03, 0.01]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
        <mesh position={[-0.14, 0.88, 0.095]}>
          <boxGeometry args={[0.03, 0.09, 0.01]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0.16, 0.89, 0.04]}>
          <cylinderGeometry args={[0.034, 0.034, 0.22, 10]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>
      </group>

      {/* Sepeda Statis Pemanasan (Indoor Warm-Up Spin Bike) */}
      <group position={[1.05, 0.02, -0.15]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Kaki Stabilizer Depan & Belakang */}
        <mesh position={[0, 0.035, -0.46]}>
          <boxGeometry args={[0.52, 0.05, 0.06]} />
          <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.035, 0.46]}>
          <boxGeometry args={[0.52, 0.05, 0.06]} />
          <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Flywheel Roda Baja Depan */}
        <mesh position={[0, 0.44, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.25, 0.25, 0.07, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.84} roughness={0.22} />
        </mesh>
        {/* Rangka Tabung Utama + Tiang Sadel + Tiang Setang */}
        <mesh position={[0, 0.48, 0.02]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.07, 0.09, 0.84]} />
          <meshStandardMaterial color="#181c24" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.62, 0.34]} rotation={[-0.22, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.62, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Sadel Sepeda */}
        <mesh position={[0, 0.94, 0.4]}>
          <boxGeometry args={[0.16, 0.07, 0.28]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {/* Tiang & Setang Balap */}
        <mesh position={[0, 0.72, -0.32]} rotation={[0.24, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.76, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 1.07, -0.4]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.46, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 1 Sayap Ruang Ganti & Taktik Padat (Home BTS di Barat X < 0 | Away BSP di Timur X > 0):
 * 14 Loker U-Shape Berisi + Center Ball/Bibs Island + Physio/Spin Bike + 8 Kursi Taktik Organik +
 * Layar Taktik 75" + Rolling Coach Whiteboard + Mini-Fridge Hidrasi + Pintu Kaca Geser ke Spa/Sauna!
 */
export function ArenaLockerSuiteMesh({
  side,
  concretePbr,
  woodTex,
  tacticalTex,
  jerseyTextures,
  isCutawayOverview,
}: {
  side: "home" | "away";
  concretePbr: { map: THREE.CanvasTexture; roughnessMap?: THREE.CanvasTexture } | null;
  woodTex: THREE.CanvasTexture | null;
  tacticalTex: THREE.CanvasTexture | null;
  jerseyTextures: THREE.CanvasTexture[];
  isCutawayOverview: boolean;
}) {
  const s = side === "home" ? -1 : 1;
  const isHome = side === "home";
  const cx = s * 15.1;
  const xOuter = s * 23.8;
  const xLockerWall = s * 23.38;

  const woodTint = isHome ? "#d4aa78" : "#6b4c39";
  const cabinetColor = isHome ? "#c69964" : "#262b33";
  const accentColor = isHome ? "#dc2626" : "#2563eb";
  const bootColor = isHome ? "#b91c1c" : "#1d4ed8";

  // Bukaan pintu kaca geser nyata ke Spa & Sauna (z = -52.20, x = s * 19.25)
  const doorCenterX = s * 19.25;
  const lockerWallRotY = isHome ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group>
      {/* Lantai Karpet Sport Gelap Modern (Menghilangkan kesan lantai beton putih kosong melompong!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.014, -48.2]} receiveShadow>
        <planeGeometry args={[17.4, 8.0]} />
        <meshStandardMaterial
          color={isHome ? "#363a42" : "#2d323b"}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Plafon Plaster Hangat + Cove LED Keliling (Terbuka saat Cutaway Overview!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[cx, 3.6, -48.2]}>
            <boxGeometry args={[17.6, 0.14, 8.2]} />
            <meshStandardMaterial color="#e5dfd6" roughness={0.78} />
          </mesh>
          <mesh position={[cx, 3.5, -52.04]}>
            <boxGeometry args={[16.8, 0.06, 0.08]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[cx, 3.5, -44.36]}>
            <boxGeometry args={[16.8, 0.06, 0.08]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        </group>
      )}

      {/* Dinding Luar Barat/Timur & Dinding Selatan */}
      <mesh position={[xOuter, 1.82, -48.2]} receiveShadow>
        <boxGeometry args={[0.28, 3.64, 8.2]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[cx, 1.82, -44.2]} receiveShadow>
        <boxGeometry args={[17.4, 3.64, 0.28]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>

      {/* Dinding Pemisah Utara (z = -52.20) dengan Bukaan Pintu Kaca Geser Nyata ke Spa & Sauna */}
      <mesh position={[s * 22.15, 1.82, -52.2]} receiveShadow>
        <boxGeometry args={[3.3, 3.64, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[s * 12.2, 1.82, -52.2]} receiveShadow>
        <boxGeometry args={[11.6, 3.64, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[doorCenterX, 3.16, -52.2]}>
        <boxGeometry args={[2.5, 0.96, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[doorCenterX, 2.66, -52.2]}>
        <boxGeometry args={[2.54, 0.06, 0.14]} />
        <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Daun Pintu Kaca Geser Terbuka Setengah + Gagang Hitam Matte */}
      <mesh position={[doorCenterX - s * 0.62, 1.33, -52.16]}>
        <boxGeometry args={[1.22, 2.64, 0.035]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.2}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[doorCenterX - s * 0.12, 1.15, -52.1]}>
        <cylinderGeometry args={[0.016, 0.016, 0.56, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ==================== 14 KUBIKEL LOKER U-SHAPE PENUH BERISI LENGKAP ==================== */}
      {/* 7 Loker di Dinding Luar (z = -45.35 .. -51.23) */}
      {[-45.35, -46.33, -47.31, -48.29, -49.27, -50.25, -51.23].map((zl, idx) => (
        <DenseProLockerBay
          key={`lkr-out-${side}-${idx}`}
          position={[xLockerWall, 0, zl]}
          rotationY={lockerWallRotY}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[idx % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}
      {/* 5 Loker di Dinding Selatan menghadap Utara (x = s * 9.8 .. s * 13.72) */}
      {[s * 9.8, s * 10.78, s * 11.76, s * 12.74, s * 13.72].map((xl, idx) => (
        <DenseProLockerBay
          key={`lkr-s-${side}-${idx}`}
          position={[xl, 0, -44.62]}
          rotationY={Math.PI}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[(idx + 2) % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}
      {/* 2 Loker Sudut Utara-Luar tepat di Samping Pintu Kaca Spa */}
      {[s * 21.45, s * 22.43].map((xl, idx) => (
        <DenseProLockerBay
          key={`lkr-n-${side}-${idx}`}
          position={[xl, 0, -51.76]}
          rotationY={0}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[(idx + 5) % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}

      {/* ==================== PULAU TENGAH PERALATAN TIM (BALLS, BIBS & ELECTROLYTE COOLERS!) ==================== */}
      <CenterTeamEquipmentIsland
        position={[s * 17.6, 0, -48.55]}
        woodTex={woodTex}
        woodTint={woodTint}
        accentColor={accentColor}
      />

      {/* ==================== ZONA FISIOTERAPI & PEMANASAN (PHYSIO TABLE + TROLLEY + SPIN BIKE!) ==================== */}
      <PhysioAndWarmupCorner
        position={[s * 19.65, 0, -45.75]}
        rotationY={isHome ? 0 : Math.PI}
      />

      {/* ==================== ZONA BRIEFING TAKTIK: LAYAR 75" + ROLLING WHITEBOARD + 8 KURSI ORGANIK ==================== */}
      <group position={[s * 13.45, 1.82, -52.04]}>
        <mesh>
          <boxGeometry args={[3.45, 1.94, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.35} />
        </mesh>
        {tacticalTex && (
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[3.28, 1.78]} />
            <meshBasicMaterial map={tacticalTex} />
          </mesh>
        )}
      </group>

      {/* Rolling Magnetic Coach Whiteboard di samping Layar Taktik */}
      <group position={[s * 10.2, 0, -51.25]} rotation={[0, s * -0.28, 0]}>
        <mesh position={[-0.68, 0.92, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.82, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0.68, 0.92, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.82, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.32, 0]} castShadow>
          <boxGeometry args={[1.34, 0.94, 0.05]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} />
        </mesh>
        {tacticalTex && (
          <mesh position={[0, 1.32, 0.03]}>
            <planeGeometry args={[1.24, 0.84]} />
            <meshBasicMaterial map={tacticalTex} />
          </mesh>
        )}
      </group>

      {/* 8 Kursi Taktik Organik Melengkung (2 Baris x 4 Kursi) menghadap Layar Taktik */}
      <group position={[s * 13.15, 0, -48.55]}>
        {[-1.26, -0.42, 0.42, 1.26].map((xc, i) => (
          <OrganicTacticalChair key={`tr1-${i}`} position={[xc, 0, -0.78]} />
        ))}
        {[-1.26, -0.42, 0.42, 1.26].map((xc, i) => (
          <OrganicTacticalChair key={`tr2-${i}`} position={[xc, 0, 0.48]} />
        ))}
      </group>

      {/* Team Hydration Mini-Fridge & Nutrition Counter dekat Pintu Mix Zone */}
      <group position={[s * 7.85, 0, -51.42]}>
        <IlluminatedGlassFridge position={[0, 0, 0]} rotationY={0} height={1.32} />
      </group>
    </group>
  );
}
