import * as THREE from "three";

export type ArenaZoneId =
  | "MAIN_ARENA"
  | "PLAYER_TUNNEL"
  | "LOCKER_MEETING"
  | "SHOWER_SAUNA";

export interface ZoneCameraPreset {
  id: ArenaZoneId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  minDistance: number;
  maxDistance: number;
}

export interface CameraTelemetry {
  x: number;
  y: number;
  z: number;
  yawRad: number;
  zone: ArenaZoneId;
}

// Konstanta batas fisik solid sinkron 1:1 dengan IndoorArenaMesh.tsx, ArenaCorridorsMesh.tsx & ArenaBackOfHouseMesh.tsx
const MAIN_WALL_MAX_X = 22.15;
const MAIN_WALL_MAX_Z = 32.55;
const PIT_FACE_X = 14.8;
const PIT_FACE_Z = 25.2;
const BASE_STEP_H = 1.7;
const ROW_DEPTH = 0.94;
const ROW_RISE = 0.48;
const TOP_CONCOURSE_H = 4.1;
const CAMERA_CLEARANCE = 0.62;

export const ZONE_CAMERA_PRESETS: Record<ArenaZoneId, ZoneCameraPreset> = {
  MAIN_ARENA: {
    id: "MAIN_ARENA",
    label: "Arena Utama",
    shortLabel: "Arena Utama",
    position: [3.8, 12.2, 29.8],
    target: [0, 1.6, -4.2],
    fov: 56,
    minDistance: 2.2,
    maxDistance: 40,
  },
  PLAYER_TUNNEL: {
    id: "PLAYER_TUNNEL",
    label: "Lorong Pemain",
    shortLabel: "Lorong Pemain",
    position: [0.0, 1.68, -41.4],
    target: [0.0, 1.56, -32.2],
    fov: 62,
    minDistance: 1.2,
    maxDistance: 16.0,
  },
  LOCKER_MEETING: {
    id: "LOCKER_MEETING",
    label: "Ruang Ganti & Meeting",
    shortLabel: "Locker & Meeting",
    position: [-31.4, 1.62, -5.2],
    target: [-31.2, 1.44, -12.6],
    fov: 66,
    minDistance: 1.2,
    maxDistance: 12.0,
  },
  SHOWER_SAUNA: {
    id: "SHOWER_SAUNA",
    label: "Kamar Mandi & Sauna",
    shortLabel: "Shower & Sauna",
    position: [-31.4, 1.66, -16.8],
    target: [-31.3, 1.38, -23.2],
    fov: 68,
    minDistance: 1.1,
    maxDistance: 10.5,
  },
};

/**
 * Menghitung tinggi permukaan beton solid tribun & lantai arena pada koordinat (x, z).
 * Digunakan untuk mencegah kamera menembus lantai maupun masuk ke dalam/bawah beton tribun.
 */
