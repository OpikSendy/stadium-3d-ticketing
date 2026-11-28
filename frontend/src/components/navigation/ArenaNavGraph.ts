"use client";

import * as THREE from "three";
import {
  ArenaZoneId,
  ZONE_CAMERA_PRESETS,
  isExteriorZone,
} from "../ArenaCollisionBounds";

export type NavLayer = "GROUND" | "STAIR" | "UPPER" | "BOH" | "EXT_WALK";

interface NavNode {
  id: string;
  pos: [number, number, number];
  layer: NavLayer;
  roomGroup: string;
}

export interface NavPlanResult {
  points: THREE.Vector3[];
  durationSec: number;
  isWalkthrough: boolean;
  isOverheadGlide: boolean;
  lookAheadMeters: number;
}

export interface LiveLightingState {
  lobbyAndPavilions: boolean;
  skyVip: boolean;
  backOfHouse: boolean;
  corridors: boolean;
}

const NAV_NODES: NavNode[] = [
  // ==================== 1. MAIN LOBBY & GROUND CONCOURSE (Y = 1.85m) ====================
  { id: "N_ATRIUM_OUTSIDE", pos: [0.0, 1.85, 56.8], layer: "EXT_WALK", roomGroup: "FORECOURT" },
  { id: "N_ATRIUM_CENTER", pos: [0.0, 1.85, 49.5], layer: "GROUND", roomGroup: "ATRIUM" },
  { id: "N_ATRIUM_WEST", pos: [-14.0, 1.85, 49.5], layer: "GROUND", roomGroup: "ATRIUM" },
  { id: "N_ATRIUM_EAST", pos: [16.5, 1.85, 49.8], layer: "GROUND", roomGroup: "ATRIUM" },
  { id: "N_TURNSTILE", pos: [0.0, 1.85, 43.8], layer: "GROUND", roomGroup: "SOUTH_CONC" },

  { id: "N_CONC_S_MID", pos: [0.0, 1.85, 39.2], layer: "GROUND", roomGroup: "SOUTH_CONC" },
  { id: "N_CONC_S_W", pos: [-18.5, 1.85, 39.2], layer: "GROUND", roomGroup: "SOUTH_CONC" },
  { id: "N_CONC_S_E", pos: [18.5, 1.85, 39.2], layer: "GROUND", roomGroup: "SOUTH_CONC" },
  { id: "N_CONC_SW", pos: [-30.6, 1.85, 39.2], layer: "GROUND", roomGroup: "WEST_S_CONC" },
  { id: "N_CONC_SE", pos: [30.6, 1.85, 39.2], layer: "GROUND", roomGroup: "EAST_CONC" },

  { id: "N_CONC_E_S", pos: [30.6, 1.85, 22.0], layer: "GROUND", roomGroup: "EAST_CONC" },
  { id: "N_CONC_E_MID_S", pos: [30.6, 1.85, 12.0], layer: "GROUND", roomGroup: "EAST_CONC" },
  { id: "N_CONC_E_MID", pos: [30.6, 1.85, 0.0], layer: "GROUND", roomGroup: "EAST_CONC" },
  { id: "N_CONC_E_MID_N", pos: [30.6, 1.85, -12.0], layer: "GROUND", roomGroup: "EAST_CONC" },
  { id: "N_CONC_E_N", pos: [30.6, 1.85, -24.0], layer: "GROUND", roomGroup: "EAST_CONC" },
  { id: "N_CONC_NE", pos: [30.6, 1.85, -39.2], layer: "GROUND", roomGroup: "EAST_CONC" },

  { id: "N_CONC_N_E", pos: [18.5, 1.85, -39.2], layer: "GROUND", roomGroup: "NORTH_CONC" },
  { id: "N_CONC_N_MID", pos: [0.0, 1.85, -39.2], layer: "GROUND", roomGroup: "NORTH_CONC" },
  { id: "N_CONC_N_W", pos: [-18.5, 1.85, -39.2], layer: "GROUND", roomGroup: "NORTH_CONC" },
  { id: "N_CONC_NW", pos: [-30.6, 1.85, -39.2], layer: "GROUND", roomGroup: "WEST_N_CONC" },

  { id: "N_CONC_W_MUSHOLA", pos: [-30.6, 1.85, 32.5], layer: "GROUND", roomGroup: "WEST_S_CONC" },
  { id: "N_CONC_W_S_MID", pos: [-30.6, 1.85, 20.0], layer: "GROUND", roomGroup: "WEST_S_CONC" },
  { id: "N_CONC_W_S_NEAR", pos: [-30.6, 1.85, 8.5], layer: "GROUND", roomGroup: "WEST_S_CONC" },
  { id: "N_CONC_W_N_NEAR", pos: [-30.6, 1.85, -8.5], layer: "GROUND", roomGroup: "WEST_N_CONC" },
  { id: "N_CONC_W_N_MID", pos: [-30.6, 1.85, -22.0], layer: "GROUND", roomGroup: "WEST_N_CONC" },

  // ==================== 2. PAVILIUN MUSHOLA MANDIRI (BARAT-DAYA) ====================
  { id: "N_MUSHOLA_CONN", pos: [-36.7, 1.85, 32.5], layer: "GROUND", roomGroup: "MUSHOLA_FOYER" },
  { id: "N_MUSHOLA_FOYER", pos: [-41.0, 1.85, 32.5], layer: "GROUND", roomGroup: "MUSHOLA_FOYER" },
  { id: "N_MUSHOLA_PRAYER", pos: [-46.2, 1.92, 32.5], layer: "GROUND", roomGroup: "MUSHOLA_PRAYER" },
  { id: "N_MUSHOLA_FOYER_S", pos: [-41.0, 1.85, 41.8], layer: "GROUND", roomGroup: "MUSHOLA_FOYER" },
  { id: "N_EXT_MUSHOLA_S", pos: [-40.9, 1.85, 46.2], layer: "EXT_WALK", roomGroup: "EXT_SW" },

  // ==================== 3. GARUDA FOOD & COFFEE HALL (WAJIB MASUK LEWAT PINTU TENGAH DEPAN!) ====================
  { id: "N_FORECOURT_MID", pos: [0.0, 1.85, 62.5], layer: "EXT_WALK", roomGroup: "FORECOURT" },
  { id: "N_FORECOURT_E", pos: [21.0, 1.85, 64.5], layer: "EXT_WALK", roomGroup: "FORECOURT" },
  { id: "N_FNB_SW_CORNER", pos: [32.5, 1.85, 68.8], layer: "EXT_WALK", roomGroup: "FNB_SIDEWALK" },
  { id: "N_FNB_PATIO_ENTRY", pos: [46.0, 1.85, 68.8], layer: "EXT_WALK", roomGroup: "FNB_PATIO" },
  { id: "N_FNB_PATIO_MID", pos: [46.0, 1.85, 65.2], layer: "EXT_WALK", roomGroup: "FNB_PATIO" },
  { id: "N_FNB_FRONT_DOOR", pos: [46.0, 1.9, 62.2], layer: "GROUND", roomGroup: "FNB_HALL" },
  { id: "N_FNB_INTERIOR", pos: [46.0, 2.0, 59.9], layer: "GROUND", roomGroup: "FNB_HALL" },

  // ==================== 4. VERTICAL STAIR CORES & UPPER CONCOURSE (+6.20m -> +8.20m) ====================
  { id: "N_GATE_C_BOT", pos: [18.5, 1.85, 35.8], layer: "STAIR", roomGroup: "GATE_C" },
  { id: "N_GATE_C_MID", pos: [18.5, 4.95, 31.2], layer: "STAIR", roomGroup: "GATE_C" },
  { id: "N_GATE_C_TOP", pos: [18.5, 7.95, 25.8], layer: "UPPER", roomGroup: "UPPER_SE" },

  { id: "N_GATE_D_BOT", pos: [-18.5, 1.85, 35.8], layer: "STAIR", roomGroup: "GATE_D" },
  { id: "N_GATE_D_MID", pos: [-18.5, 4.95, 31.2], layer: "STAIR", roomGroup: "GATE_D" },
  { id: "N_GATE_D_TOP", pos: [-18.5, 7.95, 25.8], layer: "UPPER", roomGroup: "UPPER_SW" },

  { id: "N_GATE_B_BOT", pos: [18.5, 1.85, -35.8], layer: "STAIR", roomGroup: "GATE_B" },
  { id: "N_GATE_B_MID", pos: [18.5, 4.95, -31.2], layer: "STAIR", roomGroup: "GATE_B" },
  { id: "N_GATE_B_TOP", pos: [18.5, 7.95, -25.8], layer: "UPPER", roomGroup: "UPPER_NE" },

  { id: "N_GATE_A_BOT", pos: [-18.5, 1.85, -35.8], layer: "STAIR", roomGroup: "GATE_A" },
  { id: "N_GATE_A_MID", pos: [-18.5, 4.95, -31.2], layer: "STAIR", roomGroup: "GATE_A" },
  { id: "N_GATE_A_TOP", pos: [-18.5, 7.95, -25.8], layer: "UPPER", roomGroup: "UPPER_NW" },

  { id: "N_UPPER_SE", pos: [28.6, 7.95, 26.2], layer: "UPPER", roomGroup: "UPPER_SE" },
  { id: "N_UPPER_SW", pos: [-28.6, 7.95, 26.2], layer: "UPPER", roomGroup: "UPPER_SW" },
  { id: "N_UPPER_NE", pos: [28.6, 7.95, -26.2], layer: "UPPER", roomGroup: "UPPER_NE" },
  { id: "N_UPPER_NW", pos: [-28.6, 7.95, -26.2], layer: "UPPER", roomGroup: "UPPER_NW" },
  { id: "N_UPPER_S_MID", pos: [0.0, 7.95, 39.4], layer: "UPPER", roomGroup: "UPPER_S" },
  { id: "N_UPPER_N_MID", pos: [0.0, 7.95, -39.4], layer: "UPPER", roomGroup: "UPPER_N" },
  { id: "N_UPPER_E_UNDER", pos: [29.6, 7.5, 0.0], layer: "UPPER", roomGroup: "UPPER_E" },

  { id: "N_SKY_STAIR_FOOT", pos: [31.8, 7.95, 22.8], layer: "UPPER", roomGroup: "UPPER_SE" },
  { id: "N_SKY_STAIR_TOP", pos: [31.8, 9.85, 18.65], layer: "STAIR", roomGroup: "SKY_VIP" },
  { id: "N_SKY_DOOR", pos: [31.78, 9.85, 17.3], layer: "UPPER", roomGroup: "SKY_VIP" },
  { id: "N_SKY_INTERIOR", pos: [31.2, 9.85, 11.2], layer: "UPPER", roomGroup: "SKY_VIP" },

  { id: "N_CAST_STAIR_FOOT", pos: [-31.05, 7.95, 14.4], layer: "UPPER", roomGroup: "UPPER_SW" },
  { id: "N_CAST_STAIR_TOP", pos: [-31.05, 9.85, 9.8], layer: "STAIR", roomGroup: "COMMENTATOR" },
  { id: "N_CAST_DOOR", pos: [-31.05, 9.85, 8.4], layer: "UPPER", roomGroup: "COMMENTATOR" },
  { id: "N_CAST_INTERIOR", pos: [-31.8, 9.75, 0.0], layer: "UPPER", roomGroup: "COMMENTATOR" },

  // ==================== 5. PLAYER BOH & SECURITY STERILE (+0.85m, Y = 2.48m) ====================
  { id: "N_EXT_BUS_STEPS", pos: [-53.8, 1.85, 0.0], layer: "EXT_WALK", roomGroup: "EXT_WEST_APRON" },
  { id: "N_EXT_WEST_S1", pos: [-53.7, 1.85, 24.5], layer: "EXT_WALK", roomGroup: "EXT_WEST_APRON" },
  { id: "N_EXT_WEST_S2", pos: [-53.7, 1.85, 45.8], layer: "EXT_WALK", roomGroup: "EXT_SW" },
  { id: "N_EXT_SW_PLAZA", pos: [-34.6, 1.85, 56.0], layer: "EXT_WALK", roomGroup: "EXT_SW" },
  { id: "N_FORECOURT_W", pos: [-16.0, 1.85, 62.5], layer: "EXT_WALK", roomGroup: "FORECOURT" },

  { id: "N_BOH_BUS_DOOR", pos: [-51.5, 2.48, 0.0], layer: "BOH", roomGroup: "BOH_CORRIDOR" },
  { id: "N_BOH_CORR_MID", pos: [-46.0, 2.48, 0.0], layer: "BOH", roomGroup: "BOH_CORRIDOR" },
  { id: "N_BOH_CORR_JCT", pos: [-42.5, 2.48, 0.0], layer: "BOH", roomGroup: "BOH_CORRIDOR" },
  { id: "N_BOH_MIX_DOOR", pos: [-40.42, 2.48, 0.0], layer: "BOH", roomGroup: "BOH_MIX" },
  { id: "N_BOH_MIX_CENTER", pos: [-37.2, 2.48, 0.0], layer: "BOH", roomGroup: "BOH_MIX" },

  { id: "N_BOH_HOME_VEST", pos: [-42.5, 2.48, 5.2], layer: "BOH", roomGroup: "BOH_HOME_VEST" },
  { id: "N_BOH_HOME_DOOR", pos: [-42.5, 2.48, 7.0], layer: "BOH", roomGroup: "BOH_HOME_LOCKER" },
  { id: "N_BOH_HOME_LOCKER", pos: [-42.5, 2.48, 12.6], layer: "BOH", roomGroup: "BOH_HOME_LOCKER" },
  { id: "N_BOH_HOME_GYM_DOOR", pos: [-42.7, 2.48, 18.5], layer: "BOH", roomGroup: "BOH_HOME_GYM" },
  { id: "N_BOH_HOME_GYM", pos: [-42.5, 2.48, 21.1], layer: "BOH", roomGroup: "BOH_HOME_GYM" },
  { id: "N_BOH_HOME_SPA_DOOR", pos: [-48.5, 2.48, 15.75], layer: "BOH", roomGroup: "BOH_HOME_SPA" },
  { id: "N_BOH_HOME_SPA", pos: [-49.6, 2.48, 15.75], layer: "BOH", roomGroup: "BOH_HOME_SPA" },

  { id: "N_BOH_AWAY_VEST", pos: [-42.5, 2.48, -5.2], layer: "BOH", roomGroup: "BOH_AWAY_VEST" },
  { id: "N_BOH_AWAY_DOOR", pos: [-42.5, 2.48, -7.0], layer: "BOH", roomGroup: "BOH_AWAY_LOCKER" },
  { id: "N_BOH_AWAY_LOCKER", pos: [-42.5, 2.48, -12.6], layer: "BOH", roomGroup: "BOH_AWAY_LOCKER" },
  { id: "N_BOH_AWAY_GYM_DOOR", pos: [-42.7, 2.48, -18.5], layer: "BOH", roomGroup: "BOH_AWAY_GYM" },
  { id: "N_BOH_AWAY_GYM", pos: [-42.5, 2.48, -21.1], layer: "BOH", roomGroup: "BOH_AWAY_GYM" },
  { id: "N_BOH_AWAY_SPA_DOOR", pos: [-48.5, 2.48, -15.75], layer: "BOH", roomGroup: "BOH_AWAY_SPA" },
  { id: "N_BOH_AWAY_SPA", pos: [-49.6, 2.48, -15.75], layer: "BOH", roomGroup: "BOH_AWAY_SPA" },

  { id: "N_BOH_SEC_DOOR_S", pos: [-34.82, 2.48, -6.2], layer: "BOH", roomGroup: "BOH_SEC_CORR" },
  { id: "N_BOH_SEC_CORR_MID", pos: [-34.82, 2.48, -16.0], layer: "BOH", roomGroup: "BOH_SEC_CORR" },
  { id: "N_BOH_SEC_CORNER", pos: [-34.82, 2.48, -24.85], layer: "BOH", roomGroup: "BOH_SEC_CORR" },
  { id: "N_BOH_SEC_RFID", pos: [-42.5, 2.48, -24.9], layer: "BOH", roomGroup: "BOH_SECURITY" },
  { id: "N_BOH_SECURITY", pos: [-43.5, 2.48, -24.8], layer: "BOH", roomGroup: "BOH_SECURITY" },
];

