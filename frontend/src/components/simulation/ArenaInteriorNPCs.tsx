"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { HumanPoseType, HumanRig3D, HumanRigHandle, applyHumanPose } from "./HumanRig3D";

interface ArenaInteriorNPCsProps {
  simulationActive?: boolean;
}

interface RoamingSpec {
  id: string;
  speed: number; // m/s
  initialU: number;
  y: number;
  skinColor: string;
  hairColor: string;
  topColor: string;
  topAccentColor?: string;
  bottomColor: string;
  shoeColor: string;
  shortSleeves?: boolean;
  shorts?: boolean;
  handProp?: "none" | "coffee";
  waypoints: Array<[number, number]>;
}

interface StaticNpcSpec {
  id: string;
  position: [number, number, number];
  rotationY: number;
  pose: HumanPoseType;
  phaseOffset: number;
  skinColor?: string;
  hairColor?: string;
  topColor: string;
  topAccentColor?: string;
  bottomColor: string;
  shoeColor?: string;
  shortSleeves?: boolean;
  shorts?: boolean;
  headAccessory?: "none" | "cap" | "headset";
  handProp?: "none" | "clipboard" | "camera" | "coffee";
  showContactShadow?: boolean;
}

const ROAMING_SPECS: RoamingSpec[] = [
  // 1. South Forecourt Plaza (|X| <= 8.5, Z = 57.5..63.0 -> 100% bebas Pocket Parks & Bollards)
  {
    id: "walk-forecourt",
    speed: 1.35,
    initialU: 0.1,
    y: 0.005,
    skinColor: "#d9a984",
    hairColor: "#18181b",
    topColor: "#0284c7",
    bottomColor: "#1e293b",
    shoeColor: "#f8fafc",
    shortSleeves: true,
    shorts: false,
    waypoints: [
      [-7.5, 57.8],
      [7.5, 57.8],
      [8.8, 60.2],
      [7.5, 62.6],
      [-7.5, 62.6],
      [-8.8, 60.2],
    ],
  },
  // 2. Main Lobby Atrium Selatan (Z = 46.8..50.4 -> bebas Turnstiles z=43.8 & Kanopi z=54)
  {
    id: "walk-lobby",
    speed: 1.25,
    initialU: 0.45,
    y: 0.018,
    skinColor: "#c68e66",
    hairColor: "#292524",
    topColor: "#f8fafc",
    topAccentColor: "#dc2626",
    bottomColor: "#334155",
    shoeColor: "#0f172a",
    shortSleeves: true,
    shorts: false,
    handProp: "coffee",
    waypoints: [
      [-11.5, 46.8],
      [11.5, 46.8],
      [13.0, 48.6],
      [11.5, 50.4],
      [-11.5, 50.4],
      [-13.0, 48.6],
    ],
  },
  // 3. Grand Concourse Timur (X = 29.4..31.0 -> di tengah lorong bebas Kafe x=27.6 & Bench x=32.45)
  {
    id: "walk-east-conc",
    speed: 1.4,
    initialU: 0.22,
    y: 0.016,
    skinColor: "#d9a984",
    hairColor: "#1f242c",
    topColor: "#059669",
    bottomColor: "#1e293b",
    shoeColor: "#f8fafc",
    shortSleeves: true,
    shorts: false,
    waypoints: [
      [29.4, -20.0],
      [29.4, 20.0],
      [30.2, 22.8],
      [31.0, 20.0],
      [31.0, -20.0],
      [30.2, -22.8],
    ],
  },
  // 4. Grand Concourse Barat-Selatan (Z = 6.5..36.5 -> aman dari dinding Terowongan Pemain z=2.48)
  {
    id: "walk-west-conc",
    speed: 1.32,
    initialU: 0.65,
    y: 0.016,
    skinColor: "#b87f58",
    hairColor: "#111827",
    topColor: "#eab308",
    bottomColor: "#1e293b",
    shoeColor: "#18181b",
    shortSleeves: true,
    shorts: true,
    waypoints: [
      [-31.0, 8.2],
      [-31.0, 35.2],
      [-30.2, 37.2],
      [-29.4, 35.2],
      [-29.4, 8.2],
      [-30.2, 6.4],
    ],
  },
  // 5. South Concourse Belakang Turnstiles (Z = 38.2..40.6, X = -15..+15)
  {
    id: "walk-south-conc",
    speed: 1.3,
    initialU: 0.78,
    y: 0.016,
    skinColor: "#d9a984",
    hairColor: "#3f2e21",
    topColor: "#dc2626",
    bottomColor: "#0f172a",
    shoeColor: "#f8fafc",
    shortSleeves: true,
    shorts: false,
    waypoints: [
      [-14.8, 38.2],
      [14.8, 38.2],
      [16.0, 39.4],
      [14.8, 40.6],
      [-14.8, 40.6],
      [-16.0, 39.4],
    ],
  },
  // 6. Upper Concourse Selatan (+6.20m — di belakang Center Wheelchair Terraces z<=37.9, terlihat dari Arena Utama!)
  {
    id: "walk-upper-south",
    speed: 1.28,
    initialU: 0.3,
    y: 6.21,
    skinColor: "#c68e66",
    hairColor: "#18181b",
    topColor: "#1d4ed8",
    topAccentColor: "#f8fafc",
    bottomColor: "#1e293b",
    shoeColor: "#f8fafc",
    shortSleeves: true,
    shorts: false,
    waypoints: [
      [-12.0, 39.4],
      [12.0, 39.4],
      [13.2, 40.4],
      [12.0, 41.4],
      [-12.0, 41.4],
      [-13.2, 40.4],
    ],
  },
  // 7. Trotoar Depan Garuda Food Hall (Z = 68.55..69.25, X = 34..56 -> hidup di depan Patio!)
  {
    id: "walk-fnb-sidewalk",
    speed: 1.25,
    initialU: 0.55,
    y: 0.045,
    skinColor: "#d9a984",
    hairColor: "#18181b",
    topColor: "#7c3aed",
    bottomColor: "#334155",
    shoeColor: "#f8fafc",
    shortSleeves: false,
    shorts: false,
    handProp: "coffee",
    waypoints: [
      [34.5, 68.6],
      [55.5, 68.6],
      [56.4, 68.92],
      [55.5, 69.24],
      [34.5, 69.24],
      [33.6, 68.92],
    ],
  },
];

