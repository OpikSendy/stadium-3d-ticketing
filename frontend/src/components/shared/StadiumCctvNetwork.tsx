"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import type { ArenaZoneId } from "../ArenaCollisionBounds";

export type CctvCameraId = "CAM-01" | "CAM-02" | "CAM-03" | "CAM-04" | "CAM-05" | "CAM-06";

export interface CctvFeedSpec {
  id: CctvCameraId;
  title: string;
  locationLabel: string;
  mountType: "ptz" | "dome" | "pole_bullet";
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  panLimitRad: number;
  tiltLimitRad: number;
  col: -1 | 0 | 1;
  row: 0 | 1;
}

export const CCTV_FEED_SPECS: CctvFeedSpec[] = [
  {
    id: "CAM-01",
    title: "MAIN COURT · TRAINING",
    locationLabel: "Dinding Utara Arena (+10.2m)",
    mountType: "ptz",
    position: [5.2, 10.2, -43.35],
    lookAt: [0.0, 0.8, 0.0],
    fov: 56,
    panLimitRad: 0.72,
    tiltLimitRad: 0.35,
    col: -1,
    row: 1,
  },
  {
    id: "CAM-02",
    title: "BUS CORRIDOR & MIX ZONE",
    locationLabel: "Sudut SE Mix Zone (+4.15m)",
    mountType: "dome",
    position: [-34.4, 4.15, 5.75],
    lookAt: [-43.8, 1.9, -0.4],
    fov: 68,
    panLimitRad: 0.65,
    tiltLimitRad: 0.3,
    col: 0,
    row: 1,
  },
  {
    id: "CAM-03",
    title: "MAIN GATE TURNSTILES",
    locationLabel: "Atrium Selatan (+4.65m)",
    mountType: "dome",
    position: [-7.5, 4.65, 53.3],
    lookAt: [1.6, 1.35, 44.5],
    fov: 66,
    panLimitRad: 0.72,
    tiltLimitRad: 0.32,
    col: 1,
    row: 1,
  },
  {
    id: "CAM-04",
    title: "UPPER CONCOURSE & STANDS",
    locationLabel: "Dinding Atas SE (+10.4m)",
    mountType: "ptz",
    position: [22.8, 10.4, 43.35],
    lookAt: [-3.0, 5.4, 28.0],
    fov: 62,
    panLimitRad: 0.72,
    tiltLimitRad: 0.35,
    col: -1,
    row: 0,
  },
  {
    id: "CAM-05",
    title: "SKY-LOUNGE VIP RESTO",
    locationLabel: "Sudut SE Sky-VIP (+10.85m)",
    mountType: "dome",
    position: [33.1, 10.85, 17.3],
    lookAt: [28.5, 9.1, -5.5],
    fov: 66,
    panLimitRad: 0.58,
    tiltLimitRad: 0.28,
    col: 0,
    row: 0,
  },
  {
    id: "CAM-06",
    title: "PARKING P1 GATEHOUSE",
    locationLabel: "Tiang Loket P1 Selatan (+4.8m)",
    mountType: "pole_bullet",
    position: [72.6, 4.8, 66.4],
    lookAt: [67.8, 1.2, 57.5],
    fov: 60,
    panLimitRad: 0.78,
    tiltLimitRad: 0.32,
    col: 1,
    row: 0,
  },
];

// 6 Kamera Fisik Tambahan (Dome / Bullet) di Seluruh Titik Strategis Kompleks
const EXTRA_PHYSICAL_CAMERAS: Array<{
  id: string;
  mountType: "dome" | "ptz" | "pole_bullet";
  position: [number, number, number];
  lookAt: [number, number, number];
}> = [
  { id: "ext-fnb", mountType: "dome", position: [31.4, 4.2, 48.6], lookAt: [46.0, 1.4, 58.2] },
  { id: "ext-mushola", mountType: "dome", position: [-39.9, 3.85, 29.4], lookAt: [-41.0, 1.4, 40.0] },
  { id: "ext-east-conc", mountType: "dome", position: [33.4, 4.8, 0.0], lookAt: [28.0, 1.5, 12.0] },
  { id: "ext-west-conc", mountType: "dome", position: [-33.4, 4.8, 18.0], lookAt: [-28.0, 1.5, 30.0] },
  { id: "ext-p2-gate", mountType: "pole_bullet", position: [-37.3, 4.4, 68.4], lookAt: [-41.5, 1.1, 64.5] },
  { id: "ext-bus-bay", mountType: "ptz", position: [-52.6, 4.5, 0.0], lookAt: [-60.0, 1.6, 0.0] },
];

