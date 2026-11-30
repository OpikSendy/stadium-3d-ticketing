"use client";

import React, { useMemo, useEffect } from "react";
import * as THREE from "three";
import { createTubeFromPoints, getBeveledPadGeometry } from "../OrganicFurnitureGeometry";

/**
 * Pustaka Komponen Sanitair Porselen Realistis V18 — GarudaFutsal Arena
 * Semua geometri di-cache global agar zero re-allocation antar re-render.
 * Komponen: RealisticToilet3D, RealisticUrinal3D, JetHandDryer3D, PedalWasteBin3D,
 *            RealisticVanityRow, RealisticCubicleDoor, RealisticWudhuRow
 */

const sanitaryGeomCache = new Map<string, THREE.BufferGeometry>();

function getRoundedBoxGeom(w: number, h: number, d: number, r = 0.015): THREE.BufferGeometry {
  const key = `rbox_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r.toFixed(3)}`;
  if (sanitaryGeomCache.has(key)) return sanitaryGeomCache.get(key)!;
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  shape.moveTo(-hw, -d / 2);
  shape.lineTo(hw, -d / 2);
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  shape.lineTo(w / 2, hd);
  shape.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
  shape.lineTo(-hw, d / 2);
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
  shape.lineTo(-w / 2, -hd);
  shape.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - 0.03),
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  sanitaryGeomCache.set(key, g);
  return g;
}

function getToiletBowlGeom(): THREE.BufferGeometry {
  const key = "toilet_bowl_v18";
  if (sanitaryGeomCache.has(key)) return sanitaryGeomCache.get(key)!;
  // Lathe bowl — profil oval dari samping
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.02),
    new THREE.Vector2(0.22, 0.09),
    new THREE.Vector2(0.26, 0.19),
    new THREE.Vector2(0.24, 0.29),
    new THREE.Vector2(0.19, 0.36),
    new THREE.Vector2(0.12, 0.40),
    new THREE.Vector2(0.0, 0.42),
  ];
  const g = new THREE.LatheGeometry(pts, 24);
  sanitaryGeomCache.set(key, g);
  return g;
}

function getUrinalBowlGeom(): THREE.BufferGeometry {
  const key = "urinal_bowl_v18";
  if (sanitaryGeomCache.has(key)) return sanitaryGeomCache.get(key)!;
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.09, 0.03),
    new THREE.Vector2(0.16, 0.12),
    new THREE.Vector2(0.18, 0.24),
    new THREE.Vector2(0.14, 0.36),
    new THREE.Vector2(0.08, 0.44),
    new THREE.Vector2(0.0, 0.47),
  ];
  const g = new THREE.LatheGeometry(pts, 20);
  sanitaryGeomCache.set(key, g);
  return g;
}

function getSinkBowlGeom(): THREE.BufferGeometry {
  const key = "sink_bowl_v18";
  if (sanitaryGeomCache.has(key)) return sanitaryGeomCache.get(key)!;
  // Basin sink rectangular dengan bevel bawah
  const shape = new THREE.Shape();
  shape.moveTo(-0.26, -0.17);
  shape.lineTo(0.26, -0.17);
  shape.quadraticCurveTo(0.3, -0.17, 0.3, -0.13);
  shape.lineTo(0.3, 0.13);
  shape.quadraticCurveTo(0.3, 0.17, 0.26, 0.17);
  shape.lineTo(-0.26, 0.17);
  shape.quadraticCurveTo(-0.3, 0.17, -0.3, 0.13);
  shape.lineTo(-0.3, -0.13);
  shape.quadraticCurveTo(-0.3, -0.17, -0.26, -0.17);
  const hole = new THREE.Path();
  hole.moveTo(-0.22, -0.13);
  hole.lineTo(0.22, -0.13);
  hole.quadraticCurveTo(0.25, -0.13, 0.25, -0.1);
  hole.lineTo(0.25, 0.1);
  hole.quadraticCurveTo(0.25, 0.13, 0.22, 0.13);
  hole.lineTo(-0.22, 0.13);
  hole.quadraticCurveTo(-0.25, 0.13, -0.25, 0.1);
  hole.lineTo(-0.25, -0.1);
  hole.quadraticCurveTo(-0.25, -0.13, -0.22, -0.13);
  (shape as THREE.Shape).holes.push(hole as THREE.Path);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  sanitaryGeomCache.set(key, g);
  return g;
}

// ─────────────────────────── TOILET ─────────────────────────────

