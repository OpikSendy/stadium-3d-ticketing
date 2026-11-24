import * as THREE from "three";

export type ArenaZoneId =
  | "MAIN_ARENA"
  | "MAIN_LOBBY"
  | "WEST_PROMENADE"
  | "UNDERSTAND_CORRIDOR"
  | "CORNER_VIP"
  | "COMMENTATOR_BOOTH"
  | "PLAYER_TUNNEL"
  | "VIP_WEST"
  | "VIP_EAST"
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

// Konstanta batas fisik solid sinkron 1:1 dengan IndoorArenaMesh.tsx, ArenaCorridorsMesh.tsx & ArenaBackOfHouseMesh.tsx v6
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
 * 21-Rect Walkable Portal Collision Graph v8 (Level y = 0.0m):
 * Seluruh ruangan & bukaan pintu saling tumpang tindih 0.25-0.40m sehingga kamera bisa berjalan
 * menembus setiap pintu terbuka (Lapangan <-> Lorong <-> VIP West/East <-> Mix Zone <->
 * Security & CCTV Command <-> Home/Away Locker <-> Separate Physio & Mini-Gym <-> 5-Zone Spa/Cool-Down)
 * namun 100% menolak tembus tembok solid (termasuk dinding tertutup Suite <-> CCTV di x = ±6.40)!
 */