export function getCctvSpecById(id: CctvCameraId): CctvFeedSpec {
  return CCTV_FEED_SPECS.find((c) => c.id === id) || CCTV_FEED_SPECS[0];
}

/**
 * Mengembalikan posisi lensa kamera (+0.38m maju searah pandang agar tidak clip housing fisiknya).
 */
export function getCctvLensPosition(spec: CctvFeedSpec): THREE.Vector3 {
  const p = new THREE.Vector3(...spec.position);
  const t = new THREE.Vector3(...spec.lookAt);
  const dir = t.sub(p).normalize();
  return p.addScaledVector(dir, 0.38);
}

// ==================== SHARED RENDER TARGET CACHE (60 FPS SAFE) ====================
const rtCache = new Map<CctvCameraId, THREE.WebGLRenderTarget>();

export function getCctvLiveTexture(id: CctvCameraId): THREE.Texture | null {
  if (typeof window === "undefined") return null;
  let rt = rtCache.get(id);
  if (!rt) {
    rt = new THREE.WebGLRenderTarget(320, 180, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
    });
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    rtCache.set(id, rt);
  }
  return rt.texture;
}

function getOrCreateRenderTarget(id: CctvCameraId): THREE.WebGLRenderTarget {
  getCctvLiveTexture(id);
  return rtCache.get(id)!;
}

// ==================== EVENT BRIDGE KLIK LAYAR MONITOR 3D -> PAGE/RIG ====================
type CctvSelectListener = (camId: CctvCameraId) => void;
const selectListeners = new Set<CctvSelectListener>();

export function triggerCctvMonitorSelect(camId: CctvCameraId): void {
  selectListeners.forEach((fn) => fn(camId));
}

export function subscribeCctvMonitorSelect(fn: CctvSelectListener): () => void {
  selectListeners.add(fn);
  return () => {
    selectListeners.delete(fn);
  };
}

/**
 * Unit Fisik 3D Kamera CCTV (Dome Plafon / PTZ Wall / Tiang Pole Bullet) + LED REC Berkedip.
 */
