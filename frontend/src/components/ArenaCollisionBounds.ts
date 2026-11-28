import * as THREE from "three";

export type ArenaZoneId =
  | "MAIN_ARENA"
  | "SKY_VIP_RESTO"
  | "EXTERIOR_CAMPUS"
  | "EXTERIOR_CAR_PARK"
  | "EXTERIOR_MOTO_PARK"
  | "EXTERIOR_BUS_BAY"
  | "MAIN_LOBBY"
  | "WEST_PROMENADE"
  | "UNDERSTAND_CORRIDOR"
  | "COMMENTATOR_BOOTH"
  | "PLAYER_TUNNEL"
  | "SECURITY_CENTER"
  | "HOME_LOCKER"
  | "HOME_GYM"
  | "HOME_SPA"
  | "MUSHOLA_PAVILION"
  | "FNB_PAVILION"
  | "AWAY_LOCKER"
  | "AWAY_GYM"
  | "AWAY_SPA";

export type RoofViewMode = "AUTO" | "OPEN" | "CLOSED";

export interface OrbitLimitSpec {
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
}

export function isExteriorZone(zone: ArenaZoneId): boolean {
  return (
    zone === "EXTERIOR_CAMPUS" ||
    zone === "EXTERIOR_CAR_PARK" ||
    zone === "EXTERIOR_MOTO_PARK" ||
    zone === "EXTERIOR_BUS_BAY"
  );
}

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

