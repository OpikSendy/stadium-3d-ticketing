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

      {/* Lapangan FIFA Dual-Arc 6m, Gawang Berjaring Nilon Realistis & Technical Area Dugout */}
      <ArenaCourtAndDugout
        isDaylight={isDaylight}
        pitWallX={BASE_DIST_EW - ROW_DEPTH / 2}
        pitWallZ={BASE_DIST_NS - ROW_DEPTH / 2}
      />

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

      {/* Label Blok Besar & Tajam pada Dinding Belakang Tribun di Atas Baris 6 (Bebas Papan Sponsor!) */}
      {[-5.65, 5.65].map((zCenter, idx) => (
        <React.Fragment key={`blk-ew-${idx}`}>
          <WallLabel
            text={`BLOK T-${idx + 1}`}
            position={[20.02, 5.15, zCenter]}
            rotation={[0, -Math.PI / 2, 0]}
            size={[3.8, 0.82]}
            fg={wallSignColor}
            fontSize={82}
          />
          <WallLabel
            text={`BLOK B-${idx + 1}`}
            position={[-20.02, 5.15, zCenter]}
            rotation={[0, Math.PI / 2, 0]}
            size={[3.8, 0.82]}
            fg={wallSignColor}
            fontSize={82}
          />
        </React.Fragment>
      ))}
      {[-5.3, 5.3].map((xCenter, idx) => (
        <React.Fragment key={`blk-ns-${idx}`}>
          <WallLabel
            text={`BLOK U-${idx + 1}`}
            position={[xCenter, 5.15, -29.82]}
            rotation={[0, 0, 0]}
            size={[3.6, 0.8]}
            fg={wallSignColor}
            fontSize={82}
          />
          <WallLabel
            text={`BLOK S-${idx + 1}`}
            position={[xCenter, 5.15, 29.82]}
            rotation={[0, Math.PI, 0]}
            size={[3.6, 0.8]}
            fg={wallSignColor}
            fontSize={82}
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

      {/* Jumbotron Gantung 4 Sisi di Tengah Plafon (y = 8.3m — Terlihat Tajam di Overview & Seat POV!) */}
      <group position={[0, 8.3, 0]}>
        {[-1.95, 1.95].map((xCab, ci) =>
          [-1.95, 1.95].map((zCab, zi) => (
            <mesh key={`cab-${ci}-${zi}`} position={[xCab, 4.8, zCab]}>
              <cylinderGeometry args={[0.035, 0.035, 8.4, 8]} />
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