const NAV_EDGES: Array<[string, string, number?]> = [
  ["N_ATRIUM_OUTSIDE", "N_ATRIUM_CENTER"],
  ["N_ATRIUM_CENTER", "N_ATRIUM_WEST"],
  ["N_ATRIUM_CENTER", "N_ATRIUM_EAST"],
  ["N_ATRIUM_CENTER", "N_TURNSTILE"],
  ["N_TURNSTILE", "N_CONC_S_MID"],

  ["N_CONC_S_MID", "N_CONC_S_W"],
  ["N_CONC_S_MID", "N_CONC_S_E"],
  ["N_CONC_S_W", "N_CONC_SW"],
  ["N_CONC_S_E", "N_CONC_SE"],

  ["N_CONC_SE", "N_CONC_E_S"],
  ["N_CONC_E_S", "N_CONC_E_MID_S"],
  ["N_CONC_E_MID_S", "N_CONC_E_MID"],
  ["N_CONC_E_MID", "N_CONC_E_MID_N"],
  ["N_CONC_E_MID_N", "N_CONC_E_N"],
  ["N_CONC_E_N", "N_CONC_NE"],

  ["N_CONC_NE", "N_CONC_N_E"],
  ["N_CONC_N_E", "N_CONC_N_MID"],
  ["N_CONC_N_MID", "N_CONC_N_W"],
  ["N_CONC_N_W", "N_CONC_NW"],

  ["N_CONC_SW", "N_CONC_W_MUSHOLA"],
  ["N_CONC_W_MUSHOLA", "N_CONC_W_S_MID"],
  ["N_CONC_W_S_MID", "N_CONC_W_S_NEAR"],
  ["N_CONC_NW", "N_CONC_W_N_MID"],
  ["N_CONC_W_N_MID", "N_CONC_W_N_NEAR"],

  ["N_CONC_W_MUSHOLA", "N_MUSHOLA_CONN"],
  ["N_MUSHOLA_CONN", "N_MUSHOLA_FOYER"],
  ["N_MUSHOLA_FOYER", "N_MUSHOLA_PRAYER"],
  ["N_MUSHOLA_FOYER", "N_MUSHOLA_FOYER_S"],
  ["N_MUSHOLA_FOYER_S", "N_EXT_MUSHOLA_S"],

  ["N_ATRIUM_OUTSIDE", "N_FORECOURT_MID"],
  ["N_FORECOURT_MID", "N_FORECOURT_E"],
  ["N_FORECOURT_E", "N_FNB_SW_CORNER"],
  ["N_FNB_SW_CORNER", "N_FNB_PATIO_ENTRY"],
  ["N_FNB_PATIO_ENTRY", "N_FNB_PATIO_MID"],
  ["N_FNB_PATIO_MID", "N_FNB_FRONT_DOOR"],
  ["N_FNB_FRONT_DOOR", "N_FNB_INTERIOR"],

  ["N_EXT_BUS_STEPS", "N_EXT_WEST_S1"],
  ["N_EXT_WEST_S1", "N_EXT_WEST_S2"],
  ["N_EXT_WEST_S2", "N_EXT_MUSHOLA_S"],
  ["N_EXT_MUSHOLA_S", "N_EXT_SW_PLAZA"],
  ["N_EXT_SW_PLAZA", "N_FORECOURT_W"],
  ["N_FORECOURT_W", "N_FORECOURT_MID"],

  ["N_CONC_S_E", "N_GATE_C_BOT"],
  ["N_GATE_C_BOT", "N_GATE_C_MID"],
  ["N_GATE_C_MID", "N_GATE_C_TOP"],

  ["N_CONC_S_W", "N_GATE_D_BOT"],
  ["N_GATE_D_BOT", "N_GATE_D_MID"],
  ["N_GATE_D_MID", "N_GATE_D_TOP"],

  ["N_CONC_N_E", "N_GATE_B_BOT"],
  ["N_GATE_B_BOT", "N_GATE_B_MID"],
  ["N_GATE_B_MID", "N_GATE_B_TOP"],

  ["N_CONC_N_W", "N_GATE_A_BOT"],
  ["N_GATE_A_BOT", "N_GATE_A_MID"],
  ["N_GATE_A_MID", "N_GATE_A_TOP"],

  ["N_GATE_C_TOP", "N_UPPER_SE"],
  ["N_GATE_D_TOP", "N_UPPER_SW"],
  ["N_GATE_B_TOP", "N_UPPER_NE"],
  ["N_GATE_A_TOP", "N_UPPER_NW"],
  ["N_UPPER_SE", "N_UPPER_S_MID"],
  ["N_UPPER_S_MID", "N_UPPER_SW"],
  ["N_UPPER_NE", "N_UPPER_N_MID"],
  ["N_UPPER_N_MID", "N_UPPER_NW"],
  ["N_UPPER_SE", "N_UPPER_E_UNDER", 1.35],
  ["N_UPPER_E_UNDER", "N_UPPER_NE", 1.35],

  ["N_UPPER_SE", "N_SKY_STAIR_FOOT"],
  ["N_SKY_STAIR_FOOT", "N_SKY_STAIR_TOP"],
  ["N_SKY_STAIR_TOP", "N_SKY_DOOR"],
  ["N_SKY_DOOR", "N_SKY_INTERIOR"],

  ["N_UPPER_SW", "N_CAST_STAIR_FOOT"],
  ["N_CAST_STAIR_FOOT", "N_CAST_STAIR_TOP"],
  ["N_CAST_STAIR_TOP", "N_CAST_DOOR"],
  ["N_CAST_DOOR", "N_CAST_INTERIOR"],

  ["N_EXT_BUS_STEPS", "N_BOH_BUS_DOOR"],
  ["N_BOH_BUS_DOOR", "N_BOH_CORR_MID"],
  ["N_BOH_CORR_MID", "N_BOH_CORR_JCT"],
  ["N_BOH_CORR_JCT", "N_BOH_MIX_DOOR"],
  ["N_BOH_MIX_DOOR", "N_BOH_MIX_CENTER"],

  ["N_BOH_CORR_JCT", "N_BOH_HOME_VEST"],
  ["N_BOH_HOME_VEST", "N_BOH_HOME_DOOR"],
  ["N_BOH_HOME_DOOR", "N_BOH_HOME_LOCKER"],
  ["N_BOH_HOME_LOCKER", "N_BOH_HOME_GYM_DOOR"],
  ["N_BOH_HOME_GYM_DOOR", "N_BOH_HOME_GYM"],
  ["N_BOH_HOME_LOCKER", "N_BOH_HOME_SPA_DOOR"],
  ["N_BOH_HOME_SPA_DOOR", "N_BOH_HOME_SPA"],

  ["N_BOH_CORR_JCT", "N_BOH_AWAY_VEST"],
  ["N_BOH_AWAY_VEST", "N_BOH_AWAY_DOOR"],
  ["N_BOH_AWAY_DOOR", "N_BOH_AWAY_LOCKER"],
  ["N_BOH_AWAY_LOCKER", "N_BOH_AWAY_GYM_DOOR"],
  ["N_BOH_AWAY_GYM_DOOR", "N_BOH_AWAY_GYM"],
  ["N_BOH_AWAY_LOCKER", "N_BOH_AWAY_SPA_DOOR"],
  ["N_BOH_AWAY_SPA_DOOR", "N_BOH_AWAY_SPA"],

  ["N_BOH_MIX_CENTER", "N_BOH_SEC_DOOR_S"],
  ["N_BOH_SEC_DOOR_S", "N_BOH_SEC_CORR_MID"],
  ["N_BOH_SEC_CORR_MID", "N_BOH_SEC_CORNER"],
  ["N_BOH_SEC_CORNER", "N_BOH_SEC_RFID"],
  ["N_BOH_SEC_RFID", "N_BOH_SECURITY"],
];

