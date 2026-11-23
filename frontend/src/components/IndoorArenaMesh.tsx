"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createConcretePbrSet,
  createGoalStripeTexture,
  createScoreboardTexture,
  createSignTexture,
  createSponsorBoardTexture,
  createStairAoTexture,
  createVinylCourtPbrSet,
} from "./ArenaTextures";
import { ArenaRoofTruss } from "./ArenaRoofTruss";

// Dimensi seragam 6 baris x 12 kursi per blok (576 kursi) — sinkron presisi dengan backend/src/stadium/geometry.ts
export const ARENA_ROWS = 6;
export const ROW_DEPTH = 0.94;
export const ROW_RISE = 0.48;
export const BASE_STEP_H = 0.7;
export const BASE_DIST_EW = 13.45;
export const BASE_DIST_NS = 23.15;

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

function GoalPostStriped({
  position,
  backDir,
  stripeTex,
}: {
  position: [number, number, number];
  backDir: number;
  stripeTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position}>
      <mesh position={[-1.55, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.04, 12]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[1.55, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.04, 12]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[0, 2.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 3.2, 12]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>

      {/* Rangka Penopang Belakang */}
      <mesh position={[-1.55, 1.02, backDir * 1.05]}>
        <cylinderGeometry args={[0.032, 0.032, 2.04, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[1.55, 1.02, backDir * 1.05]}>
        <cylinderGeometry args={[0.032, 0.032, 2.04, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.02, backDir * 1.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 3.12, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[-1.55, 0.04, backDir * 0.52]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.05, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[1.55, 0.04, backDir * 0.52]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.05, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Jaring Gawang Futsal */}
      <mesh position={[0, 1.02, backDir * 0.52]}>
        <boxGeometry args={[3.08, 2.0, 1.04]} />
        <meshStandardMaterial color="#f8fafc" wireframe transparent opacity={0.44} />
      </mesh>
    </group>
  );
}

/**
 * Terowongan sudut (Corner Vomitory Tunnel) + dinding beton miring menyambungkan 4 tribun
 * sehingga gedung GOR tertutup utuh 360° tanpa celah kosong seperti mockup target!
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
      {/* Lantai Concourse Sudut */}
      <mesh position={[xSign * 16.5, 0.35, zSign * 25.8]} receiveShadow>
        <boxGeometry args={[7.4, 0.7, 7.6]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Portal Terowongan Masuk Gelap (Vomitory Opening) */}
      <mesh position={[xSign * 17.6, 1.95, zSign * 26.8]} rotation={[0, xSign * zSign * (Math.PI / 4), 0]}>
        <boxGeometry args={[3.6, 3.1, 0.55]} />
        <meshStandardMaterial color="#0f172a" roughness={0.95} />
      </mesh>

      {/* Dinding Cheek Wall Pembatas Tribun Timur/Barat di sudut */}
      <mesh position={[xSign * 16.2, 2.1, zSign * 17.5]} receiveShadow>
        <boxGeometry args={[6.4, 4.2, 0.48]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dinding Cheek Wall Pembatas Tribun Utara/Selatan di sudut */}
      <mesh position={[xSign * 11.4, 2.1, zSign * 25.8]} receiveShadow>
        <boxGeometry args={[0.48, 4.2, 6.4]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dek Beton Belakang Atas menyambung antar dinding sudut */}
      <mesh position={[xSign * 16.2, 3.3, zSign * 26.0]} receiveShadow>
        <boxGeometry args={[8.2, 0.42, 8.2]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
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
  const vinylCourt = useMemo(
    () => (typeof document !== "undefined" ? createVinylCourtPbrSet(isDaylight) : null),
    [isDaylight],
  );
  const sponsorTex = useMemo(
    () => (typeof document !== "undefined" ? createSponsorBoardTexture() : null),
    [],
  );
  const scoreboardTex = useMemo(
    () => (typeof document !== "undefined" ? createScoreboardTexture(scoreboard) : null),
    [scoreboard],
  );
  const stairAoTex = useMemo(
    () => (typeof document !== "undefined" ? createStairAoTexture() : null),
    [],
  );
  const stripeTex = useMemo(
    () => (typeof document !== "undefined" ? createGoalStripeTexture() : null),
    [],
  );

  useEffect(() => {
    return () => {
      stepConcrete?.dispose();
      wallConcrete?.dispose();
      vinylCourt?.dispose();
      sponsorTex?.dispose();
      scoreboardTex?.dispose();
      stairAoTex?.dispose();
      stripeTex?.dispose();
    };
  }, [stepConcrete, wallConcrete, vinylCourt, sponsorTex, scoreboardTex, stairAoTex, stripeTex]);

  const stepMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: stepConcrete?.map,
      bumpMap: stepConcrete?.bumpMap,
      bumpScale: 0.015,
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
      bumpMap: wallConcrete?.bumpMap,
      bumpScale: 0.022,
      roughnessMap: wallConcrete?.roughnessMap,
      roughness: 0.92,
      metalness: 0.04,
    }),
    [wallConcrete],
  );

  const pillarColor = isDaylight ? "#7c8898" : "#3b4656";
  const aisleColor = isDaylight ? "#d4dce6" : "#8b97a6";
  const wallSignColor = isDaylight ? "#1e293b" : "#cbd5e1";

  const rows = [0, 1, 2, 3, 4, 5];

  return (
    <group>
      {/* Atap Lengkung Rangka Baja Diagonal & 20 Lampu Sorot LED */}
      <ArenaRoofTruss isDaylight={isDaylight} />

      {/* Lantai Beton Dasar Hall GOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[46, 66]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Apron Perimeter Lapangan Biru Gelap Sport (Opsi A — Elegan seperti Mockup 1 & 3) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[25.8, 45.4]} />
        <meshPhysicalMaterial
          color={isDaylight ? "#1d4e9e" : "#163b7a"}
          roughness={0.34}
          metalness={0.05}
          clearcoat={0.25}
          clearcoatRoughness={0.28}
        />
      </mesh>

      {/* Lantai Utama Lapangan Futsal Vinyl Pro (20m x 40m) dengan Peta Roughness PBR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[20, 40]} />
        <meshPhysicalMaterial
          color="#ffffff"
          map={vinylCourt?.map}
          roughnessMap={vinylCourt?.roughnessMap}
          roughness={0.32}
          metalness={0.06}
          clearcoat={0.38}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Garis Putih Lapangan Futsal FIFA */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <ringGeometry args={[2.9, 3.04, 56]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, 0]}>
        <circleGeometry args={[0.18, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <planeGeometry args={[20, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.93, 0.028, 0]}>
        <planeGeometry args={[0.14, 40]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.93, 0.028, 0]}>
        <planeGeometry args={[0.14, 40]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, -19.93]}>
        <planeGeometry args={[20, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 19.93]}>
        <planeGeometry args={[20, 0.14]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Busur Penalti 6m Utara & Selatan */}
      {[-1, 1].map((dir) => (
        <group key={dir}>
          <mesh
            rotation={[-Math.PI / 2, 0, dir === -1 ? 0 : Math.PI]}
            position={[0, 0.028, dir * 19.93]}
          >
            <ringGeometry args={[5.88, 6.02, 48, 1, 0, Math.PI]} />
            <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, dir * 14]}>
            <circleGeometry args={[0.14, 18]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, dir * 10]}>
            <circleGeometry args={[0.12, 16]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* 2 Gawang Futsal Tiang Merah-Putih + Jaring */}
      <GoalPostStriped position={[0, 0, -20]} backDir={-1} stripeTex={stripeTex} />
      <GoalPostStriped position={[0, 0, 20]} backDir={1} stripeTex={stripeTex} />

      {/* Deretan Papan Sponsor Perimeter Lapangan Futsal (Timur, Utara, Selatan) */}
      {sponsorTex && (
        <>
          {/* Sisi Timur (kiri-kanan tangga tengah) */}
          {[-9.2, 9.2].map((zOff, idx) => (
            <group key={`sp-e-${idx}`} position={[12.55, 0.42, zOff]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh>
                <boxGeometry args={[14.2, 0.82, 0.14]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[14.0, 0.76]} />
                <meshStandardMaterial map={sponsorTex} roughness={0.35} />
              </mesh>
            </group>
          ))}
          {/* Sisi Utara & Selatan di samping gawang */}
          {[-6.5, 6.5].map((xOff, idx) => (
            <React.Fragment key={`sp-ns-${idx}`}>
              <group position={[xOff, 0.42, -22.25]}>
                <mesh>
                  <boxGeometry args={[8.4, 0.82, 0.14]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.08]}>
                  <planeGeometry args={[8.2, 0.76]} />
                  <meshStandardMaterial map={sponsorTex} roughness={0.35} />
                </mesh>
              </group>
              <group position={[xOff, 0.42, 22.25]} rotation={[0, Math.PI, 0]}>
                <mesh>
                  <boxGeometry args={[8.4, 0.82, 0.14]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0, 0.08]}>
                  <planeGeometry args={[8.2, 0.76]} />
                  <meshStandardMaterial map={sponsorTex} roughness={0.35} />
                </mesh>
              </group>
            </React.Fragment>
          ))}
        </>
      )}

      {/* Bench Pemain & Meja Pengawas di Sisi Barat Apron */}
      {[-6.5, 6.5].map((zBench, idx) => (
        <group key={`bench-${idx}`} position={[-11.35, 0, zBench]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.5, 0.08, 4.6]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[-0.22, 0.72, 0]} castShadow>
            <boxGeometry args={[0.08, 0.54, 4.6]} />
            <meshStandardMaterial color="#0f172a" roughness={0.42} metalness={0.4} />
          </mesh>
          {[-1.9, 0, 1.9].map((zl, li) => (
            <mesh key={li} position={[0, 0.21, zl]}>
              <boxGeometry args={[0.46, 0.42, 0.08]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Meja Pengawas Pertandingan */}
      <mesh position={[-11.2, 0.44, 0]} castShadow>
        <boxGeometry args={[0.78, 0.88, 2.3]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>

      {/* 6 Tingkat Beton Arsitektural Tribun (Timur, Barat, Utara, Selatan) + Stair AO Strips */}
      {rows.map((r) => {
        const distEW = BASE_DIST_EW + r * ROW_DEPTH;
        const distNS = BASE_DIST_NS + r * ROW_DEPTH;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const stepY = stepH / 2;

        return (
          <group key={`tier-${r}`}>
            {/* TIMUR */}
            <mesh position={[distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH, stepH, 34.6]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {/* Tangga Tengah Timur */}
            <mesh position={[distEW - 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH + 0.02, stepH + 0.015, 2.2]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {/* Baked AO Strip di sudut dalam anak tangga Timur */}
            {stairAoTex && (
              <mesh
                position={[distEW - ROW_DEPTH / 2 + 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              >
                <planeGeometry args={[34.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* BARAT */}
            <mesh position={[-distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH, stepH, 34.6]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[-distEW + 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[ROW_DEPTH + 0.02, stepH + 0.015, 2.2]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[-distEW + ROW_DEPTH / 2 - 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, Math.PI / 2]}
              >
                <planeGeometry args={[34.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* UTARA */}
            <mesh position={[0, stepY, -distNS]} receiveShadow>
              <boxGeometry args={[22.4, stepH, ROW_DEPTH]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, stepY + 0.015, -distNS + 0.02]} receiveShadow>
              <boxGeometry args={[2.0, stepH + 0.015, ROW_DEPTH + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[0, stepH + 0.004, -distNS + ROW_DEPTH / 2 - 0.16]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[22.2, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* SELATAN */}
            <mesh position={[0, stepY, distNS]} receiveShadow>
              <boxGeometry args={[22.4, stepH, ROW_DEPTH]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, stepY + 0.015, distNS - 0.02]} receiveShadow>
              <boxGeometry args={[2.0, stepH + 0.015, ROW_DEPTH + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[0, stepH + 0.004, distNS - ROW_DEPTH / 2 + 0.16]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
              >
                <planeGeometry args={[22.2, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Concourse Walkway Atas di Belakang Baris 6 (Timur, Barat, Utara, Selatan) */}
      <mesh position={[19.5, 1.55, 0]} receiveShadow>
        <boxGeometry args={[1.8, 3.1, 35]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[-19.5, 1.55, 0]} receiveShadow>
        <boxGeometry args={[1.8, 3.1, 35]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[0, 1.55, -29.2]} receiveShadow>
        <boxGeometry args={[22.8, 3.1, 1.8]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[0, 1.55, 29.2]} receiveShadow>
        <boxGeometry args={[22.8, 3.1, 1.8]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* 4 Terowongan Sudut (Corner Vomitory Tunnels) agar Arena Bowl Tertutup Utuh 360° */}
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
              position={[distEW - ROW_DEPTH / 2 - 0.015, stepH - 0.14, -1.28]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[distEW - ROW_DEPTH / 2 - 0.015, stepH - 0.14, 1.28]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[-distEW + ROW_DEPTH / 2 + 0.015, stepH - 0.14, -1.28]}
              rotation={[0, Math.PI / 2, 0]}
              size={[0.36, 0.2]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[-distEW + ROW_DEPTH / 2 + 0.015, stepH - 0.14, 1.28]}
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

      {/* Label Blok Besar & Tajam pada Fasia Depan Beton Tribun (BLOK T-1..S-2) */}
      {[-5.65, 5.65].map((zCenter, idx) => (
        <React.Fragment key={`blk-ew-${idx}`}>
          <WallLabel
            text={`BLOK T-${idx + 1}`}
            position={[12.96, 0.36, zCenter]}
            rotation={[0, -Math.PI / 2, 0]}
            size={[2.6, 0.54]}
            fg="#0f172a"
            fontSize={76}
          />
          <WallLabel
            text={`BLOK B-${idx + 1}`}
            position={[-12.96, 0.36, zCenter]}
            rotation={[0, Math.PI / 2, 0]}
            size={[2.6, 0.54]}
            fg="#0f172a"
            fontSize={76}
          />
        </React.Fragment>
      ))}
      {[-5.3, 5.3].map((xCenter, idx) => (
        <React.Fragment key={`blk-ns-${idx}`}>
          <WallLabel
            text={`BLOK U-${idx + 1}`}
            position={[xCenter, 0.36, -22.66]}
            rotation={[0, 0, 0]}
            size={[2.5, 0.52]}
            fg="#0f172a"
            fontSize={76}
          />
          <WallLabel
            text={`BLOK S-${idx + 1}`}
            position={[xCenter, 0.36, 22.66]}
            rotation={[0, Math.PI, 0]}
            size={[2.5, 0.52]}
            fg="#0f172a"
            fontSize={76}
          />
        </React.Fragment>
      ))}

      {/* Pagar Railing Pipa Tipis Depan Baris 1 (Rendah agar Tidak Menghalangi Pandangan Duduk) */}
      {[12.92, -12.92].map((xPos, i) => (
        <mesh key={`rail-ew-${i}`} position={[xPos, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 34, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.28} />
        </mesh>
      ))}
      {[-22.62, 22.62].map((zPos, i) => (
        <mesh key={`rail-ns-${i}`} position={[0, 0.9, zPos]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 22, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.28} />
        </mesh>
      ))}

      {/* 4 Dinding Beton Arsitektural GOR (x = ±20.4, z = ±30.2) */}
      <mesh position={[0, 9.2, -30.2]} receiveShadow>
        <boxGeometry args={[41.4, 18.4, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[0, 9.2, 30.2]} receiveShadow>
        <boxGeometry args={[41.4, 18.4, 0.6]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[20.4, 9.2, 0]} receiveShadow>
        <boxGeometry args={[0.6, 18.4, 61]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[-20.4, 9.2, 0]} receiveShadow>
        <boxGeometry args={[0.6, 18.4, 61]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Label Arsitektur 4 Tribun di Dinding GOR (100% Bebas Pilar Tengah!) */}
      <WallLabel
        text="UTARA"
        position={[0, 8.2, -29.85]}
        rotation={[0, 0, 0]}
        size={[6.6, 1.75]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="SELATAN"
        position={[0, 8.2, 29.85]}
        rotation={[0, Math.PI, 0]}
        size={[7.8, 1.75]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="TIMUR"
        position={[20.05, 8.2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[6.6, 1.75]}
        fg={wallSignColor}
        fontSize={100}
      />
      <WallLabel
        text="BARAT"
        position={[-20.05, 8.2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        size={[6.6, 1.75]}
        fg={wallSignColor}
        fontSize={100}
      />

      {/* Pilar Kolom Struktural Vertikal (bebas di sumbu tengah agar label 4 tribun utuh) */}
      {[-16, -8, 8, 16].map((xCol, idx) => (
        <React.Fragment key={`col-ns-${idx}`}>
          <mesh position={[xCol, 8.8, -29.86]}>
            <boxGeometry args={[0.72, 17.6, 0.5]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[xCol, 8.8, 29.86]}>
            <boxGeometry args={[0.72, 17.6, 0.5]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}
      {[-24, -16, -8, 8, 16, 24].map((zCol, idx) => (
        <React.Fragment key={`col-ew-${idx}`}>
          <mesh position={[20.06, 8.8, zCol]}>
            <boxGeometry args={[0.5, 17.6, 0.72]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[-20.06, 8.8, zCol]}>
            <boxGeometry args={[0.5, 17.6, 0.72]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jendela Cahaya Clerestory Terang di Bagian Atas Dinding GOR */}
      {[-12, -4, 4, 12].map((xWin, idx) => (
        <React.Fragment key={`win-ns-${idx}`}>
          <mesh position={[xWin, 11.4, -29.85]}>
            <planeGeometry args={[6.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
          <mesh position={[xWin, 11.4, 29.85]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[6.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
        </React.Fragment>
      ))}
      {[-20, -12, -4, 4, 12, 20].map((zWin, idx) => (
        <React.Fragment key={`win-ew-${idx}`}>
          <mesh position={[20.05, 11.4, zWin]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[6.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
          <mesh position={[-20.05, 11.4, zWin]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[6.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#1e293b"} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jumbotron Gantung 4 Sisi di Tengah Plafon (y = 9.0m — Terlihat Tajam di Overview & Seat POV!) */}
      <group position={[0, 9.0, 0]}>
        {[-1.95, 1.95].map((xCab, ci) =>
          [-1.95, 1.95].map((zCab, zi) => (
            <mesh key={`cab-${ci}-${zi}`} position={[xCab, 4.4, zCab]}>
              <cylinderGeometry args={[0.035, 0.035, 7.6, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          )),
        )}
        <mesh>
          <boxGeometry args={[4.6, 2.05, 4.6]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
        </mesh>
        {scoreboardTex &&
          [
            { pos: [0, 0, 2.32] as [number, number, number], rot: [0, 0, 0] as [number, number, number] },
            { pos: [0, 0, -2.32] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number] },
            { pos: [2.32, 0, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number] },
            { pos: [-2.32, 0, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number] },
          ].map((face, fi) => (
            <mesh key={`jb-${fi}`} position={face.pos} rotation={face.rot}>
              <planeGeometry args={[4.32, 1.82]} />
              <meshBasicMaterial map={scoreboardTex} />
            </mesh>
          ))}
      </group>
    </group>
  );
}