function PhysicalCctvUnit({
  mountType,
  position,
  lookAt,
  panEnabled = false,
  phaseOffset = 0,
}: {
  mountType: "ptz" | "dome" | "pole_bullet";
  position: [number, number, number];
  lookAt: [number, number, number];
  panEnabled?: boolean;
  phaseOffset?: number;
}) {
  const headRef = useRef<THREE.Group>(null);
  const ledMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { baseYaw, basePitch } = useMemo(() => {
    const dx = lookAt[0] - position[0];
    const dy = lookAt[1] - position[1];
    const dz = lookAt[2] - position[2];
    const horiz = Math.hypot(dx, dz) || 1;
    return {
      baseYaw: Math.atan2(dx, dz),
      basePitch: -Math.atan2(dy, horiz),
    };
  }, [position, lookAt]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phaseOffset;
    if (ledMatRef.current) {
      const pulse = Math.sin(t * 3.4) > 0;
      ledMatRef.current.color.set(pulse ? "#ef4444" : "#450a0a");
    }
    if (panEnabled && headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.35) * 0.24;
    }
  });

  if (mountType === "dome") {
    return (
      <group position={position}>
        {/* Base Ring Plafon/Dinding */}
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.14, 0.15, 0.06, 14]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
        </mesh>
        {/* Smoked Acrylic Dome + Lensa Dalam */}
        <mesh position={[0, -0.02, 0]}>
          <sphereGeometry args={[0.115, 14, 10, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52]} />
          <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.015, 0.125]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshBasicMaterial ref={ledMatRef} color="#ef4444" />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position}>
      {/* Tiang Baja Khusus untuk Kamera Pole Bullet di Parkir P1 & P2 */}
      {mountType === "pole_bullet" && (
        <group>
          <mesh position={[0, -position[1] / 2, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.075, position[1], 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
          </mesh>
          <mesh position={[0, -position[1] + 0.18, 0]} receiveShadow>
            <cylinderGeometry args={[0.18, 0.22, 0.36, 10]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.76} />
          </mesh>
        </group>
      )}

      {/* Bracket Lengan + Head Kamera Berorientasi ke Target */}
      <group rotation={[0, baseYaw, 0]}>
        <mesh position={[0, 0.04, -0.1]}>
          <boxGeometry args={[0.09, 0.14, 0.06]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.04, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.16, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.3} />
        </mesh>

        <group ref={headRef}>
          <group rotation={[basePitch, 0, 0]}>
            {/* Bodi Kamera Bullet/PTZ + Weather Shield Atas */}
            <mesh position={[0, 0.02, 0.1]} castShadow>
              <boxGeometry args={[0.13, 0.11, 0.28]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.082, 0.13]}>
              <boxGeometry args={[0.15, 0.018, 0.34]} />
              <meshStandardMaterial color="#1e293b" roughness={0.4} />
            </mesh>
            {/* Lensa Kaca Depan + LED REC */}
            <mesh position={[0, 0.02, 0.245]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.044, 0.044, 0.02, 12]} />
              <meshStandardMaterial color="#090d16" roughness={0.08} metalness={0.8} />
            </mesh>
            <mesh position={[0.04, 0.055, 0.246]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial ref={ledMatRef} color="#ef4444" />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * V19 Fase 2 — Jaringan CCTV Fisik 3D + Live Time-Sliced Render-to-Texture Engine.
 */
export function StadiumCctvNetwork({
  activeZone,
  activeCctvId,
}: {
  activeZone: ArenaZoneId;
  activeCctvId: CctvCameraId | null;
}) {
  const { gl, scene } = useThree();

  // 6 PerspectiveCamera virtual terpasang tepat di lensa 6 CCTV aktif
  const virtualCams = useMemo(() => {
    return CCTV_FEED_SPECS.map((spec) => {
      const cam = new THREE.PerspectiveCamera(spec.fov, 16 / 9, 0.25, 220);
      cam.position.copy(getCctvLensPosition(spec));
      cam.lookAt(...spec.lookAt);
      cam.updateMatrixWorld();
      return { spec, cam };
    });
  }, []);

  const frameCountRef = useRef(0);
  const bootstrapIdxRef = useRef(0);
  const roundRobinIdxRef = useRef(0);

  // Pastikan 6 render target sudah terinisialisasi sebelum ArenaSecurityCenterMesh membaca teksturnya
  useEffect(() => {
    CCTV_FEED_SPECS.forEach((s) => getOrCreateRenderTarget(s.id));
  }, []);

  useFrame(() => {
    frameCountRef.current += 1;
    const fc = frameCountRef.current;

    // 1. Bootstrap 1x di awal mount (frame 6..11 -> 1 kamera/frame, tidak membebani load awal!)
    //    supaya monitor Ruang CCTV langsung punya gambar 3D asli sejak pertama terlihat.
    let targetIdx = -1;
    if (bootstrapIdxRef.current < virtualCams.length) {
      if (fc >= 6) {
        targetIdx = bootstrapIdxRef.current;
        bootstrapIdxRef.current += 1;
      }
    } else if (activeZone === "SECURITY_CENTER" && !activeCctvId) {
      // 2. Live Time-Sliced Update (1 kamera tiap 3 frame = ~3.3 FPS per layar -> 60 FPS lock!)
      if (fc % 3 === 0) {
        targetIdx = roundRobinIdxRef.current;
        roundRobinIdxRef.current = (roundRobinIdxRef.current + 1) % virtualCams.length;
      }
    }

    if (targetIdx < 0) return;

    const { spec, cam } = virtualCams[targetIdx];
    const rt = getOrCreateRenderTarget(spec.id);

    const prevTarget = gl.getRenderTarget();
    const prevAutoShadow = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false;
    gl.setRenderTarget(rt);
    gl.clear();
    gl.render(scene, cam);
    gl.setRenderTarget(prevTarget);
    gl.shadowMap.autoUpdate = prevAutoShadow;
  });

  return (
    <group>
      {/* 6 Unit Kamera Fisik Aktif (Terkoneksi Live ke Video Wall Ruang CCTV) */}
      {CCTV_FEED_SPECS.map((spec, idx) => (
        <PhysicalCctvUnit
          key={spec.id}
          mountType={spec.mountType}
          position={spec.position}
          lookAt={spec.lookAt}
          panEnabled={spec.mountType === "ptz"}
          phaseOffset={idx * 1.1}
        />
      ))}

      {/* 6 Unit Kamera Dome / Bullet Fisik Tambahan di Seluruh Kompleks */}
      {EXTRA_PHYSICAL_CAMERAS.map((c, idx) => (
        <PhysicalCctvUnit
          key={c.id}
          mountType={c.mountType}
          position={c.position}
          lookAt={c.lookAt}
          panEnabled={c.mountType === "ptz"}
          phaseOffset={(idx + 6) * 0.9}
        />
      ))}
    </group>
  );
}