const ZONE_DEST_NODE: Partial<Record<ArenaZoneId, string>> = {
  MAIN_LOBBY: "N_ATRIUM_CENTER",
  WEST_PROMENADE: "N_CONC_W_S_MID",
  UNDERSTAND_CORRIDOR: "N_CONC_E_MID_S",
  MUSHOLA_PAVILION: "N_MUSHOLA_FOYER",
  FNB_PAVILION: "N_FNB_INTERIOR",
  SKY_VIP_RESTO: "N_SKY_INTERIOR",
  COMMENTATOR_BOOTH: "N_CAST_INTERIOR",
  PLAYER_TUNNEL: "N_BOH_MIX_CENTER",
  HOME_LOCKER: "N_BOH_HOME_LOCKER",
  HOME_GYM: "N_BOH_HOME_GYM",
  HOME_SPA: "N_BOH_HOME_SPA",
  AWAY_LOCKER: "N_BOH_AWAY_LOCKER",
  AWAY_GYM: "N_BOH_AWAY_GYM",
  AWAY_SPA: "N_BOH_AWAY_SPA",
  SECURITY_CENTER: "N_BOH_SECURITY",
};

const ZONE_EXTERIOR_PORTAL: Partial<Record<ArenaZoneId, string>> = {
  MAIN_LOBBY: "N_ATRIUM_OUTSIDE",
  UNDERSTAND_CORRIDOR: "N_ATRIUM_OUTSIDE",
  WEST_PROMENADE: "N_ATRIUM_OUTSIDE",
  MUSHOLA_PAVILION: "N_EXT_MUSHOLA_S",
  FNB_PAVILION: "N_FNB_PATIO_ENTRY",
  PLAYER_TUNNEL: "N_EXT_BUS_STEPS",
  HOME_LOCKER: "N_EXT_BUS_STEPS",
  HOME_GYM: "N_EXT_BUS_STEPS",
  HOME_SPA: "N_EXT_BUS_STEPS",
  AWAY_LOCKER: "N_EXT_BUS_STEPS",
  AWAY_GYM: "N_EXT_BUS_STEPS",
  AWAY_SPA: "N_EXT_BUS_STEPS",
  SECURITY_CENTER: "N_EXT_BUS_STEPS",
  SKY_VIP_RESTO: "N_ATRIUM_OUTSIDE",
  COMMENTATOR_BOOTH: "N_ATRIUM_OUTSIDE",
};