const STATIC_NPC_SPECS: StaticNpcSpec[] = [
  // ==================== A. PENGUNJUNG DUDUK (6 NPC) ====================
  // 2 Pengunjung di Meja Dalam Garuda Food Hall (world [41.6, 0.042, 59.6])
  {
    id: "sit-fnb-in-1",
    position: [41.15, 0.042, 58.92],
    rotationY: 0,
    pose: "sit_talk",
    phaseOffset: 0.4,
    skinColor: "#d9a984",
    topColor: "#0f766e",
    bottomColor: "#1e293b",
    shortSleeves: true,
    shorts: false,
    showContactShadow: false,
  },
  {
    id: "sit-fnb-in-2",
    position: [42.05, 0.042, 60.28],
    rotationY: Math.PI,
    pose: "sit_talk",
    phaseOffset: 2.1,
    skinColor: "#c68e66",
    topColor: "#b45309",
    bottomColor: "#334155",
    shortSleeves: false,
    shorts: false,
    showContactShadow: false,
  },
  // 1 Pengunjung di Patio Outdoor Food Hall (world [49.8, 0.075, 65.3])
  {
    id: "sit-fnb-patio",
    position: [49.35, 0.075, 64.62],
    rotationY: 0,
    pose: "sit_idle",
    phaseOffset: 1.3,
    skinColor: "#d9a984",
    topColor: "#dc2626",
    bottomColor: "#1e293b",
    shortSleeves: true,
    shorts: true,
    showContactShadow: false,
  },
  // 2 Tamu VIP Fine-Dining di Sky-VIP Resto (+8.20m, world table [30.45, 8.212, -2.0])
  {
    id: "sit-vip-1",
    position: [30.01, 8.212, -2.74],
    rotationY: 0,
    pose: "sit_talk",
    phaseOffset: 0.8,
    skinColor: "#d9a984",
    topColor: "#1e293b",
    topAccentColor: "#f8fafc",
    bottomColor: "#0f172a",
    shortSleeves: false,
    shorts: false,
    showContactShadow: false,
  },
  {
    id: "sit-vip-2",
    position: [30.89, 8.212, -1.26],
    rotationY: Math.PI,
    pose: "sit_talk",
    phaseOffset: 3.1,
    skinColor: "#c68e66",
    topColor: "#7c2d12",
    bottomColor: "#1c1917",
    shortSleeves: false,
    shorts: false,
    showContactShadow: false,
  },
  // 1 Penonton Duduk Santai di Airport Window Bench Concourse Timur ([32.41, 0.014, -0.42])
  {
    id: "sit-east-bench",
    position: [32.41, 0.014, -0.42],
    rotationY: -Math.PI / 2,
    pose: "sit_idle",
    phaseOffset: 4.0,
    skinColor: "#b87f58",
    topColor: "#2563eb",
    bottomColor: "#1e293b",
    shortSleeves: true,
    shorts: false,
    showContactShadow: false,
  },

  // ==================== B. STAF OPERASIONAL & KRU KONTEKSTUAL (7 NPC) ====================
  // 2 Barista / Staf Dapur di Garuda Food Hall (Roastery & Nusantara Kitchen)
  {
    id: "staff-fnb-coffee",
    position: [34.4, 0.042, 50.4],
    rotationY: 0,
    pose: "idle_stand",
    phaseOffset: 0.2,
    skinColor: "#d9a984",
    topColor: "#292524",
    topAccentColor: "#b45309",
    bottomColor: "#18181b",
    shortSleeves: true,
    shorts: false,
    headAccessory: "cap",
  },
  {
    id: "staff-fnb-grill",
    position: [49.2, 0.042, 50.4],
    rotationY: 0,
    pose: "idle_stand",
    phaseOffset: 1.8,
    skinColor: "#c68e66",
    topColor: "#1e293b",
    topAccentColor: "#dc2626",
    bottomColor: "#0f172a",
    shortSleeves: true,
    shorts: false,
    headAccessory: "cap",
  },
  // 1 Petugas Keamanan / Gate Usher di Main Lobby (Dekat Smart QR Speed-Gates)
  {
    id: "staff-lobby-usher",
    position: [5.4, 0.018, 46.2],
    rotationY: 0,
    pose: "idle_stand",
    phaseOffset: 2.5,
    skinColor: "#c68e66",
    topColor: "#0f172a",
    topAccentColor: "#10b981",
    bottomColor: "#1e293b",
    shortSleeves: false,
    shorts: false,
    handProp: "clipboard",
  },
  // 2 Operator CCTV di NW Security Command Center (+0.85m podium)
  {
    id: "staff-cctv-1",
    position: [-45.95, 0.87, -27.61],
    rotationY: Math.PI - 0.15,
    pose: "sit_desk",
    phaseOffset: 0.6,
    skinColor: "#d9a984",
    topColor: "#0f172a",
    topAccentColor: "#38bdf8",
    bottomColor: "#1e293b",
    shortSleeves: false,
    shorts: false,
    headAccessory: "headset",
    showContactShadow: false,
  },
  {
    id: "staff-cctv-2",
    position: [-46.75, 0.87, -27.61],
    rotationY: -Math.PI + 0.15,
    pose: "sit_desk",
    phaseOffset: 2.4,
    skinColor: "#b87f58",
    topColor: "#0f172a",
    topAccentColor: "#38bdf8",
    bottomColor: "#1e293b",
    shortSleeves: false,
    shorts: false,
    headAccessory: "headset",
    showContactShadow: false,
  },
  // 2 Komentator Siaran di Broadcast Suite Barat (+8.20m)
  {
    id: "staff-cast-1",
    position: [-30.65, 8.22, -1.05],
    rotationY: Math.PI / 2,
    pose: "sit_desk",
    phaseOffset: 1.1,
    skinColor: "#d9a984",
    topColor: "#1e293b",
    topAccentColor: "#dc2626",
    bottomColor: "#0f172a",
    shortSleeves: false,
    shorts: false,
    headAccessory: "headset",
    showContactShadow: false,
  },
  {
    id: "staff-cast-2",
    position: [-30.65, 8.22, 1.05],
    rotationY: Math.PI / 2,
    pose: "sit_talk",
    phaseOffset: 3.4,
    skinColor: "#c68e66",
    topColor: "#334155",
    topAccentColor: "#f8fafc",
    bottomColor: "#0f172a",
    shortSleeves: false,
    shorts: false,
    headAccessory: "headset",
    showContactShadow: false,
  },
  // 1 Fotografer Olahraga di Pitchside Media Bay Utara (duduk di bangku lipat belakang gawang)
  {
    id: "staff-photo-north",
    position: [-3.7, -0.05, -23.97],
    rotationY: 0.18,
    pose: "sit_idle",
    phaseOffset: 0.9,
    skinColor: "#c68e66",
    topColor: "#18181b",
    topAccentColor: "#facc15",
    bottomColor: "#334155",
    shortSleeves: true,
    shorts: false,
    headAccessory: "cap",
    handProp: "camera",
    showContactShadow: false,
  },
];

