"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

interface ScoreboardInfo {
  competition: string;
  homeCode: string;
  awayCode: string;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function useSignTexture(
  text: string,
  options: {
    width?: number;
    height?: number;
    bg?: string;
    fg?: string;
    fontSize?: number;
    border?: string;
  } = {},
) {
  const {
    width = 512,
    height = 128,
    bg = "transparent",
    fg = "#0f172a",
    fontSize = 72,
    border,
  } = options;

  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(width, height, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      if (bg !== "transparent") {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, w - 6, h - 6);
      }
      ctx.fillStyle = fg;
      ctx.font = `800 ${fontSize}px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + 2);
    });
  }, [text, width, height, bg, fg, fontSize, border]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

function useScoreboardTexture(info: ScoreboardInfo) {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(1024, 448, (ctx, w, h) => {
      // Latar belakang LED hitam-navy tajam
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, w, h);

      // Strip aksen atas sport emerald
      ctx.fillStyle = "#059669";
      ctx.fillRect(0, 0, w, 14);

      // Header kompetisi
      ctx.fillStyle = "#94a3b8";
      ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(info.competition.toUpperCase(), w / 2, 66);

      // Garis pembatas tipis
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(48, 108, w - 96, 3);

      // Kode Tim Kiri (Home)
      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 110px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
      ctx.textAlign = "right";
      ctx.fillText(info.homeCode, w / 2 - 165, 240);

      // Skor Tengah (Sport Amber)
      ctx.fillStyle = "#f59e0b";
      ctx.font = '800 132px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("0 - 0", w / 2, 240);

      // Kode Tim Kanan (Away)
      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 110px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(info.awayCode, w / 2 + 165, 240);

      // Status waktu di bawah
      ctx.fillStyle = "#10b981";
      ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("BABAK 1  ·  20:00", w / 2, 376);
    });
  }, [info.competition, info.homeCode, info.awayCode]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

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
  const tex = useSignTexture(text, { fg, bg, fontSize, border });
  if (!tex) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} transparent={bg === "transparent"} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

function GoalPostStriped({ position, backDir }: { position: [number, number, number]; backDir: number }) {
  const stripeTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return makeCanvasTexture(64, 512, (ctx, w, h) => {
      const stripes = 12;
      const sh = h / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#dc2626";
        ctx.fillRect(0, i * sh, w, sh + 1);
      }
    });
  }, []);

  useEffect(() => {
    return () => {
      stripeTex?.dispose();
    };
  }, [stripeTex]);

  return (
    <group position={position}>
      {/* Tiang Kiri & Kanan Futsal 3m x 2m */}
      <mesh position={[-1.55, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.04, 14]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>
      <mesh position={[1.55, 1.02, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 2.04, 14]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>
      {/* Mistar Atas */}
      <mesh position={[0, 2.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 3.2, 14]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.32} metalness={0.2} />
      </mesh>

      {/* Rangka Penopang Belakang */}
      <mesh position={[-1.55, 1.02, backDir * 1.05]}>
        <cylinderGeometry args={[0.032, 0.032, 2.04, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[1.55, 1.02, backDir * 1.05]}>
        <cylinderGeometry args={[0.032, 0.032, 2.04, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.02, backDir * 1.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 3.12, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[-1.55, 0.04, backDir * 0.52]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.05, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[1.55, 0.04, backDir * 0.52]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.05, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.35} />
      </mesh>

      {/* Jaring Gawang */}
      <mesh position={[0, 1.02, backDir * 0.52]}>
        <boxGeometry args={[3.08, 2.0, 1.04]} />
        <meshStandardMaterial color="#f8fafc" wireframe transparent opacity={0.44} />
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
  const scoreboardTex = useScoreboardTexture(scoreboard);

  const wallColor = isDaylight ? "#cbd5e1" : "#64748b";
  const pillarColor = isDaylight ? "#94a3b8" : "#475569";
  const concreteStepColor = isDaylight ? "#cbd5e1" : "#94a3b8";
  const concreteRiserColor = isDaylight ? "#b6c2d1" : "#7c8898";
  const aisleStepColor = isDaylight ? "#e2e8f0" : "#b2bdc9";
  const fasciaTextColor = isDaylight ? "#0f172a" : "#0f172a";
  const wallSignColor = isDaylight ? "#1e293b" : "#cbd5e1";

  return (
    <group>
      {/* Lantai Beton Dasar Hall GOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[52, 70]} />
        <meshStandardMaterial color={isDaylight ? "#b8c4d2" : "#5e6a7a"} roughness={0.85} />
      </mesh>

      {/* Apron Perimeter Lapangan Futsal (Biru Olahraga Tua / Slate Rapi) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[25.4, 45.2]} />
        <meshPhysicalMaterial
          color={isDaylight ? "#2557a7" : "#1d4482"}
          roughness={0.38}
          metalness={0.04}
          clearcoat={0.22}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Lantai Utama Lapangan Futsal Vinyl Royal Blue (20m x 40m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[20, 40]} />
        <meshPhysicalMaterial
          color={isDaylight ? "#1d6be0" : "#195ec7"}
          roughness={0.28}
          metalness={0.05}
          clearcoat={0.35}
          clearcoatRoughness={0.24}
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
      <GoalPostStriped position={[0, 0, -20]} backDir={-1} />
      <GoalPostStriped position={[0, 0, 20]} backDir={1} />

      {/* Bench Pemain & Meja Pengawas di Sisi Barat Apron */}
      {[-6.5, 6.5].map((zBench, idx) => (
        <group key={idx} position={[-11.35, 0, zBench]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <boxGeometry args={[0.48, 0.08, 4.4]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[-0.2, 0.68, 0]} castShadow>
            <boxGeometry args={[0.08, 0.48, 4.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.45} metalness={0.4} />
          </mesh>
          {[-1.8, 0, 1.8].map((zl, li) => (
            <mesh key={li} position={[0, 0.21, zl]}>
              <boxGeometry args={[0.44, 0.42, 0.08]} />
              <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Meja Waktu / Pengawas Tengah */}
      <mesh position={[-11.2, 0.44, 0]} castShadow>
        <boxGeometry args={[0.75, 0.88, 2.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.45} />
      </mesh>

      {/* 4 Tingkat Beton Tribun (Timur, Barat, Utara, Selatan) + Tangga Lorong */}
      {[0, 1, 2, 3].map((r) => {
        const distEW = 13.6 + r * 1.05;
        const distNS = 23.4 + r * 1.05;
        const stepH = 0.72 + r * 0.56;
        const stepY = stepH / 2;
        return (
          <group key={r}>
            {/* Timur */}
            <mesh position={[distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[1.05, stepH, 28]} />
              <meshStandardMaterial color={concreteStepColor} roughness={0.82} />
            </mesh>
            <mesh position={[distEW - 0.53, stepH - 0.03, 0]}>
              <boxGeometry args={[0.03, 0.06, 28]} />
              <meshStandardMaterial color={concreteRiserColor} roughness={0.7} />
            </mesh>
            {/* Tangga Tengah Timur */}
            <mesh position={[distEW - 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[1.06, stepH + 0.015, 2.15]} />
              <meshStandardMaterial color={aisleStepColor} roughness={0.78} />
            </mesh>

            {/* Barat */}
            <mesh position={[-distEW, stepY, 0]} receiveShadow>
              <boxGeometry args={[1.05, stepH, 28]} />
              <meshStandardMaterial color={concreteStepColor} roughness={0.82} />
            </mesh>
            <mesh position={[-distEW + 0.53, stepH - 0.03, 0]}>
              <boxGeometry args={[0.03, 0.06, 28]} />
              <meshStandardMaterial color={concreteRiserColor} roughness={0.7} />
            </mesh>
            <mesh position={[-distEW + 0.02, stepY + 0.015, 0]} receiveShadow>
              <boxGeometry args={[1.06, stepH + 0.015, 2.15]} />
              <meshStandardMaterial color={aisleStepColor} roughness={0.78} />
            </mesh>

            {/* Utara */}
            <mesh position={[0, stepY, -distNS]} receiveShadow>
              <boxGeometry args={[22, stepH, 1.05]} />
              <meshStandardMaterial color={concreteStepColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, stepY + 0.015, -distNS + 0.02]} receiveShadow>
              <boxGeometry args={[1.95, stepH + 0.015, 1.06]} />
              <meshStandardMaterial color={aisleStepColor} roughness={0.78} />
            </mesh>

            {/* Selatan */}
            <mesh position={[0, stepY, distNS]} receiveShadow>
              <boxGeometry args={[22, stepH, 1.05]} />
              <meshStandardMaterial color={concreteStepColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, stepY + 0.015, distNS - 0.02]} receiveShadow>
              <boxGeometry args={[1.95, stepH + 0.015, 1.06]} />
              <meshStandardMaterial color={aisleStepColor} roughness={0.78} />
            </mesh>
          </group>
        );
      })}

      {/* Penanda Nomor Baris Tangga (B1 - B4) di Tepi Lorong Timur & Barat */}
      {[0, 1, 2, 3].map((r) => {
        const distEW = 13.6 + r * 1.05;
        const stepH = 0.72 + r * 0.56;
        const label = `B${r + 1}`;
        return (
          <React.Fragment key={label}>
            {/* Timur sisi Blok T-1 (z = -1.16) dan Blok T-2 (z = +1.16) */}
            <WallLabel
              text={label}
              position={[distEW - 0.535, stepH - 0.14, -1.35]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.38, 0.22]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[distEW - 0.535, stepH - 0.14, 1.35]}
              rotation={[0, -Math.PI / 2, 0]}
              size={[0.38, 0.22]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            {/* Barat sisi Blok B-1 & B-2 */}
            <WallLabel
              text={label}
              position={[-distEW + 0.535, stepH - 0.14, -1.35]}
              rotation={[0, Math.PI / 2, 0]}
              size={[0.38, 0.22]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
            <WallLabel
              text={label}
              position={[-distEW + 0.535, stepH - 0.14, 1.35]}
              rotation={[0, Math.PI / 2, 0]}
              size={[0.38, 0.22]}
              bg="#f8fafc"
              fg="#0f172a"
              border="#cbd5e1"
              fontSize={68}
            />
          </React.Fragment>
        );
      })}

      {/* Panel Pembatas Putih Rendah Depan Tribun + Label Blok (BLOK T-1, T-2, B-1, B-2, U-1, U-2, S-1, S-2) */}
      {/* Timur */}
      {[-5.75, 5.75].map((zCenter, idx) => (
        <group key={`east-board-${idx}`}>
          <mesh position={[12.82, 0.36, zCenter]} receiveShadow>
            <boxGeometry args={[0.16, 0.72, 9.6]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
          </mesh>
          <WallLabel
            text={`BLOK T-${idx + 1}`}
            position={[12.73, 0.38, zCenter]}
            rotation={[0, -Math.PI / 2, 0]}
            size={[2.6, 0.56]}
            fg={fasciaTextColor}
            fontSize={72}
          />
        </group>
      ))}
      {/* Barat */}
      {[-5.75, 5.75].map((zCenter, idx) => (
        <group key={`west-board-${idx}`}>
          <mesh position={[-12.82, 0.36, zCenter]} receiveShadow>
            <boxGeometry args={[0.16, 0.72, 9.6]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
          </mesh>
          <WallLabel
            text={`BLOK B-${idx + 1}`}
            position={[-12.73, 0.38, zCenter]}
            rotation={[0, Math.PI / 2, 0]}
            size={[2.6, 0.56]}
            fg={fasciaTextColor}
            fontSize={72}
          />
        </group>
      ))}
      {/* Utara */}
      {[-4.62, 4.62].map((xCenter, idx) => (
        <group key={`north-board-${idx}`}>
          <mesh position={[xCenter, 0.36, -22.62]} receiveShadow>
            <boxGeometry args={[8.1, 0.72, 0.16]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
          </mesh>
          <WallLabel
            text={`BLOK U-${idx + 1}`}
            position={[xCenter, 0.38, -22.53]}
            rotation={[0, 0, 0]}
            size={[2.5, 0.54]}
            fg={fasciaTextColor}
            fontSize={72}
          />
        </group>
      ))}
      {/* Selatan */}
      {[-4.62, 4.62].map((xCenter, idx) => (
        <group key={`south-board-${idx}`}>
          <mesh position={[xCenter, 0.36, 22.62]} receiveShadow>
            <boxGeometry args={[8.1, 0.72, 0.16]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
          </mesh>
          <WallLabel
            text={`BLOK S-${idx + 1}`}
            position={[xCenter, 0.38, 22.53]}
            rotation={[0, Math.PI, 0]}
            size={[2.5, 0.54]}
            fg={fasciaTextColor}
            fontSize={72}
          />
        </group>
      ))}

      {/* Pagar Railing Tipis Rapi di Bibir Depan Tribun (Tinggi Rendah agar Tidak Menghalangi Pandangan Baris 1) */}
      {[12.82, -12.82].map((xPos, i) => (
        <mesh key={`rail-ew-${i}`} position={[xPos, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 26.8, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.28} />
        </mesh>
      ))}
      {[-22.62, 22.62].map((zPos, i) => (
        <mesh key={`rail-ns-${i}`} position={[0, 0.88, zPos]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 21.2, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.28} />
        </mesh>
      ))}

      {/* 4 Dinding Gedung GOR Futsal Indoor + Pilar Struktural + Jendela Clerestory */}
      <mesh position={[0, 8.5, -28.2]} receiveShadow>
        <boxGeometry args={[38.4, 17, 0.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[0, 8.5, 28.2]} receiveShadow>
        <boxGeometry args={[38.4, 17, 0.6]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[18.9, 8.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 17, 57]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>
      <mesh position={[-18.9, 8.5, 0]} receiveShadow>
        <boxGeometry args={[0.6, 17, 57]} />
        <meshStandardMaterial color={wallColor} roughness={0.86} />
      </mesh>

      {/* Label Arsitektur Besar 4 Tribun pada Dinding GOR */}
      <WallLabel
        text="UTARA"
        position={[0, 7.6, -27.84]}
        rotation={[0, 0, 0]}
        size={[6.4, 1.7]}
        fg={wallSignColor}
        fontSize={98}
      />
      <WallLabel
        text="SELATAN"
        position={[0, 7.6, 27.84]}
        rotation={[0, Math.PI, 0]}
        size={[7.4, 1.7]}
        fg={wallSignColor}
        fontSize={98}
      />
      <WallLabel
        text="TIMUR"
        position={[18.54, 7.6, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[6.4, 1.7]}
        fg={wallSignColor}
        fontSize={98}
      />
      <WallLabel
        text="BARAT"
        position={[-18.54, 7.6, 0]}
        rotation={[0, Math.PI / 2, 0]}
        size={[6.4, 1.7]}
        fg={wallSignColor}
        fontSize={98}
      />

      {/* Pilar Kolom Struktural Vertikal (bebas di tengah agar label TIMUR/BARAT/UTARA/SELATAN terbaca utuh) */}
      {[-15, -7.5, 7.5, 15].map((xCol, idx) => (
        <React.Fragment key={`col-ns-${idx}`}>
          <mesh position={[xCol, 8.5, -27.85]}>
            <boxGeometry args={[0.72, 17, 0.5]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[xCol, 8.5, 27.85]}>
            <boxGeometry args={[0.72, 17, 0.5]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}
      {[-21, -14, -7, 7, 14, 21].map((zCol, idx) => (
        <React.Fragment key={`col-ew-${idx}`}>
          <mesh position={[18.55, 8.5, zCol]}>
            <boxGeometry args={[0.5, 17, 0.72]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
          <mesh position={[-18.55, 8.5, zCol]}>
            <boxGeometry args={[0.5, 17, 0.72]} />
            <meshStandardMaterial color={pillarColor} roughness={0.8} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jendela Cahaya Clerestory di Bagian Atas Dinding GOR */}
      {[-11.2, -3.7, 3.7, 11.2].map((xWin, idx) => (
        <React.Fragment key={`win-ns-${idx}`}>
          <mesh position={[xWin, 12.2, -27.86]}>
            <planeGeometry args={[5.8, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#334155"} />
          </mesh>
          <mesh position={[xWin, 12.2, 27.86]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[5.8, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#334155"} />
          </mesh>
        </React.Fragment>
      ))}
      {[-17.5, -10.5, -3.5, 3.5, 10.5, 17.5].map((zWin, idx) => (
        <React.Fragment key={`win-ew-${idx}`}>
          <mesh position={[18.56, 12.2, zWin]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[5.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#334155"} />
          </mesh>
          <mesh position={[-18.56, 12.2, zWin]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[5.4, 1.35]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#334155"} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Jumbotron Gantung 4 Sisi di Tengah Plafon (y = 8.9m, Terlihat Tajam di Overview & POV Kursi tanpa duplikasi) */}
      <group position={[0, 8.9, 0]}>
        {/* Kabel Baja Penggantung sampai Rangka Atap */}
        {[-1.9, 1.9].map((xCab, ci) =>
          [-1.9, 1.9].map((zCab, zi) => (
            <mesh key={`cab-${ci}-${zi}`} position={[xCab, 4.0, zCab]}>
              <cylinderGeometry args={[0.035, 0.035, 6.8, 8]} />
              <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
            </mesh>
          )),
        )}
        {/* Kotak Jumbotron Ramping */}
        <mesh>
          <boxGeometry args={[4.5, 2.05, 4.5]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.38} />
        </mesh>
        {/* 4 Layar CanvasTexture Tajam */}
        {scoreboardTex &&
          [
            { pos: [0, 0, 2.27] as [number, number, number], rot: [0, 0, 0] as [number, number, number] },
            { pos: [0, 0, -2.27] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number] },
            { pos: [2.27, 0, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number] },
            { pos: [-2.27, 0, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number] },
          ].map((face, fi) => (
            <mesh key={`jb-${fi}`} position={face.pos} rotation={face.rot}>
              <planeGeometry args={[4.2, 1.82]} />
              <meshBasicMaterial map={scoreboardTex} />
            </mesh>
          ))}
      </group>

      {/* Atap Rangka Baja GOR (Steel Trusses) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 16.9, 0]}>
        <planeGeometry args={[38.4, 57]} />
        <meshStandardMaterial color={isDaylight ? "#475569" : "#1e293b"} roughness={0.9} />
      </mesh>

      {[-22, -16.5, -11, -5.5, 0, 5.5, 11, 16.5, 22].map((zTruss, idx) => (
        <group key={`truss-${idx}`} position={[0, 15.8, zTruss]}>
          <mesh position={[0, -0.35, 0]}>
            <boxGeometry args={[37.8, 0.22, 0.22]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[37.8, 0.24, 0.24]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.38} />
          </mesh>
        </group>
      ))}

      {[-14, -7, 0, 7, 14].map((xBeam, idx) => (
        <mesh key={`purlin-${idx}`} position={[xBeam, 16.2, 0]}>
          <boxGeometry args={[0.2, 0.24, 56]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.38} />
        </mesh>
      ))}

      {/* Deretan Lampu Arena LED Plafon (3 x 6 = 18 Panel) */}
      {[-9.5, 0, 9.5].map((xLight, xi) =>
        [-18, -10.8, -3.6, 3.6, 10.8, 18].map((zLight, zi) => (
          <mesh key={`led-${xi}-${zi}`} position={[xLight, 15.42, zLight]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.35, 2.3]} />
            <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
          </mesh>
        )),
      )}
    </group>
  );
}