function isBohOrSecurityZone(z: ArenaZoneId): boolean {
  return (
    z === "PLAYER_TUNNEL" ||
    z === "SECURITY_CENTER" ||
    z === "HOME_LOCKER" ||
    z === "HOME_GYM" ||
    z === "HOME_SPA" ||
    z === "AWAY_LOCKER" ||
    z === "AWAY_GYM" ||
    z === "AWAY_SPA"
  );
}

const NODE_MAP = new Map<string, NavNode>();
const ADJ = new Map<string, Array<{ to: string; weight: number }>>();

for (const n of NAV_NODES) {
  NODE_MAP.set(n.id, n);
  ADJ.set(n.id, []);
}

function dist3(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

for (const [a, b, mult = 1] of NAV_EDGES) {
  const na = NODE_MAP.get(a);
  const nb = NODE_MAP.get(b);
  if (!na || !nb) continue;
  const w = dist3(na.pos, nb.pos) * mult;
  ADJ.get(a)!.push({ to: b, weight: w });
  ADJ.get(b)!.push({ to: a, weight: w });
}

function runDijkstra(startId: string, endId: string): { path: string[]; cost: number } | null {
  if (startId === endId) return { path: [startId], cost: 0 };
  const dist = new Map<string, number>();
  const prev = new Map<string, string>();
  const visited = new Set<string>();
  const queue: Array<{ id: string; d: number }> = [{ id: startId, d: 0 }];
  dist.set(startId, 0);

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift()!;
    if (visited.has(cur.id)) continue;
    visited.add(cur.id);
    if (cur.id === endId) break;

    for (const edge of ADJ.get(cur.id) || []) {
      if (visited.has(edge.to)) continue;
      const nd = cur.d + edge.weight;
      if (nd < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, nd);
        prev.set(edge.to, cur.id);
        queue.push({ id: edge.to, d: nd });
      }
    }
  }

  if (!dist.has(endId)) return null;
  const path: string[] = [];
  let step: string | undefined = endId;
  while (step) {
    path.unshift(step);
    step = prev.get(step);
  }
  return { path, cost: dist.get(endId)! };
}

