"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createBrushedHeaderTexture } from "./ArenaTextures";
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
        <boxGeometry args={[0.98, 3.52, 0.05]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[-0.48, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
      <mesh position={[0.48, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>

      {/* Kabinet Atas Tertutup + Kompartemen Tas Gym Terbuka */}
      <mesh position={[0, 2.98, 0.02]}>
        <boxGeometry args={[0.92, 1.04, 0.66]} />
        <meshStandardMaterial map={woodTex || undefined} color={cabinetColor} roughness={0.56} />
      </mesh>
      <mesh position={[0, 2.44, 0]}>
        <boxGeometry args={[0.94, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[0, 2.04, 0]}>
        <boxGeometry args={[0.94, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>

      {/* Tas Gym Duffel Berkontur + Botol Minum di Rak Atas */}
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
        <boxGeometry args={[0.94, 0.05, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.94, 0.06, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
      {[-0.14, 0.14].map((xb, bi) => (
        <group key={`boot-${bi}`} position={[xb, 0.12, 0.06]}>
          <mesh position={[0, -0.025, 0]}>
            <boxGeometry args={[0.11, 0.03, 0.27]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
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
 * Kabinet Sudut Penghubung Loker L-Shape Kontinyu (Nol Celah Dinding Kosong di Sudut Loker!).
 */
function LShapeCornerCabinet({
  position,
  woodTex,
  woodTint,
  cabinetColor,
  accentColor,
}: {
  position: [number, number, number];
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  cabinetColor: string;
  accentColor: string;
}) {
  return (
    <group position={position}>
      {/* Bodi Penuh Setinggi Loker menyambungkan rapat Sayap Selatan & Sayap Partisi */}
      <mesh position={[0, 1.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 3.52, 0.78]} />
        <meshStandardMaterial map={woodTex || undefined} color={cabinetColor} roughness={0.56} />
      </mesh>
      {/* Strip Aksen Tim Vertikal + Lampu Cove Hangat */}
      <mesh position={[0, 1.76, -0.4]}>
        <boxGeometry args={[0.18, 2.75, 0.025]} />
        <meshStandardMaterial color={accentColor} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.0, -0.4]}>
        <boxGeometry args={[0.88, 0.03, 0.03]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[0, 0.42, -0.4]}>
        <boxGeometry args={[0.98, 0.06, 0.03]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.55} />
      </mesh>
    </group>
  );
}

/**
 * Kursi Briefing Taktik Organik Melengkung (Orientasi V8 Benar: bukaan menghadap Utara -Z tepat ke Layar Taktik 75"!).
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
  const topPad = useMemo(() => getBeveledPadGeometry(2.15, 0.13, 0.98, 0.09, 0.04), []);
  const bibPad = useMemo(() => getBeveledPadGeometry(0.44, 0.11, 0.34, 0.06, 0.03), []);

  return (
    <group position={position}>
      <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.42, 0.92]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.55} />
      </mesh>
      <mesh geometry={topPad} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e222b" roughness={0.42} />
      </mesh>

      <mesh geometry={bibPad} position={[-0.4, 0.59, -0.05]} rotation={[0, 0.08, 0]}>
        <meshStandardMaterial color="#2563eb" roughness={0.86} />
      </mesh>
      <mesh geometry={bibPad} position={[0.36, 0.59, 0.04]} rotation={[0, -0.06, 0]}>
        <meshStandardMaterial color="#eab308" roughness={0.86} />
      </mesh>

      {/* Rak Stainless + 3 Bola Futsal 3D di Sisi Utara Island */}
      <group position={[0, 0, -0.64]}>
        <mesh position={[-0.72, 0.26, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.72, 0.26, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.52, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 1.46, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.016, 0.016, 1.46, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {[-0.44, 0, 0.44].map((xb, bi) => (
          <group key={`ball-${bi}`} position={[xb, 0.24, 0]}>
            <mesh castShadow>
              <icosahedronGeometry args={[0.132, 2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.32} />
            </mesh>
            <mesh rotation={[0.4, bi * 0.9, 0.3]}>
              <torusGeometry args={[0.13, 0.012, 6, 16]} />
              <meshStandardMaterial color={accentColor} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2 Insulated Team Electrolyte Cooler Jugs */}
      {[-0.45, 0.45].map((xc, ci) => (
        <group key={`cool-${ci}`} position={[xc, 0, 0.72]}>
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.18, 0.56, 16]} />
            <meshStandardMaterial color={ci === 0 ? accentColor : "#1e3a8a"} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.06, 16]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.32} />
          </mesh>
          {[-0.07, 0.07].map((xb, bi) => (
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
 * 1 Unit Meja Pijat Fisioterapi (Physio Treatment Table) lengkap bantal bolster & rak handuk bawah.
 */
function PhysioMassageTable({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const mattressGeom = useMemo(() => getBeveledPadGeometry(1.9, 0.14, 0.72, 0.09, 0.04), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={mattressGeom} position={[0, 0.74, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1e232c" roughness={0.44} />
      </mesh>
      <mesh position={[0.76, 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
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
      {/* Tumpukan handuk pijat bersih di rak bawah */}
      {[-0.3, 0.15].map((xt, i) => (
        <mesh key={`ptwl-${i}`} position={[xt, 0.3, 0]}>
          <boxGeometry args={[0.34, 0.12, 0.36]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 1 Unit Sepeda Statis Pemanasan Pro (Indoor Warm-Up Spin Bike).
 */
function ProIndoorSpinBike({
  position,
  rotationY = 0,
  accentColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  accentColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.035, -0.46]}>
        <boxGeometry args={[0.52, 0.05, 0.06]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.035, 0.46]}>
        <boxGeometry args={[0.52, 0.05, 0.06]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.44, -0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.07, 20]} />
        <meshStandardMaterial color="#64748b" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.44, -0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.14, 0.14, 0.076, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.48, 0.02]} rotation={[0.45, 0, 0]}>
        <boxGeometry args={[0.07, 0.09, 0.84]} />
        <meshStandardMaterial color="#181c24" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, 0.34]} rotation={[-0.22, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.62, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.94, 0.4]}>
        <boxGeometry args={[0.16, 0.07, 0.28]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.72, -0.32]} rotation={[0.24, 0, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.76, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 1.07, -0.4]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.46, 8]} />
        <meshStandardMaterial color="#0f172a" roughness={0.55} />
      </mesh>
    </group>
  );
}

/**
 * SUB-RUANG B TERPISAH: RUANG PHYSIO, MASSAGE & MINI-GYM BERKACA AKUSTIK (V8-4)
 * Menempati zona luar x = s * 18.60 .. s * 23.80 (5.20m x 8.00m):
 * - Lantai Karet Gym Anti-Selip Gelap
 * - 2 Meja Pijat Fisioterapi + Rolling Medical Trolley (P3K & Ice Spray)
 * - Full-Height Backlit Wall Gym Mirror + 2-Tier Chrome Dumbbell Rack (10 Dumbbells)
 * - Adjustable Pro Weight Bench + 2 Pro Indoor Spin Bikes + Foam Rollers & Kettlebells Rack!
 */
function SeparatePhysioAndMiniGymRoom({
  s,
  accentColor,
}: {
  s: -1 | 1;
  accentColor: string;
}) {
  const benchPad = useMemo(() => getBeveledPadGeometry(1.18, 0.09, 0.34, 0.05, 0.025), []);

  return (
    <group>
      {/* Lantai Karet Gym Khusus (Anti-Selip Gelap Bertekstur) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 21.2, 0.022, -48.2]} receiveShadow>
        <planeGeometry args={[5.05, 7.82]} />
        <meshStandardMaterial color="#1d222b" roughness={0.88} metalness={0.05} />
      </mesh>
      {/* Strip Ambang Pintu Aluminium di Bukaan Pintu Kaca Geser */}
      <mesh position={[s * 18.6, 0.028, -50.45]}>
        <boxGeometry args={[0.16, 0.02, 1.92]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ==================== ZONA SELATAN GYM: 2 MEJA PIJAT FISIOTERAPI + TROLI MEDIS ==================== */}
      <PhysioMassageTable position={[s * 22.35, 0.02, -45.35]} rotationY={s > 0 ? Math.PI : 0} />
      <PhysioMassageTable position={[s * 22.35, 0.02, -47.35]} rotationY={s > 0 ? Math.PI : 0} />

      {/* Troli Medis Stainless Beroda di antara 2 Meja Pijat */}
      <group position={[s * 22.85, 0.02, -46.35]}>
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

      {/* Rak Foam Roller, Kettlebells & Handuk Gym di Sisi Dalam Partisi (x = s * 19.15) */}
      <group position={[s * 19.15, 0.02, -46.4]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[0.48, 1.12, 1.65]} />
          <meshStandardMaterial color="#181d25" metalness={0.55} roughness={0.42} />
        </mesh>
        {/* 3 Foam Rollers Warna Tim */}
        {[-0.46, 0, 0.46].map((zf, fi) => (
          <mesh key={`frol-${fi}`} position={[0, 1.24, zf]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.075, 0.075, 0.42, 12]} />
            <meshStandardMaterial color={fi === 1 ? accentColor : "#334155"} roughness={0.78} />
          </mesh>
        ))}
        {/* 3 Kettlebells Besi Cor di Lantai Depan Rak */}
        {[-0.42, 0, 0.42].map((zk, ki) => (
          <group key={`kb-${ki}`} position={[s * 0.45, 0.14, zk]}>
            <mesh castShadow>
              <sphereGeometry args={[0.11 + ki * 0.012, 12, 10]} />
              <meshStandardMaterial color="#0f172a" metalness={0.62} roughness={0.42} />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
              <torusGeometry args={[0.065, 0.016, 8, 14]} />
              <meshStandardMaterial color={accentColor} metalness={0.5} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== ZONA UTARA GYM: WALL MIRROR + DUMBBELL RACK + WEIGHT BENCH + 2 SPIN BIKES ==================== */}
      {/* Cermin Gym Full-Height Backlit di Dinding Utara (z = -52.04) */}
      <group position={[s * 21.25, 1.56, -52.04]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[4.35, 2.38]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[4.2, 2.24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.07} />
        </mesh>
      </group>

      {/* 2-Tier Chrome Dumbbell Rack + 10 Hex Dumbbells (z = -51.45) */}
      <group position={[s * 21.15, 0.02, -51.45]}>
        <mesh position={[-1.08, 0.42, 0]}>
          <boxGeometry args={[0.08, 0.84, 0.46]} />
          <meshStandardMaterial color="#181d25" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[1.08, 0.42, 0]}>
          <boxGeometry args={[0.08, 0.84, 0.46]} />
          <meshStandardMaterial color="#181d25" metalness={0.65} roughness={0.35} />
        </mesh>
        {[0.36, 0.72].map((yr, ri) => (
          <group key={`drk-${ri}`}>
            <mesh position={[0, yr, 0]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[2.16, 0.05, 0.34]} />
              <meshStandardMaterial color="#272e3a" metalness={0.6} roughness={0.38} />
            </mesh>
            {[-0.84, -0.42, 0, 0.42, 0.84].map((xd, di) => {
              const rad = 0.052 + (ri === 0 ? 0.015 : 0) + di * 0.004;
              return (
                <group key={`db-${ri}-${di}`} position={[xd, yr + 0.09, 0.02]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 0.24, 8]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
                  </mesh>
                  {[-0.11, 0.11].map((zw, wi) => (
                    <mesh key={`dw-${wi}`} position={[0, 0, zw]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                      <cylinderGeometry args={[rad, rad, 0.055, 6]} />
                      <meshStandardMaterial color="#111827" metalness={0.45} roughness={0.55} />
                    </mesh>
                  ))}
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Adjustable Pro Weight Bench di Tengah Zona Mini-Gym */}
      <group position={[s * 20.65, 0.02, -49.55]} rotation={[0, s * 0.2, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <boxGeometry args={[1.02, 0.06, 0.08]} />
          <meshStandardMaterial color="#181d25" metalness={0.7} roughness={0.3} />
        </mesh>
        {[-0.46, 0.46].map((xl, i) => (
          <group key={`wbl-${i}`} position={[xl, 0, 0]}>
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.08, 0.06, 0.46]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.07, 0.4, 0.07]} />
              <meshStandardMaterial color="#181d25" metalness={0.7} roughness={0.32} />
            </mesh>
          </group>
        ))}
        <mesh geometry={benchPad} position={[0, 0.44, 0]} castShadow>
          <meshStandardMaterial color="#1e232c" roughness={0.44} />
        </mesh>
      </group>

      {/* 2 Pro Indoor Warm-Up Spin Bikes di Sisi Dinding Luar Utara */}
      <ProIndoorSpinBike
        position={[s * 22.85, 0.02, -49.25]}
        rotationY={s > 0 ? Math.PI / 2 : -Math.PI / 2}
        accentColor={accentColor}
      />
      <ProIndoorSpinBike
        position={[s * 22.85, 0.02, -50.55]}
        rotationY={s > 0 ? Math.PI / 2 : -Math.PI / 2}
        accentColor={accentColor}
      />
    </group>
  );
}

/**
 * 1 Sayap Ruang Ganti V8 (Home BTS di Barat X < 0 | Away BSP di Timur X > 0):
 * - SUB-RUANG A (x: ±6.4..±18.6): Loker L-Shape Kontinyu 13-Unit (8 Selatan + Sudut + 4 Partisi, NOL Dinding Kosong!)
 *   + Center Ball/Bibs Island + Layar Taktik 75" + 8 Kursi Taktik Menghadap Benar + Pintu Kaca ke Spa (x = ±15.8)
 * - SUB-RUANG B TERPISAH (x: ±18.6..±23.8): Ruang Physio, Massage & Mini-Gym Berkaca Akustik & Pintu Kaca Geser Terbuka!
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

  const woodTint = isHome ? "#d4aa78" : "#6b4c39";
  const cabinetColor = isHome ? "#c69964" : "#262b33";
  const accentColor = isHome ? "#dc2626" : "#2563eb";
  const bootColor = isHome ? "#b91c1c" : "#1d4ed8";

  // Bukaan pintu kaca geser nyata ke Recovery Spa & Sauna (z = -52.20, x = s * 15.80, lebar 2.40m!)
  const doorCenterX = s * 15.8;
  const partitionX = s * 18.6;
  const leg2RotY = isHome ? Math.PI / 2 : -Math.PI / 2;

  const gymHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("PHYSIO · MASSAGE & MINI-GYM")
        : null,
    [],
  );

  useEffect(() => () => gymHeaderTex?.dispose(), [gymHeaderTex]);

  return (
    <group>
      {/* Lantai Karpet Sport Gelap Modern untuk Locker & Briefing Hall (x: ±6.4..±18.6) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 12.5, 0.014, -48.2]} receiveShadow>
        <planeGeometry args={[12.3, 8.0]} />
        <meshStandardMaterial
          color={isHome ? "#363a42" : "#2d323b"}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Plafon Plaster Hangat + Cove LED Keliling + Strip Lampu Ruang Gym (Terbuka saat Cutaway!) */}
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
          {/* Linear Architectural Light Bars di Plafon Ruang Physio & Mini-Gym */}
          {[-46.2, -50.1].map((zg, i) => (
            <mesh key={`gyml-${i}`} position={[s * 21.2, 3.51, zg]}>
              <boxGeometry args={[3.8, 0.04, 0.14]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          ))}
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

      {/* Dinding Pemisah Utara (z = -52.20) dengan Bukaan Pintu Kaca Geser Nyata ke Spa & Sauna (x = s * 15.80!) */}
      <mesh position={[s * 10.5, 1.82, -52.2]} receiveShadow>
        <boxGeometry args={[8.2, 3.64, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[s * 20.4, 1.82, -52.2]} receiveShadow>
        <boxGeometry args={[6.8, 3.64, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[doorCenterX, 3.16, -52.2]}>
        <boxGeometry args={[2.4, 0.96, 0.26]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[doorCenterX, 2.66, -52.2]}>
        <boxGeometry args={[2.46, 0.06, 0.14]} />
        <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Daun Pintu Kaca Geser Spa Terbuka + Gagang Matte Black */}
      <mesh position={[doorCenterX + s * 0.62, 1.33, -52.16]}>
        <boxGeometry args={[1.18, 2.64, 0.035]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[doorCenterX + s * 0.14, 1.15, -52.1]}>
        <cylinderGeometry args={[0.016, 0.016, 0.56, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ==================== DINDING PARTISI AKUSTIK & PINTU KACA GESER PHYSIO / MINI-GYM (x = s * 18.60) ==================== */}
      {/* Seksi Beton Belakang Sayap Loker Leg-2 (z = -44.20 .. -49.10) */}
      <mesh position={[partitionX, 1.82, -46.65]} receiveShadow>
        <boxGeometry args={[0.2, 3.64, 4.9]} />
        <meshStandardMaterial color="#a69e92" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      {/* Kusen & Panel Kaca Samping + Transom Atas Pintu Geser Terbuka (z = -51.40 .. -49.50 TERBUKA WALKABLE!) */}
      {[-49.1, -49.5, -51.4, -52.12].map((zm, i) => (
        <mesh key={`gmul-${i}`} position={[partitionX, 1.82, zm]}>
          <boxGeometry args={[0.1, 3.64, 0.09]} />
          <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[partitionX, 2.64, -50.45]}>
        <boxGeometry args={[0.12, 0.08, 2.02]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[partitionX, 3.12, -50.65]}>
        <boxGeometry args={[0.04, 0.94, 3.02]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.18}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[partitionX, 1.32, -51.78]}>
        <boxGeometry args={[0.04, 2.6, 0.68]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.18}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      {/* Daun Pintu Kaca Geser Physio/Gym Terbuka Rapi ke Sisi Selatan (z = -48.62) */}
      <mesh position={[partitionX + s * 0.14, 1.32, -48.62]}>
        <boxGeometry args={[0.04, 2.58, 1.82]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.24}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[partitionX + s * 0.19, 1.18, -49.42]}>
        <cylinderGeometry args={[0.015, 0.015, 0.56, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Plakat Header "PHYSIO · MASSAGE & MINI-GYM" menghadap Locker Hall */}
      {gymHeaderTex && (
        <mesh position={[partitionX - s * 0.08, 2.94, -50.45]} rotation={[0, leg2RotY, 0]}>
          <planeGeometry args={[1.92, 0.3]} />
          <meshStandardMaterial map={gymHeaderTex} metalness={0.55} roughness={0.28} />
        </mesh>
      )}

      {/* ==================== 13-UNIT LOKER L-SHAPE KONTINYU (8 SELATAN + SUDUT + 4 PARTISI — ZERO GAP!) ==================== */}
      {/* Sayap 1 (8 Loker di Dinding Selatan menghadap Utara, x = s * 10.10 .. s * 16.96) */}
      {[10.1, 11.08, 12.06, 13.04, 14.02, 15.0, 15.98, 16.96].map((absX, idx) => (
        <DenseProLockerBay
          key={`lkr-l1-${side}-${idx}`}
          position={[s * absX, 0, -44.62]}
          rotationY={Math.PI}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[idx % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}
      {/* Kabinet Sudut Penghubung Rapat (x = s * 17.98, z = -44.66) */}
      <LShapeCornerCabinet
        position={[s * 17.98, 0, -44.66]}
        woodTex={woodTex}
        woodTint={woodTint}
        cabinetColor={cabinetColor}
        accentColor={accentColor}
      />
      {/* Sayap 2 (4 Loker Kontinyu di Dinding Partisi x = s * 18.12 menghadap ke dalam Locker Hall!) */}
      {[-45.54, -46.52, -47.5, -48.48].map((zl, idx) => (
        <DenseProLockerBay
          key={`lkr-l2-${side}-${idx}`}
          position={[s * 18.12, 0, zl]}
          rotationY={leg2RotY}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[(idx + 4) % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}

      {/* ==================== PULAU TENGAH PERALATAN TIM DI TENGAH L-SHAPE LOCKER ==================== */}
      <CenterTeamEquipmentIsland
        position={[s * 15.15, 0, -47.35]}
        woodTex={woodTex}
        woodTint={woodTint}
        accentColor={accentColor}
      />

      {/* ==================== ZONA BRIEFING TAKTIK: LAYAR 75" + ROLLING WHITEBOARD + 8 KURSI (ORIENTASI BENAR!) ==================== */}
      <group position={[s * 11.45, 1.82, -52.04]}>
        <mesh>
          <boxGeometry args={[3.35, 1.9, 0.08]} />
          <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.35} />
        </mesh>
        {tacticalTex && (
          <mesh position={[0, 0, 0.046]}>
            <planeGeometry args={[3.18, 1.74]} />
            <meshBasicMaterial map={tacticalTex} />
          </mesh>
        )}
      </group>

      {/* Rolling Magnetic Coach Whiteboard di samping Layar Taktik */}
      <group position={[s * 8.65, 0, -51.25]} rotation={[0, s * -0.26, 0]}>
        <mesh position={[-0.64, 0.92, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.82, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0.64, 0.92, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.82, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.32, 0]} castShadow>
          <boxGeometry args={[1.28, 0.92, 0.05]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.28} />
        </mesh>
        {tacticalTex && (
          <mesh position={[0, 1.32, 0.03]}>
            <planeGeometry args={[1.18, 0.82]} />
            <meshBasicMaterial map={tacticalTex} />
          </mesh>
        )}
      </group>

      {/* 8 Kursi Taktik Organik Melengkung (2 Baris x 4 Kursi) — Menghadap Utara (-Z) tepat ke Layar 75"! */}
      <group position={[s * 11.45, 0, -48.95]}>
        {[-1.2, -0.4, 0.4, 1.2].map((xc, i) => (
          <OrganicTacticalChair key={`tr1-${i}`} position={[xc, 0, -0.68]} rotationY={Math.PI} />
        ))}
        {[-1.2, -0.4, 0.4, 1.2].map((xc, i) => (
          <OrganicTacticalChair key={`tr2-${i}`} position={[xc, 0, 0.56]} rotationY={Math.PI} />
        ))}
      </group>

      {/* Team Hydration Mini-Fridge rapat di Sudut Dinding Mix Zone (x = s * 7.28, z = -51.48) */}
      <group position={[s * 7.28, 0, -51.48]}>
        <IlluminatedGlassFridge position={[0, 0, 0]} rotationY={0} height={1.36} />
      </group>

      {/* ==================== SUB-RUANG B TERPISAH: PHYSIO, MASSAGE & MINI-GYM ROOM ==================== */}
      <SeparatePhysioAndMiniGymRoom s={s} accentColor={accentColor} />
    </group>
  );
}
