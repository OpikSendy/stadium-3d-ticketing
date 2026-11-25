import * as THREE from "three";

export type ArenaZoneId =
  | "MAIN_ARENA"
  | "SKY_VIP_RESTO"
  | "EXTERIOR_CAMPUS"
  | "MAIN_LOBBY"
  | "WEST_PROMENADE"
  | "UNDERSTAND_CORRIDOR"
  | "COMMENTATOR_BOOTH"
  | "PLAYER_TUNNEL"
  | "SECURITY_CENTER"
  | "HOME_LOCKER"
  | "HOME_GYM"
  | "HOME_SPA"
  | "AWAY_LOCKER"
  | "AWAY_GYM"
  | "AWAY_SPA";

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

// Konstanta batas fisik solid sinkron 1:1 dengan IndoorArenaMesh.tsx, ArenaCorridorsMesh.tsx & ArenaBackOfHouseMesh.tsx V11
const MAIN_WALL_MAX_X = 23.3;
const MAIN_WALL_MAX_Z = 33.7;
const PIT_FACE_X = 14.8;
const PIT_FACE_Z = 25.2;
const FRONT_TREAD = 1.45;
const ROW_DEPTH = 1.05;
const ROW_RISE = 0.5;
const BASE_STEP_H = 1.7;
const TOP_CONCOURSE_H = 4.2;
const CAMERA_CLEARANCE = 0.62;

/**
 * 30-Rect Walkable Portal Collision Graph V11:
 * - Sisi Barat (X < -14.2): Ramp Pemain Menurun (-26.0 -> -14.8, z: -1.95..+1.95) <-> Mix Zone Barat <->
 *   Home Suite BTS (Z > 0: Locker, Gym, Spa) <-> Away Suite BSP (Z < 0: Locker, Gym, Spa) <-> Security & CCTV!
 * - Sisi Selatan, Timur, Utara & Barat Steril: Main Entrance Forecourt -> Atrium Lobby -> Promenade Keliling Utuh
 *   (dipisahkan dinding steril dari Ramp Pemain di z = ±2.38)!
 */