export interface WalkableRect {
  id: string;
  zone: ArenaZoneId;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

// Konstanta batas fisik solid sinkron 1:1 dengan IndoorArenaMesh.tsx (68m x 88m, 9 Baris, +6.20m Top Concourse)
const MAIN_WALL_MAX_X = 33.1;
const MAIN_WALL_MAX_Z = 43.1;
const PIT_FACE_X = 14.8;
const PIT_FACE_Z = 25.2;
const FRONT_TREAD = 1.45;
const ROW_DEPTH = 1.05;
const ROW_RISE = 0.5;
const BASE_STEP_H = 1.7;
const TOP_CONCOURSE_H = 6.2;
const CAMERA_CLEARANCE = 0.62;

/**
 * Walkable Portal Collision Graph V17:
 * Sinkron 1:1 dengan fasad kafe/toilet 6.0m (|X|=27.6), partisi Mix Zone (-40.42),
 * Paviliun Mushola Barat-Daya, dan Garuda Food Hall Tenggara (Galeri + Pintu Tengah Depan + Patio).
 */
export const WALKABLE_GROUND_RECTS: WalkableRect[] = [
  { id: "R1_COURT_PIT", zone: "MAIN_ARENA", minX: -14.25, maxX: 14.25, minZ: -24.65, maxZ: 24.65 },
  // WEST PLAYER RAMP (-26.4..-14.8) & FLAT UNDER-STAND TUNNEL (-34.0..-26.4) + MIX ZONE + BUS CORRIDOR
  { id: "R2_WEST_PLAYER_RAMP", zone: "PLAYER_TUNNEL", minX: -34.0, maxX: -14.1, minZ: -2.15, maxZ: 2.15 },
  { id: "R3_WEST_MIX_ZONE", zone: "PLAYER_TUNNEL", minX: -40.6, maxX: -33.8, minZ: -5.88, maxZ: 5.88 },
  { id: "R3B_WEST_BUS_CORRIDOR", zone: "PLAYER_TUNNEL", minX: -51.5, maxX: -40.2, minZ: -3.4, maxZ: 3.4 },
  // HOME WING (BARAT SELATAN Z > 0: BINTANG TIMUR / BTS)
  { id: "R4_HOME_DOOR", zone: "HOME_LOCKER", minX: -44.5, maxX: -40.5, minZ: 3.2, maxZ: 7.25 },
  { id: "R5_HOME_LOCKER", zone: "HOME_LOCKER", minX: -48.5, maxX: -35.5, minZ: 6.95, maxZ: 18.0 },
  { id: "R6_HOME_GYM_DOOR", zone: "HOME_GYM", minX: -44.5, maxX: -40.5, minZ: 17.75, maxZ: 19.25 },
  { id: "R7_HOME_GYM", zone: "HOME_GYM", minX: -48.5, maxX: -35.5, minZ: 19.05, maxZ: 23.8 },
  { id: "R8_HOME_SPA_DOOR", zone: "HOME_SPA", minX: -49.5, maxX: -47.5, minZ: 14.5, maxZ: 17.0 },
  { id: "R9_HOME_SPA", zone: "HOME_SPA", minX: -52.2, maxX: -48.2, minZ: 6.95, maxZ: 23.8 },
  // AWAY WING (BARAT UTARA Z < 0: BLACK STEEL / BSP)
  { id: "R10_AWAY_DOOR", zone: "AWAY_LOCKER", minX: -44.5, maxX: -40.5, minZ: -7.25, maxZ: -3.2 },
  { id: "R11_AWAY_LOCKER", zone: "AWAY_LOCKER", minX: -48.5, maxX: -35.5, minZ: -18.0, maxZ: -6.95 },
  { id: "R12_AWAY_GYM_DOOR", zone: "AWAY_GYM", minX: -44.5, maxX: -40.5, minZ: -19.25, maxZ: -17.75 },
  { id: "R13_AWAY_GYM", zone: "AWAY_GYM", minX: -48.5, maxX: -35.5, minZ: -23.65, maxZ: -19.05 },
  { id: "R14_AWAY_SPA_DOOR", zone: "AWAY_SPA", minX: -49.5, maxX: -47.5, minZ: -17.0, maxZ: -14.5 },
  { id: "R15_AWAY_SPA", zone: "AWAY_SPA", minX: -52.2, maxX: -48.2, minZ: -23.65, maxZ: -6.95 },
  // SECURITY, REFEREE & CCTV COMMAND CENTER (Sayap NW)
  { id: "R16_SECURITY_DOOR", zone: "SECURITY_CENTER", minX: -42.5, maxX: -34.1, minZ: -25.85, maxZ: -23.85 },
  { id: "R16B_SECURITY_CORRIDOR", zone: "SECURITY_CENTER", minX: -35.5, maxX: -34.1, minZ: -25.85, maxZ: -5.85 },
  { id: "R17_SECURITY_ROOM", zone: "SECURITY_CENTER", minX: -51.5, maxX: -42.5, minZ: -30.5, maxZ: -23.8 },
  // MAIN ENTRANCE PLAZA -> SOUTH ATRIUM -> GRAND CONCOURSE
  { id: "R18_EXTERIOR_FORECOURT", zone: "MAIN_LOBBY", minX: -26.0, maxX: 26.0, minZ: 54.0, maxZ: 66.0 },
  { id: "R19_MAIN_CANOPY_PORTAL", zone: "MAIN_LOBBY", minX: -8.0, maxX: 8.0, minZ: 53.0, maxZ: 54.6 },
  { id: "R20_MALL_ATRIUM", zone: "MAIN_LOBBY", minX: -25.4, maxX: 25.4, minZ: 44.0, maxZ: 53.6 },
  { id: "R21_MAIN_GATE_CHECKPOINT", zone: "MAIN_LOBBY", minX: -9.0, maxX: 9.0, minZ: 42.6, maxZ: 44.4 },
  { id: "R22_SOUTH_PROMENADE", zone: "MAIN_LOBBY", minX: -33.2, maxX: 33.2, minZ: 35.4, maxZ: 43.2 },
  { id: "R23_WEST_SOUTH_PROMENADE", zone: "WEST_PROMENADE", minX: -33.2, maxX: -27.8, minZ: 2.65, maxZ: 43.2 },
  { id: "R23B_WEST_SOUTH_BAYS", zone: "WEST_PROMENADE", minX: -28.2, maxX: -22.2, minZ: 7.2, maxZ: 20.8 },
  { id: "R24_WEST_NORTH_PROMENADE", zone: "WEST_PROMENADE", minX: -33.2, maxX: -27.8, minZ: -43.2, maxZ: -2.65 },
  { id: "R24B_WEST_NORTH_BAYS", zone: "WEST_PROMENADE", minX: -28.2, maxX: -22.2, minZ: -20.8, maxZ: -7.2 },
  { id: "R25_NORTH_PROMENADE", zone: "UNDERSTAND_CORRIDOR", minX: -33.2, maxX: 33.2, minZ: -43.2, maxZ: -35.4 },
  { id: "R26_EAST_MAIN_PROMENADE", zone: "UNDERSTAND_CORRIDOR", minX: 27.8, maxX: 33.2, minZ: -43.2, maxZ: 43.2 },
  { id: "R26B_EAST_ALCOVES", zone: "UNDERSTAND_CORRIDOR", minX: 22.2, maxX: 28.2, minZ: -13.8, maxZ: 13.8 },
  { id: "R27_GATE_A_FOYER", zone: "WEST_PROMENADE", minX: -20.5, maxX: -16.5, minZ: -35.6, maxZ: -34.2 },
  { id: "R28_GATE_B_FOYER", zone: "UNDERSTAND_CORRIDOR", minX: 16.5, maxX: 20.5, minZ: -35.6, maxZ: -34.2 },
  { id: "R29_GATE_D_FOYER", zone: "WEST_PROMENADE", minX: -20.5, maxX: -16.5, minZ: 34.2, maxZ: 35.6 },
  { id: "R30_GATE_C_FOYER", zone: "UNDERSTAND_CORRIDOR", minX: 16.5, maxX: 20.5, minZ: 34.2, maxZ: 35.6 },
  // PAVILIUN MUSHOLA MANDIRI (BARAT-DAYA)
  { id: "R31_MUSHOLA_CONNECTOR", zone: "MUSHOLA_PAVILION", minX: -40.0, maxX: -32.8, minZ: 30.8, maxZ: 34.2 },
  { id: "R32_MUSHOLA_FOYER", zone: "MUSHOLA_PAVILION", minX: -42.5, maxX: -39.8, minZ: 29.4, maxZ: 43.6 },
  { id: "R33_MUSHOLA_PRAYER", zone: "MUSHOLA_PAVILION", minX: -51.8, maxX: -42.2, minZ: 29.4, maxZ: 36.8 },
  { id: "R34_MUSHOLA_WET_WING", zone: "MUSHOLA_PAVILION", minX: -51.8, maxX: -42.2, minZ: 37.6, maxZ: 43.5 },
  // GARUDA FOOD & COFFEE HALL (GALERI JENDELA + DINING + PINTU TENGAH DEPAN + PATIO)
  { id: "R35_FNB_CONNECTOR", zone: "FNB_PAVILION", minX: 25.0, maxX: 31.6, minZ: 50.1, maxZ: 56.3 },
  { id: "R36_FNB_DINING_HALL", zone: "FNB_PAVILION", minX: 31.6, maxX: 60.4, minZ: 52.8, maxZ: 62.4 },
  { id: "R37_FNB_PATIO", zone: "FNB_PAVILION", minX: 31.6, maxX: 60.4, minZ: 61.8, maxZ: 68.6 },
];

/**
 * V17 Zero-Snap Verified Camera Presets (Seluruh 20 Zona):
 * Setiap preset terverifikasi 100% berada di dalam batas clamp & rentang OrbitControls (0.000m post-glide snap).
 */
export const ZONE_CAMERA_PRESETS: Record<ArenaZoneId, ZoneCameraPreset> = {
  // Default Full-Interior: Simetris Tengah Atas Tribun Selatan (atap lengkung utuh, bebas zoom-out ke maket!)
  MAIN_ARENA: {
    id: "MAIN_ARENA",
    label: "Arena Utama",
    shortLabel: "Arena Utama",
    position: [0.0, 11.4, 33.8],
    target: [0.0, 2.2, -4.0],
    fov: 58,
    minDistance: 8.0,
    maxDistance: 195.0,
  },
  SKY_VIP_RESTO: {
    id: "SKY_VIP_RESTO",
    label: "Garuda Sky-Lounge · AC VIP Bar, Resto & Balkon (+8.20m)",
    shortLabel: "Sky-VIP Resto",
    position: [31.2, 9.85, 11.2],
    target: [26.4, 9.25, -4.0],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 24.0,
  },
  EXTERIOR_CAMPUS: {
    id: "EXTERIOR_CAMPUS",
    label: "Gerbang Utama Selatan · Boulevard, Pylon Arteri & South Forecourt",
    shortLabel: "Gerbang Selatan",
    position: [26.0, 22.0, 118.0],
    target: [0.0, 4.0, 46.0],
    fov: 48,
    minDistance: 4.0,
    maxDistance: 210.0,
  },
  EXTERIOR_CAR_PARK: {
    id: "EXTERIOR_CAR_PARK",
    label: "Parkir Mobil Timur (P1) · 48 Slot, Disabilitas & High-Mast Floodlights",
    shortLabel: "Parkir P1",
    position: [98.0, 28.0, 44.0],
    target: [56.0, 2.0, 0.0],
    fov: 48,
    minDistance: 4.0,
    maxDistance: 190.0,
  },
  EXTERIOR_MOTO_PARK: {
    id: "EXTERIOR_MOTO_PARK",
    label: "Parkir Motor Beratap (P2) · 40 Slot Kanopi Lengkung & Loket SW",
    shortLabel: "Motor P2",
    position: [-26.0, 14.0, 82.0],
    target: [-51.0, 2.0, 56.0],
    fov: 48,
    minDistance: 4.0,
    maxDistance: 170.0,
  },
  EXTERIOR_BUS_BAY: {
    id: "EXTERIOR_BUS_BAY",
    label: "Zona Steril Bus Tim Barat · Dual Bus Gatehouse & Fasad BOH",
    shortLabel: "Bus Tim",
    position: [-94.0, 19.0, 24.0],
    target: [-52.0, 3.0, 0.0],
    fov: 48,
    minDistance: 4.0,
    maxDistance: 170.0,
  },
  MUSHOLA_PAVILION: {
    id: "MUSHOLA_PAVILION",
    label: "Paviliun Mushola Mandiri · Ruang Sholat, Wudhu & Toilet Terpisah",
    shortLabel: "Mushola",
    position: [-41.0, 1.85, 32.5],
    target: [-49.5, 1.65, 32.5],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 18.0,
  },
  FNB_PAVILION: {
    id: "FNB_PAVILION",
    label: "Garuda Food & Coffee Hall (30m × 20m) · 4 Tenant Kuliner & Patio Outdoor",
    shortLabel: "Food Hall",
    position: [46.0, 2.0, 59.9],
    target: [46.0, 1.85, 51.2],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 24.0,
  },
  MAIN_LOBBY: {
    id: "MAIN_LOBBY",
    label: "Main Entrance Kayu & Batu · Pemeriksaan Tiket QR",
    shortLabel: "Main Lobby",
    position: [0.0, 2.05, 51.5],
    target: [0.0, 1.85, 42.0],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 22.0,
  },
  WEST_PROMENADE: {
    id: "WEST_PROMENADE",
    label: "Grand Concourse Barat · Kafe 3D, Lounge, Toilet & Window Seating",
    shortLabel: "Lorong Barat",
    position: [-30.6, 1.85, 22.0],
    target: [-27.5, 1.75, 10.5],
    fov: 64,
    minDistance: 0.8,
    maxDistance: 22.0,
  },
  UNDERSTAND_CORRIDOR: {
    id: "UNDERSTAND_CORRIDOR",
    label: "Grand Concourse Timur · Kafe 3D, Hydration Lounge & Toilet",
    shortLabel: "Lorong Timur",
    position: [30.6, 1.85, 16.5],
    target: [27.5, 1.75, 4.5],
    fov: 64,
    minDistance: 0.8,
    maxDistance: 22.0,
  },
  COMMENTATOR_BOOTH: {
    id: "COMMENTATOR_BOOTH",
    label: "Broadcast & Commentator Suite · Skybox Barat (+8.20m)",
    shortLabel: "Komentator",
    position: [-31.8, 9.75, 0.0],
    target: [-8.0, 4.2, 0.0],
    fov: 66,
    minDistance: 0.6,
    maxDistance: 36.0,
  },
  PLAYER_TUNNEL: {
    id: "PLAYER_TUNNEL",
    label: "Lorong Bus-ke-Locker, Mix Zone & Ramp Pemain Barat",
    shortLabel: "Gate Pemain",
    position: [-46.5, 2.48, 0.0],
    target: [-31.0, 2.1, 0.0],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 24.0,
  },
  SECURITY_CENTER: {
    id: "SECURITY_CENTER",
    label: "Security, Referee & CCTV Command Center (Sayap NW)",
    shortLabel: "Security CCTV",
    position: [-43.5, 2.48, -24.8],
    target: [-48.5, 1.9, -28.5],
    fov: 64,
    minDistance: 0.8,
    maxDistance: 14.0,
  },
  HOME_LOCKER: {
    id: "HOME_LOCKER",
    label: "Suite Home (BTS) · L-Shape Locker & Taktik",
    shortLabel: "Home Locker",
    position: [-41.8, 2.48, 8.6],
    target: [-44.2, 2.1, 15.8],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 16.0,
  },
  HOME_GYM: {
    id: "HOME_GYM",
    label: "Suite Home (BTS) · Physio, Massage & Mini-Gym",
    shortLabel: "Home Gym",
    position: [-44.2, 2.48, 19.6],
    target: [-40.2, 1.9, 22.2],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 12.0,
  },
  HOME_SPA: {
    id: "HOME_SPA",
    label: "Suite Home (BTS) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Home Sauna",
    position: [-49.2, 2.48, 16.6],
    target: [-51.2, 2.05, 12.2],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 14.0,
  },
  AWAY_LOCKER: {
    id: "AWAY_LOCKER",
    label: "Suite Away (BSP) · L-Shape Locker & Taktik",
    shortLabel: "Away Locker",
    position: [-41.8, 2.48, -8.6],
    target: [-44.2, 2.1, -15.8],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 16.0,
  },
  AWAY_GYM: {
    id: "AWAY_GYM",
    label: "Suite Away (BSP) · Physio, Massage & Mini-Gym",
    shortLabel: "Away Gym",
    position: [-44.2, 2.48, -19.6],
    target: [-40.2, 1.9, -22.2],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 12.0,
  },
  AWAY_SPA: {
    id: "AWAY_SPA",
    label: "Suite Away (BSP) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Away Sauna",
    position: [-49.2, 2.48, -16.6],
    target: [-51.2, 2.05, -12.2],
    fov: 68,
    minDistance: 0.8,
    maxDistance: 14.0,
  },
};

/**
 * V17 Stage-Aware & Zone-Aware OrbitControls Limits:
 * Menjamin OrbitControls tidak pernah menarik kamera atau memelintir sudut akhir setelah glide selesai.
 */
export function getActiveOrbitLimits(
  activeZone: ArenaZoneId,
  stageMode: "OVERVIEW" | "STAND" | "BLOCK" | "POV",
): OrbitLimitSpec {
  if (activeZone === "MAIN_ARENA") {
    if (stageMode === "OVERVIEW") {
      return {
        minDistance: 8.0,
        maxDistance: 195.0,
        minPolarAngle: 0.12,
        maxPolarAngle: Math.PI * 0.56,
      };
    }
    if (stageMode === "STAND") {
      return {
        minDistance: 8.0,
        maxDistance: 68.0,
        minPolarAngle: 0.16,
        maxPolarAngle: Math.PI * 0.58,
      };
    }
    return {
      minDistance: 2.2,
      maxDistance: 28.0,
      minPolarAngle: 0.18,
      maxPolarAngle: Math.PI * 0.64,
    };
  }

  const preset = ZONE_CAMERA_PRESETS[activeZone];
  if (isExteriorZone(activeZone)) {
    return {
      minDistance: preset.minDistance,
      maxDistance: preset.maxDistance,
      minPolarAngle: 0.12,
      maxPolarAngle: Math.PI * 0.485,
    };
  }

  return {
    minDistance: preset.minDistance,
    maxDistance: preset.maxDistance,
    minPolarAngle: 0.2,
    maxPolarAngle: Math.PI * 0.68,
  };
}

/**
 * V17 Smart Roof Cutaway State Evaluator (2 Kondisi Penuh: Otomatis Ketinggian/Posisi + Manual Buka/Tutup Atap):
 * - "OPEN"   : Atap selalu terbuka (mode maket penuh)
 * - "CLOSED" : Atap selalu tertutup penuh (full interior/eksterior)
 * - "AUTO"   : Tertutup penuh di dalam gedung & eksterior; otomatis terbuka dengan hysteresis 1.6m
 *              saat user zoom-out / melayang keluar ke atas gedung di MAIN_ARENA OVERVIEW atau saat transisi udara.
 */
export function shouldOpenRoofByCamera(
  pos: THREE.Vector3,
  activeZone: ArenaZoneId,
  stageMode: "OVERVIEW" | "STAND" | "BLOCK" | "POV",
  currentOpen: boolean,
  roofMode: RoofViewMode,
  isOverheadGlide = false,
): boolean {
  if (roofMode === "OPEN") return true;
  if (roofMode === "CLOSED") return false;

  const canAutoCutaway =
    (activeZone === "MAIN_ARENA" && stageMode === "OVERVIEW") || isOverheadGlide;
  if (!canAutoCutaway) return false;

  const ax = Math.abs(pos.x);
  const az = Math.abs(pos.z);

  if (currentOpen) {
    // Hysteresis tutup: tunggu sampai benar-benar masuk ke dalam selubung gedung & di bawah atap
    const backInside = pos.y < 14.2 && ax < 33.4 && az < 43.4;
    return !backInside;
  }

  // Hysteresis buka: terbuka begitu melayang tinggi di atas bowl atau keluar melewati selubung atas
  return pos.y > 15.8 || ax > 35.0 || az > 45.0;
}

export function detectWalkableZone(x: number, z: number, fallback: ArenaZoneId): ArenaZoneId {
  for (const r of WALKABLE_GROUND_RECTS) {
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return r.zone;
    }
  }
  return fallback;
}

