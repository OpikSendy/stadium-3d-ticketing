"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createSignTexture } from "../ArenaTextures";

export type ArchitecturalDoorVariant =
  | "double_glass"
  | "double_frosted"
  | "single_oak_wet"
  | "security_rfid_steel"
  | "team_suite_double"
  | "sauna_frameless_glass"
  | "sliding_glass_vip";

export interface ArchitecturalDoorProps {
  position: [number, number, number];
  rotY?: number;
  width: number;
  height?: number;
  variant: ArchitecturalDoorVariant;
  oakTex?: THREE.CanvasTexture | null;
  accentColor?: string;
  frameDepth?: number;
  isDouble?: boolean;
  swingDir?: 1 | -1;
  autoOpen?: boolean;
  triggerDistance?: number;
  showRfidReader?: boolean;
}

// Scratch vector tunggal agar useFrame 0 alokasi memori (tetap 60 FPS)
const _doorWorldPos = new THREE.Vector3();

/**
 * Pustaka Terpusat Pintu Arsitektural 3D V15 (7 Varian + Proximity Auto-Open):
 * - Tertutup rapat 0 mm saat kamera jauh/Overview
 * - Mengayun / menggeser terbuka mulus saat kamera mendekat (< triggerDistance pada elevasi lantai sama)
 */
