"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createConcretePbrSet,
  createScoreboardTexture,
  createSignTexture,
  createStairAoTexture,
} from "./ArenaTextures";
import { ArenaRoofTruss } from "./ArenaRoofTruss";
import { ArenaCourtAndDugout } from "./ArenaCourtAndDugout";

// Konstanta Geometri v5 (576 kursi, elevasi tribun +1.70m, run-off luas 4.8m–5.2m)
// Sinkron presisi 1:1 dengan backend/src/stadium/geometry.ts & ArenaCollisionBounds.ts
export const ARENA_ROWS = 6;
export const ROW_DEPTH = 0.94;
export const ROW_RISE = 0.48;
export const BASE_STEP_H = 1.7;
export const BASE_DIST_EW = 15.27;
export const BASE_DIST_NS = 25.67;
export const PIT_WALL_X = 14.8;
export const PIT_WALL_Z = 25.2;
export const OUTER_WALL_X = 23.1;
export const OUTER_WALL_Z = 33.5;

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
 * Balustrade Kaca Tempered Bening + Tiang & Handrail Stainless Steel di bibir tribun (+1.70m).
 * Memberi pengamanan realistis tanpa menghalangi sightline penonton Baris 1.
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
      {/* Channel Clamp Bawah Stainless */}
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[length, 0.07, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
      </mesh>
      {/* Panel Kaca Tempered Bening */}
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
      {/* Handrail Pipa Atas Stainless Steel */}
      <mesh position={[0, height + 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, length + 0.04, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
      </mesh>
      {/* Tiang Vertikal Stainless Steel */}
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
 * Terowongan & Teras Sudut (4 Corner Vomitory Terraces) yang menutup arena 360°
 * dengan ketinggian bibir +1.70m dan balustrade kaca tempered + stainless.
 */
function CornerVomitorySection({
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
      {/* Blok Lantai Retaining Corner +1.70m menyambungkan pit wall Timur/Barat & Utara/Selatan */}
      <mesh position={[xSign * 18.8, BASE_STEP_H / 2, zSign * 27.0]} receiveShadow>
        <boxGeometry args={[8.4, BASE_STEP_H, 12.4]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Dinding Sisi (Cheek Wall) pembatas ujung Tribun Timur/Barat */}
      <mesh position={[xSign * 18.8, 3.1, zSign * 20.95]} receiveShadow>
        <boxGeometry args={[8.4, 3.4, 0.42]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dinding Sisi (Cheek Wall) pembatas ujung Tribun Utara/Selatan */}
      <mesh position={[xSign * 14.95, 3.1, zSign * 29.2]} receiveShadow>
        <boxGeometry args={[0.42, 3.4, 8.2]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dek Balkon Atas Corner Concourse (+4.10m) */}
      <mesh position={[xSign * 19.1, 4.1, zSign * 29.4]} receiveShadow>
        <boxGeometry args={[7.8, 0.36, 7.6]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Balustrade Kaca di Tepi Teras Bawah Sudut (+1.70m) menghadap Lapangan */}
      <GlassBalustradeRun
        position={[xSign * 14.84, BASE_STEP_H, zSign * 23.0]}
        length={4.2}
        rotationY={Math.PI / 2}
      />

      {/* Balustrade Kaca di Balkon Sudut Atas (+4.28m) */}
      <GlassBalustradeRun
        position={[xSign * 15.25, 4.28, zSign * 25.65]}
        length={4.6}
        rotationY={xSign * zSign * (-Math.PI / 4)}
      />
    </group>
  );
}

export function IndoorArenaMesh({
  isDaylight,
  scoreboard,
}: {
  isDaylight: boolean;
  scoreboard: ScoreboardInfo;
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
    () => (typeof document !== "undefined" ? createScoreboardTexture(scoreboard) : null),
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
      roughness: 0.9,
      metalness: 0.04,
    }),
    [stepConcrete],
  );

  const wallMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: wallConcrete?.map,
      roughnessMap: wallConcrete?.roughnessMap,
      roughness: 0.92,
      metalness: 0.04,
    }),
    [wallConcrete],
  );

  const pillarColor = isDaylight ? "#94a3b8" : "#3b4656";
  const aisleColor = isDaylight ? "#d4dce6" : "#8b97a6";
  const wallSignColor = isDaylight ? "#1e293b" : "#cbd5e1";

  const rows = [0, 1, 2, 3, 4, 5];
  const topStepH = BASE_STEP_H + (ARENA_ROWS - 1) * ROW_RISE; // 4.10m

  return (
    <group>
      {/* Atap Lengkung Rangka Baja Diagonal (Bentang v5 46m) + Skylight & 20 LED Floodlights */}
      <ArenaRoofTruss isDaylight={isDaylight} />

      {/* Lantai Beton Dasar Hall GOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[52, 74]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Lapangan FIFA Dual-Arc 6m, Gawang Berjaring Nilon Realistis & Technical Area Dugout */}
      <ArenaCourtAndDugout
        isDaylight={isDaylight}
        pitWallX={PIT_WALL_X}
        pitWallZ={PIT_WALL_Z}
      />

      {/* 6 Tingkat Beton Arsitektural Tribun (+1.70m .. +4.10m) — Timur, Barat, Utara (Split Tunnel), Selatan */}
      {rows.map((r) => {
        const distEW = BASE_DIST_EW + r * ROW_DEPTH;
        const distNS = BASE_DIST_NS + r * ROW_DEPTH;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const stepY = stepH / 2;

        return (
          <group key={`tier-${r}`}>
            {/* TIMUR (z: -20.8 .. +20.8, panjang 41.6m) */}
            <mesh position={[distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH, stepH, 41.6]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[distEW - 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH + 0.02, stepH + 0.015, 2.4]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[distEW - ROW_DEPTH / 2 + 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              >
                <planeGeometry args={[41.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* BARAT (z: -20.8 .. +20.8, panjang 41.6m) */}
            <mesh position={[-distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH, stepH, 41.6]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[-distEW + 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH + 0.02, stepH + 0.015, 2.4]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[-distEW + ROW_DEPTH / 2 - 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, Math.PI / 2]}
              >
                <planeGeometry args={[41.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* UTARA KIRI (BLOK U-1: x = -14.80 .. -2.50, lebar 12.30m — membuka Portal Lorong Pemain 5.0m di x=0!) */}
            <mesh position={[-8.65, stepY, -distNS]} receiveShadow>
              <boxGeometry args={[12.3, stepH, ROW_DEPTH]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[-8.65, stepH + 0.004, -distNS + ROW_DEPTH / 2 - 0.16]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[12.1, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* UTARA KANAN (BLOK U-2: x = +2.50 .. +14.80, lebar 12.30m) */}
            <mesh position={[8.65, stepY, -distNS]} receiveShadow>
              <boxGeometry args={[12.3, stepH, ROW_DEPTH]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[8.65, stepH + 0.004, -distNS + ROW_DEPTH / 2 - 0.16]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[12.1, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* SELATAN (x = -14.80 .. +14.80, lebar 29.60m + tangga tengah) */}
            <mesh position={[0, stepY, distNS]} receiveShadow>
              <boxGeometry args={[29.6, stepH, ROW_DEPTH]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, stepY + 0.015, distNS - 0.02]} receiveShadow>
              <boxGeometry args={[2.6, stepH + 0.015, ROW_DEPTH + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[0, stepH + 0.004, distNS - ROW_DEPTH / 2 + 0.16]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
              >
                <planeGeometry args={[29.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Concourse Walkway Atas di Belakang Baris 6 (+4.10m) */}
      <mesh position={[21.62, topStepH / 2, 0]} receiveShadow>
        <boxGeometry args={[2.36, topStepH, 41.8]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[-21.62, topStepH / 2, 0]} receiveShadow>
        <boxGeometry args={[2.36, topStepH, 41.8]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Concourse Utara Kiri & Kanan (menyisakan lubang Lorong Pemain y = 0..3.6m di tengah!) */}
      <mesh position={[-8.65, topStepH / 2, -32.02]} receiveShadow>
        <boxGeometry args={[12.3, topStepH, 2.36]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[8.65, topStepH / 2, -32.02]} receiveShadow>
        <boxGeometry args={[12.3, topStepH, 2.36]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Sky-Bridge Atas di atas Portal Lorong Pemain Utara (y = 3.55..4.10m — Persis Concept Render 1!) */}
      <mesh position={[0, 3.82, -29.2]} receiveShadow>
        <boxGeometry args={[5.2, 0.56, 8.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Galeri Recessed Warm Cove-Lit di Bagian Atas Tribun Utara (Persis Concept Render 1!) */}
      <mesh position={[0, 6.95, -31.8]} receiveShadow>
        <boxGeometry args={[30.0, 0.32, 3.2]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[0, 6.76, -32.6]}>
        <boxGeometry args={[29.2, 0.08, 0.14]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      {/* Concourse Selatan */}
      <mesh position={[0, topStepH / 2, 32.02]} receiveShadow>
        <boxGeometry args={[29.6, topStepH, 2.36]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* 4 Balustrade Kaca Tempered + Tiang Stainless Steel di Bibir Tribun +1.70m */}
      <GlassBalustradeRun position={[PIT_WALL_X + 0.05, BASE_STEP_H, 0]} length={41.4} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-PIT_WALL_X - 0.05, BASE_STEP_H, 0]} length={41.4} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-8.65, BASE_STEP_H, -PIT_WALL_Z - 0.05]} length={12.2} />
      <GlassBalustradeRun position={[8.65, BASE_STEP_H, -PIT_WALL_Z - 0.05]} length={12.2} />
      {/* Balustrade Kaca di Atas Sky-Bridge Portal Lorong Pemain Utara */}
      <GlassBalustradeRun position={[0, 4.1, -PIT_WALL_Z - 0.08]} length={5.0} />
      <GlassBalustradeRun position={[0, BASE_STEP_H, PIT_WALL_Z + 0.05]} length={29.4} />

      {/* 4 Terowongan & Teras Sudut (Corner Vomitories) */}
      <CornerVomitorySection xSign={1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <CornerVomitorySection xSign={-1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <CornerVomitorySection xSign={1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <CornerVomitorySection xSign={-1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />

      {/* Plakat Nomor Baris Tangga (B1 - B6) di Tepi Lorong Timur & Barat */}
      {rows.map((r) => {
        const distEW = BASE_DIST_EW + r * ROW_DEPTH;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const label = `B${r + 1}`;
        return (
          <React.Fragment key={label}>
            <WallLabel
              text={label}
              position={[distEW - ROW_DEPTH / 2 - 0.015, stepH - 0.14, -1.4]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[distEW - ROW_DEPTH / 2 - 0.015, stepH - 0.14, 1.4]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[-distEW + ROW_DEPTH / 2 + 0.015, stepH - 0.14, -1.4]}
              rotation={[0, Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[-distEW + ROW_DEPTH / 2 + 0.015, stepH - 0.14, 1.4]}
              rotation={[0, Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
          </React.Fragment>
        );
      })}

      {/* Label Blok Besar & Tajam pada Dinding Belakang Tribun di Atas Baris 6 */}
      {[-6.1, 6.1].map((zCenter, idx) => (
        <React.Fragment key={`blk-ew-${idx}`}>
          <WallLabel
            text={`BLOK T-${idx + 1}`}
            position={[OUTER_WALL_X - 0.36, 6.15, zCenter]}
            rotation={[0, -Math.PI / 2, 0]}
            size={[3.8, 0.82]}
            fg={wallSignColor}
            fontSize={82}
          />
          <WallLabel
            text={`BLOK B-${idx + 1}`}
            position={[-OUTER_WALL_X + 0.36, 6.15, zCenter]}
            rotation={[0, Math.PI / 2, 0]}
            size={[3.8, 0.82]}
            fg={wallSignColor}
            fontSize={82}
          />
        </React.Fragment>
      ))}
      {[-6.85, 6.85].map((xCenter, idx) => (
        <React.Fragment key={`blk-ns-${idx}`}>
          <WallLabel
            text={`BLOK U-${idx + 1}`}
            position={[xCenter, 5.75, -OUTER_WALL_Z + 0.36]}
            rotation={[0, 0, 0]}
            size={[3.6, 0.8]}
            fg={wallSignColor}
            fontSize={82}
          />
          <WallLabel
            text={`BLOK S-${idx + 1}`}
            position={[xCenter, 6.15, OUTER_WALL_Z - 0.36]}
            rotation={[0, Math.PI, 0]}
            size={[3.6, 0.8]}
            fg={wallSignColor}
            fontSize={82}
          />
        </React.Fragment>
      ))}

      {/* 4 Dinding Beton Arsitektural GOR (x = ±23.10, z = ±33.50) — Utara Berlubang Portal Lorong Pemain */}
      {/* Dinding Utara Kiri & Kanan */}
      <mesh position={[-12.95, 9.9, -OUTER_WALL_Z]} receiveShadow>
        <boxGeometry args={[20.9, 19.8, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[12.95, 9.9, -OUTER_WALL_Z]} receiveShadow>
        <boxGeometry args={[20.9, 19.8, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      {/* Header Dinding Utara di Atas Portal Lorong Pemain (y = 3.60..19.80) */}
      <mesh position={[0, 11.7, -OUTER_WALL_Z]} receiveShadow>
        <boxGeometry args={[5.0, 16.2, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dinding Selatan, Timur & Barat Utuh */}
      <mesh position={[0, 9.9, OUTER_WALL_Z]} receiveShadow>
        <boxGeometry args={[46.8, 19.8, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[OUTER_WALL_X, 9.9, 0]} receiveShadow>
        <boxGeometry args={[0.6, 19.8, 67.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[-OUTER_WALL_X, 9.9, 0]} receiveShadow>
        <boxGeometry args={[0.6, 19.8, 67.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Label Arsitektur 4 Tribun di Dinding GOR */}
      <WallLabel
        text="UTARA"
        position={[0, 9.4, -OUTER_WALL_Z + 0.36]}
        rotation={[0, 0, 0]}
        size={[6.8, 1.8]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="SELATAN"
        position={[0, 9.4, OUTER_WALL_Z - 0.36]}
        rotation={[0, Math.PI, 0]}
        size={[8.0, 1.8]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="TIMUR"
        position={[OUTER_WALL_X - 0.36, 9.4, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[6.8, 1.8]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="BARAT"
        position={[-OUTER_WALL_X + 0.36, 9.4, 0]}
        rotation={[0, Math.PI / 2, 0]}
        size={[6.8, 1.8]}
        fg={wallSignColor}
        fontSize={100}
      />

      {/* Pilar Kolom Struktural Vertikal */}
      {[-18, -9.5, 9.5, 18].map((xCol, idx) => (
        <React.Fragment key={`col-ns-${idx}`}>
          <mesh position={[xCol, 9.6, -OUTER_WALL_Z + 0.32]}>
            <boxGeometry args={[0.74, 19.2, 0.52]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[xCol, 9.6, OUTER_WALL_Z - 0.32]}>
            <boxGeometry args={[0.74, 19.2, 0.52]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}
      {[-26, -18, -9, 9, 18, 26].map((zCol, idx) => (
        <React.Fragment key={`col-ew-${idx}`}>
          <mesh position={[OUTER_WALL_X - 0.32, 9.6, zCol]}>
            <boxGeometry args={[0.52, 19.2, 0.74]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[-OUTER_WALL_X + 0.32, 9.6, zCol]}>
            <boxGeometry args={[0.52, 19.2, 0.74]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jendela Clerestory Terang di Atas Dinding GOR */}
      {[-14, -4.5, 4.5, 14].map((xWin, idx) => (
        <React.Fragment key={`win-ns-${idx}`}>
          <mesh position={[xWin, 12.6, -OUTER_WALL_Z + 0.35]}>
            <planeGeometry args={[6.8, 1.4]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
          <mesh position={[xWin, 12.6, OUTER_WALL_Z - 0.35]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[6.8, 1.4]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
        </React.Fragment>
      ))}
      {[-22, -13, -4.5, 4.5, 13, 22].map((zWin, idx) => (
        <React.Fragment key={`win-ew-${idx}`}>
          <mesh position={[OUTER_WALL_X - 0.35, 12.6, zWin]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[6.8, 1.4]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
          <mesh position={[-OUTER_WALL_X + 0.35, 12.6, zWin]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[6.8, 1.4]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jumbotron Gantung 4 Sisi di Tengah Plafon (y = 9.4m — Proporsional dengan atap v5!) */}
      <group position={[0, 9.4, 0]}>
        {[-1.95, 1.95].map((xCab, ci) =>
          [-1.95, 1.95].map((zCab, zi) => (
            <mesh key={`cab-${ci}-${zi}`} position={[xCab, 5.1, zCab]}>
              <cylinderGeometry args={[0.035, 0.035, 9.2, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          )),
        )}
        <mesh>
          <boxGeometry args={[4.7, 2.1, 4.7]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
        </mesh>
        {scoreboardTex &&
          [
            { pos: [0, 0, 2.37] as [number, number, number], rot: [0, 0, 0] as [number, number, number] },
            { pos: [0, 0, -2.37] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number] },
            { pos: [2.37, 0, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number] },
            { pos: [-2.37, 0, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number] },
          ].map((face, fi) => (
            <mesh key={`jb-${fi}`} position={face.pos} rotation={face.rot}>
              <planeGeometry args={[4.42, 1.86]} />
              <meshBasicMaterial map={scoreboardTex} />
            </mesh>
          ))}
      </group>
    </group>
  );
}