function findSafeEntryNodes(pos: THREE.Vector3): string[] {
  const { x, y, z } = pos;

  if (y >= 5.6 && y <= 13.5 && Math.abs(x) <= 34.5 && Math.abs(z) <= 44.5) {
    if (x >= 23.5 && Math.abs(z) <= 18.4 && y >= 8.0) {
      return ["N_SKY_INTERIOR", "N_SKY_DOOR"];
    }
    if (x <= -23.5 && Math.abs(z) <= 9.6 && y >= 8.0) {
      return ["N_CAST_INTERIOR", "N_CAST_DOOR"];
    }
    return NAV_NODES.filter((n) => n.layer === "UPPER")
      .sort((a, b) => dist3([x, y, z], a.pos) - dist3([x, y, z], b.pos))
      .slice(0, 2)
      .map((n) => n.id);
  }

  if (x <= -33.8 && z >= -31.2 && z <= 24.6 && y < 6.0) {
    if (z <= -23.8 && x <= -42.2) return ["N_BOH_SECURITY", "N_BOH_SEC_RFID"];
    if (z <= -6.1 && x >= -35.8) return ["N_BOH_SEC_DOOR_S", "N_BOH_SEC_CORR_MID", "N_BOH_SEC_CORNER"];
    if (z >= 18.4) return ["N_BOH_HOME_GYM", "N_BOH_HOME_GYM_DOOR"];
    if (z <= -18.4) return ["N_BOH_AWAY_GYM", "N_BOH_AWAY_GYM_DOOR"];
    if (x <= -48.5 && z >= 6.8) return ["N_BOH_HOME_SPA", "N_BOH_HOME_SPA_DOOR"];
    if (x <= -48.5 && z <= -6.8) return ["N_BOH_AWAY_SPA", "N_BOH_AWAY_SPA_DOOR"];
    if (z >= 6.8) return ["N_BOH_HOME_LOCKER", "N_BOH_HOME_DOOR"];
    if (z <= -6.8) return ["N_BOH_AWAY_LOCKER", "N_BOH_AWAY_DOOR"];
    if (x >= -40.4) return ["N_BOH_MIX_CENTER", "N_BOH_MIX_DOOR"];
    return ["N_BOH_CORR_JCT", "N_BOH_CORR_MID", "N_BOH_BUS_DOOR"];
  }

  if (x <= -33.8 && z >= 28.5 && z <= 44.6 && y < 5.8) {
    if (x <= -42.4 && z <= 37.3) return ["N_MUSHOLA_PRAYER", "N_MUSHOLA_FOYER"];
    if (x <= -42.4 && z > 37.3) return ["N_MUSHOLA_FOYER_S"];
    if (x >= -39.5) return ["N_MUSHOLA_CONN", "N_MUSHOLA_FOYER"];
    return ["N_MUSHOLA_FOYER", "N_MUSHOLA_FOYER_S", "N_MUSHOLA_CONN"];
  }

  if (x >= 30.6 && x <= 61.6 && z >= 48.0 && z <= 68.5 && y < 5.8) {
    if (z > 62.2) return ["N_FNB_PATIO_MID", "N_FNB_PATIO_ENTRY", "N_FNB_FRONT_DOOR"];
    return ["N_FNB_INTERIOR", "N_FNB_FRONT_DOOR"];
  }

  if (x >= 25.5 && x <= 31.2 && z >= 49.5 && z <= 56.8 && y < 5.8) {
    return ["N_ATRIUM_EAST"];
  }

  if (Math.abs(x) <= 26.2 && z >= 43.8 && z <= 54.5 && y < 5.8) {
    return ["N_ATRIUM_CENTER", "N_ATRIUM_WEST", "N_ATRIUM_EAST", "N_TURNSTILE"];
  }

  if (Math.abs(x) <= 34.0 && Math.abs(z) <= 44.0 && y < 5.8) {
    let allowedGroups: string[];
    if (x <= -22.0 && z >= 2.5) allowedGroups = ["WEST_S_CONC", "SOUTH_CONC"];
    else if (x <= -22.0 && z <= -2.5) allowedGroups = ["WEST_N_CONC", "NORTH_CONC"];
    else if (x >= 22.0) allowedGroups = ["EAST_CONC", "SOUTH_CONC", "NORTH_CONC"];
    else if (z >= 34.0) allowedGroups = ["SOUTH_CONC", "ATRIUM"];
    else allowedGroups = ["NORTH_CONC"];

    return NAV_NODES.filter((n) => n.layer === "GROUND" && allowedGroups.includes(n.roomGroup))
      .sort((a, b) => dist3([x, y, z], a.pos) - dist3([x, y, z], b.pos))
      .slice(0, 3)
      .map((n) => n.id);
  }

  return NAV_NODES.filter((n) => n.layer === "EXT_WALK")
    .sort((a, b) => dist3([x, y, z], a.pos) - dist3([x, y, z], b.pos))
    .slice(0, 2)
    .map((n) => n.id);
}

function pruneAndCleanPath(
  rawPoints: THREE.Vector3[],
  rawGroups: Array<string | null>,
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const grps: Array<string | null> = [];

  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    if (pts.length === 0 || pts[pts.length - 1].distanceToSquared(p) > 0.25) {
      pts.push(p.clone());
      grps.push(rawGroups[i]);
    }
  }

  if (pts.length >= 3 && grps[1] && grps[1] === grps[2]) {
    const v1 = new THREE.Vector3().subVectors(pts[1], pts[0]);
    const v2 = new THREE.Vector3().subVectors(pts[2], pts[1]);
    v1.y = 0;
    v2.y = 0;
    if (v1.lengthSq() > 0.04 && v2.lengthSq() > 0.04) {
      v1.normalize();
      v2.normalize();
      if (v1.dot(v2) < -0.15) {
        pts.splice(1, 1);
        grps.splice(1, 1);
      }
    }
  }

  if (pts.length >= 3 && grps[pts.length - 2] && grps[pts.length - 2] === grps[pts.length - 3]) {
    const n = pts.length;
    const v1 = new THREE.Vector3().subVectors(pts[n - 2], pts[n - 3]);
    const v2 = new THREE.Vector3().subVectors(pts[n - 1], pts[n - 2]);
    v1.y = 0;
    v2.y = 0;
    if (v1.lengthSq() > 0.04 && v2.lengthSq() > 0.04) {
      v1.normalize();
      v2.normalize();
      if (v1.dot(v2) < -0.15) {
        pts.splice(n - 2, 1);
        grps.splice(n - 2, 1);
      }
    }
  }
  
  // Final dedup pass setelah backtrack pruning agar 0 titik kembar berdampingan
  const clean: THREE.Vector3[] = [];
  for (const p of pts) {
    if (clean.length === 0 || clean[clean.length - 1].distanceToSquared(p) > 0.01) {
      clean.push(p);
    }
  }
  return clean;
}