export const WALKABLE_GROUND_RECTS: WalkableRect[] = [
  { id: "R1_COURT_PIT", zone: "MAIN_ARENA", minX: -14.25, maxX: 14.25, minZ: -24.65, maxZ: 24.65 },
  // WEST PLAYER WALK-OUT RAMP & WEST MIX ZONE HUB (Transformasi Presisi x = 18.2 + z_old, z = -x_old)
  { id: "R2_WEST_PLAYER_RAMP", zone: "PLAYER_TUNNEL", minX: -26.35, maxX: -14.1, minZ: -1.95, maxZ: 1.95 },
  { id: "R3_WEST_MIX_ZONE", zone: "PLAYER_TUNNEL", minX: -32.9, maxX: -26.0, minZ: -5.88, maxZ: 5.88 },
  // HOME WING (BARAT SELATAN Z > 0: BINTANG TIMUR / BTS)
  { id: "R4_HOME_DOOR", zone: "HOME_LOCKER", minX: -29.35, maxX: -27.85, minZ: 5.55, maxZ: 7.25 },
  { id: "R5_HOME_LOCKER", zone: "HOME_LOCKER", minX: -33.45, maxX: -26.75, minZ: 6.95, maxZ: 18.0 },
  { id: "R6_HOME_GYM_DOOR", zone: "HOME_GYM", minX: -32.95, maxX: -31.55, minZ: 17.75, maxZ: 19.25 },
  { id: "R7_HOME_GYM", zone: "HOME_GYM", minX: -33.45, maxX: -26.65, minZ: 19.05, maxZ: 23.1 },
  { id: "R8_HOME_SPA_DOOR", zone: "HOME_SPA", minX: -34.8, maxX: -33.15, minZ: 14.85, maxZ: 16.75 },
  { id: "R9_HOME_SPA", zone: "HOME_SPA", minX: -41.3, maxX: -34.5, minZ: 6.95, maxZ: 23.1 },
  // AWAY WING (BARAT UTARA Z < 0: BLACK STEEL / BSP)
  { id: "R10_AWAY_DOOR", zone: "AWAY_LOCKER", minX: -29.35, maxX: -27.85, minZ: -7.25, maxZ: -5.55 },
  { id: "R11_AWAY_LOCKER", zone: "AWAY_LOCKER", minX: -33.45, maxX: -26.75, minZ: -18.0, maxZ: -6.95 },
  { id: "R12_AWAY_GYM_DOOR", zone: "AWAY_GYM", minX: -32.95, maxX: -31.55, minZ: -19.25, maxZ: -17.75 },
  { id: "R13_AWAY_GYM", zone: "AWAY_GYM", minX: -33.45, maxX: -26.65, minZ: -23.1, maxZ: -19.05 },
  { id: "R14_AWAY_SPA_DOOR", zone: "AWAY_SPA", minX: -34.8, maxX: -33.15, minZ: -16.75, maxZ: -14.85 },
  { id: "R15_AWAY_SPA", zone: "AWAY_SPA", minX: -41.3, maxX: -34.5, minZ: -23.1, maxZ: -6.95 },
  // SECURITY, REFEREE & CCTV COMMAND CENTER (Tengah Barat di Balik Mix Zone, Dinding Tertutup di z = ±6.40!)
  { id: "R16_SECURITY_DOOR", zone: "SECURITY_CENTER", minX: -34.0, maxX: -32.65, minZ: -0.7, maxZ: 0.7 },
  { id: "R17_SECURITY_ROOM", zone: "SECURITY_CENTER", minX: -41.3, maxX: -33.8, minZ: -5.65, maxZ: 5.65 },
  // MAIN ENTRANCE PLAZA -> ATRIUM LOBBY -> PROMENADE KELILING PENONTON (Steril dari Gate Pemain Barat di z = ±2.38!)
  { id: "R18_EXTERIOR_FORECOURT", zone: "MAIN_LOBBY", minX: -24.0, maxX: 24.0, minZ: 43.2, maxZ: 55.0 },
  { id: "R19_MAIN_CANOPY_PORTAL", zone: "MAIN_LOBBY", minX: -6.2, maxX: 6.2, minZ: 42.2, maxZ: 43.6 },
  { id: "R20_MALL_ATRIUM", zone: "MAIN_LOBBY", minX: -21.4, maxX: 21.4, minZ: 34.8, maxZ: 42.6 },
  { id: "R21_MAIN_GATE_CHECKPOINT", zone: "MAIN_LOBBY", minX: -7.4, maxX: 7.4, minZ: 33.4, maxZ: 35.2 },
  { id: "R22_SOUTH_PROMENADE", zone: "MAIN_LOBBY", minX: -23.4, maxX: 23.4, minZ: 31.35, maxZ: 34.1 },
  { id: "R23_WEST_SOUTH_PROMENADE", zone: "WEST_PROMENADE", minX: -23.4, maxX: -18.85, minZ: 2.68, maxZ: 34.1 },
  { id: "R24_WEST_NORTH_PROMENADE", zone: "WEST_PROMENADE", minX: -23.4, maxX: -18.85, minZ: -33.9, maxZ: -2.68 },
  { id: "R25_NORTH_PROMENADE", zone: "UNDERSTAND_CORRIDOR", minX: -23.4, maxX: 23.4, minZ: -33.9, maxZ: -31.35 },
  { id: "R26_EAST_MAIN_PROMENADE", zone: "UNDERSTAND_CORRIDOR", minX: 18.85, maxX: 23.4, minZ: -33.9, maxZ: 34.1 },
  { id: "R27_GATE_A_FOYER", zone: "WEST_PROMENADE", minX: -20.4, maxX: -16.65, minZ: -33.9, maxZ: -30.85 },
  { id: "R28_GATE_B_FOYER", zone: "UNDERSTAND_CORRIDOR", minX: 16.65, maxX: 20.4, minZ: -33.9, maxZ: -30.85 },
  { id: "R29_GATE_D_FOYER", zone: "WEST_PROMENADE", minX: -19.5, maxX: -16.65, minZ: 30.85, maxZ: 32.2 },
  { id: "R30_GATE_C_FOYER", zone: "UNDERSTAND_CORRIDOR", minX: 16.65, maxX: 19.5, minZ: 30.85, maxZ: 32.2 },
];

