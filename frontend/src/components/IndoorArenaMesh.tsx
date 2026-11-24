"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createConcretePbrSet,
  createFutsalWallScoreboardTexture,
  createSignTexture,
  createStairAoTexture,
} from "./ArenaTextures";
import { ArenaRoofTruss } from "./ArenaRoofTruss";
import { ArenaCourtAndDugout } from "./ArenaCourtAndDugout";
import { ArenaMainUpgradesMesh } from "./ArenaMainUpgradesMesh";

// Konstanta Geometri Ergonomis v6 (576 kursi, 68cm legroom Baris 1, tread 1.05m, rise 0.50m, ring concourse 360°)
// Sinkron presisi 1:1 dengan backend/src/stadium/geometry.ts & ArenaCollisionBounds.ts
export const ARENA_ROWS = 6;
export const FRONT_TREAD = 1.45;
export const ROW_DEPTH = 1.05;
export const ROW_RISE = 0.5;
export const BASE_STEP_H = 1.7;
export const TOP_CONCOURSE_H = 4.2; // 1.70 + 5 * 0.50
export const BASE_DIST_EW = 15.88; // Baris 1 pusat kursi -> 68cm legroom depan kaca balustrade!
export const BASE_DIST_NS = 26.28;
export const PIT_WALL_X = 14.8;
export const PIT_WALL_Z = 25.2;
export const OUTER_WALL_X = 24.2; // Inner face +-23.90m (Concourse 21.50..23.90m = lebar 2.40m!)
export const OUTER_WALL_Z = 34.6; // Inner face +-34.30m (Concourse 31.90..34.30m = lebar 2.40m!)

function WallLabel({
  text,
  position,
  rotation,
  size = [6.2, 1.5],
  fg = "#1e293b",
  bg = "transparent",
  fontSize = 86,
  border,
}: {
  text: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size?: [number, number];
  fg?: string;
  bg?: string;
  fontSize?: number;
  border?: string;
}) {
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture(text, { fg, bg, fontSize, border });
  }, [text, fg, bg, fontSize, border]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  if (!tex) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={tex}
        transparent={bg === "transparent"}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}

/**
 * Balustrade Kaca Tempered Bening + Tiang & Handrail Stainless Steel.
 */