export const WALKABLE_GROUND_RECTS: WalkableRect[] = [
  { id: "R1_COURT_PIT", zone: "MAIN_ARENA", minX: -14.25, maxX: 14.25, minZ: -24.65, maxZ: 24.65 },
  { id: "R2_TUNNEL", zone: "PLAYER_TUNNEL", minX: -1.95, maxX: 1.95, minZ: -44.85, maxZ: -24.2 },
  { id: "R3_MIX_ZONE", zone: "PLAYER_TUNNEL", minX: -5.88, maxX: 5.88, minZ: -51.1, maxZ: -44.6 },
  // HOME WING (BARAT X < 0): L-Shape Locker Hall <-> Separate Physio/Mini-Gym <-> 5-Zone Spa & Cool-Down
  { id: "R4_HOME_DOOR", zone: "HOME_LOCKER", minX: -7.25, maxX: -5.55, minZ: -47.55, maxZ: -46.05 },
  { id: "R5_HOME_LOCKER", zone: "HOME_LOCKER", minX: -18.0, maxX: -6.95, minZ: -51.65, maxZ: -44.95 },
  { id: "R6_HOME_GYM_DOOR", zone: "HOME_GYM", minX: -19.25, maxX: -17.75, minZ: -51.15, maxZ: -49.75 },
  { id: "R7_HOME_GYM", zone: "HOME_GYM", minX: -23.1, maxX: -19.05, minZ: -51.65, maxZ: -44.85 },
  { id: "R8_HOME_SPA_DOOR", zone: "HOME_SPA", minX: -16.75, maxX: -14.85, minZ: -53.0, maxZ: -51.35 },
  { id: "R9_HOME_SPA", zone: "HOME_SPA", minX: -23.1, maxX: -6.95, minZ: -59.5, maxZ: -52.7 },
  // AWAY WING (TIMUR X > 0): L-Shape Locker Hall <-> Separate Physio/Mini-Gym <-> 5-Zone Spa & Cool-Down
  { id: "R10_AWAY_DOOR", zone: "AWAY_LOCKER", minX: 5.55, maxX: 7.25, minZ: -47.55, maxZ: -46.05 },
  { id: "R11_AWAY_LOCKER", zone: "AWAY_LOCKER", minX: 6.95, maxX: 18.0, minZ: -51.65, maxZ: -44.95 },
  { id: "R12_AWAY_GYM_DOOR", zone: "AWAY_GYM", minX: 17.75, maxX: 19.25, minZ: -51.15, maxZ: -49.75 },
  { id: "R13_AWAY_GYM", zone: "AWAY_GYM", minX: 19.05, maxX: 23.1, minZ: -51.65, maxZ: -44.85 },
  { id: "R14_AWAY_SPA_DOOR", zone: "AWAY_SPA", minX: 14.85, maxX: 16.75, minZ: -53.0, maxZ: -51.35 },
  { id: "R15_AWAY_SPA", zone: "AWAY_SPA", minX: 6.95, maxX: 23.1, minZ: -59.5, maxZ: -52.7 },
  // TWIN GLAZED VIP HOSPITALITY LOUNGES (x = ±2.50, z = -43.2..-41.6)
  { id: "R16_VIP_WEST_DOOR", zone: "VIP_WEST", minX: -3.25, maxX: -1.75, minZ: -42.9, maxZ: -41.9 },
  { id: "R17_VIP_WEST_ROOM", zone: "VIP_WEST", minX: -10.35, maxX: -3.05, minZ: -43.4, maxZ: -35.5 },
  { id: "R18_VIP_EAST_DOOR", zone: "VIP_EAST", minX: 1.75, maxX: 3.25, minZ: -42.9, maxZ: -41.9 },
  { id: "R19_VIP_EAST_ROOM", zone: "VIP_EAST", minX: 3.05, maxX: 10.35, minZ: -43.4, maxZ: -35.5 },
  // SECURITY & CCTV COMMAND CENTER (x = -0.95..+0.95, z = -51.45)
  { id: "R20_SECURITY_DOOR", zone: "SECURITY_CENTER", minX: -0.7, maxX: 0.7, minZ: -52.2, maxZ: -50.85 },
  { id: "R21_SECURITY_ROOM", zone: "SECURITY_CENTER", minX: -5.65, maxX: 5.65, minZ: -59.5, maxZ: -52.0 },
  // V10 NEW: NATURAL FORECOURT -> 44m GRAND MALL ATRIUM -> 22m MAIN GATE -> 5.6m UNOBSTRUCTED U-PROMENADE -> 4 GATE FOYERS!
  { id: "R22_EXTERIOR_FORECOURT", zone: "MAIN_LOBBY", minX: -22.5, maxX: 22.5, minZ: 43.2, maxZ: 49.5 },
  { id: "R23_PORTAL_WEST", zone: "MAIN_LOBBY", minX: -15.6, maxX: -12.8, minZ: 42.3, maxZ: 43.6 },
  { id: "R24_PORTAL_CENTER", zone: "MAIN_LOBBY", minX: -4.1, maxX: 4.1, minZ: 42.3, maxZ: 43.6 },
  { id: "R25_PORTAL_EAST", zone: "MAIN_LOBBY", minX: 12.8, maxX: 15.6, minZ: 42.3, maxZ: 43.6 },
  { id: "R26_MALL_ATRIUM", zone: "MAIN_LOBBY", minX: -21.4, maxX: 21.4, minZ: 34.8, maxZ: 42.6 },
  { id: "R27_MAIN_GATE_PORTAL_22M", zone: "MAIN_LOBBY", minX: -10.2, maxX: 10.2, minZ: 33.4, maxZ: 35.2 },
  { id: "R28_SOUTH_PROMENADE", zone: "MAIN_LOBBY", minX: -23.4, maxX: 23.4, minZ: 31.35, maxZ: 34.1 },
  { id: "R29_WEST_CORNER_SOUTH", zone: "WEST_PROMENADE", minX: -23.4, maxX: -20.2, minZ: 20.6, maxZ: 34.1 },
  { id: "R30_WEST_MAIN_PROMENADE", zone: "WEST_PROMENADE", minX: -23.4, maxX: -18.85, minZ: -20.6, maxZ: 20.8 },
  { id: "R31_WEST_CORNER_NORTH", zone: "WEST_PROMENADE", minX: -23.4, maxX: -20.2, minZ: -33.9, maxZ: -20.6 },
  { id: "R32_GATE_A_PLAZA", zone: "WEST_PROMENADE", minX: -20.4, maxX: -16.65, minZ: -33.9, maxZ: -30.85 },
  { id: "R33_EAST_CORNER_SOUTH", zone: "UNDERSTAND_CORRIDOR", minX: 20.2, maxX: 23.4, minZ: 20.6, maxZ: 34.1 },
  { id: "R34_EAST_MAIN_PROMENADE", zone: "UNDERSTAND_CORRIDOR", minX: 18.85, maxX: 23.4, minZ: -20.6, maxZ: 20.8 },
  { id: "R35_EAST_CORNER_NORTH", zone: "UNDERSTAND_CORRIDOR", minX: 20.2, maxX: 23.4, minZ: -33.9, maxZ: -20.6 },
  { id: "R36_GATE_B_PLAZA", zone: "UNDERSTAND_CORRIDOR", minX: 16.65, maxX: 20.4, minZ: -33.9, maxZ: -30.85 },
  { id: "R37_GATE_D_FOYER", zone: "WEST_PROMENADE", minX: -19.5, maxX: -16.65, minZ: 30.85, maxZ: 32.2 },
  { id: "R38_GATE_C_FOYER", zone: "UNDERSTAND_CORRIDOR", minX: 16.65, maxX: 19.5, minZ: 30.85, maxZ: 32.2 },
];