export function clampToWalkablePortalGraph(pos: THREE.Vector3): boolean {
  for (const r of WALKABLE_GROUND_RECTS) {
    if (pos.x >= r.minX && pos.x <= r.maxX && pos.z >= r.minZ && pos.z <= r.maxZ) {
      return false;
    }
  }

  let bestDistSq = Infinity;
  let bestX = pos.x;
  let bestZ = pos.z;

  for (const r of WALKABLE_GROUND_RECTS) {
    const cx = THREE.MathUtils.clamp(pos.x, r.minX, r.maxX);
    const cz = THREE.MathUtils.clamp(pos.z, r.minZ, r.maxZ);
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestX = cx;
      bestZ = cz;
    }
  }

  pos.x = bestX;
  pos.z = bestZ;
  return true;
}

/**
 * Menghitung tinggi permukaan beton solid tribun 9-baris (+6.20m) & lantai arena pada (x, z).
 */
export function getMainArenaSolidFloorY(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  if (x < -14.5 && az < 2.35) {
    if (x <= -26.4) return 0.85;
    const t = THREE.MathUtils.clamp((-14.8 - x) / 11.6, 0, 1);
    return t * 0.85;
  }

  let floorY = 0.0;

  if (ax >= PIT_FACE_X - 0.32) {
    const dEW = Math.max(0, ax - PIT_FACE_X);
    if (dEW < FRONT_TREAD) {
      floorY = Math.max(floorY, BASE_STEP_H);
    } else if (dEW >= FRONT_TREAD + 8 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(8, 1 + Math.floor((dEW - FRONT_TREAD) / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  if (az >= PIT_FACE_Z - 0.32) {
    const dNS = Math.max(0, az - PIT_FACE_Z);
    if (dNS < FRONT_TREAD) {
      floorY = Math.max(floorY, BASE_STEP_H);
    } else if (dNS >= FRONT_TREAD + 8 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(8, 1 + Math.floor((dNS - FRONT_TREAD) / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  if (
    (ax >= 14.8 && az >= 21.0 && ax + az >= 40.0) ||
    (ax >= 24.65 && az >= 20.8) ||
    (ax >= 14.8 && az >= 26.35)
  ) {
    floorY = Math.max(floorY, TOP_CONCOURSE_H);
  }

  if (x <= -12.6 && x >= -14.8 && ((z >= -11.6 && z <= -5.4) || (z >= 5.4 && z <= 11.6))) {
    floorY = Math.max(floorY, 2.32);
  }

  return floorY;
}

function getMainArenaCeilingY(x: number): number {
  const t = Math.min(1, Math.abs(x) / 34.0);
  return 15.1 + 4.5 * (1 - t * t);
}

/**
 * V17 Zero-Ambush Solid Arena Clamper:
 * - Urutan pengecekan diperbaiki (Eksterior sebelum Indoor!)
 * - MAIN_ARENA OVERVIEW bebas zoom-out menembus atas atap (memicu auto cutaway tanpa tersedot balik!)
 * - Target indoor mencakup penuh Paviliun Mushola (-53) hingga Garuda Food Hall (+62, Z=+70)
 */
export function clampCameraToSolidArena(
  pos: THREE.Vector3,
  target: THREE.Vector3 | null,
  activeZone: ArenaZoneId,
  isPovMode: boolean,
  allowOverheadZoom = false,
): void {
  // 1. Broadcast & Commentator Suite Barat (+8.20m)
  if (activeZone === "COMMENTATOR_BOOTH") {
    pos.x = THREE.MathUtils.clamp(pos.x, -33.0, -29.3);
    pos.z = THREE.MathUtils.clamp(pos.z, -8.6, 8.6);
    pos.y = THREE.MathUtils.clamp(pos.y, 9.05, 10.55);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -32.0, 30.0);
      target.z = THREE.MathUtils.clamp(target.z, -24.0, 24.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.2, 11.0);
    }
    return;
  }

  // 2. Sky-Lounge VIP Bar & Resto Timur (+8.20m)
  if (activeZone === "SKY_VIP_RESTO") {
    pos.x = THREE.MathUtils.clamp(pos.x, 24.4, 33.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -17.6, 17.6);
    pos.y = THREE.MathUtils.clamp(pos.y, 9.05, 10.65);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -22.0, 33.5);
      target.z = THREE.MathUtils.clamp(target.z, -24.0, 24.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 11.2);
    }
    return;
  }

  // 3. Seluruh Zona Eksterior (Gerbang, P1, P2, Bus Tim) — WAJIB sebelum branch indoor!
  if (isExteriorZone(activeZone)) {
    pos.x = THREE.MathUtils.clamp(pos.x, -140.0, 145.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -115.0, 160.0);
    pos.y = THREE.MathUtils.clamp(pos.y, 1.55, 110.0);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -90.0, 95.0);
      target.z = THREE.MathUtils.clamp(target.z, -75.0, 120.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 18.0);
    }
    return;
  }

  // 4. Seluruh Zona Interior Lantai Dasar, Paviliun & BOH (Walkable Portal Graph)
  if (activeZone !== "MAIN_ARENA") {
    clampToWalkablePortalGraph(pos);
    const onCourt = pos.z > -24.8 && pos.z < 24.8 && Math.abs(pos.x) < 14.5;
    const inLobbyOrFnb = pos.z > 43.4;
    const onWestPodium = pos.x < -33.8 && pos.z > -31.0 && pos.z < 24.5;
    const onWestUnderTunnel = pos.x < -26.4 && pos.x >= -34.0 && Math.abs(pos.z) < 2.2;
    const onWestRamp = pos.x <= -14.2 && pos.x >= -26.4 && Math.abs(pos.z) < 2.2;
    const rampBaseY = onWestUnderTunnel
      ? 0.85
      : onWestRamp
        ? THREE.MathUtils.clamp((-14.8 - pos.x) / 11.6, 0, 1) * 0.85
        : 0;
    const minCamY = onWestPodium ? 1.7 : onWestRamp || onWestUnderTunnel ? 0.85 + rampBaseY : 0.85;
    const maxCamY = onCourt ? 7.2 : inLobbyOrFnb ? 5.2 : onWestPodium ? 4.25 : 4.15;
    pos.y = THREE.MathUtils.clamp(pos.y, minCamY, maxCamY);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -53.0, 62.0);
      target.z = THREE.MathUtils.clamp(target.z, -43.6, 70.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.25, 6.2);
    }
    return;
  }

  // 5. MAIN_ARENA OVERVIEW (Indoor Full Default + Bebas Zoom-Out Keluar ke Atas untuk Auto Roof Cutaway!)
  if (allowOverheadZoom && !isPovMode) {
    pos.x = THREE.MathUtils.clamp(pos.x, -180.0, 180.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -155.0, 185.0);
    pos.y = Math.min(pos.y, 150.0);

    const insideFootprint = Math.abs(pos.x) <= 34.4 && Math.abs(pos.z) <= 44.4;
    const minY = insideFootprint
      ? getMainArenaSolidFloorY(pos.x, pos.z) + CAMERA_CLEARANCE
      : 1.8;
    if (pos.y < minY) {
      pos.y = minY;
    }

    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -70.0, 75.0);
      target.z = THREE.MathUtils.clamp(target.z, -65.0, 75.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.25, 14.0);
    }
    return;
  }

  // 6. MAIN_ARENA ENCLOSED (STAND / BLOCK / POV)
  pos.x = THREE.MathUtils.clamp(pos.x, -MAIN_WALL_MAX_X, MAIN_WALL_MAX_X);
  pos.z = THREE.MathUtils.clamp(pos.z, -MAIN_WALL_MAX_Z, MAIN_WALL_MAX_Z);
  pos.y = Math.min(pos.y, getMainArenaCeilingY(pos.x));

  if (!isPovMode) {
    const inWestPlayerPortal = pos.x < -14.5 && Math.abs(pos.z) < 2.3;
    if (pos.y < BASE_STEP_H + 0.12 && !inWestPlayerPortal) {
      if (Math.abs(pos.x) > PIT_FACE_X - 0.55) {
        pos.x = Math.sign(pos.x) * (PIT_FACE_X - 0.55);
      }
      if (Math.abs(pos.z) > PIT_FACE_Z - 0.55) {
        pos.z = Math.sign(pos.z) * (PIT_FACE_Z - 0.55);
      }
    }

    const solidY = getMainArenaSolidFloorY(pos.x, pos.z);
    const minY = solidY + CAMERA_CLEARANCE;
    if (pos.y < minY) {
      pos.y = minY;
    }

    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -32.2, 32.2);
      target.z = THREE.MathUtils.clamp(target.z, -42.2, 42.2);
      target.y = THREE.MathUtils.clamp(target.y, 0.25, 12.5);
    }
  }
}