// Scratch vectors bersama (0 alokasi memori di dalam useFrame)
const _npcPos = new THREE.Vector3();
const _npcTan = new THREE.Vector3();

/**
 * V18 Fase 4 — Living Interior & Campus NPCs (Sedang / Santai · 21 NPC Ringan · 60 FPS):
 * 7 Pengunjung Berjalan + 6 Pengunjung Duduk + 8 Staf & Kru Operasional (Barista, Usher, CCTV, Komentator, Fotografer).
 */
export function ArenaInteriorNPCs({
  simulationActive = true,
}: ArenaInteriorNPCsProps) {
  const roamRefs = useRef<Array<HumanRigHandle | null>>([]);
  const staticRefs = useRef<Array<HumanRigHandle | null>>([]);

  const roamCurves = useMemo(() => {
    return ROAMING_SPECS.map((spec) => {
      const pts = spec.waypoints.map(([x, z]) => new THREE.Vector3(x, spec.y, z));
      const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.5);
      const length = Math.max(1, curve.getLength());
      return { curve, length, spec };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!simulationActive) return;
    const t = clock.elapsedTime;

    // 1. Update 7 Pengunjung Berjalan (uniform arc-length speed + natural walk cycle)
    for (let i = 0; i < roamCurves.length; i++) {
      const rig = roamRefs.current[i];
      if (!rig || !rig.root) continue;
      const { curve, length, spec } = roamCurves[i];
      const u = (spec.initialU + (t * spec.speed) / length) % 1;
      curve.getPointAt(u, _npcPos);
      curve.getTangentAt(u, _npcTan);

      rig.root.position.copy(_npcPos);
      rig.root.rotation.y = Math.atan2(_npcTan.x, _npcTan.z);
      applyHumanPose(rig, "walk", t * (spec.speed * 4.3) + i * 1.7, 0.92);
    }

    // 2. Update 14 Pengunjung Duduk & Staf Kontekstual
    for (let i = 0; i < STATIC_NPC_SPECS.length; i++) {
      const rig = staticRefs.current[i];
      if (!rig) continue;
      const s = STATIC_NPC_SPECS[i];
      applyHumanPose(rig, s.pose, t * 1.5 + s.phaseOffset, 1);
    }
  });

  if (!simulationActive) return null;

  return (
    <group>
      {ROAMING_SPECS.map((spec, idx) => (
        <HumanRig3D
          key={spec.id}
          ref={(el) => {
            roamRefs.current[idx] = el;
          }}
          position={[spec.waypoints[0][0], spec.y, spec.waypoints[0][1]]}
          skinColor={spec.skinColor}
          hairColor={spec.hairColor}
          topColor={spec.topColor}
          topAccentColor={spec.topAccentColor}
          bottomColor={spec.bottomColor}
          shoeColor={spec.shoeColor}
          shortSleeves={spec.shortSleeves}
          shorts={spec.shorts}
          handProp={spec.handProp}
        />
      ))}

      {STATIC_NPC_SPECS.map((spec, idx) => (
        <HumanRig3D
          key={spec.id}
          ref={(el) => {
            staticRefs.current[idx] = el;
          }}
          position={spec.position}
          rotationY={spec.rotationY}
          skinColor={spec.skinColor}
          hairColor={spec.hairColor}
          topColor={spec.topColor}
          topAccentColor={spec.topAccentColor}
          bottomColor={spec.bottomColor}
          shoeColor={spec.shoeColor}
          shortSleeves={spec.shortSleeves}
          shorts={spec.shorts}
          headAccessory={spec.headAccessory}
          handProp={spec.handProp}
          showContactShadow={spec.showContactShadow}
        />
      ))}
    </group>
  );
}
