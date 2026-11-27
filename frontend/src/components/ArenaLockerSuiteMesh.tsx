"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createBrushedHeaderTexture } from "./ArenaTextures";
import {
  IlluminatedGlassFridge,
  getBeveledPadGeometry,
  getCurvedBackShellGeometry,
} from "./OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "./shared/ArchitecturalDoors";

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

      <mesh position={[0, 2.0, 0.18]}>
        <boxGeometry args={[0.84, 0.026, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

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

function LShapeCornerCabinet({
  position,
  rotationY = 0,
  woodTex,
  woodTint,
  cabinetColor,
  accentColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  cabinetColor: string;
  accentColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.96, 3.52, 0.96]} />
        <meshStandardMaterial map={woodTex || undefined} color={cabinetColor} roughness={0.56} />
      </mesh>
      <mesh position={[0, 1.76, -0.49]}>
        <boxGeometry args={[0.18, 2.75, 0.025]} />
        <meshStandardMaterial color={accentColor} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.0, -0.49]}>
        <boxGeometry args={[0.82, 0.03, 0.03]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[0, 0.42, -0.49]}>
        <boxGeometry args={[0.9, 0.06, 0.03]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.55} />
      </mesh>
    </group>
  );
}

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

function CenterTeamEquipmentIsland({
  position,
  rotationY = 0,
  woodTex,
  woodTint,
  accentColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  accentColor: string;
}) {
  const topPad = useMemo(() => getBeveledPadGeometry(2.15, 0.13, 0.98, 0.09, 0.04), []);
  const bibPad = useMemo(() => getBeveledPadGeometry(0.44, 0.11, 0.34, 0.06, 0.03), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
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
      {[-0.3, 0.15].map((xt, i) => (
        <mesh key={`ptwl-${i}`} position={[xt, 0.3, 0]}>
          <boxGeometry args={[0.34, 0.12, 0.36]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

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
 * SUB-RUANG B TERPISAH: RUANG PHYSIO, MASSAGE & MINI-GYM (x = -48.5 .. -35.5m, |z| = 18.5 .. 23.8m)
 */
function SeparatePhysioAndMiniGymRoom({
  zSign,
  accentColor,
}: {
  zSign: -1 | 1;
  accentColor: string;
}) {
  const benchPad = useMemo(() => getBeveledPadGeometry(1.18, 0.09, 0.34, 0.05, 0.025), []);
  const isHome = zSign > 0;
  const mirrorRotY = isHome ? Math.PI : 0;

  return (
    <group>
      {/* Lantai Karet Gym Anti-Selip Gelap (x = -48.5 .. -35.5, |z| = 18.5 .. 23.8) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-42.0, 0.028, zSign * 21.15]} receiveShadow>
        <planeGeometry args={[12.85, 5.2]} />
        <meshStandardMaterial color="#1d222b" roughness={0.88} metalness={0.05} />
      </mesh>
      {/* Strip Ambang Aluminium Pintu Geser Gym (x = -44.1 .. -41.1, |z| = 18.5) */}
      <mesh position={[-42.6, 0.034, zSign * 18.5]}>
        <boxGeometry args={[2.9, 0.02, 0.16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* ZONA BARAT GYM: 2 MEJA PIJAT FISIOTERAPI + TROLI MEDIS + FOAM ROLLERS & KETTLEBELLS */}
      <PhysioMassageTable position={[-46.9, 0.028, zSign * 20.0]} rotationY={0} />
      <PhysioMassageTable position={[-46.9, 0.028, zSign * 22.15]} rotationY={0} />

      <group position={[-47.35, 0.028, zSign * 21.08]}>
        {[0.24, 0.76].map((sy, i) => (
          <mesh key={`trsh-${i}`} position={[0, sy, 0]} castShadow>
            <boxGeometry args={[0.44, 0.035, 0.66]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
          </mesh>
        ))}
        {[
          [-0.19, -0.3],
          [0.19, -0.3],
          [-0.19, 0.3],
          [0.19, 0.3],
        ].map(([lx, lz], i) => (
          <mesh key={`trl-${i}`} position={[lx, 0.42, lz]}>
            <cylinderGeometry args={[0.012, 0.012, 0.82, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.22} />
          </mesh>
        ))}
        <mesh position={[0, 0.88, -0.14]}>
          <boxGeometry args={[0.18, 0.18, 0.26]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        <mesh position={[0.095, 0.88, -0.14]}>
          <boxGeometry args={[0.01, 0.03, 0.09]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0.095, 0.88, -0.14]}>
          <boxGeometry args={[0.01, 0.09, 0.03]} />
          <meshBasicMaterial color="#dc2626" />
        </mesh>
        <mesh position={[0.04, 0.89, 0.16]}>
          <cylinderGeometry args={[0.034, 0.034, 0.22, 10]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.3} />
        </mesh>
      </group>

      {/* Rak Foam Roller & Kettlebells */}
      <group position={[-44.8, 0.028, zSign * 22.95]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.55, 1.12, 0.46]} />
          <meshStandardMaterial color="#181d25" metalness={0.55} roughness={0.42} />
        </mesh>
        {[-0.45, 0, 0.45].map((xf, fi) => (
          <mesh key={`frol-${fi}`} position={[xf, 1.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.4, 12]} />
            <meshStandardMaterial color={fi === 1 ? accentColor : "#334155"} roughness={0.78} />
          </mesh>
        ))}
        {[-0.4, 0, 0.4].map((xk, ki) => (
          <group key={`kb-${ki}`} position={[xk, 0.14, -zSign * 0.45]}>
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

      {/* ZONA TIMUR GYM: BACKLIT WALL MIRROR + DUMBBELL RACK + WEIGHT BENCH + 2 SPIN BIKES */}
      <group position={[-40.2, 1.56, zSign * 23.62]} rotation={[0, mirrorRotY, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[4.45, 2.38]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[4.3, 2.24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.07} />
        </mesh>
      </group>

      {/* 2-Tier Chrome Dumbbell Rack + 10 Hex Dumbbells */}
      <group position={[-40.2, 0.028, zSign * 23.02]} rotation={[0, mirrorRotY, 0]}>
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
                    <mesh key={`dw-${wi}`} position={[0, 0, zw]} rotation={[Math.PI / 2, 0, 0]}>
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

      {/* Adjustable Pro Weight Bench */}
      <group position={[-40.5, 0.028, zSign * 21.1]} rotation={[0, zSign * 0.18, 0]}>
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

      {/* 2 Pro Indoor Warm-Up Spin Bikes */}
      <ProIndoorSpinBike
        position={[-37.1, 0.028, zSign * 20.35]}
        rotationY={-Math.PI / 2}
        accentColor={accentColor}
      />
      <ProIndoorSpinBike
        position={[-37.1, 0.028, zSign * 22.05]}
        rotationY={-Math.PI / 2}
        accentColor={accentColor}
      />
    </group>
  );
}

/**
 * V12 Stage 2A — 1 Sayap Suite Ruang Ganti & Mini-Gym (Home BTS Z > 0 | Away BSP Z < 0):
 * - SUB-RUANG A (x = -48.5..-35.5, |z| = 6.95..18.5): 13-Unit Pro Lockers L-Shape + Center Island + 75" Tactical Screen + 8 Kursi Taktik
 * - SUB-RUANG B (x = -48.5..-35.5, |z| = 18.5..23.8): Ruang Physio, Massage & Mini-Gym Berkaca Akustik
 * - Bukaan pintu: Bus Corridor Portal (|z| = 6.95, x = -44.2..-40.8), Spa Door (x = -48.5, |z| = 14.5..17.0), Gym Door (|z| = 18.5, x = -44.1..-41.1)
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
  const isHome = side === "home";
  const zSign: -1 | 1 = isHome ? 1 : -1;

  const woodTint = isHome ? "#d4aa78" : "#6b4c39";
  const cabinetColor = isHome ? "#c69964" : "#262b33";
  const accentColor = isHome ? "#dc2626" : "#2563eb";
  const bootColor = isHome ? "#b91c1c" : "#1d4ed8";

  const gymHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("PHYSIO · MASSAGE & MINI-GYM")
        : null,
    [],
  );
  const spaHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("RECOVERY SPA & SAUNA")
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      gymHeaderTex?.dispose();
      spaHeaderTex?.dispose();
    };
  }, [gymHeaderTex, spaHeaderTex]);

  return (
    <group>
      {/* Lantai Karpet Sport Locker Hall (x = -48.5..-35.5, |z| = 6.95..18.5) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-42.0, 0.016, zSign * 12.725]} receiveShadow>
        <planeGeometry args={[13.0, 11.55]} />
        <meshStandardMaterial
          color={isHome ? "#363a42" : "#2d323b"}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Plafon Plaster Hangat + Cove LED Keliling (Terbuka saat Cutaway!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[-42.0, 3.6, zSign * 15.38]}>
            <boxGeometry args={[13.2, 0.14, 16.95]} />
            <meshStandardMaterial color="#e5dfd6" roughness={0.78} />
          </mesh>
          {[-47.6, -36.4].map((xc, i) => (
            <mesh key={`lcove-${i}`} position={[xc, 3.5, zSign * 12.7]}>
              <boxGeometry args={[0.08, 0.06, 10.4]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
          {[-45.0, -39.0].map((xg, i) => (
            <mesh key={`gyml-${i}`} position={[xg, 3.51, zSign * 21.15]}>
              <boxGeometry args={[3.4, 0.04, 0.14]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== DINDING PEMBUNGKUS LOCKER HALL & GYM ==================== */}
      {/* Dinding Timur Locker & Gym (x = -35.5, |z| = 6.95..23.8) */}
      <mesh position={[-35.5, 1.82, zSign * 15.38]} receiveShadow>
        <boxGeometry args={[0.26, 3.64, 16.95]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      {/* Dinding Luar Selatan (Home z = +23.8) / Utara (Away z = -23.8) */}
      <mesh position={[-42.0, 1.82, zSign * 23.8]} receiveShadow>
        <boxGeometry args={[13.2, 3.64, 0.28]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>

      {/* Dinding Pemisah Koridor Kedatangan (|z| = 6.95) dengan Bukaan Portal Tengah (x = -44.2..-40.8 terbuka!) */}
      <mesh position={[-46.35, 1.82, zSign * 6.95]} receiveShadow>
        <boxGeometry args={[4.3, 3.64, 0.24]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      <mesh position={[-38.15, 1.82, zSign * 6.95]} receiveShadow>
        <boxGeometry args={[5.3, 3.64, 0.24]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      <mesh position={[-42.5, 3.25, zSign * 6.95]}>
        <boxGeometry args={[3.4, 0.78, 0.24]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>

      {/* V15: Pintu Ganda Team Suite + RFID Reader (Aksen Merah BTS / Biru BSP, auto-open!) */}
      <ArchitecturalDoor3D
        position={[-42.5, 0.016, zSign * 6.95]}
        rotY={isHome ? Math.PI : 0}
        width={3.38}
        height={2.86}
        variant="team_suite_double"
        oakTex={woodTex}
        accentColor={accentColor}
        frameDepth={0.26}
        triggerDistance={4.0}
      />

      {/* Dinding Barat Locker & Gym (x = -48.5) dengan Bukaan Pintu Geser Spa (|z| = 14.5..17.0 terbuka!) */}
      <mesh position={[-48.5, 1.82, zSign * 10.725]} receiveShadow>
        <boxGeometry args={[0.26, 3.64, 7.55]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      <mesh position={[-48.5, 1.82, zSign * 20.4]} receiveShadow>
        <boxGeometry args={[0.26, 3.64, 6.8]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      <mesh position={[-48.5, 3.16, zSign * 15.75]}>
        <boxGeometry args={[0.26, 0.96, 2.5]} />
        <meshStandardMaterial color="#c9c2b6" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      {/* V15: Pintu Ganda Frosted Acoustic Glass menuju Recovery Spa (menjaga uap & privasi) */}
      <ArchitecturalDoor3D
        position={[-48.5, 0.016, zSign * 15.75]}
        rotY={Math.PI / 2}
        width={2.48}
        height={2.66}
        variant="double_frosted"
        oakTex={woodTex}
        frameDepth={0.26}
        triggerDistance={3.6}
      />
      {spaHeaderTex && (
        <mesh position={[-48.34, 2.94, zSign * 15.75]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.85, 0.28]} />
          <meshStandardMaterial map={spaHeaderTex} metalness={0.55} roughness={0.28} />
        </mesh>
      )}

      {/* ==================== PARTISI AKUSTIK & PINTU KACA GESER PHYSIO / MINI-GYM (|z| = 18.5) ==================== */}
      <mesh position={[-46.45, 1.82, zSign * 18.5]} receiveShadow>
        <boxGeometry args={[4.1, 3.64, 0.22]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      <mesh position={[-38.25, 1.82, zSign * 18.5]} receiveShadow>
        <boxGeometry args={[5.5, 3.64, 0.22]} />
        <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.84} />
      </mesh>
      {[-44.35, -41.05].map((xm, i) => (
        <mesh key={`gmul-${i}`} position={[xm, 1.82, zSign * 18.5]}>
          <boxGeometry args={[0.09, 3.64, 0.1]} />
          <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[-42.7, 2.64, zSign * 18.5]}>
        <boxGeometry args={[3.3, 0.08, 0.12]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[-42.7, 3.12, zSign * 18.5]}>
        <boxGeometry args={[3.26, 0.94, 0.04]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.18}
          roughness={0.05}
          depthWrite={false}
        />
      </mesh>
      {/* V15: Pintu Geser Kaca Akustik menuju Ruang Physio & Mini-Gym */}
      <ArchitecturalDoor3D
        position={[-42.7, 0.02, zSign * 18.5]}
        rotY={isHome ? Math.PI : 0}
        width={3.22}
        height={2.62}
        variant="sliding_glass_vip"
        frameDepth={0.2}
        triggerDistance={3.6}
      />
      {gymHeaderTex && (
        <mesh
          position={[-42.7, 2.94, zSign * 18.36]}
          rotation={[0, isHome ? Math.PI : 0, 0]}
        >
          <planeGeometry args={[2.1, 0.3]} />
          <meshStandardMaterial map={gymHeaderTex} metalness={0.55} roughness={0.28} />
        </mesh>
      )}

      {/* ==================== LOKER PRO L-SHAPE + KUBIKEL LATAR BELAKANG (15 UNIT KONTINYU) ==================== */}
      {/* Sayap Timur (8 Loker di x = -36.02 menghadap Barat ke tengah Locker Hall) */}
      {[8.45, 9.45, 10.45, 11.45, 12.45, 13.45, 14.45, 15.45].map((absZ, idx) => (
        <DenseProLockerBay
          key={`lkr-e-${side}-${idx}`}
          position={[-36.02, 0, zSign * absZ]}
          rotationY={-Math.PI / 2}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[idx % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}
      <LShapeCornerCabinet
        position={[-36.08, 0, zSign * 16.6]}
        rotationY={isHome ? Math.PI : 0}
        woodTex={woodTex}
        woodTint={woodTint}
        cabinetColor={cabinetColor}
        accentColor={accentColor}
      />
      {/* Sayap Partisi Timur (4 Loker di |z| = 17.92 menghadap balik ke Locker Hall) */}
      {[-37.05, -38.05, -39.05, -40.05].map((xl, idx) => (
        <DenseProLockerBay
          key={`lkr-p-${side}-${idx}`}
          position={[xl, 0, zSign * 17.92]}
          rotationY={isHome ? Math.PI : 0}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[(idx + 4) % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}
      {/* Sayap Partisi Barat (3 Loker di |z| = 17.92, x = -45.1..-47.1) terlihat langsung dari kamera */}
      {[-45.1, -46.1, -47.1].map((xl, idx) => (
        <DenseProLockerBay
          key={`lkr-pw-${side}-${idx}`}
          position={[xl, 0, zSign * 17.92]}
          rotationY={isHome ? Math.PI : 0}
          woodTex={woodTex}
          woodTint={woodTint}
          cabinetColor={cabinetColor}
          jerseyTex={jerseyTextures[(idx + 7) % jerseyTextures.length] || null}
          accentColor={accentColor}
          bootColor={bootColor}
        />
      ))}

      {/* ==================== PULAU TENGAH PERALATAN TIM ==================== */}
      <CenterTeamEquipmentIsland
        position={[-41.2, 0, zSign * 13.0]}
        rotationY={Math.PI / 2}
        woodTex={woodTex}
        woodTint={woodTint}
        accentColor={accentColor}
      />

      {/* ==================== ZONA BRIEFING TAKTIK: LAYAR 75" + WHITEBOARD + 8 KURSI ==================== */}
      <group position={[-48.32, 1.82, zSign * 10.75]} rotation={[0, Math.PI / 2, 0]}>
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

      {/* Rolling Magnetic Coach Whiteboard */}
      <group position={[-47.35, 0, zSign * 8.1]} rotation={[0, Math.PI / 2 - zSign * 0.28, 0]}>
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

      {/* 8 Kursi Taktik Organik Melengkung (2 Baris x 4 Kursi) menghadap Layar 75" (-X) */}
      <group position={[-45.45, 0, zSign * 10.75]}>
        {[-1.2, -0.4, 0.4, 1.2].map((zc, i) => (
          <OrganicTacticalChair key={`tr1-${i}`} position={[-0.62, 0, zc]} rotationY={-Math.PI / 2} />
        ))}
        {[-1.2, -0.4, 0.4, 1.2].map((zc, i) => (
          <OrganicTacticalChair key={`tr2-${i}`} position={[0.6, 0, zc]} rotationY={-Math.PI / 2} />
        ))}
      </group>

      {/* Team Hydration Mini-Fridge rapat di Dinding Barat */}
      <IlluminatedGlassFridge position={[-47.92, 0, zSign * 13.45]} rotationY={Math.PI / 2} height={1.36} />

      {/* ==================== SUB-RUANG B: PHYSIO, MASSAGE & MINI-GYM ==================== */}
      <SeparatePhysioAndMiniGymRoom zSign={zSign} accentColor={accentColor} />
    </group>
  );
}