export function RealisticToilet3D({
  position,
  rotationY = 0,
  rotY,
}: {
  position: [number, number, number];
  rotationY?: number;
  rotY?: number;
}) {
  const yaw = rotY ?? rotationY;
  const bowlGeom = useMemo(() => getToiletBowlGeom(), []);
  const baseGeom = useMemo(() => getRoundedBoxGeom(0.42, 0.44, 0.65, 0.025), []);
  const tankGeom = useMemo(() => getRoundedBoxGeom(0.38, 0.42, 0.18, 0.018), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.44, 0.045, 0.56, 0.06, 0.018), []);

  const MAT_PORSELEN = { color: "#f0ede8", roughness: 0.14, metalness: 0.0 };
  const MAT_CHROME = { color: "#dde3ec", metalness: 0.9, roughness: 0.12 };

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* Dasar Porselen */}
      <mesh geometry={baseGeom} position={[0, 0.22, 0.04]} castShadow>
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Tanki Air Belakang */}
      <mesh geometry={tankGeom} position={[0, 0.65, 0.3]} castShadow>
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Tutup Tanki */}
      <mesh position={[0, 0.88, 0.3]} castShadow>
        <boxGeometry args={[0.38, 0.03, 0.18]} />
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Bowl Porselen (lathe) */}
      <mesh geometry={bowlGeom} position={[0, 0.44, -0.04]} rotation={[0, 0, 0]} castShadow>
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Dudukan Toilet */}
      <mesh geometry={seatGeom} position={[0, 0.46, -0.04]} castShadow>
        <meshStandardMaterial color="#e8e4de" roughness={0.22} metalness={0.0} />
      </mesh>
      {/* Tombol Flush Chrome */}
      <mesh position={[0, 0.9, 0.22]} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 0.012, 14]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
    </group>
  );
}

// ─────────────────────────── URINAL ─────────────────────────────

export function RealisticUrinal3D({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const bowlGeom = useMemo(() => getUrinalBowlGeom(), []);
  const backPlateGeom = useMemo(() => getRoundedBoxGeom(0.38, 0.72, 0.1, 0.02), []);

  const MAT_PORSELEN = { color: "#eeece7", roughness: 0.12, metalness: 0.0 };
  const MAT_CHROME = { color: "#dce2ea", metalness: 0.88, roughness: 0.14 };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Backplate Dinding */}
      <mesh geometry={backPlateGeom} position={[0, 1.02, 0.05]} castShadow>
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Bowl Urinal (lathe dirotasi) */}
      <mesh
        geometry={bowlGeom}
        position={[0, 0.74, 0.14]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Pipa Flush Dinding */}
      <mesh position={[0, 1.26, 0.06]}>
        <cylinderGeometry args={[0.016, 0.016, 0.22, 8]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
      {/* Flush Sensor Strip */}
      <mesh position={[0, 1.14, 0.06]}>
        <boxGeometry args={[0.06, 0.03, 0.025]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Drain Cover Bawah */}
      <mesh position={[0, 0.58, 0.14]}>
        <cylinderGeometry args={[0.025, 0.025, 0.012, 10]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
    </group>
  );
}

// ─────────────────────────── JET HAND DRYER ─────────────────────

export function JetHandDryer3D({
  position,
  rotationY = 0,
  rotY,
}: {
  position: [number, number, number];
  rotationY?: number;
  rotY?: number;
}) {
  const yaw = rotY ?? rotationY;
  const bodyGeom = useMemo(() => getRoundedBoxGeom(0.26, 0.56, 0.18, 0.028), []);

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* Badan Dryer Matte Black */}
      <mesh geometry={bodyGeom} position={[0, 0.98, 0.09]} castShadow>
        <meshStandardMaterial color="#1a1a1a" roughness={0.36} metalness={0.42} />
      </mesh>
      {/* Slot Tangan (slot bawah) */}
      <mesh position={[0, 0.74, 0.1]}>
        <boxGeometry args={[0.18, 0.06, 0.12]} />
        <meshStandardMaterial color="#0f0f0f" roughness={0.5} />
      </mesh>
      {/* Sensor Strip */}
      <mesh position={[0, 1.08, 0.18]}>
        <boxGeometry args={[0.08, 0.025, 0.012]} />
        <meshStandardMaterial color="#1d4ed8" emissive="#2563eb" emissiveIntensity={0.6} />
      </mesh>
      {/* Logo / Branding Strip */}
      <mesh position={[0, 1.14, 0.18]}>
        <boxGeometry args={[0.14, 0.018, 0.012]} />
        <meshStandardMaterial color="#374151" roughness={0.3} />
      </mesh>
      {/* Mounting Plate Chrome */}
      <mesh position={[0, 0.98, 0.0]}>
        <boxGeometry args={[0.28, 0.6, 0.015]} />
        <meshStandardMaterial color="#c8d0dc" metalness={0.78} roughness={0.18} />
      </mesh>
    </group>
  );
}