function GlassBalustradeRun({
  position,
  length,
  rotationY = 0,
  height = 0.92,
}: {
  position: [number, number, number];
  length: number;
  rotationY?: number;
  height?: number;
}) {
  const postCount = Math.max(2, Math.round(length / 2.6) + 1);
  const postOffsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < postCount; i++) {
      arr.push(-length / 2 + (i / (postCount - 1)) * length);
    }
    return arr;
  }, [length, postCount]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[length, 0.07, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh position={[0, height / 2 + 0.02, 0]}>
        <planeGeometry args={[length - 0.04, height - 0.08]} />
        <meshStandardMaterial
          color="#e2e8f0"
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, height + 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, length + 0.04, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
      </mesh>
      {postOffsets.map((xOff, idx) => (
        <mesh key={idx} position={[xOff, height / 2 + 0.01, 0]}>
          <cylinderGeometry args={[0.02, 0.02, height + 0.02, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Pegangan Tangan Tangga Stainless Steel Miring di Tengah Tangga Blok (Ergonomi v6!).
 */
function InclinedStairHandrail({
  start,
  end,
}: {
  start: [number, number, number];
  end: [number, number, number];
}) {
  const { railGeom, posts } = useMemo(() => {
    const pA = new THREE.Vector3(start[0], start[1] + 0.92, start[2]);
    const pB = new THREE.Vector3(end[0], end[1] + 0.92, end[2]);
    const railCurve = new THREE.LineCurve3(pA, pB);
    const railGeom = new THREE.TubeGeometry(railCurve, 8, 0.024, 8, false);
    const posts: Array<[number, number, number]> = [0, 0.33, 0.66, 1].map((t) => [
      THREE.MathUtils.lerp(start[0], end[0], t),
      THREE.MathUtils.lerp(start[1], end[1], t) + 0.46,
      THREE.MathUtils.lerp(start[2], end[2], t),
    ]);
    return { railGeom, posts };
  }, [start, end]);

  useEffect(() => () => railGeom.dispose(), [railGeom]);

  return (
    <group>
      <mesh geometry={railGeom}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
      </mesh>
      {posts.map((p, idx) => (
        <mesh key={idx} position={p}>
          <cylinderGeometry args={[0.018, 0.018, 0.92, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Fasad Eksterior Stadion Bersudut Melengkung Halus (Fillet 3.8m) + Jendela Kaca Lantai Dasar
 * Persis seperti Architectural Maquette Cutaway Target!
 */
function RoundedStadiumFacade({
  isDaylight,
  wallMatProps,
  isCutawayOverview,
}: {
  isDaylight: boolean;
  wallMatProps: any;
  isCutawayOverview: boolean;
}) {
  const { outerRimGeom, baseDeckGeom } = useMemo(() => {
    const hw = OUTER_WALL_X + 0.45; // 24.65m
    const hl = OUTER_WALL_Z + 0.45; // 35.05m
    const r = 1.85; // Fillet sudut ramping agar 4 Menara Tangga Vomitory duduk 100% flush di dalam fasad!

    const makeRoundedRect = (w: number, l: number, rad: number) => {
      const s = new THREE.Shape();
      s.moveTo(-w + rad, -l);
      s.lineTo(w - rad, -l);
      s.quadraticCurveTo(w, -l, w, -l + rad);
      s.lineTo(w, l - rad);
      s.quadraticCurveTo(w, l, w - rad, l);
      s.lineTo(-w + rad, l);
      s.quadraticCurveTo(-w, l, -w, l - rad);
      s.lineTo(-w, -l + rad);
      s.quadraticCurveTo(-w, -l, -w + rad, -l);
      return s;
    };

    // Bibir dinding parapet luar setinggi 5.55m berlubang di tengah untuk arena (Extrude hollow ring!)
    const outer = makeRoundedRect(hw, hl, r);
    const inner = makeRoundedRect(OUTER_WALL_X - 0.02, OUTER_WALL_Z - 0.02, 1.35);
    outer.holes.push(inner);

    const outerRimGeom = new THREE.ExtrudeGeometry(outer, {
      depth: 1.55,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
      curveSegments: 10,
    });
    outerRimGeom.rotateX(Math.PI / 2);
    outerRimGeom.translate(0, 5.55, 0);

    // Podium beton tipis bawah menyangga fasad kaca perimeter (y = -0.38 .. -0.03 agar TIDAK menutup lantai lapangan y=0.02!)
    const baseShape = makeRoundedRect(hw + 0.2, hl + 0.2, r + 0.15);
    const baseDeckGeom = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.35,
      bevelEnabled: false,
      curveSegments: 10,
    });
    baseDeckGeom.rotateX(Math.PI / 2);
    baseDeckGeom.translate(0, -0.03, 0);

    return { outerRimGeom, baseDeckGeom };
  }, []);

  useEffect(() => {
    return () => {
      outerRimGeom.dispose();
      baseDeckGeom.dispose();
    };
  }, [outerRimGeom, baseDeckGeom]);

  // Bukaan penuh x = -22.0 .. +22.0 di lantai dasar Selatan menyatu 100% dengan Grand Mall Main Entrance Atrium (44m)!
  const southMullionXs = [-22.2, 22.2];
  const sideMullionZs = [-28, -22, -16, -10, -4, 2, 8, 14, 20, 26];

  return (
    <group>
      {/* Ring Parapet Beton Atas Melengkung Halus (y = 4.00 .. 5.55m) */}
      <mesh geometry={outerRimGeom} castShadow receiveShadow>
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      {/* Plinth Dasar Eksterior Stadion */}
      <mesh geometry={baseDeckGeom} receiveShadow>
        <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#334155"} roughness={0.85} />
      </mesh>

      {/* Fasad Kaca Sudut Selatan Luar Atrium (|x| = 22.0 .. 24.4, terbuka penuh 44m di tengah untuk Grand Mall Atrium!) */}
      <mesh position={[-23.2, 2.15, OUTER_WALL_Z + 0.26]}>
        <boxGeometry args={[2.4, 3.7, 0.14]} />
        <meshStandardMaterial
          color={isDaylight ? "#64748b" : "#1e293b"}
          roughness={0.14}
          metalness={0.55}
        />
      </mesh>
      <mesh position={[23.2, 2.15, OUTER_WALL_Z + 0.26]}>
        <boxGeometry args={[2.4, 3.7, 0.14]} />
        <meshStandardMaterial
          color={isDaylight ? "#64748b" : "#1e293b"}
          roughness={0.14}
          metalness={0.55}
        />
      </mesh>
      {southMullionXs.map((xm, i) => (
        <mesh key={`sm-${i}`} position={[xm, 2.15, OUTER_WALL_Z + 0.36]}>
          <boxGeometry args={[0.56, 3.85, 0.36]} />
          <meshStandardMaterial {...wallMatProps} />
        </mesh>
      ))}

      {/* Fasad Kaca Lantai Dasar Timur & Barat (x = ±24.46) */}
      {[-1, 1].map((xs, si) => (
        <group key={`ewf-${si}`}>
          <mesh position={[xs * (OUTER_WALL_X + 0.26), 2.15, 0]}>
            <boxGeometry args={[0.14, 3.7, 61.2]} />
            <meshStandardMaterial
              color={isDaylight ? "#64748b" : "#1e293b"}
              roughness={0.14}
              metalness={0.55}
            />
          </mesh>
          {sideMullionZs.map((zm, i) => (
            <mesh key={`ewm-${i}`} position={[xs * (OUTER_WALL_X + 0.36), 2.15, zm]}>
              <boxGeometry args={[0.36, 3.85, 0.56]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 4 Kantong Tangga Gate Recessed di Stage 1 Cutaway Overview (Sinkron 1:1 dengan posisi baru |x|=18.1, |z|=28.95) */}
      {isCutawayOverview &&
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([xSign, zSign], idx) => (
          <group
            key={`ctower-${idx}`}
            position={[xSign * 18.1, 4.62, zSign * 28.95]}
          >
            <mesh position={[0, 0.32, zSign * 2.08]} castShadow>
              <boxGeometry args={[3.56, 0.92, 0.22]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <mesh position={[xSign * 1.72, 0.32, 0]} castShadow>
              <boxGeometry args={[0.22, 0.92, 4.2]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
            <mesh position={[-xSign * 1.72, 0.32, 0]} castShadow>
              <boxGeometry args={[0.22, 0.92, 4.2]} />
              <meshStandardMaterial {...wallMatProps} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

/**
 * Sudut Terbuka 360° Concourse (V10-1):
 * - Fondasi Corner VIP Box presisi 1:1 (|x|=16.05..20.55, |z|=21.32..25.50 -> 0.00m celah kosong & nol beton sisa di depan VIP!)
 * - Pijakan akses datar Baris 1 (|x|=14.80..16.05, |z|=21.00..22.15) langsung menuju Tangga Servis Staff
 * - Lubang Tangga Gate Recessed di sisi dalam (|x|=16.40..19.80, |z|=26.90..31.00) sehingga Lorong Bawah 5.6m 100% bebas halangan!
 */
function OpenCornerConcourseSection({
  xSign,
  zSign,
  wallMatProps,
  stepMatProps,
}: {
  xSign: -1 | 1;
  zSign: -1 | 1;
  wallMatProps: any;
  stepMatProps: any;
}) {
  return (
    <group>
      {/* 1. Fondasi Beton Presisi 1:1 di Bawah Corner VIP Room (+1.70m: |x|=16.05..20.55, |z|=21.15..25.50 -> NOL sisa beton depan!) */}
      <mesh position={[xSign * 18.3, BASE_STEP_H / 2, zSign * 23.325]} receiveShadow>
        <boxGeometry args={[4.5, BASE_STEP_H, 4.35]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Bordes Akses Baris 1 ke Tangga Servis Staff (+1.70m: |x|=14.80..16.05, |z|=20.95..22.15) */}
      <mesh position={[xSign * 15.425, BASE_STEP_H / 2, zSign * 21.55]} receiveShadow>
        <boxGeometry args={[1.25, BASE_STEP_H, 1.2]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Struktur Penahan Sudut Sisi Lapangan Utara/Selatan (|x|=14.80..16.35, |z|=25.20..31.90, y=0..1.70m) */}
      <mesh position={[xSign * 15.575, BASE_STEP_H / 2, zSign * 28.55]} receiveShadow>
        <boxGeometry args={[1.55, BASE_STEP_H, 6.7]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* 2. Dek Concourse Sudut (+4.20m, tebal raker 0.40m di y=3.80..4.20m) Mengelilingi Lubang Tangga Gate Recessed (|x|=16.40..19.80, |z|=26.90..31.00)! */}
      {/* 2a. Apron Kedatangan Depan Puncak Tangga Gate (|x|=15.20..23.90, |z|=25.38..26.90 -> lebar 8.70m x 1.52m!) */}
      <mesh position={[xSign * 19.55, TOP_CONCOURSE_H - 0.2, zSign * 26.14]} receiveShadow>
        <boxGeometry args={[8.7, 0.4, 1.52]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* 2b. Jalur Tepi Dalam Sisi Lapangan (|x|=15.20..16.40, |z|=26.90..31.90) */}
      <mesh position={[xSign * 15.8, TOP_CONCOURSE_H - 0.2, zSign * 29.4]} receiveShadow>
        <boxGeometry args={[1.2, 0.4, 5.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* 2c. Boulevard Concourse Atas Sisi Luar (|x|=19.80..23.90, |z|=25.50..34.30 -> lebar lega 4.10m!) */}
      <mesh position={[xSign * 21.85, TOP_CONCOURSE_H - 0.2, zSign * 29.9]} receiveShadow>
        <boxGeometry args={[4.1, 0.4, 8.8]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* 2d. Penghubung Belakang Concourse Utara/Selatan (|x|=14.80..19.80, |z|=31.00..34.30) */}
      <mesh position={[xSign * 17.3, TOP_CONCOURSE_H - 0.2, zSign * 32.65]} receiveShadow>
        <boxGeometry args={[5.0, 0.4, 3.3]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* 3. Dinding Rapat Pengapit Corner VIP Room & Spandrel Sudut (+1.70m .. +4.20m -> 0.00m Celah ke VIP!) */}
      {/* Dinding Concourse Sisi |z| = 25.50 (permukaan dalam tepat di |z| = 25.38, tinggi penuh sampai +4.20m!) */}
      <mesh position={[xSign * 18.3, 2.95, zSign * 25.5]} receiveShadow>
        <boxGeometry args={[4.54, 2.5, 0.24]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      {/* Dinding Spandrel Vertikal Sisi Lapangan di bawah Dek Concourse (|x| = 15.32, |z| = 25.38..31.90) */}
      <mesh position={[xSign * 15.32, 2.95, zSign * 28.64]} receiveShadow>
        <boxGeometry args={[0.24, 2.5, 6.52]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Cheek Wall Tribun Timur/Barat (|z| = 21.15, permukaan dalam |z| = 21.32, tinggi penuh +4.20m mentok atap VIP!) */}
      <mesh position={[xSign * 18.8, 2.95, zSign * 21.15]} receiveShadow>
        <boxGeometry args={[5.5, 2.5, 0.34]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      {/* Cheek Wall Tribun Utara/Selatan (dimulai dari Baris 2 |z| = 26.65..31.90) */}
      <mesh position={[xSign * 14.95, 2.95, zSign * 29.275]} receiveShadow>
        <boxGeometry args={[0.34, 2.5, 5.25]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Balustrade Pengaman Pendek Tepi Selatan/Utara Bordes Tangga Servis (+1.70m, |x|=14.86..16.05 di |z|=22.14) */}
      <GlassBalustradeRun
        position={[xSign * 15.45, BASE_STEP_H, zSign * 22.14]}
        length={1.18}
        rotationY={0}
        height={0.88}
      />

      {/* BALUSTRADE KACA 90° ORTOGONAL RAPI DI TEPI DEK CONCOURSE ATAS (+4.20m) */}
      <GlassBalustradeRun
        position={[xSign * 18.36, TOP_CONCOURSE_H, zSign * 25.38]}
        length={6.32}
        rotationY={0}
        height={0.9}
      />
      <GlassBalustradeRun
        position={[xSign * 15.22, TOP_CONCOURSE_H, zSign * 28.65]}
        length={6.54}
        rotationY={Math.PI / 2}
        height={0.9}
      />
    </group>
  );
}

export function IndoorArenaMesh({
  isDaylight,
  scoreboard,
  isCutawayOverview = false,
}: {
  isDaylight: boolean;
  scoreboard: ScoreboardInfo;
  isCutawayOverview?: boolean;
}) {
  const stepConcrete = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(isDaylight, 8, 2, "step") : null),
    [isDaylight],
  );
  const wallConcrete = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(isDaylight, 6, 3, "wall") : null),
    [isDaylight],
  );
  const scoreboardTex = useMemo(
    () => (typeof document !== "undefined" ? createFutsalWallScoreboardTexture(scoreboard) : null),
    [scoreboard],
  );
  const stairAoTex = useMemo(
    () => (typeof document !== "undefined" ? createStairAoTexture() : null),
    [],
  );

  useEffect(() => {
    return () => {
      stepConcrete?.dispose();
      wallConcrete?.dispose();
      scoreboardTex?.dispose();
      stairAoTex?.dispose();
    };
  }, [stepConcrete, wallConcrete, scoreboardTex, stairAoTex]);

  const stepMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: stepConcrete?.map,
      roughnessMap: stepConcrete?.roughnessMap,
      roughness: 0.88,
      metalness: 0.04,
    }),
    [stepConcrete],
  );

  const wallMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: wallConcrete?.map,
      roughnessMap: wallConcrete?.roughnessMap,
      roughness: 0.9,
      metalness: 0.04,
    }),
    [wallConcrete],
  );

  const pillarColor = isDaylight ? "#94a3b8" : "#3b4656";
  const aisleColor = isDaylight ? "#d4dce6" : "#8b97a6";
  const wallSignColor = isDaylight ? "#1e293b" : "#cbd5e1";

  const rows = [0, 1, 2, 3, 4, 5];

  return (
    <group>
      {/* Studio Architectural Ground Plinth (Bersih & Tenang di Stage 1 Cutaway Overview!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, -12]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial
          color={isDaylight ? "#e8edf4" : "#0b1220"}
          roughness={0.94}
          metalness={0.02}
        />
      </mesh>

      {/* Fasad Eksterior Bersudut Melengkung + Jendela Kaca Lantai Dasar + 4 Menara Corner Vomitory */}
      <RoundedStadiumFacade
        isDaylight={isDaylight}
        wallMatProps={wallMatProps}
        isCutawayOverview={isCutawayOverview}
      />

      {/* STAGE-AWARE ROOF CUTAWAY: Atap Truss, Dinding Tinggi, & Jumbotron Otomatis Hadir Saat Masuk ke Dalam! */}
      {!isCutawayOverview && <ArenaRoofTruss isDaylight={isDaylight} />}

      {/* Lantai Beton Dasar Hall GOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[52, 74]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Lapangan FIFA Dual-Arc 6m, Gawang Berjaring Nilon Realistis & Branded Dugouts Home/Away */}
      <ArenaCourtAndDugout
        isDaylight={isDaylight}
        pitWallX={PIT_WALL_X}
        pitWallZ={PIT_WALL_Z}
      />

      {/* ==================== 6 TINGKAT BETON ERGONOMIS v6 (68cm Legroom Baris 1 + 1.05m Tread + 0.50m Rise) ==================== */}
      {rows.map((r) => {
        // Baris 1 (r=0): tread ekstra dalam 1.45m (14.80..16.25 EW, 25.20..26.65 NS) -> 68cm legroom depan kaca!
        // Baris 2-6 (r=1..5): tread 1.05m (16.25..21.50 EW, 26.65..31.90 NS) -> 52cm legroom + 13cm gap belakang!
        const treadDepth = r === 0 ? FRONT_TREAD : ROW_DEPTH;
        const innerEW = r === 0 ? PIT_WALL_X : PIT_WALL_X + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const innerNS = r === 0 ? PIT_WALL_Z : PIT_WALL_Z + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const centerEW = innerEW + treadDepth / 2;
        const centerNS = innerNS + treadDepth / 2;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        // V10-1: Baris 3..6 (r >= 2) pada Timur, Barat & Selatan dibuat plat raker struktural berongga (0.56m tebal -> overlap riser 6cm rapat!)
        // sehingga membuka Promenade Mall 5.60m + ceruk F&B / Toilet & Mushola dengan 0.00m celah antar baris kursi!
        const isHollowRaker = r >= 2;
        const ewSlabH = isHollowRaker ? 0.56 : stepH;
        const ewSlabY = isHollowRaker ? stepH - 0.28 : stepH / 2;
        const stepY = stepH / 2;

        return (
          <group key={`tier-${r}`}>
            {/* TIMUR (z: -21.0 .. +21.0, panjang 42.0m — 3 Blok T-1..T-3 dipisahkan 2 tangga aisle 2.20m di z = ±6.60!) */}
            <mesh position={[centerEW, ewSlabY, 0]} receiveShadow>
              <boxGeometry args={[treadDepth, ewSlabH, 42.0]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {[-6.6, 6.6].map((za, ai) => (
              <React.Fragment key={`ae-${ai}`}>
                <mesh position={[centerEW - 0.02, ewSlabY + 0.014, za]} receiveShadow>
                  <boxGeometry args={[treadDepth + 0.02, ewSlabH + 0.014, 2.2]} />
                  <meshStandardMaterial color={aisleColor} roughness={0.82} />
                </mesh>
                {/* Fancy Under-Tread Recessed Warm LED Lighting di Bawah Bibir Pijakan Tangga Blok Timur */}
                <mesh position={[innerEW - 0.025, stepH - 0.032, za]}>
                  <boxGeometry args={[0.024, 0.026, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
                <mesh position={[innerEW + treadDepth * 0.48, stepH + 0.22, za]}>
                  <boxGeometry args={[0.022, 0.024, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              </React.Fragment>
            ))}
            {stairAoTex && (
              <mesh
                position={[innerEW + 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              >
                <planeGeometry args={[41.8, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* BARAT (z: -21.0 .. +21.0, panjang 42.0m — 3 Blok B-1..B-3 dipisahkan 2 tangga aisle 2.20m di z = ±6.60!) */}
            <mesh position={[-centerEW, ewSlabY, 0]} receiveShadow>
              <boxGeometry args={[treadDepth, ewSlabH, 42.0]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {[-6.6, 6.6].map((za, ai) => (
              <React.Fragment key={`aw-${ai}`}>
                <mesh position={[-centerEW + 0.02, ewSlabY + 0.014, za]} receiveShadow>
                  <boxGeometry args={[treadDepth + 0.02, ewSlabH + 0.014, 2.2]} />
                  <meshStandardMaterial color={aisleColor} roughness={0.82} />
                </mesh>
                {/* Fancy Under-Tread Recessed Warm LED Lighting di Bawah Bibir Pijakan Tangga Blok Barat */}
                <mesh position={[-innerEW + 0.025, stepH - 0.032, za]}>
                  <boxGeometry args={[0.024, 0.026, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
                <mesh position={[-innerEW - treadDepth * 0.48, stepH + 0.22, za]}>
                  <boxGeometry args={[0.022, 0.024, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              </React.Fragment>
            ))}
            {stairAoTex && (
              <mesh
                position={[-innerEW - 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, Math.PI / 2]}
              >
                <planeGeometry args={[41.8, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* UTARA KIRI (BLOK U-1: x = -14.80..-2.50, dengan tangga samping aman 1.17m di tepi lorong!) */}
            <mesh position={[-8.65, stepY, -centerNS]} receiveShadow>
              <boxGeometry args={[12.3, stepH, treadDepth]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[-3.05, stepY + 0.014, -centerNS + 0.02]} receiveShadow>
              <boxGeometry args={[1.1, stepH + 0.014, treadDepth + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            <mesh position={[-3.05, stepH - 0.032, -innerNS + 0.025]}>
              <boxGeometry args={[0.96, 0.026, 0.024]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>

            {/* UTARA KANAN (BLOK U-2: x = +2.50..+14.80, tangga samping aman 1.17m di tepi lorong!) */}
            <mesh position={[8.65, stepY, -centerNS]} receiveShadow>
              <boxGeometry args={[12.3, stepH, treadDepth]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[3.05, stepY + 0.014, -centerNS + 0.02]} receiveShadow>
              <boxGeometry args={[1.1, stepH + 0.014, treadDepth + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            <mesh position={[3.05, stepH - 0.032, -innerNS + 0.025]}>
              <boxGeometry args={[0.96, 0.026, 0.024]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>

            {/* SELATAN (x = -14.80..+14.80, Baris 6 berongga di bawah untuk Lorong Bawah Tribun Selatan!) */}
            <mesh position={[0, ewSlabY, centerNS]} receiveShadow>
              <boxGeometry args={[29.6, ewSlabH, treadDepth]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, ewSlabY + 0.014, centerNS - 0.02]} receiveShadow>
              <boxGeometry args={[2.8, ewSlabH + 0.014, treadDepth + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, stepH - 0.032, innerNS - 0.025]}>
              <boxGeometry args={[2.58, 0.026, 0.024]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[0, stepH + 0.004, innerNS + 0.16]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
              >
                <planeGeometry args={[29.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* ==================== 360° CONTINUOUS UPPER PERIMETER CONCOURSE RING (y = +4.20m — Berongga 3.75m di Bawahnya!) ==================== */}
      <mesh position={[22.7, TOP_CONCOURSE_H - 0.225, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.45, 51.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[-22.7, TOP_CONCOURSE_H - 0.225, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.45, 51.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[-8.65, TOP_CONCOURSE_H / 2, -33.1]} receiveShadow>
        <boxGeometry args={[12.3, TOP_CONCOURSE_H, 2.4]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[8.65, TOP_CONCOURSE_H / 2, -33.1]} receiveShadow>
        <boxGeometry args={[12.3, TOP_CONCOURSE_H, 2.4]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Sky-Bridge Concourse di atas Portal Lorong Pemain Utara (y = 3.65..4.20m) */}
      <mesh position={[0, 3.92, -29.8]} receiveShadow>
        <boxGeometry args={[5.2, 0.56, 9.2]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[0, TOP_CONCOURSE_H - 0.225, 33.1]} receiveShadow>
        <boxGeometry args={[29.6, 0.45, 2.4]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* ==================== BALUSTRADE KACA TEMPERED DEPAN (+1.70m), SIDE GUARDRAIL UTARA & REAR PARAPET (+4.20m) ==================== */}
      {/* Bibir Depan Tribun +1.70m (68cm bersih di depan kursi Baris 1!) */}
      <GlassBalustradeRun position={[PIT_WALL_X + 0.06, BASE_STEP_H, 0]} length={41.8} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-PIT_WALL_X - 0.06, BASE_STEP_H, 0]} length={41.8} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-8.65, BASE_STEP_H, -PIT_WALL_Z - 0.06]} length={12.2} />
      <GlassBalustradeRun position={[8.65, BASE_STEP_H, -PIT_WALL_Z - 0.06]} length={12.2} />
      <GlassBalustradeRun position={[0, TOP_CONCOURSE_H, -PIT_WALL_Z - 0.08]} length={5.0} />
      <GlassBalustradeRun position={[0, BASE_STEP_H, PIT_WALL_Z + 0.06]} length={29.4} />

      {/* Side Guardrail Kaca Pengaman Tepi Jurang Portal Lorong Utara (x = ±2.54m — 0% risiko jatuh!) */}
      <GlassBalustradeRun position={[-2.54, TOP_CONCOURSE_H, -28.55]} length={6.6} rotationY={Math.PI / 2} height={0.95} />
      <GlassBalustradeRun position={[2.54, TOP_CONCOURSE_H, -28.55]} length={6.6} rotationY={Math.PI / 2} height={0.95} />

      {/* Rear Safety Glass Parapet di Belakang Baris 6 — Menyambung Rapat 90° ke Balustrade Gate di |z| = 25.32! */}
      {[
        { zc: -16.6, len: 17.44 },
        { zc: 0.0, len: 10.6 },
        { zc: 16.6, len: 17.44 },
      ].map((seg, i) => (
        <React.Fragment key={`rpar-ew-${i}`}>
          <GlassBalustradeRun
            position={[21.52, TOP_CONCOURSE_H, seg.zc]}
            length={seg.len}
            rotationY={Math.PI / 2}
            height={0.86}
          />
          <GlassBalustradeRun
            position={[-21.52, TOP_CONCOURSE_H, seg.zc]}
            length={seg.len}
            rotationY={Math.PI / 2}
            height={0.86}
          />
        </React.Fragment>
      ))}
      {[-8.2, 8.2].map((xc, i) => (
        <GlassBalustradeRun key={`rpar-s-${i}`} position={[xc, TOP_CONCOURSE_H, 31.92]} length={13.0} height={0.86} />
      ))}

      {/* Stainless Steel Center Stair Handrails di Semua Tangga Blok (2 Tangga Timur & Barat z=±6.6, Selatan, & Samping Utara) */}
      {[-6.6, 6.6].map((za, i) => (
        <React.Fragment key={`hr-ew-${i}`}>
          <InclinedStairHandrail start={[PIT_WALL_X + 0.4, BASE_STEP_H, za]} end={[21.4, TOP_CONCOURSE_H, za]} />
          <InclinedStairHandrail start={[-PIT_WALL_X - 0.4, BASE_STEP_H, za]} end={[-21.4, TOP_CONCOURSE_H, za]} />
        </React.Fragment>
      ))}
      <InclinedStairHandrail start={[0, BASE_STEP_H, PIT_WALL_Z + 0.4]} end={[0, TOP_CONCOURSE_H, 31.8]} />
      <InclinedStairHandrail start={[-3.05, BASE_STEP_H, -PIT_WALL_Z - 0.4]} end={[-3.05, TOP_CONCOURSE_H, -31.8]} />
      <InclinedStairHandrail start={[3.05, BASE_STEP_H, -PIT_WALL_Z - 0.4]} end={[3.05, TOP_CONCOURSE_H, -31.8]} />

      {/* 4 Sudut Ring Concourse 360° Terbuka */}
      <OpenCornerConcourseSection xSign={1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={-1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={-1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />

      {/* Upgrade Arena Utama v7: Commentator Booth (Barat +4.20m), 4 Vomitory Gates, South Main Lobby & 12 Waste Bins */}
      <ArenaMainUpgradesMesh isCutawayOverview={isCutawayOverview} />

      {/* Plakat Nomor Baris Tangga (B1 - B6) mengapit 2 tangga aisle z = ±6.60m Timur & Barat */}
      {rows.map((r) => {
        const innerEW = r === 0 ? PIT_WALL_X : PIT_WALL_X + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const label = `B${r + 1}`;
        return (
          <React.Fragment key={label}>
            {[-7.82, -5.38, 5.38, 7.82].map((zp, pi) => (
              <React.Fragment key={`plq-${label}-${pi}`}>
                <WallLabel
                  text={label}
                  position={[innerEW - 0.015, stepH - 0.14, zp]}
                  rotation={[0, -Math.PI / 2, 0]}
                  size={[0.34, 0.2]}
                  bg="#f8fafc"
                  fg="#0f172a"
                  border="#cbd5e1"
                  fontSize={64}
                />
                <WallLabel
                  text={label}
                  position={[-innerEW + 0.015, stepH - 0.14, zp]}
                  rotation={[0, Math.PI / 2, 0]}
                  size={[0.34, 0.2]}
                  bg="#f8fafc"
                  fg="#0f172a"
                  border="#cbd5e1"
                  fontSize={64}
                />
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}

      {/* ==================== DINDING TINGGI, SIGNAGE, CLERESTORY & JUMBOTRON (HANYA SAAT DI DALAM ARENA — STAGE-AWARE CUTAWAY!) ==================== */}
      {!isCutawayOverview && (
        <group>
          {/* Dinding Utara Kiri & Kanan (x = ±24.2, z = -34.6 — menyisakan lubang Portal Lorong Pemain x: -2.5..+2.5!) */}
          <mesh position={[-13.5, 10.2, -OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[22.0, 20.4, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[13.5, 10.2, -OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[22.0, 20.4, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[0, 12.0, -OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[5.0, 16.8, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>

          {/* Galeri Recessed Warm Cove-Lit di Bagian Atas Tribun Utara */}
          <mesh position={[0, 7.15, -32.9]} receiveShadow>
            <boxGeometry args={[31.0, 0.32, 3.2]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[0, 6.96, -33.7]}>
            <boxGeometry args={[30.2, 0.08, 0.14]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>

          {/* Dinding Selatan Atas — TERBUKA 22.0m di Lantai Dasar (x: -11.0..+11.0, y: 0..3.80m) TEMBUS GRAND MALL ATRIUM <-> PROMENADE! */}
          <mesh position={[-17.75, 10.2, OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[13.5, 20.4, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[17.75, 10.2, OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[13.5, 20.4, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[0, 12.1, OUTER_WALL_Z]} receiveShadow>
            <boxGeometry args={[22.0, 16.6, 0.6]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[OUTER_WALL_X, 10.2, 0]} receiveShadow>
            <boxGeometry args={[0.6, 20.4, 69.8]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[-OUTER_WALL_X, 10.2, 0]} receiveShadow>
            <boxGeometry args={[0.6, 20.4, 69.8]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>

          {/* Label 10 Blok (3 Timur, 3 Barat, 2 Utara, 2 Selatan) & 4 Tribun */}
          {[-13.2, 0.0, 13.2].map((zCenter, idx) => (
            <React.Fragment key={`blk-ew-${idx}`}>
              <WallLabel
                text={`BLOK T-${idx + 1}`}
                position={[OUTER_WALL_X - 0.36, 6.35, zCenter]}
                rotation={[0, -Math.PI / 2, 0]}
                size={[3.8, 0.82]}
                fg={wallSignColor}
                fontSize={82}
              />
              <WallLabel
                text={`BLOK B-${idx + 1}`}
                position={[-OUTER_WALL_X + 0.36, idx === 1 ? 5.65 : 6.35, zCenter]}
                rotation={[0, Math.PI / 2, 0]}
                size={[3.8, 0.82]}
                fg={wallSignColor}
                fontSize={82}
              />
            </React.Fragment>
          ))}
          {[-7.1, 7.1].map((xCenter, idx) => (
            <WallLabel
              key={`blk-u-${idx}`}
              text={`BLOK U-${idx + 1}`}
              position={[xCenter, 5.95, -OUTER_WALL_Z + 0.36]}
              rotation={[0, 0, 0]}
              size={[3.6, 0.8]}
              fg={wallSignColor}
              fontSize={82}
            />
          ))}
          {[-7.0, 7.0].map((xCenter, idx) => (
            <WallLabel
              key={`blk-s-${idx}`}
              text={`BLOK S-${idx + 1}`}
              position={[xCenter, 6.35, OUTER_WALL_Z - 0.36]}
              rotation={[0, Math.PI, 0]}
              size={[3.6, 0.8]}
              fg={wallSignColor}
              fontSize={82}
            />
          ))}

          <WallLabel text="UTARA" position={[0, 11.45, -OUTER_WALL_Z + 0.36]} rotation={[0, 0, 0]} size={[6.2, 1.45]} fg={wallSignColor} fontSize={92} />
          <WallLabel text="SELATAN" position={[0, 11.45, OUTER_WALL_Z - 0.36]} rotation={[0, Math.PI, 0]} size={[7.4, 1.45]} fg={wallSignColor} fontSize={92} />
          <WallLabel text="TIMUR" position={[OUTER_WALL_X - 0.36, 9.8, 0]} rotation={[0, -Math.PI / 2, 0]} size={[6.8, 1.75]} fg={wallSignColor} fontSize={100} />
          <WallLabel text="BARAT" position={[-OUTER_WALL_X + 0.36, 10.65, 0]} rotation={[0, Math.PI / 2, 0]} size={[6.8, 1.75]} fg={wallSignColor} fontSize={100} />

          {/* Pilar Kolom & Jendela Clerestory */}
          {[-18.5, -9.5, 9.5, 18.5].map((xCol, idx) => (
            <React.Fragment key={`col-ns-${idx}`}>
              <mesh position={[xCol, 9.8, -OUTER_WALL_Z + 0.32]}>
                <boxGeometry args={[0.74, 19.6, 0.52]} />
                <meshStandardMaterial color={pillarColor} roughness={0.8} />
              </mesh>
              <mesh position={[xCol, 9.8, OUTER_WALL_Z - 0.32]}>
                <boxGeometry args={[0.74, 19.6, 0.52]} />
                <meshStandardMaterial color={pillarColor} roughness={0.8} />
              </mesh>
            </React.Fragment>
          ))}
          {[-26, -18, -9, 9, 18, 26].map((zCol, idx) => (
            <React.Fragment key={`col-ew-${idx}`}>
              <mesh position={[OUTER_WALL_X - 0.32, 9.8, zCol]}>
                <boxGeometry args={[0.52, 19.6, 0.74]} />
                <meshStandardMaterial color={pillarColor} roughness={0.8} />
              </mesh>
              <mesh position={[-OUTER_WALL_X + 0.32, 9.8, zCol]}>
                <boxGeometry args={[0.52, 19.6, 0.74]} />
                <meshStandardMaterial color={pillarColor} roughness={0.8} />
              </mesh>
            </React.Fragment>
          ))}

          {[-14, -4.5, 4.5, 14].map((xWin, idx) => (
            <React.Fragment key={`win-ns-${idx}`}>
              <mesh position={[xWin, 12.8, -OUTER_WALL_Z + 0.35]}>
                <planeGeometry args={[6.8, 1.4]} />
                <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
              </mesh>
              <mesh position={[xWin, 12.8, OUTER_WALL_Z - 0.35]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[6.8, 1.4]} />
                <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
              </mesh>
            </React.Fragment>
          ))}
          {[-22, -13, -4.5, 4.5, 13, 22].map((zWin, idx) => (
            <React.Fragment key={`win-ew-${idx}`}>
              <mesh position={[OUTER_WALL_X - 0.35, 12.8, zWin]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[6.8, 1.4]} />
                <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
              </mesh>
              <mesh position={[-OUTER_WALL_X + 0.35, 12.8, zWin]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[6.8, 1.4]} />
                <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
              </mesh>
            </React.Fragment>
          ))}

          {/* 2 Papan Skor LED Futsal Wall-Mounted Ultrathin di Dinding Ujung Utara & Selatan (NOL Jumbotron Gantung Basket!) */}
          {[
            { pos: [0, 9.35, -OUTER_WALL_Z + 0.42] as [number, number, number], rotY: 0 },
            { pos: [0, 9.35, OUTER_WALL_Z - 0.42] as [number, number, number], rotY: Math.PI },
          ].map((sb, si) => (
            <group key={`wsb-${si}`} position={sb.pos} rotation={[0, sb.rotY, 0]}>
              <mesh>
                <boxGeometry args={[7.0, 1.62, 0.16]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
              </mesh>
              {scoreboardTex && (
                <mesh position={[0, 0, 0.088]}>
                  <planeGeometry args={[6.76, 1.48]} />
                  <meshBasicMaterial map={scoreboardTex} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