export const ZONE_CAMERA_PRESETS: Record<ArenaZoneId, ZoneCameraPreset> = {
  MAIN_ARENA: {
    id: "MAIN_ARENA",
    label: "Arena Utama",
    shortLabel: "Arena Utama",
    position: [0.0, 50.0, 72.0],
    target: [0.0, 0.0, -12.0],
    fov: 45,
    minDistance: 2.2,
    maxDistance: 145,
  },
  MAIN_LOBBY: {
    id: "MAIN_LOBBY",
    label: "Grand Mall Atrium · Main Entrance & 8× QR Gates",
    shortLabel: "Main Lobby",
    position: [-2.4, 2.05, 42.1],
    target: [0.2, 1.85, 33.2],
    fov: 66,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  WEST_PROMENADE: {
    id: "WEST_PROMENADE",
    label: "Lorong Utama Barat (5.6m) · Menuju Gate D & Gate A",
    shortLabel: "Lorong Barat",
    position: [-21.6, 1.75, 16.5],
    target: [-20.8, 1.82, -18.0],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 16.0,
  },
  UNDERSTAND_CORRIDOR: {
    id: "UNDERSTAND_CORRIDOR",
    label: "Lorong Utama Timur (5.6m) · Menuju Gate C & Gate B",
    shortLabel: "Lorong Timur",
    position: [21.6, 1.75, 16.5],
    target: [20.8, 1.82, -18.0],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 16.0,
  },
  CORNER_VIP: {
    id: "CORNER_VIP",
    label: "VIP Corner Suite · Pitchside Box NE (+1.70m)",
    shortLabel: "VIP Corner",
    position: [19.85, 3.12, -21.85],
    target: [16.25, 2.75, -24.55],
    fov: 68,
    minDistance: 0.7,
    maxDistance: 8.0,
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
    label: "Lorong & Mix Zone",
    shortLabel: "Lorong & Mix Zone",
    position: [0.0, 1.66, -50.85],
    target: [0.0, 1.56, -42.0],
    fov: 72,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  VIP_WEST: {
    id: "VIP_WEST",
    label: "VIP Hospitality Lounge Barat",
    shortLabel: "VIP Barat",
    position: [-3.95, 1.58, -42.55],
    target: [-9.2, 1.2, -38.15],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 10.0,
  },
  VIP_EAST: {
    id: "VIP_EAST",
    label: "VIP Hospitality Lounge Timur",
    shortLabel: "VIP Timur",
    position: [3.95, 1.58, -42.55],
    target: [9.2, 1.2, -38.15],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 10.0,
  },
  SECURITY_CENTER: {
    id: "SECURITY_CENTER",
    label: "Security & CCTV Command Center",
    shortLabel: "Security CCTV",
    position: [4.65, 2.04, -52.45],
    target: [-1.85, 1.25, -57.35],
    fov: 64,
    minDistance: 0.9,
    maxDistance: 11.0,
  },
  HOME_LOCKER: {
    id: "HOME_LOCKER",
    label: "Suite Home (BTS) · L-Shape Locker & Taktik",
    shortLabel: "Home Locker",
    position: [-8.35, 1.62, -46.85],
    target: [-15.8, 1.32, -48.6],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  HOME_GYM: {
    id: "HOME_GYM",
    label: "Suite Home (BTS) · Physio, Massage & Mini-Gym",
    shortLabel: "Home Gym",
    position: [-19.45, 1.62, -50.55],
    target: [-22.15, 1.05, -46.8],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  HOME_SPA: {
    id: "HOME_SPA",
    label: "Suite Home (BTS) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Home Sauna",
    position: [-16.65, 1.64, -53.25],
    target: [-12.2, 1.24, -57.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
  AWAY_LOCKER: {
    id: "AWAY_LOCKER",
    label: "Suite Away (BSP) · L-Shape Locker & Taktik",
    shortLabel: "Away Locker",
    position: [8.35, 1.62, -46.85],
    target: [15.8, 1.32, -48.6],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  AWAY_GYM: {
    id: "AWAY_GYM",
    label: "Suite Away (BSP) · Physio, Massage & Mini-Gym",
    shortLabel: "Away Gym",
    position: [19.45, 1.62, -50.55],
    target: [22.15, 1.05, -46.8],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  AWAY_SPA: {
    id: "AWAY_SPA",
    label: "Suite Away (BSP) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Away Sauna",
    position: [16.65, 1.64, -53.25],
    target: [12.2, 1.24, -57.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
};

// Graf konektivitas nyata untuk Smooth Waypoint Corridor Glide antar-ruangan
const ZONE_GRAPH: Record<ArenaZoneId, ArenaZoneId[]> = {
  MAIN_ARENA: ["MAIN_LOBBY", "CORNER_VIP", "PLAYER_TUNNEL", "COMMENTATOR_BOOTH"],
  MAIN_LOBBY: ["MAIN_ARENA", "WEST_PROMENADE", "UNDERSTAND_CORRIDOR"],
  WEST_PROMENADE: ["MAIN_LOBBY", "MAIN_ARENA"],
  UNDERSTAND_CORRIDOR: ["MAIN_LOBBY", "MAIN_ARENA"],
  CORNER_VIP: ["MAIN_ARENA"],
  COMMENTATOR_BOOTH: ["MAIN_ARENA"],
  PLAYER_TUNNEL: ["MAIN_ARENA", "VIP_WEST", "VIP_EAST", "SECURITY_CENTER", "HOME_LOCKER", "AWAY_LOCKER"],
  VIP_WEST: ["PLAYER_TUNNEL"],
  VIP_EAST: ["PLAYER_TUNNEL"],
  SECURITY_CENTER: ["PLAYER_TUNNEL"],
  HOME_LOCKER: ["PLAYER_TUNNEL", "HOME_GYM", "HOME_SPA"],
  HOME_GYM: ["HOME_LOCKER"],
  HOME_SPA: ["HOME_LOCKER"],
  AWAY_LOCKER: ["PLAYER_TUNNEL", "AWAY_GYM", "AWAY_SPA"],
  AWAY_GYM: ["AWAY_LOCKER"],
  AWAY_SPA: ["AWAY_LOCKER"],
};

// Titik tengah portal pintu nyata saat meluncur antar zona
const DOOR_WAYPOINTS: Record<string, [number, number, number]> = {
  "PLAYER_TUNNEL->VIP_WEST": [-2.5, 1.6, -42.4],
  "VIP_WEST->PLAYER_TUNNEL": [-2.5, 1.6, -42.4],
  "PLAYER_TUNNEL->VIP_EAST": [2.5, 1.6, -42.4],
  "VIP_EAST->PLAYER_TUNNEL": [2.5, 1.6, -42.4],
  "PLAYER_TUNNEL->SECURITY_CENTER": [0.0, 1.65, -51.45],
  "SECURITY_CENTER->PLAYER_TUNNEL": [0.0, 1.65, -51.45],
  "PLAYER_TUNNEL->HOME_LOCKER": [-6.4, 1.6, -46.8],
  "HOME_LOCKER->PLAYER_TUNNEL": [-6.4, 1.6, -46.8],
  "HOME_LOCKER->HOME_GYM": [-18.6, 1.6, -50.45],
  "HOME_GYM->HOME_LOCKER": [-18.6, 1.6, -50.45],
  "PLAYER_TUNNEL->AWAY_LOCKER": [6.4, 1.6, -46.8],
  "AWAY_LOCKER->PLAYER_TUNNEL": [6.4, 1.6, -46.8],
  "AWAY_LOCKER->AWAY_GYM": [18.6, 1.6, -50.45],
  "AWAY_GYM->AWAY_LOCKER": [18.6, 1.6, -50.45],
  "HOME_LOCKER->HOME_SPA": [-15.8, 1.6, -52.2],
  "HOME_SPA->HOME_LOCKER": [-15.8, 1.6, -52.2],
  "AWAY_LOCKER->AWAY_SPA": [15.8, 1.6, -52.2],
  "AWAY_SPA->AWAY_LOCKER": [15.8, 1.6, -52.2],
  "PLAYER_TUNNEL->MAIN_ARENA": [0.0, 2.2, -26.0],
  "MAIN_ARENA->PLAYER_TUNNEL": [0.0, 2.2, -26.0],
  "MAIN_LOBBY->WEST_PROMENADE": [-8.0, 1.8, 33.0],
  "WEST_PROMENADE->MAIN_LOBBY": [-8.0, 1.8, 33.0],
  "MAIN_LOBBY->UNDERSTAND_CORRIDOR": [8.0, 1.8, 33.0],
  "UNDERSTAND_CORRIDOR->MAIN_LOBBY": [8.0, 1.8, 33.0],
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

  // Jika salah satu sisi adalah Overview aerial (y > 10m), Commentator Skybox, atau Corner VIP Suite
  if (toZone === "COMMENTATOR_BOOTH" || fromZone === "COMMENTATOR_BOOTH") {
    return [fromPos.clone(), new THREE.Vector3(-12.0, 8.9, 0.0), dest];
  }
  if (toZone === "CORNER_VIP" || fromZone === "CORNER_VIP") {
    return [fromPos.clone(), new THREE.Vector3(14.0, 4.2, -20.0), dest];
  }
  if (fromZone === "MAIN_ARENA" && fromPos.y > 10) {
    return [fromPos.clone(), new THREE.Vector3(0, 12, -28), new THREE.Vector3(0, 2.2, -36), dest];
  }
  if (toZone === "MAIN_ARENA") {
    return [fromPos.clone(), new THREE.Vector3(0, 14, -22), dest];
  }

  // BFS jalur pintu nyata terpendek antar ruangan BOH & Mix Zone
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
 * Menahan titik (x, z) pada gabungan 11 kotak lantai walkable (O(11) smooth wall sliding!).
 * Mengizinkan gerak bebas melewati semua bukaan pintu terbuka, tetapi menolak tembus tembok 100%.
 */
export function clampToWalkablePortalGraph(pos: THREE.Vector3): boolean {
  for (const r of WALKABLE_GROUND_RECTS) {
    if (pos.x >= r.minX && pos.x <= r.maxX && pos.z >= r.minZ && pos.z <= r.maxZ) {
      return false; // Sudah di dalam ruang walkable atau bukaan pintu -> BEBAS!
    }
  }

  // Di luar seluruh ruang walkable -> proyeksikan ke tepi terdekat dari kotak terdekat (smooth slide)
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
 * Menghitung tinggi permukaan beton solid tribun & lantai arena v6 pada koordinat (x, z).
 * Sinkron 1:1 dengan FRONT_TREAD=1.45, ROW_DEPTH=1.05, ROW_RISE=0.50, TOP_CONCOURSE_H=4.20.
 */
export function getMainArenaSolidFloorY(x: number, z: number): number {
  const ax = Math.abs(x);
  const az = Math.abs(z);

  // Lubang portal Lorong Pemain Utara (x: -2.25..+2.25, z < -24.6): lantai tetap y = 0.0m
  if (ax < 2.25 && z < -24.6) {
    return 0.0;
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

  // Beton Tribun Utara & Selatan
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
 * plafon, kontur beton tribun, dan 11-Rect Walkable Portal Graph.
 */
export function clampCameraToSolidArena(
  pos: THREE.Vector3,
  target: THREE.Vector3 | null,
  activeZone: ArenaZoneId,
  isPovMode: boolean,
  isCutawayOverview = false,
): void {
  // 1. Mode Maquette Cutaway Overview (kamera aerial bebas mengelilingi seluruh kompleks 48.4m x 95m!)
  if (activeZone === "MAIN_ARENA" && isCutawayOverview) {
    pos.x = THREE.MathUtils.clamp(pos.x, -85, 85);
    pos.z = THREE.MathUtils.clamp(pos.z, -95, 95);
    pos.y = THREE.MathUtils.clamp(pos.y, 4.5, 92);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -26, 26);
      target.z = THREE.MathUtils.clamp(target.z, -62, 36);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 12.0);
    }
    return;
  }

  // 1b. Ruang Komentator & Siaran TV Skybox (Elevasi +6.55..+9.21m di atas Ring Concourse Barat)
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

  // 1c. Corner Pitchside VIP Suite (+1.70m .. +4.10m, Mentok Tembok di |x|=16.05..20.55, |z|=21.32..25.38)
  if (activeZone === "CORNER_VIP") {
    pos.x = THREE.MathUtils.clamp(pos.x, 16.35, 20.18);
    pos.z = THREE.MathUtils.clamp(pos.z, -25.08, -21.62);
    pos.y = THREE.MathUtils.clamp(pos.y, 2.48, 3.65);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -6.0, 20.5);
      target.z = THREE.MathUtils.clamp(target.z, -25.3, 6.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.2, 4.0);
    }
    return;
  }

  // 2. Zona Interior BOH / Mix Zone / Lorong Pemain / Grand Mall Atrium & 5.6m Promenade -> 38-Rect Walkable Portal Graph!
  if (activeZone !== "MAIN_ARENA") {
    clampToWalkablePortalGraph(pos);
    const onCourt = pos.z > -24.8 && pos.z < 24.8 && Math.abs(pos.x) < 15.0;
    const inLobby = pos.z > 34.2;
    pos.y = THREE.MathUtils.clamp(pos.y, 0.85, onCourt ? 6.5 : inLobby ? 4.35 : 3.35);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -23.8, 23.8);
      target.z = THREE.MathUtils.clamp(target.z, -60.0, 50.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.4, 4.8);
    }
    return;
  }

  // 3. MAIN ARENA ENCLOSED (STAND / BLOCK / POV): Solid Wall + Concrete Tier Heightfield!
  pos.x = THREE.MathUtils.clamp(pos.x, -MAIN_WALL_MAX_X, MAIN_WALL_MAX_X);
  pos.z = THREE.MathUtils.clamp(pos.z, -MAIN_WALL_MAX_Z, MAIN_WALL_MAX_Z);
  pos.y = Math.min(pos.y, getMainArenaCeilingY(pos.x));

  if (!isPovMode) {
    const inNorthPortal = Math.abs(pos.x) < 2.15 && pos.z < -24.5;
    if (pos.y < BASE_STEP_H + 0.12 && !inNorthPortal) {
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