export const ZONE_CAMERA_PRESETS: Record<ArenaZoneId, ZoneCameraPreset> = {
  MAIN_ARENA: {
    id: "MAIN_ARENA",
    label: "Arena Utama",
    shortLabel: "Arena Utama",
    position: [0.0, 68.0, 98.0],
    target: [0.0, 0.0, 5.0],
    fov: 46,
    minDistance: 2.2,
    maxDistance: 185,
  },
  SKY_VIP_RESTO: {
    id: "SKY_VIP_RESTO",
    label: "Garuda Sky-Lounge · AC VIP Bar, Resto & Balkon (+6.55m)",
    shortLabel: "Sky-VIP Resto",
    position: [23.35, 8.22, 8.2],
    target: [20.1, 7.52, -7.5],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 14.0,
  },
  EXTERIOR_CAMPUS: {
    id: "EXTERIOR_CAMPUS",
    label: "Eksterior Kampus · Parkir Mobil, Motor Beratap, Bus Tim & Taman",
    shortLabel: "Parkir & Taman",
    position: [42.0, 23.5, 74.0],
    target: [-2.0, 1.2, 42.0],
    fov: 48,
    minDistance: 4.0,
    maxDistance: 150.0,
  },
  MAIN_LOBBY: {
    id: "MAIN_LOBBY",
    label: "Main Entrance Kayu & Batu · Pemeriksaan Tiket QR",
    shortLabel: "Main Lobby",
    position: [-2.2, 2.05, 42.1],
    target: [0.2, 1.85, 33.2],
    fov: 66,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  WEST_PROMENADE: {
    id: "WEST_PROMENADE",
    label: "Lorong Utama Barat (5.6m) · Menuju Gate D & Gate A",
    shortLabel: "Lorong Barat",
    position: [-21.6, 1.75, 18.5],
    target: [-20.8, 1.82, 4.5],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 16.0,
  },
  UNDERSTAND_CORRIDOR: {
    id: "UNDERSTAND_CORRIDOR",
    label: "Lorong Utama Timur · Booth Snack/Kopi, Mushola, Wudhu & Toilet Terpisah",
    shortLabel: "Lorong Timur",
    position: [22.1, 1.76, 15.2],
    target: [19.2, 1.65, -2.0],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 16.0,
  },
  COMMENTATOR_BOOTH: {
    id: "COMMENTATOR_BOOTH",
    label: "Ruang Komentator · Skybox Barat (+6.55m)",
    shortLabel: "Komentator",
    position: [-23.15, 8.08, 0.0],
    target: [4.0, 2.2, 0.0],
    fov: 66,
    minDistance: 0.6,
    maxDistance: 8.0,
  },
  PLAYER_TUNNEL: {
    id: "PLAYER_TUNNEL",
    label: "Gate Pemain Menurun Barat & Mix Zone",
    shortLabel: "Gate Pemain",
    position: [-32.4, 2.52, 0.0],
    target: [-14.0, 1.35, 0.0],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  SECURITY_CENTER: {
    id: "SECURITY_CENTER",
    label: "Security, Referee & CCTV Command Center",
    shortLabel: "Security CCTV",
    position: [-34.25, 2.89, -4.65],
    target: [-39.15, 2.1, 1.85],
    fov: 64,
    minDistance: 0.9,
    maxDistance: 11.0,
  },
  HOME_LOCKER: {
    id: "HOME_LOCKER",
    label: "Suite Home (BTS) · L-Shape Locker & Taktik",
    shortLabel: "Home Locker",
    position: [-28.65, 2.47, 8.35],
    target: [-30.4, 2.17, 15.8],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  HOME_GYM: {
    id: "HOME_GYM",
    label: "Suite Home (BTS) · Physio, Massage & Mini-Gym",
    shortLabel: "Home Gym",
    position: [-32.35, 2.47, 19.45],
    target: [-28.6, 1.9, 22.15],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  HOME_SPA: {
    id: "HOME_SPA",
    label: "Suite Home (BTS) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Home Sauna",
    position: [-35.05, 2.49, 16.65],
    target: [-39.0, 2.09, 12.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
  AWAY_LOCKER: {
    id: "AWAY_LOCKER",
    label: "Suite Away (BSP) · L-Shape Locker & Taktik",
    shortLabel: "Away Locker",
    position: [-28.65, 2.47, -8.35],
    target: [-30.4, 2.17, -15.8],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  AWAY_GYM: {
    id: "AWAY_GYM",
    label: "Suite Away (BSP) · Physio, Massage & Mini-Gym",
    shortLabel: "Away Gym",
    position: [-32.35, 2.47, -19.45],
    target: [-28.6, 1.9, -22.15],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  AWAY_SPA: {
    id: "AWAY_SPA",
    label: "Suite Away (BSP) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Away Sauna",
    position: [-35.05, 2.49, -16.65],
    target: [-39.0, 2.09, -12.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
};

// Graf konektivitas nyata untuk Smooth Waypoint Corridor Glide antar-ruangan V11
const ZONE_GRAPH: Record<ArenaZoneId, ArenaZoneId[]> = {
  MAIN_ARENA: ["MAIN_LOBBY", "SKY_VIP_RESTO", "EXTERIOR_CAMPUS", "PLAYER_TUNNEL", "COMMENTATOR_BOOTH"],
  SKY_VIP_RESTO: ["MAIN_ARENA", "UNDERSTAND_CORRIDOR"],
  EXTERIOR_CAMPUS: ["MAIN_ARENA", "MAIN_LOBBY"],
  MAIN_LOBBY: ["MAIN_ARENA", "EXTERIOR_CAMPUS", "WEST_PROMENADE", "UNDERSTAND_CORRIDOR"],
  WEST_PROMENADE: ["MAIN_LOBBY", "UNDERSTAND_CORRIDOR", "MAIN_ARENA"],
  UNDERSTAND_CORRIDOR: ["MAIN_LOBBY", "WEST_PROMENADE", "SKY_VIP_RESTO", "MAIN_ARENA"],
  COMMENTATOR_BOOTH: ["MAIN_ARENA"],
  PLAYER_TUNNEL: ["MAIN_ARENA", "SECURITY_CENTER", "HOME_LOCKER", "AWAY_LOCKER"],
  SECURITY_CENTER: ["PLAYER_TUNNEL"],
  HOME_LOCKER: ["PLAYER_TUNNEL", "HOME_GYM", "HOME_SPA"],
  HOME_GYM: ["HOME_LOCKER"],
  HOME_SPA: ["HOME_LOCKER"],
  AWAY_LOCKER: ["PLAYER_TUNNEL", "AWAY_GYM", "AWAY_SPA"],
  AWAY_GYM: ["AWAY_LOCKER"],
  AWAY_SPA: ["AWAY_LOCKER"],
};

// Titik tengah portal pintu nyata saat meluncur antar zona (Transformasi Sisi Barat +0.85m!)
const DOOR_WAYPOINTS: Record<string, [number, number, number]> = {
  "PLAYER_TUNNEL->SECURITY_CENTER": [-33.25, 2.5, 0.0],
  "SECURITY_CENTER->PLAYER_TUNNEL": [-33.25, 2.5, 0.0],
  "PLAYER_TUNNEL->HOME_LOCKER": [-28.6, 2.45, 6.4],
  "HOME_LOCKER->PLAYER_TUNNEL": [-28.6, 2.45, 6.4],
  "HOME_LOCKER->HOME_GYM": [-32.25, 2.45, 18.6],
  "HOME_GYM->HOME_LOCKER": [-32.25, 2.45, 18.6],
  "PLAYER_TUNNEL->AWAY_LOCKER": [-28.6, 2.45, -6.4],
  "AWAY_LOCKER->PLAYER_TUNNEL": [-28.6, 2.45, -6.4],
  "AWAY_LOCKER->AWAY_GYM": [-32.25, 2.45, -18.6],
  "AWAY_GYM->AWAY_LOCKER": [-32.25, 2.45, -18.6],
  "HOME_LOCKER->HOME_SPA": [-34.0, 2.45, 15.8],
  "HOME_SPA->HOME_LOCKER": [-34.0, 2.45, 15.8],
  "AWAY_LOCKER->AWAY_SPA": [-34.0, 2.45, -15.8],
  "AWAY_SPA->AWAY_LOCKER": [-34.0, 2.45, -15.8],
  "PLAYER_TUNNEL->MAIN_ARENA": [-15.8, 1.9, 0.0],
  "MAIN_ARENA->PLAYER_TUNNEL": [-15.8, 1.9, 0.0],
  "MAIN_LOBBY->WEST_PROMENADE": [-6.0, 1.8, 33.2],
  "WEST_PROMENADE->MAIN_LOBBY": [-6.0, 1.8, 33.2],
  "MAIN_LOBBY->UNDERSTAND_CORRIDOR": [6.0, 1.8, 33.2],
  "UNDERSTAND_CORRIDOR->MAIN_LOBBY": [6.0, 1.8, 33.2],
};

/**
 * Menghasilkan daftar waypoint fisik melintasi pintu & lorong nyata antara 2 zona interior (BFS).
 */
export function buildCorridorGlideWaypoints(
  fromPos: THREE.Vector3,
  fromZone: ArenaZoneId,
  toZone: ArenaZoneId,
): THREE.Vector3[] {
  const dest = new THREE.Vector3(...ZONE_CAMERA_PRESETS[toZone].position);
  if (fromZone === toZone) return [fromPos.clone(), dest];

  if (toZone === "COMMENTATOR_BOOTH" || fromZone === "COMMENTATOR_BOOTH") {
    return [fromPos.clone(), new THREE.Vector3(-12.0, 8.9, 0.0), dest];
  }
  if (toZone === "SKY_VIP_RESTO" || fromZone === "SKY_VIP_RESTO") {
    return [fromPos.clone(), new THREE.Vector3(14.0, 9.2, 4.0), dest];
  }
  if (toZone === "EXTERIOR_CAMPUS" || fromZone === "EXTERIOR_CAMPUS") {
    return [fromPos.clone(), new THREE.Vector3(24.0, 28.0, 62.0), dest];
  }
  if (fromZone === "MAIN_ARENA" && fromPos.y > 10) {
    if (
      toZone === "PLAYER_TUNNEL" ||
      toZone === "SECURITY_CENTER" ||
      toZone.startsWith("HOME_") ||
      toZone.startsWith("AWAY_")
    ) {
      return [fromPos.clone(), new THREE.Vector3(-12, 10, 0), new THREE.Vector3(-22, 2.4, 0), dest];
    }
    return [fromPos.clone(), new THREE.Vector3(0, 12, 48), new THREE.Vector3(0, 2.2, 44), dest];
  }
  if (toZone === "MAIN_ARENA") {
    return [fromPos.clone(), new THREE.Vector3(0, 22, 28), dest];
  }

  const queue: ArenaZoneId[][] = [[fromZone]];
  const visited = new Set<ArenaZoneId>([fromZone]);
  let path: ArenaZoneId[] = [fromZone, toZone];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const last = curr[curr.length - 1];
    if (last === toZone) {
      path = curr;
      break;
    }
    for (const nxt of ZONE_GRAPH[last] || []) {
      if (!visited.has(nxt)) {
        visited.add(nxt);
        queue.push([...curr, nxt]);
      }
    }
  }

  const pts: THREE.Vector3[] = [fromPos.clone()];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const key = `${a}->${b}`;
    const wp = DOOR_WAYPOINTS[key];
    if (wp) pts.push(new THREE.Vector3(...wp));
    if (i < path.length - 2) {
      pts.push(new THREE.Vector3(...ZONE_CAMERA_PRESETS[b].position));
    }
  }
  pts.push(dest);
  return pts;
}

/**
 * Mendeteksi zona ruangan secara fisik dari koordinat (x, z) saat user berjalan bebas (WASD).
 */
export function detectWalkableZone(x: number, z: number, fallback: ArenaZoneId): ArenaZoneId {
  for (const r of WALKABLE_GROUND_RECTS) {
    if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
      return r.zone;
    }
  }
  return fallback;
}

/**
 * Menahan titik (x, z) pada gabungan 30 kotak lantai walkable (smooth wall sliding).
 * Mengizinkan gerak bebas melewati semua bukaan pintu terbuka, tetapi menolak tembus tembok 100%.
 */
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
 * Menghitung tinggi permukaan beton solid tribun & lantai arena V11 pada koordinat (x, z).
 * Bukaan Gate Pemain Menurun berada di sisi Barat tengah (x < -14.5, |z| < 2.25).
 */
export function getMainArenaSolidFloorY(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  // Bukaan Gate Pemain Menurun di Sisi Barat Tengah (x: -26.0..-14.5, z: -2.25..+2.25)
  if (x < -14.5 && az < 2.25) {
    const t = THREE.MathUtils.clamp((-14.8 - x) / 11.2, 0, 1);
    return t * 0.85;
  }

  let floorY = 0.0;

  // Beton Tribun Timur & Barat
  if (ax >= PIT_FACE_X - 0.32) {
    const dEW = Math.max(0, ax - PIT_FACE_X);
    if (dEW < FRONT_TREAD) {
      floorY = Math.max(floorY, BASE_STEP_H);
    } else if (dEW >= FRONT_TREAD + 5 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(5, 1 + Math.floor((dEW - FRONT_TREAD) / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  // Beton Tribun Utara & Selatan (Utara kini utuh tanpa bukaan tengah!)
  if (az >= PIT_FACE_Z - 0.32) {
    const dNS = Math.max(0, az - PIT_FACE_Z);
    if (dNS < FRONT_TREAD) {
      floorY = Math.max(floorY, BASE_STEP_H);
    } else if (dNS >= FRONT_TREAD + 5 * ROW_DEPTH) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    } else {
      const stepIdx = Math.min(5, 1 + Math.floor((dNS - FRONT_TREAD) / ROW_DEPTH));
      floorY = Math.max(floorY, BASE_STEP_H + stepIdx * ROW_RISE);
    }
  }

  // Blok Teras & Ring Concourse Sudut (+4.20m)
  if (ax >= PIT_FACE_X - 0.3 && az >= 20.8) {
    floorY = Math.max(floorY, BASE_STEP_H);
    if (ax >= 15.6 && az >= 25.6) {
      floorY = Math.max(floorY, TOP_CONCOURSE_H);
    }
  }

  // Kanopi Dugout Sisi Barat
  if (x <= -12.6 && x >= -14.8 && ((z >= -11.6 && z <= -5.4) || (z >= 5.4 && z <= 11.6))) {
    floorY = Math.max(floorY, 2.32);
  }

  return floorY;
}

function getMainArenaCeilingY(x: number): number {
  const t = Math.min(1, Math.abs(x) / 24.2);
  return 14.1 + 3.6 * (1 - t * t);
}

/**
 * Menahan posisi kamera & titik target secara fisik di dalam dinding solid,
 * plafon, kontur beton tribun, Sky-VIP Resto (+6.55m), Eksterior Kampus, & 30-Rect Walkable Portal Graph.
 */
export function clampCameraToSolidArena(
  pos: THREE.Vector3,
  target: THREE.Vector3 | null,
  activeZone: ArenaZoneId,
  isPovMode: boolean,
  isCutawayOverview = false,
): void {
  // 1. Mode Maquette Cutaway Overview (kamera aerial bebas mengelilingi seluruh kampus parkir & stadion!)
  if (activeZone === "MAIN_ARENA" && isCutawayOverview) {
    pos.x = THREE.MathUtils.clamp(pos.x, -125, 125);
    pos.z = THREE.MathUtils.clamp(pos.z, -110, 125);
    pos.y = THREE.MathUtils.clamp(pos.y, 4.0, 115);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -58, 58);
      target.z = THREE.MathUtils.clamp(target.z, -48, 60);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 14.0);
    }
    return;
  }

  // 1b. Ruang Komentator & Siaran TV Skybox Barat (+6.55m)
  if (activeZone === "COMMENTATOR_BOOTH") {
    pos.x = THREE.MathUtils.clamp(pos.x, -23.55, -21.65);
    pos.z = THREE.MathUtils.clamp(pos.z, -3.7, 3.7);
    pos.y = THREE.MathUtils.clamp(pos.y, 7.52, 8.8);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -22.5, 22.0);
      target.z = THREE.MathUtils.clamp(target.z, -24.0, 24.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.2, 9.5);
    }
    return;
  }

  // 1c. Elevated AC Sky-Lounge VIP Bar & Resto + Balkon Kantilever Timur (+6.55m .. +9.65m)
  if (activeZone === "SKY_VIP_RESTO") {
    pos.x = THREE.MathUtils.clamp(pos.x, 19.75, 23.85);
    pos.z = THREE.MathUtils.clamp(pos.z, -12.2, 12.2);
    pos.y = THREE.MathUtils.clamp(pos.y, 7.38, 8.95);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -18.0, 24.1);
      target.z = THREE.MathUtils.clamp(target.z, -24.0, 24.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 9.6);
    }
    return;
  }

  // 1d. Eksterior Kampus Stadion (Parkiran Mobil, Motor Beratap, Bus Tim, Taman Kecil & Jalan Raya)
  if (activeZone === "EXTERIOR_CAMPUS") {
    pos.x = THREE.MathUtils.clamp(pos.x, -95.0, 98.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -78.0, 105.0);
    pos.y = THREE.MathUtils.clamp(pos.y, 1.55, 68.0);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -65.0, 68.0);
      target.z = THREE.MathUtils.clamp(target.z, -50.0, 66.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 14.0);
    }
    return;
  }

  // 2. Zona Interior Kompleks Pemain Barat (+0.85m) / Ramp Pemain / Lobby & Promenade -> 30-Rect Walkable Portal Graph!
  if (activeZone !== "MAIN_ARENA") {
    clampToWalkablePortalGraph(pos);
    const onCourt = pos.z > -24.8 && pos.z < 24.8 && Math.abs(pos.x) < 14.5;
    const inLobby = pos.z > 34.2;
    const onWestPodium = pos.x < -25.8 && Math.abs(pos.z) < 24.2;
    const onWestRamp = pos.x <= -14.2 && pos.x >= -26.0 && Math.abs(pos.z) < 2.2;
    const rampBaseY = onWestRamp ? THREE.MathUtils.clamp((-14.8 - pos.x) / 11.2, 0, 1) * 0.85 : 0;
    const minCamY = onWestPodium ? 1.7 : onWestRamp ? 0.85 + rampBaseY : 0.85;
    const maxCamY = onCourt ? 6.5 : inLobby ? 4.35 : onWestPodium ? 4.15 : 3.35;
    pos.y = THREE.MathUtils.clamp(pos.y, minCamY, maxCamY);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -42.2, 23.8);
      target.z = THREE.MathUtils.clamp(target.z, -34.2, 55.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.3, 5.2);
    }
    return;
  }

  // 3. MAIN ARENA ENCLOSED (STAND / BLOCK / POV): Solid Wall + Concrete Tier Heightfield!
  pos.x = THREE.MathUtils.clamp(pos.x, -MAIN_WALL_MAX_X, MAIN_WALL_MAX_X);
  pos.z = THREE.MathUtils.clamp(pos.z, -MAIN_WALL_MAX_Z, MAIN_WALL_MAX_Z);
  pos.y = Math.min(pos.y, getMainArenaCeilingY(pos.x));

  if (!isPovMode) {
    const inWestPlayerPortal = pos.x < -14.5 && Math.abs(pos.z) < 2.15;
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
      target.x = THREE.MathUtils.clamp(target.x, -22.2, 22.2);
      target.z = THREE.MathUtils.clamp(target.z, -32.8, 32.8);
      target.y = THREE.MathUtils.clamp(target.y, 0.25, 10.5);
    }
  }
}