function computePathLength(pts: THREE.Vector3[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += pts[i].distanceTo(pts[i - 1]);
  }
  return total;
}

function buildExteriorPerimeterArc(
  startPos: THREE.Vector3,
  endPos: THREE.Vector3,
  minOrbitRadius = 96,
): THREE.Vector3[] {
  const startAng = Math.atan2(startPos.x, startPos.z);
  const endAng = Math.atan2(endPos.x, endPos.z);
  const dAng = Math.atan2(Math.sin(endAng - startAng), Math.cos(endAng - startAng));
  const startR = Math.hypot(startPos.x, startPos.z);
  const endR = Math.hypot(endPos.x, endPos.z);

  const steps = Math.abs(dAng) > 1.2 ? 4 : 2;
  const pts: THREE.Vector3[] = [startPos.clone()];
  for (let i = 1; i < steps; i++) {
    const u = i / steps;
    const ang = startAng + dAng * u;
    const baseR = THREE.MathUtils.lerp(startR, endR, u);
    const bulge = Math.sin(Math.PI * u) * Math.max(0, minOrbitRadius - baseR + 12);
    const r = baseR + bulge;
    const y = THREE.MathUtils.lerp(startPos.y, endPos.y, u) + Math.sin(Math.PI * u) * 8.5;
    pts.push(new THREE.Vector3(Math.sin(ang) * r, Math.max(12, y), Math.cos(ang) * r));
  }
  pts.push(endPos.clone());
  return pts;
}

function bestDijkstraToTargets(
  currentPos: THREE.Vector3,
  targetIds: string[],
): { path: string[]; targetId: string; cost: number } | null {
  const entryCandidates = findSafeEntryNodes(currentPos);
  let best: { path: string[]; targetId: string; cost: number } | null = null;

  for (const startId of entryCandidates) {
    const startNode = NODE_MAP.get(startId);
    if (!startNode) continue;
    const d0 = currentPos.distanceTo(new THREE.Vector3(...startNode.pos));
    for (const tId of targetIds) {
      const res = runDijkstra(startId, tId);
      if (res && (!best || d0 + res.cost < best.cost)) {
        best = { path: res.path, targetId: tId, cost: d0 + res.cost };
      }
    }
  }
  return best;
}

/**
 * V17 Universal Camera Pathfinding Engine:
 * - Default MAIN_ARENA duduk di dalam gedung utuh ([0, 11.4, 33.8]) -> 100% rute indoor tanpa tembus atap!
 * - Rute Eksterior <-> MAIN_ARENA atau dari Zoom-Out Udara menandai `isOverheadGlide = true`
 *   agar Smart Altitude Roof State Machine otomatis membuka atap saat melayang di atas & menutup saat mendarat.
 */