// ─────────────────────────── PEDAL WASTE BIN ─────────────────────

export function PedalWasteBin3D({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Badan Stainless */}
      <mesh position={[0, 0.26, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.52, 14]} />
        <meshStandardMaterial color="#c8ced8" metalness={0.74} roughness={0.26} />
      </mesh>
      {/* Tutup Lid */}
      <mesh position={[0, 0.53, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.04, 14]} />
        <meshStandardMaterial color="#bec4ce" metalness={0.68} roughness={0.3} />
      </mesh>
      {/* Pedal Injak */}
      <mesh position={[0.08, 0.04, 0.12]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[0.09, 0.015, 0.11]} />
        <meshStandardMaterial color="#6b7280" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Logo Sampah (mini strip) */}
      <mesh position={[0, 0.26, 0.135]}>
        <boxGeometry args={[0.055, 0.055, 0.008]} />
        <meshStandardMaterial color="#374151" roughness={0.4} />
      </mesh>
    </group>
  );
}

// ─────────────────────────── VANITY ROW ─────────────────────────

export function RealisticVanityRow({
  position,
  rotationY = 0,
  rotY,
  count = 3,
  sinkCount,
  spacing = 0.72,
  mirrorWidth = 0.58,
}: {
  position: [number, number, number];
  rotationY?: number;
  rotY?: number;
  count?: number;
  sinkCount?: number;
  spacing?: number;
  mirrorWidth?: number;
}) {
  const yaw = rotY ?? rotationY;
  const finalCount = sinkCount ?? count;
  const counterGeom = useMemo(
    () => getRoundedBoxGeom(spacing * finalCount - 0.04, 0.045, 0.52, 0.02),
    [finalCount, spacing],
  );
  const sinkGeom = useMemo(() => getSinkBowlGeom(), []);

  const MAT_MARBLE = { color: "#e8e3dc", roughness: 0.18, metalness: 0.02 };
  const MAT_CHROME = { color: "#d8dfe8", metalness: 0.88, roughness: 0.14 };

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {/* Counter Top Marmer */}
      <mesh geometry={counterGeom} position={[0, 0.9, 0]} castShadow>
        <meshStandardMaterial {...MAT_MARBLE} />
      </mesh>
      {/* Cabinet Bawah */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[spacing * finalCount - 0.04, 0.88, 0.5]} />
        <meshStandardMaterial color="#f5f1ec" roughness={0.28} />
      </mesh>

      {Array.from({ length: finalCount }).map((_, i) => {
        const x = (i - (finalCount - 1) / 2) * spacing;
        return (
          <group key={`vanity-${i}`} position={[x, 0, 0]}>
            {/* Basin Sink */}
            <mesh geometry={sinkGeom} position={[0, 0.9, 0.0]} castShadow>
              <meshStandardMaterial {...MAT_MARBLE} />
            </mesh>
            {/* Drain Hole */}
            <mesh position={[0, 0.906, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.014, 10]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Faucet Neck */}
            <mesh position={[0, 0.98, -0.11]}>
              <cylinderGeometry args={[0.016, 0.014, 0.1, 8]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Faucet Spout (arc kecil) */}
            <mesh position={[0, 1.03, -0.06]} rotation={[0.42, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.09, 8]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Sensor Strip Faucet */}
            <mesh position={[0, 0.97, -0.17]}>
              <boxGeometry args={[0.04, 0.02, 0.012]} />
              <meshStandardMaterial color="#1e3a5f" roughness={0.3} />
            </mesh>
            {/* Mirror */}
            <mesh position={[0, 1.44, -0.24]}>
              <boxGeometry args={[mirrorWidth, 0.72, 0.012]} />
              <meshStandardMaterial
                color="#c8d4e8"
                metalness={0.72}
                roughness={0.06}
                transparent
                opacity={0.72}
              />
            </mesh>
            {/* Mirror Frame Chrome */}
            <mesh position={[0, 1.44, -0.236]}>
              <boxGeometry args={[mirrorWidth + 0.02, 0.74, 0.008]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Soap Dispenser */}
            <mesh position={[0.24, 0.96, -0.14]}>
              <cylinderGeometry args={[0.028, 0.025, 0.14, 10]} />
              <meshStandardMaterial color="#f5f0e8" roughness={0.3} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

// ─────────────────────────── CUBICLE DOOR ─────────────────────────

export function RealisticCubicleDoor({
  position,
  rotationY = 0,
  open = false,
  width = 0.72,
  height = 1.98,
}: {
  position: [number, number, number];
  rotationY?: number;
  open?: boolean;
  width?: number;
  height?: number;
}) {
  const panelGeom = useMemo(
    () => getRoundedBoxGeom(width, height, 0.038, 0.012),
    [width, height],
  );
  const frameGeom = useMemo(
    () => getRoundedBoxGeom(width + 0.04, height + 0.06, 0.055, 0.016),
    [width, height],
  );

  const doorRot = open ? Math.PI / 2 : 0;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Frame Aluminium Anodized */}
      <mesh geometry={frameGeom} position={[0, height / 2, 0]}>
        <meshStandardMaterial color="#8c9aaa" metalness={0.72} roughness={0.26} />
      </mesh>
      {/* Daun Pintu HPL Putih */}
      <group
        position={[open ? -width / 2 : 0, height / 2, 0]}
        rotation={[0, doorRot, 0]}
      >
        <mesh
          geometry={panelGeom}
          position={[open ? width / 2 : 0, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color="#f2ede6" roughness={0.28} />
        </mesh>
        {/* Gagang / Handle */}
        <mesh position={[open ? width / 2 - 0.08 : 0.08, -0.12, 0.028]}>
          <boxGeometry args={[0.025, 0.11, 0.025]} />
          <meshStandardMaterial color="#c8d0dc" metalness={0.82} roughness={0.18} />
        </mesh>
        {/* Lock Indicator */}
        <mesh position={[open ? width / 2 - 0.08 : 0.08, -0.26, 0.028]}>
          <boxGeometry args={[0.022, 0.03, 0.018]} />
          <meshStandardMaterial color={open ? "#16a34a" : "#dc2626"} roughness={0.3} />
        </mesh>
      </group>
      {/* Engsel Atas */}
      <mesh position={[(-width / 2) + 0.04, height - 0.14, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.08, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.76} roughness={0.2} />
      </mesh>
      {/* Engsel Bawah */}
      <mesh position={[(-width / 2) + 0.04, 0.22, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.08, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.76} roughness={0.2} />
      </mesh>
    </group>
  );
}

// ─────────────────────────── WUDHU ROW ─────────────────────────

export function RealisticWudhuRow({
  position,
  rotationY = 0,
  count = 4,
  spacing = 0.68,
}: {
  position: [number, number, number];
  rotationY?: number;
  count?: number;
  spacing?: number;
}) {
  const tileGeom = useMemo(
    () => getRoundedBoxGeom(spacing * count + 0.1, 0.055, 0.78, 0.02),
    [count, spacing],
  );

  const MAT_PORSELEN = { color: "#f0ede8", roughness: 0.14, metalness: 0.0 };
  const MAT_CHROME = { color: "#d8dfe8", metalness: 0.88, roughness: 0.14 };
  const MAT_TILE = { color: "#e8e4de", roughness: 0.22 };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Counter Granit Panjang */}
      <mesh geometry={tileGeom} position={[0, 0.86, 0]} castShadow>
        <meshStandardMaterial {...MAT_TILE} />
      </mesh>
      {/* Dinding Belakang Keramik */}
      <mesh position={[0, 1.14, -0.38]}>
        <boxGeometry args={[spacing * count + 0.12, 0.72, 0.012]} />
        <meshStandardMaterial color="#ede9e2" roughness={0.3} />
      </mesh>

      {Array.from({ length: count }).map((_, i) => {
        const x = (i - (count - 1) / 2) * spacing;
        return (
          <group key={`wudhu-${i}`} position={[x, 0, 0]}>
            {/* Basin Porselen Wudhu (lebih lebar & dangkal) */}
            <mesh position={[0, 0.88, 0.0]} castShadow>
              <cylinderGeometry args={[0.21, 0.19, 0.12, 20]} />
              <meshStandardMaterial {...MAT_PORSELEN} />
            </mesh>
            {/* Drain Stainless */}
            <mesh position={[0, 0.878, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.012, 10]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Faucet Leher Krom */}
            <mesh position={[0, 0.98, -0.19]}>
              <cylinderGeometry args={[0.014, 0.014, 0.1, 8]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Spout Arc */}
            <mesh position={[0, 1.03, -0.1]} rotation={[0.52, 0, 0]}>
              <cylinderGeometry args={[0.011, 0.011, 0.12, 8]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
            {/* Pemisah Partisi Tipis */}
            {i < count - 1 && (
              <mesh position={[spacing / 2, 0.86, 0]}>
                <boxGeometry args={[0.012, 0.6, 0.72]} />
                <meshStandardMaterial color="#c8bfb4" roughness={0.4} />
              </mesh>
            )}
            {/* Hook Handuk Krom */}
            <mesh position={[0.26, 1.08, -0.37]}>
              <cylinderGeometry args={[0.009, 0.009, 0.06, 8]} />
              <meshStandardMaterial {...MAT_CHROME} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