export function ArchitecturalDoor3D({
  position,
  rotY = 0,
  width,
  height = 2.5,
  variant,
  oakTex = null,
  accentColor = "#059669",
  frameDepth = 0.24,
  isDouble,
  swingDir = 1,
  autoOpen = true,
  triggerDistance = 3.8,
  showRfidReader,
}: ArchitecturalDoorProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftPivotRef = useRef<THREE.Group>(null);
  const rightPivotRef = useRef<THREE.Group>(null);
  const singlePivotRef = useRef<THREE.Group>(null);
  const rfidLedRef = useRef<THREE.MeshBasicMaterial>(null);

  const openProgressRef = useRef(0);
  const isNearRef = useRef(false);

  const isSliding = variant === "sliding_glass_vip";
  const isFrameless = variant === "sauna_frameless_glass";
  const isSecurity = variant === "security_rfid_steel";
  const isTeamSuite = variant === "team_suite_double";
  const isWetOak = variant === "single_oak_wet";

  const useDoubleLeaves =
    typeof isDouble === "boolean"
      ? isDouble
      : variant === "double_glass" ||
        variant === "double_frosted" ||
        variant === "team_suite_double" ||
        variant === "sliding_glass_vip";

  const hasRfid =
    typeof showRfidReader === "boolean"
      ? showRfidReader
      : isSecurity || isTeamSuite;

  const jambW = isFrameless ? 0.03 : 0.08;
  const innerW = Math.max(0.4, width - jambW * 2);
  const innerH = Math.max(1.6, height - jambW);
  const leafW = useDoubleLeaves ? innerW / 2 - 0.006 : innerW - 0.01;
  const maxSwingAngle = Math.PI * 0.45 * swingDir;
  const maxSlideDist = leafW * 0.86;

  useFrame(({ camera }, delta) => {
    if (!autoOpen || !rootRef.current) return;
    rootRef.current.getWorldPosition(_doorWorldPos);
    const dy = Math.abs(camera.position.y - (_doorWorldPos.y + 1.35));
    const dx = camera.position.x - _doorWorldPos.x;
    const dz = camera.position.z - _doorWorldPos.z;
    const distSq = dx * dx + dz * dz;

    // Hysteresis jarak agar pintu tidak getar di batas ambang
    const openDist = triggerDistance;
    const closeDist = triggerDistance + 0.75;
    if (dy < 3.0 && distSq < openDist * openDist) {
      isNearRef.current = true;
    } else if (dy >= 3.3 || distSq > closeDist * closeDist) {
      isNearRef.current = false;
    }

    const target = isNearRef.current ? 1 : 0;
    const diff = target - openProgressRef.current;
    if (Math.abs(diff) > 0.002) {
      openProgressRef.current += diff * Math.min(1, delta * 5.8);
      const p = openProgressRef.current;

      if (isSliding) {
        if (leftPivotRef.current) {
          leftPivotRef.current.position.x = -(leafW / 2 + 0.003) - p * maxSlideDist;
        }
        if (rightPivotRef.current) {
          rightPivotRef.current.position.x = leafW / 2 + 0.003 + p * maxSlideDist;
        }
      } else if (useDoubleLeaves) {
        if (leftPivotRef.current) leftPivotRef.current.rotation.y = -p * maxSwingAngle;
        if (rightPivotRef.current) rightPivotRef.current.rotation.y = p * maxSwingAngle;
      } else if (singlePivotRef.current) {
        singlePivotRef.current.rotation.y = -p * maxSwingAngle;
      }
    }

    if (rfidLedRef.current) {
      rfidLedRef.current.color.set(isNearRef.current ? "#22c55e" : "#ef4444");
    }
  });

  const frameColor =
    isSecurity || isSliding
      ? "#1e293b"
      : isTeamSuite
        ? "#5c3d24"
        : "#7c5333";

  const woodColor = isTeamSuite ? "#6b462b" : "#9a6b3e";
  const useWoodOnFrame = !isSecurity && !isSliding && !isFrameless;

  // Render isi 1 daun pintu relatif terhadap titik tengah daun (0, 0, 0)
  const renderLeafBody = (sideSign: -1 | 1 | 0) => {
    // Handle berada di sisi pertemuan tengah (atau kanan untuk pintu tunggal)
    const handleX =
      sideSign === -1
        ? leafW / 2 - 0.11
        : sideSign === 1
          ? -(leafW / 2 - 0.11)
          : leafW / 2 - 0.12;

    if (variant === "double_glass" || variant === "double_frosted" || variant === "sliding_glass_vip") {
      const isFrosted = variant === "double_frosted";
      const stileW = isSliding ? 0.075 : 0.1;
      const stileCol = isSliding ? "#1e293b" : "#9e7047";
      return (
        <group>
          <mesh position={[-(leafW / 2 - stileW / 2), 0, 0]} castShadow>
            <boxGeometry args={[stileW, innerH, 0.052]} />
            <meshStandardMaterial
              map={!isSliding ? oakTex || undefined : undefined}
              color={stileCol}
              metalness={isSliding ? 0.65 : 0.05}
              roughness={isSliding ? 0.32 : 0.46}
            />
          </mesh>
          <mesh position={[leafW / 2 - stileW / 2, 0, 0]} castShadow>
            <boxGeometry args={[stileW, innerH, 0.052]} />
            <meshStandardMaterial
              map={!isSliding ? oakTex || undefined : undefined}
              color={stileCol}
              metalness={isSliding ? 0.65 : 0.05}
              roughness={isSliding ? 0.32 : 0.46}
            />
          </mesh>
          <mesh position={[0, innerH / 2 - 0.06, 0]}>
            <boxGeometry args={[leafW, 0.12, 0.052]} />
            <meshStandardMaterial
              map={!isSliding ? oakTex || undefined : undefined}
              color={stileCol}
              metalness={isSliding ? 0.65 : 0.05}
              roughness={isSliding ? 0.32 : 0.46}
            />
          </mesh>
          <mesh position={[0, -(innerH / 2 - 0.12), 0]}>
            <boxGeometry args={[leafW, 0.24, 0.052]} />
            <meshStandardMaterial
              map={!isSliding ? oakTex || undefined : undefined}
              color={stileCol}
              metalness={isSliding ? 0.65 : 0.05}
              roughness={isSliding ? 0.32 : 0.46}
            />
          </mesh>
          {/* Kickplate Stainless Bawah */}
          <mesh position={[0, -(innerH / 2 - 0.09), 0]}>
            <boxGeometry args={[leafW - 0.02, 0.14, 0.058]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
          </mesh>
          {/* Kaca Tempered / Frosted */}
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[leafW - stileW * 1.9, innerH - 0.34, 0.024]} />
            <meshStandardMaterial
              color={isFrosted ? "#e2e8f0" : "#dbeafe"}
              transparent
              opacity={isFrosted ? 0.62 : 0.28}
              roughness={isFrosted ? 0.42 : 0.06}
              metalness={0.2}
              depthWrite={isFrosted}
            />
          </mesh>
          {/* Pull Bar Stainless 2-Sisi */}
          {[-0.062, 0.062].map((hz, hi) => (
            <mesh key={`ph-${hi}`} position={[handleX, -0.08, hz]}>
              <cylinderGeometry args={[0.015, 0.015, 0.68, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
            </mesh>
          ))}
        </group>
      );
    }

    if (variant === "sauna_frameless_glass") {
      return (
        <group>
          <mesh castShadow>
            <boxGeometry args={[leafW, innerH, 0.026]} />
            <meshStandardMaterial
              color="#fde68a"
              transparent
              opacity={0.28}
              roughness={0.05}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          {/* Engsel Chrome Heavy-Duty di Tepi Kiri */}
          {[-innerH * 0.32, innerH * 0.32].map((yh, hi) => (
            <mesh key={`sh-${hi}`} position={[-(leafW / 2 - 0.02), yh, 0]}>
              <boxGeometry args={[0.06, 0.09, 0.055]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
            </mesh>
          ))}
          {/* Gagang Vertikal Kayu Cedar Tahan Panas */}
          {[-0.055, 0.055].map((hz, hi) => (
            <mesh key={`ch-${hi}`} position={[handleX, -0.04, hz]}>
              <boxGeometry args={[0.042, 0.56, 0.04]} />
              <meshStandardMaterial map={oakTex || undefined} color="#d49354" roughness={0.48} />
            </mesh>
          ))}
        </group>
      );
    }

    if (variant === "security_rfid_steel") {
      return (
        <group>
          {/* Daun Pintu Baja Matte Charcoal */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[leafW, innerH, 0.06]} />
            <meshStandardMaterial color="#273140" metalness={0.58} roughness={0.38} />
          </mesh>
          {/* Narrow Vertical Vision Slit Glass */}
          <mesh position={[handleX * 0.45, 0.32, 0]}>
            <boxGeometry args={[0.16, 0.72, 0.068]} />
            <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.7} />
          </mesh>
          <mesh position={[handleX * 0.45, 0.32, 0]}>
            <boxGeometry args={[0.11, 0.66, 0.072]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.35}
              roughness={0.06}
              depthWrite={false}
            />
          </mesh>
          {/* Kickplate Stainless Bawah */}
          <mesh position={[0, -(innerH / 2 - 0.11), 0]}>
            <boxGeometry args={[leafW - 0.04, 0.18, 0.068]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.26} />
          </mesh>
          {/* Panic Push-Bar (Sisi Dalam) & Lever Handle (Sisi Luar) */}
          <mesh position={[0, -0.14, -0.065]}>
            <boxGeometry args={[leafW * 0.68, 0.065, 0.05]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
          </mesh>
          <group position={[handleX, -0.14, 0.055]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.025, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[sideSign === 1 ? 0.06 : -0.06, 0, 0.028]}>
              <boxGeometry args={[0.14, 0.026, 0.022]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
            </mesh>
          </group>
        </group>
      );
    }

    if (variant === "team_suite_double") {
      return (
        <group>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[leafW, innerH, 0.058]} />
            <meshStandardMaterial map={oakTex || undefined} color={woodColor} roughness={0.46} />
          </mesh>
          {/* Strip Vertikal Identitas Tim (Merah BTS / Biru BSP / Amber VIP) */}
          <mesh position={[handleX * 0.35, 0.06, 0]}>
            <boxGeometry args={[0.08, innerH - 0.42, 0.065]} />
            <meshStandardMaterial color={accentColor} roughness={0.35} />
          </mesh>
          {/* Vision Glass Slit Tipis */}
          <mesh position={[handleX * 0.72, 0.28, 0]}>
            <boxGeometry args={[0.12, 0.78, 0.066]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.32}
              roughness={0.05}
              depthWrite={false}
            />
          </mesh>
          {/* Kickplate & Push/Pull Handle Stainless */}
          <mesh position={[0, -(innerH / 2 - 0.1), 0]}>
            <boxGeometry args={[leafW - 0.04, 0.18, 0.066]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
          </mesh>
          {[-0.065, 0.065].map((hz, hi) => (
            <mesh key={`tsh-${hi}`} position={[handleX, -0.08, hz]}>
              <cylinderGeometry args={[0.016, 0.016, 0.74, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
            </mesh>
          ))}
        </group>
      );
    }

    // Default: "single_oak_wet" (Pintu solid oak dengan louver ventilasi bawah)
    return (
      <group>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[leafW, innerH, 0.055]} />
          <meshStandardMaterial map={oakTex || undefined} color={woodColor} roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[leafW - 0.22, innerH - 0.85, 0.062]} />
          <meshStandardMaterial map={oakTex || undefined} color="#8c5f34" roughness={0.5} />
        </mesh>
        {isWetOak && (
          <mesh position={[0, -(innerH / 2 - 0.34), 0]}>
            <boxGeometry args={[leafW - 0.32, 0.26, 0.064]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.38} />
          </mesh>
        )}
        <mesh position={[0, -(innerH / 2 - 0.09), 0]}>
          <boxGeometry args={[leafW - 0.04, 0.15, 0.064]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
        </mesh>
        {[-0.055, 0.055].map((hz, hi) => (
          <group key={`slh-${hi}`} position={[handleX, -0.14, hz]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.028, 0.028, 0.025, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[-0.06, 0, Math.sign(hz) * 0.028]}>
              <boxGeometry args={[0.13, 0.024, 0.02]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
            </mesh>
          </group>
        ))}
      </group>
    );
  };

  return (
    <group ref={rootRef} position={position} rotation={[0, rotY, 0]}>
      {/* Kusen Kiri, Kanan & Ambang Atas */}
      {!isFrameless && (
        <>
          <mesh position={[-(width / 2 - jambW / 2), height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[jambW, height, frameDepth]} />
            <meshStandardMaterial
              map={useWoodOnFrame ? oakTex || undefined : undefined}
              color={frameColor}
              metalness={useWoodOnFrame ? 0.06 : 0.65}
              roughness={useWoodOnFrame ? 0.48 : 0.34}
            />
          </mesh>
          <mesh position={[width / 2 - jambW / 2, height / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[jambW, height, frameDepth]} />
            <meshStandardMaterial
              map={useWoodOnFrame ? oakTex || undefined : undefined}
              color={frameColor}
              metalness={useWoodOnFrame ? 0.06 : 0.65}
              roughness={useWoodOnFrame ? 0.48 : 0.34}
            />
          </mesh>
          <mesh position={[0, height - jambW / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width, jambW, frameDepth]} />
            <meshStandardMaterial
              map={useWoodOnFrame ? oakTex || undefined : undefined}
              color={frameColor}
              metalness={useWoodOnFrame ? 0.06 : 0.65}
              roughness={useWoodOnFrame ? 0.48 : 0.34}
            />
          </mesh>
          {/* Threshold Stainless Lantai */}
          <mesh position={[0, 0.012, 0]}>
            <boxGeometry args={[innerW, 0.024, frameDepth - 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
          </mesh>
        </>
      )}

      {/* Rel Sliding Atas & Bawah Khusus Varian Sliding */}
      {isSliding && (
        <mesh position={[0, height - jambW - 0.02, 0]}>
          <boxGeometry args={[width + leafW * 1.4, 0.07, 0.14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.3} />
        </mesh>
      )}

      {/* RFID Access Card Reader di Kusen Samping (Menyala Merah -> Hijau saat Proximity Open!) */}
      {hasRfid && (
        <group position={[width / 2 + 0.08, 1.24, frameDepth / 2 + 0.02]}>
          <mesh>
            <boxGeometry args={[0.1, 0.17, 0.035]} />
            <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.05, 0.02]}>
            <planeGeometry args={[0.065, 0.018]} />
            <meshBasicMaterial ref={rfidLedRef} color="#ef4444" />
          </mesh>
        </group>
      )}

      {/* Pivot & Animasi Daun Pintu */}
      {isSliding ? (
        <>
          <group ref={leftPivotRef} position={[-(leafW / 2 + 0.003), innerH / 2 + 0.01, 0]}>
            {renderLeafBody(-1)}
          </group>
          <group ref={rightPivotRef} position={[leafW / 2 + 0.003, innerH / 2 + 0.01, 0]}>
            {renderLeafBody(1)}
          </group>
        </>
      ) : useDoubleLeaves ? (
        <>
          {/* Pivot Engsel Kiri di -(innerW/2) */}
          <group ref={leftPivotRef} position={[-innerW / 2, innerH / 2 + 0.01, 0]}>
            <group position={[leafW / 2, 0, 0]}>{renderLeafBody(-1)}</group>
          </group>
          {/* Pivot Engsel Kanan di +(innerW/2) */}
          <group ref={rightPivotRef} position={[innerW / 2, innerH / 2 + 0.01, 0]}>
            <group position={[-leafW / 2, 0, 0]}>{renderLeafBody(1)}</group>
          </group>
        </>
      ) : (
        /* Pivot Engsel Tunggal di Sisi Kiri -(innerW/2) */
        <group ref={singlePivotRef} position={[-innerW / 2, innerH / 2 + 0.01, 0]}>
          <group position={[leafW / 2, 0, 0]}>{renderLeafBody(0)}</group>
        </group>
      )}
    </group>
  );
}

export interface RealisticElevatorPortalProps {
  position: [number, number, number];
  rotY?: number;
  floorLabel: "G" | "L1";
  totalHeight?: number;
  portalWidth?: number;
  doorOpenWidth?: number;
  doorHeight?: number;
  signTex?: THREE.CanvasTexture | null;
  autoOpen?: boolean;
}

/**
 * Portal Lift Panoramik 3D Realistis V15:
 * - Cladding brushed stainless penuh setinggi totalHeight (0 mm celah hitam ke plafon!)
 * - 2 daun geser stainless + rubber gasket tengah + vertical vision glass strip
 * - Proximity Auto-Open geser halus saat didekati
 * - Layar Digital Indikator Lantai (G / L1) + Hall Call Panel menyala
 */
export function RealisticElevatorPortal3D({
  position,
  rotY = 0,
  floorLabel,
  totalHeight = 3.05,
  portalWidth = 2.38,
  doorOpenWidth = 1.24,
  doorHeight = 2.24,
  signTex = null,
  autoOpen = true,
}: RealisticElevatorPortalProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLeafRef = useRef<THREE.Group>(null);
  const rightLeafRef = useRef<THREE.Group>(null);
  const openProgRef = useRef(0);

  const floorDisplayTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture(floorLabel === "G" ? "G  ·  ▲" : "L1  ·  ▼", {
            width: 256,
            height: 96,
            bg: "#090d16",
            fg: "#34d399",
            fontSize: 54,
            border: "#1e293b",
          })
        : null,
    [floorLabel],
  );

  useEffect(() => {
    return () => {
      floorDisplayTex?.dispose();
    };
  }, [floorDisplayTex]);

  const leafW = doorOpenWidth / 2 - 0.005;
  const sideJambW = Math.max(0.24, (portalWidth - doorOpenWidth) / 2);
  const transomH = Math.max(0.42, totalHeight - doorHeight);

  useFrame(({ camera }, delta) => {
    if (!autoOpen || !rootRef.current) return;
    rootRef.current.getWorldPosition(_doorWorldPos);
    const dy = Math.abs(camera.position.y - (_doorWorldPos.y + 1.35));
    const dx = camera.position.x - _doorWorldPos.x;
    const dz = camera.position.z - _doorWorldPos.z;
    const isNear = dy < 2.6 && dx * dx + dz * dz < 3.4 * 3.4;

    const target = isNear ? 1 : 0;
    const diff = target - openProgRef.current;
    if (Math.abs(diff) > 0.002) {
      openProgRef.current += diff * Math.min(1, delta * 4.5);
      const slide = openProgRef.current * (leafW * 0.86);
      if (leftLeafRef.current) leftLeafRef.current.position.x = -(leafW / 2 + 0.004) - slide;
      if (rightLeafRef.current) rightLeafRef.current.position.x = leafW / 2 + 0.004 + slide;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0, rotY, 0]}>
      {/* Architrave Samping Kiri & Kanan Brushed Stainless Setinggi Penuh */}
      {[-1, 1].map((side) => (
        <mesh
          key={`elj-${side}`}
          position={[side * (doorOpenWidth / 2 + sideJambW / 2), totalHeight / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[sideJambW, totalHeight, 0.16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* Panel Transom Penutup Atas Penuh (0 mm celah ke tembok/plafon di atas!) */}
      <mesh position={[0, doorHeight + transomH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[doorOpenWidth + 0.04, transomH, 0.16]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Frame Bevel Gelap Mengelilingi Mulut Pintu */}
      <mesh position={[0, doorHeight + 0.03, 0.02]}>
        <boxGeometry args={[doorOpenWidth + 0.08, 0.06, 0.16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
      </mesh>
      {/* Sill Track Aluminium di Lantai */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[doorOpenWidth + 0.06, 0.03, 0.16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Layar Digital Lantai (G / L1) + Header Signage LIFT */}
      {floorDisplayTex && (
        <mesh position={[0, doorHeight + 0.19, 0.095]}>
          <planeGeometry args={[0.56, 0.21]} />
          <meshBasicMaterial map={floorDisplayTex} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}
      {signTex && (
        <mesh position={[0, doorHeight + Math.min(transomH - 0.22, 0.56), 0.095]}>
          <planeGeometry args={[1.95, 0.34]} />
          <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}

      {/* Hall Call Panel Stainless (Tombol Naik/Turun Menyala) */}
      <group position={[doorOpenWidth / 2 + sideJambW * 0.52, 1.15, 0.095]}>
        <mesh>
          <boxGeometry args={[0.16, 0.34, 0.03]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.06, 0.02]}>
          <circleGeometry args={[0.026, 10]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <mesh position={[0, -0.06, 0.02]}>
          <circleGeometry args={[0.026, 10]} />
          <meshBasicMaterial color={floorLabel === "L1" ? "#f59e0b" : "#334155"} />
        </mesh>
      </group>

      {/* 2 Daun Pintu Geser Brushed Stainless + Gasket Tengah + Vertical Vision Slit */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`elleaf-${side}`}
          ref={side === -1 ? leftLeafRef : rightLeafRef}
          position={[side * (leafW / 2 + 0.004), doorHeight / 2, -0.03]}
        >
          <mesh castShadow>
            <boxGeometry args={[leafW, doorHeight - 0.02, 0.05]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.84} roughness={0.22} />
          </mesh>
          {/* Gasket Karet Hitam Tepi Pertemuan Tengah */}
          <mesh position={[-side * (leafW / 2 - 0.008), 0, 0]}>
            <boxGeometry args={[0.016, doorHeight - 0.02, 0.054]} />
            <meshStandardMaterial color="#0f172a" roughness={0.85} />
          </mesh>
          {/* Vertical Vision Glass Slit Tipis */}
          <mesh position={[-side * (leafW * 0.24), 0.14, 0]}>
            <boxGeometry args={[0.1, 1.28, 0.056]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.34}
              roughness={0.05}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}