export function getMainArenaSolidFloorY(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  // Lubang portal Lorong Pemain Utara (x: -2.25..+2.25, z < -24.6): lantai tetap y = 0.0m
  if (ax < 2.25 && z < -24.6) {
    return 0.0;
  }

  let floorY = 0.0;

  // Beton Tribun Timur & Barat (pit face di |x| = 14.80m, 6 baris x 0.94m, top concourse +4.10m)
  if (ax >= PIT_FACE_X - 0.32) {
    const dEW = Math.max(0, ax - PIT_FACE_X);
    if (dEW >= 6 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(5, Math.floor(dEW / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  // Beton Tribun Utara & Selatan (pit face di |z| = 25.20m)
  if (az >= PIT_FACE_Z - 0.32) {
    const dNS = Math.max(0, az - PIT_FACE_Z);
    if (dNS >= 6 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(5, Math.floor(dNS / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  // Blok Teras & Balkon Sudut (Corner Vomitory +1.70m bawah & +4.10m balkon atas)
  if (ax >= PIT_FACE_X - 0.3 && az >= 20.55) {
    floorY = Math.max(floorY, BASE_STEP_H);
    if (ax >= 15.1 && az >= 25.5) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    }
  }

  // Kanopi Dugout Sisi Barat (x: -14.7..-12.8, z: ±5.4..±11.6)
  if (x <= -12.6 && x >= -14.8 && ((z >= -11.6 && z <= -5.4) || (z >= 5.4 && z <= 11.6))) {
    floorY = Math.max(floorY, 2.32);
  }

  return floorY;
}

/**
 * Mengembalikan plafon lengkung solid Main Arena pada koordinat x.
 */
function getMainArenaCeilingY(x: number): number {
  const t = Math.min(1, Math.abs(x) / 23.0);
  return 13.85 + 3.45 * (1 - t * t);
}

/**
 * Menahan posisi kamera & titik target secara fisik di dalam dinding solid,
 * plafon, dan kontur beton tribun (Always-On Solid Collision).
 */
export function clampCameraToSolidArena(
  pos: THREE.Vector3,
  target: THREE.Vector3 | null,
  activeZone: ArenaZoneId,
  isPovMode: boolean,
): void {
  if (activeZone === "PLAYER_TUNNEL") {
    // Jika user menelusuri lorong keluar melewati pintu kaca ke arena utama (z > -24.8), izinkan masuk area belakang gawang
    if (pos.z > -25.0) {
      pos.x = THREE.MathUtils.clamp(pos.x, -13.8, 13.8);
      pos.z = THREE.MathUtils.clamp(pos.z, -25.0, -14.0);
      pos.y = THREE.MathUtils.clamp(pos.y, 0.72, 6.0);
    } else {
      pos.x = THREE.MathUtils.clamp(pos.x, -1.92, 1.92);
      pos.z = THREE.MathUtils.clamp(pos.z, -43.4, -24.8);
      pos.y = THREE.MathUtils.clamp(pos.y, 0.72, 3.05);
    }
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -6.5, 6.5);
      target.z = THREE.MathUtils.clamp(target.z, -42.5, 5.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.5, 4.5);
    }
    return;
  }

  if (activeZone === "LOCKER_MEETING") {
    pos.x = THREE.MathUtils.clamp(pos.x, -35.85, -25.15);
    pos.z = THREE.MathUtils.clamp(pos.z, -14.85, -3.15);
    pos.y = THREE.MathUtils.clamp(pos.y, 0.75, 3.02);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -35.5, -25.4);
      target.z = THREE.MathUtils.clamp(target.z, -14.6, -3.4);
      target.y = THREE.MathUtils.clamp(target.y, 0.5, 2.8);
    }
    return;
  }

  if (activeZone === "SHOWER_SAUNA") {
    pos.x = THREE.MathUtils.clamp(pos.x, -35.85, -25.15);
    pos.z = THREE.MathUtils.clamp(pos.z, -25.35, -16.65);
    pos.y = THREE.MathUtils.clamp(pos.y, 0.75, 3.02);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -35.5, -25.4);
      target.z = THREE.MathUtils.clamp(target.z, -25.1, -16.9);
      target.y = THREE.MathUtils.clamp(target.y, 0.5, 2.8);
    }
    return;
  }

  // ==================== MAIN ARENA SOLID PHYSICS ====================
  // 1. Dinding Luar Beton GOR & Plafon Lengkung Solid (Anti-Clip Keluar Dinding!)
  pos.x = THREE.MathUtils.clamp(pos.x, -MAIN_WALL_MAX_X, MAIN_WALL_MAX_X);
  pos.z = THREE.MathUtils.clamp(pos.z, -MAIN_WALL_MAX_Z, MAIN_WALL_MAX_Z);
  pos.y = Math.min(pos.y, getMainArenaCeilingY(pos.x));

  if (!isPovMode) {
    // 2. Proteksi Horizontal Dinding Pit +1.70m saat kamera berada di level lapangan (y < 1.85m)
    const inNorthPortal = Math.abs(pos.x) < 2.15 && pos.z < -24.5;
    if (pos.y < BASE_STEP_H + 0.12 && !inNorthPortal) {
      if (Math.abs(pos.x) > PIT_FACE_X - 0.55) {
        pos.x = Math.sign(pos.x) * (PIT_FACE_X - 0.55);
      }
      if (Math.abs(pos.z) > PIT_FACE_Z - 0.55) {
        pos.z = Math.sign(pos.z) * (PIT_FACE_Z - 0.55);
      }
    }

    // 3. Kolisi Heightfield Beton Tribun Solid (Kamera meluncur mulus di atas undakan, mustahil tembus ke bawah beton!)
    const solidY = getMainArenaSolidFloorY(pos.x, pos.z);
    const minY = solidY + CAMERA_CLEARANCE;
    if (pos.y < minY) {
      pos.y = minY;
    }

    // 4. Jaga titik pivot OrbitControls tetap di dalam gedung agar orbit selalu responsif
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -21.2, 21.2);
      target.z = THREE.MathUtils.clamp(target.z, -31.8, 31.8);
      target.y = THREE.MathUtils.clamp(target.y, 0.25, 10.5);
    }
  }
}
