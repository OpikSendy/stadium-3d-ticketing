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

// Konstanta batas fisik solid sinkron 1:1 dengan IndoorArenaMesh.tsx V12 (68m x 88m, 9 Baris, +6.20m Top Concourse)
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
 * Walkable Portal Collision Graph V12:
 * - Sisi Barat: Ramp Pemain (-26.4 -> -14.8) <-> Terowongan Bawah Tribun (-34.0 -> -26.4) <->
 *   Mix Zone (-41.5 -> -34.0) <-> Lorong Lurus Bus-ke-Locker (-51.5 -> -41.5, z=-3.4..+3.4) <->
 *   Home Suite BTS (Z > 0) & Away Suite BSP (Z < 0) <-> Security & CCTV NW (x=-51.5..-42.5, z=-30.5..-23.8)!
 * - Sisi Selatan, Timur, Utara & Sayap Barat: Forecourt -> Atrium Selatan (Z=+44..+54) ->
 *   Grand Under-Stand Concourse 7.8m (|X|=25.4..33.2, |Z|=35.4..43.2) + Ceruk 3.8m (|X|=21.6..25.4).
 */
export const WALKABLE_GROUND_RECTS: WalkableRect[] = [
  { id: "R1_COURT_PIT", zone: "MAIN_ARENA", minX: -14.25, maxX: 14.25, minZ: -24.65, maxZ: 24.65 },
  // WEST PLAYER RAMP (-26.4..-14.8) & FLAT UNDER-STAND TUNNEL (-34.0..-26.4) + MIX ZONE + BUS CORRIDOR
  { id: "R2_WEST_PLAYER_RAMP", zone: "PLAYER_TUNNEL", minX: -34.0, maxX: -14.1, minZ: -2.15, maxZ: 2.15 },
  { id: "R3_WEST_MIX_ZONE", zone: "PLAYER_TUNNEL", minX: -41.5, maxX: -33.8, minZ: -5.88, maxZ: 5.88 },
  { id: "R3B_WEST_BUS_CORRIDOR", zone: "PLAYER_TUNNEL", minX: -51.5, maxX: -41.3, minZ: -3.4, maxZ: 3.4 },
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
  // SECURITY, REFEREE & CCTV COMMAND CENTER (Sayap NW: x=-51.5..-42.5, z=-30.5..-23.8 + Selasar Servis Steril Timur)
  { id: "R16_SECURITY_DOOR", zone: "SECURITY_CENTER", minX: -42.5, maxX: -34.1, minZ: -25.85, maxZ: -23.85 },
  { id: "R16B_SECURITY_CORRIDOR", zone: "SECURITY_CENTER", minX: -35.5, maxX: -34.1, minZ: -25.85, maxZ: -5.85 },
  { id: "R17_SECURITY_ROOM", zone: "SECURITY_CENTER", minX: -51.5, maxX: -42.5, minZ: -30.5, maxZ: -23.8 },
  // MAIN ENTRANCE PLAZA -> SOUTH ATRIUM (Z=+44..+54) -> GRAND CONCOURSE 7.8m KELILING!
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
  // V14 FASE 3: LORONG KACA & PAVILIUN MUSHOLA MANDIRI (BARAT-DAYA)
  { id: "R31_MUSHOLA_CONNECTOR", zone: "MUSHOLA_PAVILION", minX: -40.0, maxX: -32.8, minZ: 30.8, maxZ: 34.2 },
  { id: "R32_MUSHOLA_FOYER", zone: "MUSHOLA_PAVILION", minX: -42.5, maxX: -39.8, minZ: 29.4, maxZ: 43.6 },
  { id: "R33_MUSHOLA_PRAYER", zone: "MUSHOLA_PAVILION", minX: -51.8, maxX: -42.2, minZ: 29.4, maxZ: 36.8 },
  { id: "R34_MUSHOLA_WET_WING", zone: "MUSHOLA_PAVILION", minX: -51.8, maxX: -42.2, minZ: 37.6, maxZ: 43.5 },
  // V16: Glass-Oak Transition Gallery + Dining Hall + Pintu Tengah Depan + Patio Outdoor
  { id: "R35_FNB_CONNECTOR", zone: "FNB_PAVILION", minX: 25.0, maxX: 31.6, minZ: 50.1, maxZ: 56.3 },
  { id: "R36_FNB_DINING_HALL", zone: "FNB_PAVILION", minX: 31.6, maxX: 60.4, minZ: 52.8, maxZ: 62.4 },
  { id: "R37_FNB_PATIO", zone: "FNB_PAVILION", minX: 31.6, maxX: 60.4, minZ: 61.8, maxZ: 68.6 },
];