/**
 * Helper audit otomatis (untuk verifikasi Zero-Snap pada seluruh 20 zona via __GARUDA_CAMERA_TEST__).
 */
export function auditAllPresetsZeroSnap(): Array<{
  zone: ArenaZoneId;
  posDelta: number;
  targetDelta: number;
  orbitDistOk: boolean;
}> {
  const results: Array<{
    zone: ArenaZoneId;
    posDelta: number;
    targetDelta: number;
    orbitDistOk: boolean;
  }> = [];

  for (const zone of Object.keys(ZONE_CAMERA_PRESETS) as ArenaZoneId[]) {
    const preset = ZONE_CAMERA_PRESETS[zone];
    const p = new THREE.Vector3(...preset.position);
    const t = new THREE.Vector3(...preset.target);
    const origP = p.clone();
    const origT = t.clone();

    clampCameraToSolidArena(p, t, zone, false, zone === "MAIN_ARENA");
    const limits = getActiveOrbitLimits(zone, "OVERVIEW");
    const dist = origP.distanceTo(origT);
    const orbitDistOk = dist >= limits.minDistance && dist <= limits.maxDistance;

    results.push({
      zone,
      posDelta: Number(p.distanceTo(origP).toFixed(3)),
      targetDelta: Number(t.distanceTo(origT).toFixed(3)),
      orbitDistOk,
    });
  }
  return results;
}

// Legacy fallback wrapper (tetap dipertahankan untuk kompatibilitas modul lain sebelum Fase 2)
export function buildCorridorGlideWaypoints(
  fromPos: THREE.Vector3,
  _fromZone: ArenaZoneId,
  toZone: ArenaZoneId,
): THREE.Vector3[] {
  return [fromPos.clone(), new THREE.Vector3(...ZONE_CAMERA_PRESETS[toZone].position)];
}