export function buildUniversalCameraRoute(
  currentPos: THREE.Vector3,
  fromZone: ArenaZoneId,
  toZone: ArenaZoneId,
): NavPlanResult {
  const destPreset = ZONE_CAMERA_PRESETS[toZone];
  const destPos = new THREE.Vector3(...destPreset.position);

  const isInsideStadiumEnvelope =
    Math.abs(currentPos.x) <= 34.4 && Math.abs(currentPos.z) <= 44.4 && currentPos.y <= 15.2;
  const isFromInsideArenaBowl = fromZone === "MAIN_ARENA" && isInsideStadiumEnvelope;
  const isFromAerial =
    isExteriorZone(fromZone) || (fromZone === "MAIN_ARENA" && !isInsideStadiumEnvelope) || currentPos.y > 15.2;

  // ==================== KASUS 1: EKSTERIOR / AERIAL -> EKSTERIOR ====================
  if (isFromAerial && isExteriorZone(toZone)) {
    const pts = buildExteriorPerimeterArc(currentPos, destPos, 96);
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(1.8 + len / 52, 2.0, 3.9),
      isWalkthrough: false,
      isOverheadGlide: true,
      lookAheadMeters: 0,
    };
  }

  // ==================== KASUS 2: EKSTERIOR / AERIAL -> MAIN_ARENA (OVERHEAD DIVE -> AUTO ROOF OPEN & CLOSE!) ====================
  if (isFromAerial && toZone === "MAIN_ARENA") {
    const peakPt = new THREE.Vector3(
      THREE.MathUtils.lerp(currentPos.x, destPos.x, 0.45),
      Math.max(29.0, currentPos.y + 6.0),
      THREE.MathUtils.lerp(currentPos.z, destPos.z, 0.45),
    );
    const entryAir = new THREE.Vector3(0.0, 21.5, 36.5);
    const pts = [currentPos.clone(), peakPt, entryAir, destPos.clone()];
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(2.2 + len / 42, 2.4, 4.4),
      isWalkthrough: false,
      isOverheadGlide: true,
      lookAheadMeters: 0,
    };
  }

  // ==================== KASUS 3: MAIN_ARENA (INSIDE BOWL) -> EKSTERIOR (OVERHEAD LIFT -> AUTO ROOF OPEN & CLOSE!) ====================
  if (isFromInsideArenaBowl && isExteriorZone(toZone)) {
    const liftAir = new THREE.Vector3(0.0, 22.5, 36.5);
    const peakPt = new THREE.Vector3(
      THREE.MathUtils.lerp(0.0, destPos.x, 0.52),
      Math.max(28.0, destPos.y + 8.0),
      THREE.MathUtils.lerp(36.5, destPos.z, 0.52),
    );
    const pts = [currentPos.clone(), liftAir, peakPt, destPos.clone()];
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(2.2 + len / 42, 2.4, 4.4),
      isWalkthrough: false,
      isOverheadGlide: true,
      lookAheadMeters: 0,
    };
  }

  // ==================== KASUS 4: INDOOR (NON-BOWL) -> MAIN_ARENA (100% FULL INTERIOR, ATAP TETAP TERTUTUP!) ====================
  if (!isFromAerial && !isFromInsideArenaBowl && toZone === "MAIN_ARENA") {
    // 4A. Sky-VIP Timur -> keluar Pintu Geser Balkon (z=6.05) -> meluncur ke ruang udara bowl!
    if (fromZone === "SKY_VIP_RESTO") {
      const pts = [
        currentPos.clone(),
        new THREE.Vector3(27.6, 9.85, 6.05),
        new THREE.Vector3(24.6, 9.85, 6.05),
        new THREE.Vector3(12.5, 10.6, 22.0),
        destPos.clone(),
      ];
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 18, 2.4, 4.2),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.5,
      };
    }

    // 4B. Commentator Skybox Barat -> keluar pintu & tangga -> meluncur ke ruang udara bowl!
    if (fromZone === "COMMENTATOR_BOOTH") {
      const pts = [
        currentPos.clone(),
        new THREE.Vector3(-31.05, 9.85, 8.4),
        new THREE.Vector3(-31.05, 9.85, 10.0),
        new THREE.Vector3(-31.05, 7.95, 14.4),
        new THREE.Vector3(-14.5, 9.8, 23.0),
        destPos.clone(),
      ];
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 18, 2.6, 4.5),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.5,
      };
    }

    // 4C. BOH Pemain / Locker / Gym / Spa / Security -> Mix Zone -> Ramp Pemain -4.2° -> Naik dari tengah lapangan!
    if (isBohOrSecurityZone(fromZone)) {
      const toMix = bestDijkstraToTargets(currentPos, ["N_BOH_MIX_CENTER"]);
      const rawPts: THREE.Vector3[] = [currentPos.clone()];
      const rawGrps: Array<string | null> = [null];
      if (toMix) {
        for (const nid of toMix.path) {
          const n = NODE_MAP.get(nid)!;
          rawPts.push(new THREE.Vector3(...n.pos));
          rawGrps.push(n.roomGroup);
        }
      }
      rawPts.push(
        new THREE.Vector3(-30.2, 2.48, 0.0),
        new THREE.Vector3(-20.6, 2.05, 0.0),
        new THREE.Vector3(-13.4, 1.85, 0.0),
        new THREE.Vector3(-3.5, 6.8, 16.5),
        destPos.clone(),
      );
      rawGrps.push(null, null, null, null, null);
      const pts = pruneAndCleanPath(rawPts, rawGrps);
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 19.5, 2.8, 6.2),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.8,
      };
    }

    // 4D. Publik Lantai Dasar (Lobby, Lorong T/B, Mushola, Food Hall) -> Tangga Gate Terdekat -> Masuk Bowl!
    const gateTopIds = ["N_GATE_C_TOP", "N_GATE_D_TOP", "N_GATE_B_TOP", "N_GATE_A_TOP"];
    const toGate = bestDijkstraToTargets(currentPos, gateTopIds);
    const rawPts: THREE.Vector3[] = [currentPos.clone()];
    const rawGrps: Array<string | null> = [null];
    if (toGate) {
      for (const nid of toGate.path) {
        const n = NODE_MAP.get(nid)!;
        rawPts.push(new THREE.Vector3(...n.pos));
        rawGrps.push(n.roomGroup);
      }
      if (toGate.targetId === "N_GATE_C_TOP") {
        rawPts.push(new THREE.Vector3(9.5, 9.8, 27.5));
        rawGrps.push(null);
      } else if (toGate.targetId === "N_GATE_D_TOP") {
        rawPts.push(new THREE.Vector3(-9.5, 9.8, 27.5));
        rawGrps.push(null);
      } else if (toGate.targetId === "N_GATE_B_TOP") {
        rawPts.push(new THREE.Vector3(8.5, 10.6, 0.0));
        rawGrps.push(null);
      } else {
        rawPts.push(new THREE.Vector3(-8.5, 10.6, 0.0));
        rawGrps.push(null);
      }
    }
    rawPts.push(destPos.clone());
    rawGrps.push(null);

    const pts = pruneAndCleanPath(rawPts, rawGrps);
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(1.6 + len / 19.5, 2.6, 6.6),
      isWalkthrough: true,
      isOverheadGlide: false,
      lookAheadMeters: 4.6,
    };
  }

  // ==================== KASUS 5: MAIN_ARENA (INSIDE BOWL) -> INDOOR ZONES (100% FULL INTERIOR!) ====================
  if (isFromInsideArenaBowl && !isExteriorZone(toZone) && toZone !== "MAIN_ARENA") {
    // 5A. Ke Sky-VIP Timur -> masuk lewat pintu geser balkon (z=6.05)
    if (toZone === "SKY_VIP_RESTO") {
      const pts = [
        currentPos.clone(),
        new THREE.Vector3(12.5, 10.6, 20.0),
        new THREE.Vector3(24.6, 9.85, 6.05),
        new THREE.Vector3(27.6, 9.85, 6.05),
        destPos.clone(),
      ];
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 18, 2.4, 4.2),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.5,
      };
    }

    // 5B. Ke Commentator Skybox Barat -> turun ke kaki tangga Barat -> naik ke pintu Broadcast
    if (toZone === "COMMENTATOR_BOOTH") {
      const pts = [
        currentPos.clone(),
        new THREE.Vector3(-14.5, 9.8, 22.0),
        new THREE.Vector3(-31.05, 7.95, 14.4),
        new THREE.Vector3(-31.05, 9.85, 10.0),
        new THREE.Vector3(-31.05, 9.85, 8.4),
        destPos.clone(),
      ];
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 18, 2.6, 4.5),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.5,
      };
    }

    // 5C. Ke Zona Pemain BOH / Security -> turun ke lapangan -> masuk Ramp Pemain Barat -> Dijkstra ke ruangan tujuan!
    if (isBohOrSecurityZone(toZone)) {
      const destId = ZONE_DEST_NODE[toZone] || "N_BOH_MIX_CENTER";
      const fromMix = runDijkstra("N_BOH_MIX_CENTER", destId);
      const rawPts: THREE.Vector3[] = [
        currentPos.clone(),
        new THREE.Vector3(-3.5, 6.8, 16.5),
        new THREE.Vector3(-13.4, 1.85, 0.0),
        new THREE.Vector3(-20.6, 2.05, 0.0),
        new THREE.Vector3(-30.2, 2.48, 0.0),
      ];
      const rawGrps: Array<string | null> = [null, null, null, null, null];
      if (fromMix) {
        for (const nid of fromMix.path) {
          const n = NODE_MAP.get(nid)!;
          rawPts.push(new THREE.Vector3(...n.pos));
          rawGrps.push(n.roomGroup);
        }
      }
      rawPts.push(destPos.clone());
      rawGrps.push(null);
      const pts = pruneAndCleanPath(rawPts, rawGrps);
      const len = computePathLength(pts);
      return {
        points: pts,
        durationSec: THREE.MathUtils.clamp(1.8 + len / 19.5, 2.8, 6.2),
        isWalkthrough: true,
        isOverheadGlide: false,
        lookAheadMeters: 4.8,
      };
    }

    // 5D. Ke Publik Lantai Dasar (Lobby, Lorong T/B, Mushola, Food Hall) -> Turun Tangga Gate C/D -> Dijkstra ke Tujuan!
    const destId = ZONE_DEST_NODE[toZone] || "N_ATRIUM_CENTER";
    const cPath = runDijkstra("N_GATE_C_TOP", destId);
    const dPath = runDijkstra("N_GATE_D_TOP", destId);
    const useC = !dPath || (cPath && cPath.cost <= dPath.cost);
    const chosen = useC ? cPath : dPath;

    const rawPts: THREE.Vector3[] = [
      currentPos.clone(),
      new THREE.Vector3(useC ? 9.5 : -9.5, 9.8, 27.5),
    ];
    const rawGrps: Array<string | null> = [null, null];
    if (chosen) {
      for (const nid of chosen.path) {
        const n = NODE_MAP.get(nid)!;
        rawPts.push(new THREE.Vector3(...n.pos));
        rawGrps.push(n.roomGroup);
      }
    }
    rawPts.push(destPos.clone());
    rawGrps.push(null);

    const pts = pruneAndCleanPath(rawPts, rawGrps);
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(1.6 + len / 19.5, 2.6, 6.8),
      isWalkthrough: true,
      isOverheadGlide: false,
      lookAheadMeters: 4.6,
    };
  }

  // ==================== KASUS 6: INDOOR -> EKSTERIOR (Keluar Pintu Terdekat -> Naik Orbit) ====================
  if (!isFromAerial && isExteriorZone(toZone)) {
    const portalIds = ["N_ATRIUM_OUTSIDE", "N_EXT_MUSHOLA_S", "N_FNB_PATIO_ENTRY", "N_EXT_BUS_STEPS"];
    const best = bestDijkstraToTargets(currentPos, portalIds);
    const rawPts: THREE.Vector3[] = [currentPos.clone()];
    const rawGrps: Array<string | null> = [null];
    if (best) {
      for (const nid of best.path) {
        const n = NODE_MAP.get(nid)!;
        rawPts.push(new THREE.Vector3(...n.pos));
        rawGrps.push(n.roomGroup);
      }
    }
    const lastPortal = rawPts[rawPts.length - 1];
    const climbMid = new THREE.Vector3(
      THREE.MathUtils.lerp(lastPortal.x, destPos.x, 0.48),
      Math.max(16, destPos.y * 0.72),
      THREE.MathUtils.lerp(lastPortal.z, destPos.z, 0.48),
    );
    rawPts.push(climbMid, destPos.clone());
    rawGrps.push(null, null);

    const pts = pruneAndCleanPath(rawPts, rawGrps);
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(2.2 + len / 28, 2.5, 5.4),
      isWalkthrough: false,
      isOverheadGlide: false,
      lookAheadMeters: 0,
    };
  }

  // ==================== KASUS 7: EKSTERIOR / AERIAL -> INDOOR (Turun ke Pintu Luar Legal -> Masuk) ====================
  if (isFromAerial && !isExteriorZone(toZone)) {
    const destNodeId = ZONE_DEST_NODE[toZone];
    const portalId = ZONE_EXTERIOR_PORTAL[toZone] || "N_ATRIUM_OUTSIDE";
    const portalNode = NODE_MAP.get(portalId)!;
    const portalVec = new THREE.Vector3(...portalNode.pos);
    const descentMid = new THREE.Vector3(
      THREE.MathUtils.lerp(currentPos.x, portalVec.x, 0.65),
      Math.max(8.0, currentPos.y * 0.28),
      THREE.MathUtils.lerp(currentPos.z, portalVec.z, 0.65),
    );

    const rawPts: THREE.Vector3[] = [currentPos.clone(), descentMid];
    const rawGrps: Array<string | null> = [null, null];

    const dijk = destNodeId ? runDijkstra(portalId, destNodeId) : null;
    if (dijk) {
      for (const nid of dijk.path) {
        const n = NODE_MAP.get(nid)!;
        rawPts.push(new THREE.Vector3(...n.pos));
        rawGrps.push(n.roomGroup);
      }
    } else {
      rawPts.push(portalVec);
      rawGrps.push(portalNode.roomGroup);
    }
    rawPts.push(destPos.clone());
    rawGrps.push(null);

    const pts = pruneAndCleanPath(rawPts, rawGrps);
    const len = computePathLength(pts);
    return {
      points: pts,
      durationSec: THREE.MathUtils.clamp(2.3 + len / 26, 2.6, 5.8),
      isWalkthrough: true,
      isOverheadGlide: false,
      lookAheadMeters: 5.0,
    };
  }

  // ==================== KASUS 8: INDOOR <-> INDOOR (Multi-Candidate Dijkstra dari Posisi Aktual!) ====================
  const destNodeId = ZONE_DEST_NODE[toZone];
  if (!destNodeId) {
    return {
      points: [currentPos.clone(), destPos.clone()],
      durationSec: 2.0,
      isWalkthrough: true,
      isOverheadGlide: false,
      lookAheadMeters: 4.0,
    };
  }

  const best = bestDijkstraToTargets(currentPos, [destNodeId]);
  const rawPts: THREE.Vector3[] = [currentPos.clone()];
  const rawGrps: Array<string | null> = [null];
  if (best) {
    for (const nid of best.path) {
      const n = NODE_MAP.get(nid)!;
      rawPts.push(new THREE.Vector3(...n.pos));
      rawGrps.push(n.roomGroup);
    }
  }
  rawPts.push(destPos.clone());
  rawGrps.push(null);

  const pts = pruneAndCleanPath(rawPts, rawGrps);
  const len = computePathLength(pts);

  return {
    points: pts,
    durationSec: THREE.MathUtils.clamp(1.5 + len / 19.5, 2.1, 7.2),
    isWalkthrough: true,
    isOverheadGlide: false,
    lookAheadMeters: 4.5,
  };
}