export const ZONE_CAMERA_PRESETS: Record<ArenaZoneId, ZoneCameraPreset> = {
  MAIN_ARENA: {
    id: "MAIN_ARENA",
    label: "Arena Utama",
    shortLabel: "Arena Utama",
    position: [0.0, 84.0, 122.0],
    target: [0.0, 0.0, 4.0],
    fov: 46,
    minDistance: 2.2,
    maxDistance: 220,
  },
  SKY_VIP_RESTO: {
    id: "SKY_VIP_RESTO",
    label: "Garuda Sky-Lounge · AC VIP Bar, Resto & Balkon (+8.20m)",
    shortLabel: "Sky-VIP Resto",
    position: [31.6, 9.85, 11.2],
    target: [25.6, 9.1, -8.5],
    fov: 66,
    minDistance: 0.8,
    maxDistance: 16.0,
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
    position: [-41.2, 1.85, 32.5],
    target: [-50.5, 1.6, 32.5],
    fov: 66,
    minDistance: 0.9,
    maxDistance: 16.0,
  },
  FNB_PAVILION: {
    id: "FNB_PAVILION",
    label: "Garuda Food & Coffee Hall (30m × 20m) · 4 Tenant Kuliner & Patio Outdoor",
    shortLabel: "Food Hall",
    position: [46.0, 2.0, 59.9],
    target: [46.0, 1.85, 51.2],
    fov: 66,
    minDistance: 0.9,
    maxDistance: 20.0,
  },
  MAIN_LOBBY: {
    id: "MAIN_LOBBY",
    label: "Main Entrance Kayu & Batu · Pemeriksaan Tiket QR",
    shortLabel: "Main Lobby",
    position: [-2.2, 2.15, 51.5],
    target: [0.2, 1.85, 42.5],
    fov: 66,
    minDistance: 1.0,
    maxDistance: 20.0,
  },
  WEST_PROMENADE: {
    id: "WEST_PROMENADE",
    label: "Grand Concourse Barat · Kafe 3D, Lounge, Toilet & Window Seating",
    shortLabel: "Lorong Barat",
    position: [-30.6, 1.85, 22.0],
    target: [-25.0, 1.65, 9.5],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  UNDERSTAND_CORRIDOR: {
    id: "UNDERSTAND_CORRIDOR",
    label: "Grand Concourse Timur · Kafe 3D, Hydration Lounge & Toilet",
    shortLabel: "Lorong Timur",
    position: [30.6, 1.85, 16.5],
    target: [25.0, 1.65, 2.5],
    fov: 64,
    minDistance: 1.0,
    maxDistance: 18.0,
  },
  COMMENTATOR_BOOTH: {
    id: "COMMENTATOR_BOOTH",
    label: "Broadcast & Commentator Suite · Skybox Barat (+8.20m)",
    shortLabel: "Komentator",
    position: [-32.2, 9.75, 0.0],
    target: [4.0, 2.2, 0.0],
    fov: 66,
    minDistance: 0.6,
    maxDistance: 10.0,
  },
  PLAYER_TUNNEL: {
    id: "PLAYER_TUNNEL",
    label: "Lorong Bus-ke-Locker, Mix Zone & Ramp Pemain Barat",
    shortLabel: "Gate Pemain",
    position: [-46.5, 2.52, 0.0],
    target: [-14.0, 1.35, 0.0],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 22.0,
  },
  SECURITY_CENTER: {
    id: "SECURITY_CENTER",
    label: "Security, Referee & CCTV Command Center (Sayap NW)",
    shortLabel: "Security CCTV",
    position: [-43.5, 2.52, -24.8],
    target: [-49.5, 1.85, -28.5],
    fov: 64,
    minDistance: 0.9,
    maxDistance: 12.0,
  },
  HOME_LOCKER: {
    id: "HOME_LOCKER",
    label: "Suite Home (BTS) · L-Shape Locker & Taktik",
    shortLabel: "Home Locker",
    position: [-41.8, 2.47, 8.6],
    target: [-44.2, 2.1, 15.8],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  HOME_GYM: {
    id: "HOME_GYM",
    label: "Suite Home (BTS) · Physio, Massage & Mini-Gym",
    shortLabel: "Home Gym",
    position: [-44.2, 2.47, 19.6],
    target: [-40.2, 1.9, 22.2],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  HOME_SPA: {
    id: "HOME_SPA",
    label: "Suite Home (BTS) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Home Sauna",
    position: [-48.8, 2.49, 16.6],
    target: [-51.2, 2.05, 12.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
  AWAY_LOCKER: {
    id: "AWAY_LOCKER",
    label: "Suite Away (BSP) · L-Shape Locker & Taktik",
    shortLabel: "Away Locker",
    position: [-41.8, 2.47, -8.6],
    target: [-44.2, 2.1, -15.8],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 14.0,
  },
  AWAY_GYM: {
    id: "AWAY_GYM",
    label: "Suite Away (BSP) · Physio, Massage & Mini-Gym",
    shortLabel: "Away Gym",
    position: [-44.2, 2.47, -19.6],
    target: [-40.2, 1.9, -22.2],
    fov: 68,
    minDistance: 0.9,
    maxDistance: 10.0,
  },
  AWAY_SPA: {
    id: "AWAY_SPA",
    label: "Suite Away (BSP) · 5-Zone Spa, Shower & Sauna",
    shortLabel: "Away Sauna",
    position: [-48.8, 2.49, -16.6],
    target: [-51.2, 2.05, -12.2],
    fov: 68,
    minDistance: 1.0,
    maxDistance: 12.0,
  },
};

const ZONE_GRAPH: Record<ArenaZoneId, ArenaZoneId[]> = {
  MAIN_ARENA: ["MAIN_LOBBY", "SKY_VIP_RESTO", "EXTERIOR_CAMPUS", "PLAYER_TUNNEL", "COMMENTATOR_BOOTH"],
  SKY_VIP_RESTO: ["MAIN_ARENA", "UNDERSTAND_CORRIDOR"],
  EXTERIOR_CAMPUS: ["MAIN_ARENA", "MAIN_LOBBY", "EXTERIOR_CAR_PARK", "EXTERIOR_MOTO_PARK", "EXTERIOR_BUS_BAY"],
  EXTERIOR_CAR_PARK: ["EXTERIOR_CAMPUS", "MAIN_ARENA"],
  EXTERIOR_MOTO_PARK: ["EXTERIOR_CAMPUS", "MAIN_ARENA"],
  EXTERIOR_BUS_BAY: ["EXTERIOR_CAMPUS", "MAIN_ARENA"],
  MAIN_LOBBY: ["MAIN_ARENA", "EXTERIOR_CAMPUS", "WEST_PROMENADE", "UNDERSTAND_CORRIDOR", "FNB_PAVILION"],
  WEST_PROMENADE: ["MAIN_LOBBY", "UNDERSTAND_CORRIDOR", "MAIN_ARENA", "MUSHOLA_PAVILION"],
  UNDERSTAND_CORRIDOR: ["MAIN_LOBBY", "WEST_PROMENADE", "SKY_VIP_RESTO", "MAIN_ARENA"],
  COMMENTATOR_BOOTH: ["MAIN_ARENA"],
  PLAYER_TUNNEL: ["MAIN_ARENA", "SECURITY_CENTER", "HOME_LOCKER", "AWAY_LOCKER"],
  SECURITY_CENTER: ["PLAYER_TUNNEL"],
  HOME_LOCKER: ["PLAYER_TUNNEL", "HOME_GYM", "HOME_SPA"],
  HOME_GYM: ["HOME_LOCKER"],
  HOME_SPA: ["HOME_LOCKER"],
  MUSHOLA_PAVILION: ["WEST_PROMENADE", "MAIN_ARENA"],
  FNB_PAVILION: ["MAIN_LOBBY", "MAIN_ARENA"],
  AWAY_LOCKER: ["PLAYER_TUNNEL", "AWAY_GYM", "AWAY_SPA"],
  AWAY_GYM: ["AWAY_LOCKER"],
  AWAY_SPA: ["AWAY_LOCKER"],
};

const DOOR_WAYPOINTS: Record<string, [number, number, number]> = {
  "PLAYER_TUNNEL->SECURITY_CENTER": [-34.8, 2.5, -24.85],
  "SECURITY_CENTER->PLAYER_TUNNEL": [-34.8, 2.5, -24.85],
  "PLAYER_TUNNEL->HOME_LOCKER": [-42.4, 2.45, 4.6],
  "HOME_LOCKER->PLAYER_TUNNEL": [-42.4, 2.45, 4.6],
  "HOME_LOCKER->HOME_GYM": [-42.5, 2.45, 18.6],
  "HOME_GYM->HOME_LOCKER": [-42.5, 2.45, 18.6],
  "PLAYER_TUNNEL->AWAY_LOCKER": [-42.4, 2.45, -4.6],
  "AWAY_LOCKER->PLAYER_TUNNEL": [-42.4, 2.45, -4.6],
  "AWAY_LOCKER->AWAY_GYM": [-42.5, 2.45, -18.6],
  "AWAY_GYM->AWAY_LOCKER": [-42.5, 2.45, -18.6],
  "HOME_LOCKER->HOME_SPA": [-48.2, 2.45, 15.8],
  "HOME_SPA->HOME_LOCKER": [-48.2, 2.45, 15.8],
  "AWAY_LOCKER->AWAY_SPA": [-48.2, 2.45, -15.8],
  "AWAY_SPA->AWAY_LOCKER": [-48.2, 2.45, -15.8],
  "PLAYER_TUNNEL->MAIN_ARENA": [-15.8, 1.9, 0.0],
  "MAIN_ARENA->PLAYER_TUNNEL": [-15.8, 1.9, 0.0],
  "MAIN_LOBBY->WEST_PROMENADE": [-8.0, 1.85, 41.0],
  "WEST_PROMENADE->MUSHOLA_PAVILION": [-36.5, 1.85, 32.5],
  "MUSHOLA_PAVILION->WEST_PROMENADE": [-36.5, 1.85, 32.5],
  "MAIN_LOBBY->FNB_PAVILION": [28.5, 1.9, 50.2],
  "FNB_PAVILION->MAIN_LOBBY": [28.5, 1.9, 50.2], 
  "MAIN_LOBBY->UNDERSTAND_CORRIDOR": [8.0, 1.85, 41.0],
  "UNDERSTAND_CORRIDOR->MAIN_LOBBY": [8.0, 1.85, 41.0],
};

export function buildCorridorGlideWaypoints(
  fromPos: THREE.Vector3,
  fromZone: ArenaZoneId,
  toZone: ArenaZoneId,
): THREE.Vector3[] {
  const dest = new THREE.Vector3(...ZONE_CAMERA_PRESETS[toZone].position);
  if (fromZone === toZone) return [fromPos.clone(), dest];

  if (toZone === "COMMENTATOR_BOOTH" || fromZone === "COMMENTATOR_BOOTH") {
    return [fromPos.clone(), new THREE.Vector3(-18.0, 10.2, 0.0), dest];
  }
  if (toZone === "SKY_VIP_RESTO" || fromZone === "SKY_VIP_RESTO") {
    return [fromPos.clone(), new THREE.Vector3(19.0, 10.4, 5.0), dest];
  }
  if (isExteriorZone(toZone) || isExteriorZone(fromZone)) {
    // Jika berpindah antar titik eksterior, meluncur langsung tanpa naik terlalu tinggi
    if (isExteriorZone(toZone) && isExteriorZone(fromZone)) {
      const mid = fromPos.clone().lerp(dest, 0.5);
      mid.y = Math.max(mid.y, 26.0);
      return [fromPos.clone(), mid, dest];
    }
    return [fromPos.clone(), new THREE.Vector3(30.0, 36.0, 88.0), dest];
  }
  if (fromZone === "MAIN_ARENA" && fromPos.y > 12) {
    if (
      toZone === "PLAYER_TUNNEL" ||
      toZone === "SECURITY_CENTER" ||
      toZone.startsWith("HOME_") ||
      toZone.startsWith("AWAY_")
    ) {
      return [fromPos.clone(), new THREE.Vector3(-14, 12, 0), new THREE.Vector3(-30, 2.4, 0), dest];
    }
    return [fromPos.clone(), new THREE.Vector3(0, 14, 60), new THREE.Vector3(0, 2.4, 54), dest];
  }
  if (toZone === "MAIN_ARENA") {
    return [fromPos.clone(), new THREE.Vector3(0, 28, 36), dest];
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
 * Menghitung tinggi permukaan beton solid tribun 9-baris (+6.20m) & lantai arena V12 pada (x, z).
 * Bukaan Ramp Pemain Barat (-4.2°): x = -26.4..-14.8 (+0.85m -> 0.00m); x = -34.0..-26.4 datar +0.85m.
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

  // Beton Tribun Timur & Barat (9 baris -> +5.70m, lalu concourse +6.20m)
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

  // Beton Tribun Utara & Selatan (9 baris)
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

  // V14: 4 Architectural Corner Cores 45° Solid (|X|>=14.8, |Z|>=21.0, di belakang garis chamfer |X|+|Z|>=40.0)
  if ((ax >= 14.8 && az >= 21.0 && ax + az >= 40.0) || (ax >= 24.65 && az >= 20.8) || (ax >= 14.8 && az >= 26.35)) {
    floorY = Math.max(floorY, TOP_CONCOURSE_H);
  }

  // Kanopi Dugout Sisi Barat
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
 * Menahan posisi kamera & titik target di dalam batas solid V12 (68m x 88m, +8.20m Skyboxes, 220m x 195m Campus).
 */
export function clampCameraToSolidArena(
  pos: THREE.Vector3,
  target: THREE.Vector3 | null,
  activeZone: ArenaZoneId,
  isPovMode: boolean,
  isCutawayOverview = false,
): void {
  const onWestPodium = pos.x < -33.8 && pos.z > -31.0 && pos.z < 24.5;
  if (activeZone === "MAIN_ARENA" && isCutawayOverview && onWestPodium) {
    pos.x = THREE.MathUtils.clamp(pos.x, -165, 165);
    pos.z = THREE.MathUtils.clamp(pos.z, -140, 175);
    pos.y = THREE.MathUtils.clamp(pos.y, 4.0, 145);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -53.0, 62.0);
      target.z = THREE.MathUtils.clamp(target.z, -43.6, 69.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.3, 6.2);
    }
    return;
  }

  // Broadcast & Commentator Suite Barat (+8.20m)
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

  // Sky-Lounge VIP Bar & Resto Timur (+8.20m)
  if (activeZone === "SKY_VIP_RESTO") {
    pos.x = THREE.MathUtils.clamp(pos.x, 24.5, 33.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -17.6, 17.6);
    pos.y = THREE.MathUtils.clamp(pos.y, 9.05, 10.65);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -22.0, 33.5);
      target.z = THREE.MathUtils.clamp(target.z, -24.0, 24.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 11.2);
    }
    return;
  }

  // Eksterior Kampus V12 (220m x 195m)
  if (activeZone === "EXTERIOR_CAMPUS") {
    pos.x = THREE.MathUtils.clamp(pos.x, -118.0, 118.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -102.0, 118.0);
    pos.y = THREE.MathUtils.clamp(pos.y, 1.55, 85.0);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -78.0, 78.0);
      target.z = THREE.MathUtils.clamp(target.z, -65.0, 78.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 16.0);
    }
    return;
  }

  // Zona Interior Berjalan (Walkable Portal Graph)
  if (activeZone !== "MAIN_ARENA") {
    clampToWalkablePortalGraph(pos);
    const onCourt = pos.z > -24.8 && pos.z < 24.8 && Math.abs(pos.x) < 14.5;
    const inLobby = pos.z > 43.4;
    const onWestPodium = pos.x < -33.8 && Math.abs(pos.z) < 31.0;
    const onWestUnderTunnel = pos.x < -26.4 && pos.x >= -34.0 && Math.abs(pos.z) < 2.2;
    const onWestRamp = pos.x <= -14.2 && pos.x >= -26.4 && Math.abs(pos.z) < 2.2;
    const rampBaseY = onWestUnderTunnel
      ? 0.85
      : onWestRamp
        ? THREE.MathUtils.clamp((-14.8 - pos.x) / 11.6, 0, 1) * 0.85
        : 0;
    const minCamY = onWestPodium ? 1.7 : onWestRamp || onWestUnderTunnel ? 0.85 + rampBaseY : 0.85;
    const maxCamY = onCourt ? 7.2 : inLobby ? 5.2 : onWestPodium ? 4.25 : 4.15;
    pos.y = THREE.MathUtils.clamp(pos.y, minCamY, maxCamY);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -53.0, 33.6);
      target.z = THREE.MathUtils.clamp(target.z, -43.6, 66.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.3, 6.2);
    }
    return;
  }

  // Eksterior Kampus V13 (termasuk Gerbang Utama Selatan, Pylon Arteri & Jalan Raya Arteri Z=+120)
  if (isExteriorZone(activeZone)) {
    pos.x = THREE.MathUtils.clamp(pos.x, -135.0, 138.0);
    pos.z = THREE.MathUtils.clamp(pos.z, -108.0, 152.0);
    pos.y = THREE.MathUtils.clamp(pos.y, 1.55, 95.0);
    if (target) {
      target.x = THREE.MathUtils.clamp(target.x, -86.0, 88.0);
      target.z = THREE.MathUtils.clamp(target.z, -68.0, 118.0);
      target.y = THREE.MathUtils.clamp(target.y, 0.0, 18.0);
    }
    return;
  }

  // MAIN ARENA ENCLOSED (STAND / BLOCK / POV)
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