/**
 * Evaluasi zona lampu interior dinamis berdasarkan posisi kamera real-time selama perjalanan.
 */
export function resolveDynamicLightingState(
  pos: THREE.Vector3,
  activeZone: ArenaZoneId,
  isGliding: boolean,
): LiveLightingState {
  const baseLobby =
    activeZone === "MAIN_LOBBY" ||
    activeZone === "WEST_PROMENADE" ||
    activeZone === "UNDERSTAND_CORRIDOR" ||
    activeZone === "MUSHOLA_PAVILION" ||
    activeZone === "FNB_PAVILION";
  const baseSky = activeZone === "SKY_VIP_RESTO";
  const baseBoh =
    activeZone === "HOME_LOCKER" ||
    activeZone === "HOME_GYM" ||
    activeZone === "HOME_SPA" ||
    activeZone === "AWAY_LOCKER" ||
    activeZone === "AWAY_GYM" ||
    activeZone === "AWAY_SPA" ||
    activeZone === "SECURITY_CENTER";
  const baseCorr = activeZone === "PLAYER_TUNNEL";

  if (!isGliding) {
    return {
      lobbyAndPavilions: baseLobby,
      skyVip: baseSky,
      backOfHouse: baseBoh,
      corridors: baseCorr,
    };
  }

  const { x, y, z } = pos;
  const nearLobbyOrPavilion =
    y < 6.0 &&
    ((Math.abs(x) <= 35 && Math.abs(z) <= 55) ||
      (x <= -33 && z >= 28 && z <= 46) ||
      (x >= 25 && z >= 48 && z <= 69));
  const nearSkyVip = x >= 22 && Math.abs(z) <= 22 && y >= 7.2;
  const nearBoh = x <= -33.5 && z >= -31.5 && z <= 25.0 && y < 6.0;

  return {
    lobbyAndPavilions: baseLobby || nearLobbyOrPavilion,
    skyVip: baseSky || nearSkyVip,
    backOfHouse: baseBoh || nearBoh,
    corridors: baseCorr || (nearBoh && Math.abs(z) <= 7.0),
  };
}
