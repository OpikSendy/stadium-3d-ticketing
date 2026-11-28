"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { createVehicleContactShadowTexture } from "../ArenaTextures";
import { GateId, requestGateOpen, resetAllGates } from "./trafficRegistry";

interface ExteriorTrafficSimulationProps {
  isDaylight: boolean;
  simulationActive?: boolean;
}

interface StopZoneDef {
  x: number;
  z: number;
  waitSec: number;
  gateId?: GateId;
  holdPastDist?: number;
}

interface ResolvedStopZone {
  stopDist: number;
  waitSec: number;
  gateId?: GateId;
  holdPastDist: number;
}

interface TrafficAgentConfig {
  id: string;
  kind: "car" | "moto";
  bodyType?: "sedan" | "suv" | "mpv";
  color: string;
  riderJacketColor?: string;
  helmetColor?: string;
  cruiseSpeed: number; // m/s
  initialU: number; // 0..1 fase awal agar tidak bertumpuk
  closedLoop: boolean;
  waypoints: Array<[number, number]>;
  stops: StopZoneDef[];
}

// Helper kurva sudut konsentris Ring Road (4 pusat lengkung: SE[68,56], NE[68,-40], NW[-58,-40], SW[-58,56])
function arcPts(
  ccx: number,
  ccz: number,
  radius: number,
  startDeg: number,
  endDeg: number,
  steps = 4,
): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / steps;
    const rad = (deg * Math.PI) / 180;
    out.push([Number((ccx + radius * Math.cos(rad)).toFixed(2)), Number((ccz + radius * Math.sin(rad)).toFixed(2))]);
  }
  return out;
}

function buildTrafficConfigs(): TrafficAgentConfig[] {
  // 1. Mobil P1-A: Ring Road CCW -> Masuk P1 Selatan (X=70.1) -> Lorong Timur P1 -> Keluar P1 Utara (X=62.3) -> Ring Road CCW
  const p1SouthToNorthWaypoints: Array<[number, number]> = [
    [-40, 72.1],
    [20, 72.1],
    [61.5, 72.1],
    [66.8, 71.4],
    [69.4, 69.0],
    [70.1, 65.5],
    [70.1, 61.5], // Stop P1_SOUTH_IN (arm Z=58.68)
    [70.1, 55.0],
    [70.05, 36.0],
    [70.05, 0.0],
    [70.05, -34.0],
    [68.2, -38.8],
    [64.2, -41.5],
    [62.3, -43.5],
    [62.3, -44.5], // Stop P1_NORTH_OUT (arm Z=-47.38)
    [62.3, -52.5],
    [60.8, -55.2],
    [56.5, -56.1],
    [-20, -56.1],
    ...arcPts(-58, -40, 16.0, 270, 180, 4),
    [-74.0, 10.0],
    ...arcPts(-58, 56, 16.0, 180, 90, 4),
  ];

  // 2. Mobil P1-B: Ring Road CW -> Masuk P1 Utara (X=58.1) -> Lorong Barat P1 (X=51.5) -> Keluar P1 Selatan (X=65.9) -> Ring Road CW
  const p1NorthToSouthWaypoints: Array<[number, number]> = [
    [15, -60.0],
    [53.5, -60.0],
    [56.8, -58.6],
    [58.1, -54.5],
    [58.1, -50.2], // Stop P1_NORTH_IN (arm Z=-47.38)
    [58.1, -43.0],
    [57.2, -38.2],
    [53.2, -34.0],
    [51.5, -29.0],
    [51.5, 0.0],
    [51.5, 31.0],
    [53.5, 37.5],
    [59.5, 42.5],
    [64.6, 46.8],
    [65.9, 51.5],
    [65.9, 55.8], // Stop P1_SOUTH_OUT (arm Z=58.68)
    [65.9, 68.5],
    [64.5, 73.5],
    [59.5, 76.0],
    [-15, 76.0],
    ...arcPts(-58, 56, 20.0, 90, 180, 4),
    [-78.0, 8.0],
    ...arcPts(-58, -40, 20.0, 180, 270, 4),
  ];

  // 3. Motor P2 (2 unit staggered): Ring Road CW -> Masuk P2 (X=-39.5) -> Koridor Kanopi (Z=56.0) -> Keluar P2 (X=-43.5) -> Ring Road CW
  const p2MotoLoopWaypoints: Array<[number, number]> = [
    [25, 76.0],
    [-33.0, 76.0],
    [-37.5, 74.6],
    [-39.5, 71.2],
    [-39.5, 67.6], // Stop P2_MOTO_IN (arm Z=65.90)
    [-39.5, 62.6],
    [-38.1, 60.2],
    [-38.1, 57.2],
    [-39.4, 56.0],
    [-51.0, 56.0],
    [-62.4, 56.0],
    [-63.8, 57.6],
    [-63.8, 60.2],
    [-62.0, 61.3],
    [-46.2, 61.3],
    [-44.0, 62.2],
    [-43.5, 64.2], // Stop P2_MOTO_OUT (arm Z=65.90)
    [-43.5, 71.2],
    [-45.2, 74.6],
    [-49.5, 76.0],
    ...arcPts(-58, 56, 20.0, 90, 180, 4),
    [-78.0, 8.0],
    ...arcPts(-58, -40, 20.0, 180, 270, 4),
    [5.0, -60.0],
    ...arcPts(68, -40, 20.0, 270, 360, 4),
    [88.0, 8.0],
    ...arcPts(68, 56, 20.0, 0, 90, 4),
  ];

  // 4. Mobil Ring Road CCW + Drop-Off Penonton Selatan (berhenti sejenak di Z=70.0)
  const dropOffLoopWaypoints: Array<[number, number]> = [
    [-48, 72.1],
    [-16, 72.1],
    [-8.0, 70.2],
    [0.0, 70.0], // Stop Drop-Off 2.2s
    [9.5, 70.4],
    [18.0, 72.1],
    ...arcPts(68, 56, 16.0, 90, 0, 4),
    [84.0, 8.0],
    ...arcPts(68, -40, 16.0, 0, -90, 4),
    [5.0, -56.0],
    ...arcPts(-58, -40, 16.0, 270, 180, 4),
    [-74.0, 8.0],
    ...arcPts(-58, 56, 16.0, 180, 90, 4),
  ];

  // 5. Mobil Main Boulevard <-> Ring Road <-> Arteri (sirkulasi gerbang utama)
  const boulevardLoopWaypoints: Array<[number, number]> = [
    [-165, 117.8],
    [-12, 117.8],
    [-1.5, 116.5],
    [2.6, 111.5],
    [2.6, 94.0],
    [2.6, 77.5],
    [6.5, 73.2],
    [16.0, 72.1],
    ...arcPts(68, 56, 16.0, 90, 0, 4),
    [84.0, 8.0],
    ...arcPts(68, -40, 16.0, 0, -90, 4),
    [5.0, -56.0],
    ...arcPts(-58, -40, 16.0, 270, 180, 4),
    [-74.0, 8.0],
    ...arcPts(-58, 56, 16.0, 180, 90, 4),
    [-10.0, 72.1],
    [-4.2, 74.2],
    [-2.6, 78.5],
    [-2.6, 96.0],
    [-2.6, 114.5],
    [-6.0, 120.5],
    [-16.0, 122.2],
    [-165, 122.2],
    [-182, 120.0],
  ];

  return [
    // 2 Mobil Sirkulasi P1 (Animasi Palang P1 Selatan & Utara)
    {
      id: "car-p1-south-in",
      kind: "car",
      bodyType: "suv",
      color: "#f8fafc",
      cruiseSpeed: 8.4,
      initialU: 0.05,
      closedLoop: true,
      waypoints: p1SouthToNorthWaypoints,
      stops: [
        { x: 70.1, z: 61.5, waitSec: 1.25, gateId: "P1_SOUTH_IN", holdPastDist: 5.4 },
        { x: 62.3, z: -44.5, waitSec: 1.15, gateId: "P1_NORTH_OUT", holdPastDist: 5.4 },
      ],
    },
    {
      id: "car-p1-north-in",
      kind: "car",
      bodyType: "sedan",
      color: "#1e3a8a",
      cruiseSpeed: 8.0,
      initialU: 0.42,
      closedLoop: true,
      waypoints: p1NorthToSouthWaypoints,
      stops: [
        { x: 58.1, z: -50.2, waitSec: 1.25, gateId: "P1_NORTH_IN", holdPastDist: 5.4 },
        { x: 65.9, z: 55.8, waitSec: 1.15, gateId: "P1_SOUTH_OUT", holdPastDist: 5.4 },
      ],
    },

    // 2 Motor Berpengendara Sirkulasi P2 (Animasi Palang P2 Motor)
    {
      id: "moto-p2-a",
      kind: "moto",
      color: "#dc2626",
      riderJacketColor: "#1e293b",
      helmetColor: "#f8fafc",
      cruiseSpeed: 7.4,
      initialU: 0.02,
      closedLoop: true,
      waypoints: p2MotoLoopWaypoints,
      stops: [
        { x: -39.5, z: 67.6, waitSec: 1.0, gateId: "P2_MOTO_IN", holdPastDist: 4.0 },
        { x: -43.5, z: 64.2, waitSec: 0.95, gateId: "P2_MOTO_OUT", holdPastDist: 4.0 },
      ],
    },
    {
      id: "moto-p2-b",
      kind: "moto",
      color: "#0284c7",
      riderJacketColor: "#065f46",
      helmetColor: "#111827",
      cruiseSpeed: 7.4,
      initialU: 0.52,
      closedLoop: true,
      waypoints: p2MotoLoopWaypoints,
      stops: [
        { x: -39.5, z: 67.6, waitSec: 1.0, gateId: "P2_MOTO_IN", holdPastDist: 4.0 },
        { x: -43.5, z: 64.2, waitSec: 0.95, gateId: "P2_MOTO_OUT", holdPastDist: 4.0 },
      ],
    },

    // 1 Mobil Drop-Off Ring Road + 1 Mobil Boulevard Gerbang Utama
    {
      id: "car-dropoff",
      kind: "car",
      bodyType: "mpv",
      color: "#cbd5e1",
      cruiseSpeed: 8.8,
      initialU: 0.72,
      closedLoop: true,
      waypoints: dropOffLoopWaypoints,
      stops: [{ x: 0.0, z: 70.0, waitSec: 2.2 }],
    },
    {
      id: "car-boulevard",
      kind: "car",
      bodyType: "suv",
      color: "#334155",
      cruiseSpeed: 9.2,
      initialU: 0.08,
      closedLoop: true,
      waypoints: boulevardLoopWaypoints,
      stops: [],
    },

    // 4 Kendaraan Jalan Raya Arteri 4-Lajur (2 Arah: Z=114.4/117.8 ke Timur, Z=122.2/125.6 ke Barat)
    {
      id: "art-east-car-1",
      kind: "car",
      bodyType: "sedan",
      color: "#94a3b8",
      cruiseSpeed: 13.5,
      initialU: 0.12,
      closedLoop: false,
      waypoints: [
        [-210, 114.4],
        [210, 114.4],
      ],
      stops: [],
    },
    {
      id: "art-east-moto-1",
      kind: "moto",
      color: "#f59e0b",
      riderJacketColor: "#334155",
      helmetColor: "#dc2626",
      cruiseSpeed: 12.2,
      initialU: 0.62,
      closedLoop: false,
      waypoints: [
        [-210, 117.8],
        [210, 117.8],
      ],
      stops: [],
    },
    {
      id: "art-west-car-1",
      kind: "car",
      bodyType: "mpv",
      color: "#f8fafc",
      cruiseSpeed: 13.0,
      initialU: 0.28,
      closedLoop: false,
      waypoints: [
        [210, 122.2],
        [-210, 122.2],
      ],
      stops: [],
    },
    {
      id: "art-west-car-2",
      kind: "car",
      bodyType: "suv",
      color: "#7f1d1d",
      cruiseSpeed: 14.2,
      initialU: 0.78,
      closedLoop: false,
      waypoints: [
        [210, 125.6],
        [-210, 125.6],
      ],
      stops: [],
    },
  ];
}

// Scratch vectors bersama (0 alokasi memori per frame)
const _posScratch = new THREE.Vector3();
const _tanScratch = new THREE.Vector3();
const COLOR_BRAKE_ON = new THREE.Color("#ff1e1e");
const COLOR_TAIL_NIGHT = new THREE.Color("#ef4444");
const COLOR_TAIL_DAY = new THREE.Color("#991b1b");

/**
 * 1 Unit Mobil Bergerak (Roda Berputar + Lampu Rem Real-Time + Lampu Malam + Contact Shadow).
 */
function MovingCarAgent({
  cfg,
  isDaylight,
  shadowTex,
}: {
  cfg: TrafficAgentConfig;
  isDaylight: boolean;
  shadowTex: THREE.CanvasTexture | null;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);
  const tailMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { curve, totalLen, resolvedStops } = useMemo(() => {
    const pts = cfg.waypoints.map(([x, z]) => new THREE.Vector3(x, -0.032, z));
    const c = new THREE.CatmullRomCurve3(pts, cfg.closedLoop, "centripetal", 0.5);
    const len = Math.max(1, c.getLength());

    const stops: ResolvedStopZone[] = cfg.stops.map((st) => {
      let bestU = 0;
      let bestDistSq = Infinity;
      const samples = 480;
      for (let i = 0; i < samples; i++) {
        const u = i / samples;
        const p = c.getPointAt(u);
        const dx = p.x - st.x;
        const dz = p.z - st.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestU = u;
        }
      }
      return {
        stopDist: bestU * len,
        waitSec: st.waitSec,
        gateId: st.gateId,
        holdPastDist: st.holdPastDist ?? 5.0,
      };
    });

    return { curve: c, totalLen: len, resolvedStops: stops };
  }, [cfg]);

  const simRef = useRef({
    dist: cfg.initialU * totalLen,
    speed: cfg.cruiseSpeed,
    state: "DRIVE" as "DRIVE" | "WAIT",
    waitTimer: 0,
    activeStopIdx: -1,
    wheelAngle: 0,
  });

  const isSuv = cfg.bodyType === "suv";
  const isMpv = cfg.bodyType === "mpv";
  const length = isMpv ? 4.42 : isSuv ? 4.3 : 4.22;
  const width = isSuv ? 1.84 : 1.76;
  const chassisH = isSuv ? 0.55 : 0.48;
  const roofL = isMpv ? 2.1 : isSuv ? 1.82 : 1.46;
  const roofH = isMpv ? 0.55 : isSuv ? 0.5 : 0.44;
  const roofZ = isMpv ? -0.22 : isSuv ? -0.25 : -0.18;
  const beltY = 0.25 + chassisH;

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = simRef.current;
    const now = clock.elapsedTime;
    let isBraking = false;

    if (s.state === "WAIT") {
      isBraking = true;
      s.speed = 0;
      s.waitTimer -= delta;
      const st = resolvedStops[s.activeStopIdx];
      if (st?.gateId && s.waitTimer < st.waitSec - 0.3) {
        requestGateOpen(st.gateId, now, 1.35);
      }
      if (s.waitTimer <= 0) {
        s.state = "DRIVE";
      }
    } else {
      let targetSpeed = cfg.cruiseSpeed;

      for (let i = 0; i < resolvedStops.length; i++) {
        const st = resolvedStops[i];
        const dTo = (st.stopDist - s.dist + totalLen) % totalLen;
        const dPast = (s.dist - st.stopDist + totalLen) % totalLen;

        if (dTo < 8.5 && s.activeStopIdx !== i) {
          targetSpeed = Math.min(targetSpeed, Math.max(1.3, (dTo / 8.5) * cfg.cruiseSpeed));
          if (dTo < 5.5) isBraking = true;
          if (dTo < 0.45) {
            s.state = "WAIT";
            s.waitTimer = st.waitSec;
            s.activeStopIdx = i;
            s.speed = 0;
            isBraking = true;
            break;
          }
        }

        if (st.gateId && dPast < st.holdPastDist) {
          requestGateOpen(st.gateId, now, 0.45);
        }

        if (s.activeStopIdx === i && dPast > 2.8 && dPast < totalLen - 5.0) {
          s.activeStopIdx = -1;
        }
      }

      if (s.state === "DRIVE") {
        const accel = targetSpeed < s.speed ? 6.5 : 4.2;
        s.speed += (targetSpeed - s.speed) * Math.min(1, delta * accel);
        s.dist = (s.dist + s.speed * delta) % totalLen;
      }
    }

    const u = Math.max(0, Math.min(0.9999, s.dist / totalLen));
    curve.getPointAt(u, _posScratch);
    curve.getTangentAt(u, _tanScratch);

    if (rootRef.current) {
      rootRef.current.position.copy(_posScratch);
      rootRef.current.rotation.y = Math.atan2(_tanScratch.x, _tanScratch.z);
    }

    s.wheelAngle += (s.speed * delta) / 0.3;
    for (let i = 0; i < 4; i++) {
      const w = wheelRefs.current[i];
      if (w) w.rotation.x = s.wheelAngle;
    }

    if (tailMatRef.current) {
      tailMatRef.current.color.copy(
        isBraking ? COLOR_BRAKE_ON : isDaylight ? COLOR_TAIL_DAY : COLOR_TAIL_NIGHT,
      );
    }
  });

  return (
    <group ref={rootRef}>
      {shadowTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <planeGeometry args={[width + 0.5, length + 0.6]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={isDaylight ? 0.68 : 0.5}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh position={[0, 0.25 + chassisH / 2, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[width, chassisH, length - 0.34]} />
        <meshStandardMaterial color={cfg.color} roughness={0.28} metalness={0.42} />
      </mesh>
      <mesh position={[0, beltY - 0.11, length * 0.31]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[width * 0.94, 0.2, length * 0.34]} />
        <meshStandardMaterial color={cfg.color} roughness={0.26} metalness={0.44} />
      </mesh>
      <mesh position={[0, 0.27, length / 2 - 0.02]}>
        <boxGeometry args={[width * 0.95, 0.22, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.28, -length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.95, 0.24, 0.12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>
      <mesh position={[0, beltY + roofH * 0.46, roofZ]} castShadow>
        <boxGeometry args={[width * 0.82, roofH * 0.88, roofL]} />
        <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.6} />
      </mesh>
      <mesh position={[0, beltY + roofH - 0.02, roofZ]} castShadow>
        <boxGeometry args={[width * 0.8, 0.055, roofL * 0.96]} />
        <meshStandardMaterial color={cfg.color} roughness={0.26} metalness={0.44} />
      </mesh>
      <mesh position={[0, beltY + roofH * 0.42, roofZ + roofL / 2 + 0.22]} rotation={[-0.62, 0, 0]}>
        <boxGeometry args={[width * 0.78, roofH * 0.92, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.68} />
      </mesh>
      <mesh position={[0, beltY + roofH * 0.42, roofZ - roofL / 2 - 0.18]} rotation={[0.52, 0, 0]}>
        <boxGeometry args={[width * 0.78, roofH * 0.86, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.64} />
      </mesh>

      {/* Headlights & Dynamic Brake/Taillights */}
      {[-width * 0.34, width * 0.34].map((lx, li) => (
        <React.Fragment key={`mcl-${li}`}>
          <mesh position={[lx, 0.48, length / 2 - 0.01]}>
            <boxGeometry args={[0.28, 0.1, 0.04]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
          </mesh>
          <mesh position={[lx, beltY - 0.08, -length / 2 + 0.02]}>
            <boxGeometry args={[0.3, 0.095, 0.04]} />
            <meshBasicMaterial
              ref={li === 0 ? tailMatRef : undefined}
              color={isDaylight ? "#991b1b" : "#ef4444"}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* 4 Roda Berputar Real-Time */}
      {[
        [-width / 2 + 0.05, length * 0.3],
        [width / 2 - 0.05, length * 0.3],
        [-width / 2 + 0.05, -length * 0.3],
        [width / 2 - 0.05, -length * 0.3],
      ].map(([wx, wz], wi) => (
        <group
          key={`mcw-${wi}`}
          position={[wx, 0.3, wz]}
          ref={(el) => {
            wheelRefs.current[wi] = el;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.232, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.76} roughness={0.24} />
          </mesh>
          {/* Palang Velg agar Putaran Roda Terlihat Jelas */}
          <mesh position={[Math.sign(wx) * 0.118, 0, 0]}>
            <boxGeometry args={[0.012, 0.28, 0.045]} />
            <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 1 Unit Motor Bergerak + Pengendara Clean Architectural Humanoid Berhelm + Roda Berputar.
 */
function MovingMotoAgent({
  cfg,
  isDaylight,
  shadowTex,
}: {
  cfg: TrafficAgentConfig;
  isDaylight: boolean;
  shadowTex: THREE.CanvasTexture | null;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);
  const tailMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const { curve, totalLen, resolvedStops } = useMemo(() => {
    const pts = cfg.waypoints.map(([x, z]) => new THREE.Vector3(x, -0.032, z));
    const c = new THREE.CatmullRomCurve3(pts, cfg.closedLoop, "centripetal", 0.5);
    const len = Math.max(1, c.getLength());

    const stops: ResolvedStopZone[] = cfg.stops.map((st) => {
      let bestU = 0;
      let bestDistSq = Infinity;
      const samples = 480;
      for (let i = 0; i < samples; i++) {
        const u = i / samples;
        const p = c.getPointAt(u);
        const dx = p.x - st.x;
        const dz = p.z - st.z;
        const dSq = dx * dx + dz * dz;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestU = u;
        }
      }
      return {
        stopDist: bestU * len,
        waitSec: st.waitSec,
        gateId: st.gateId,
        holdPastDist: st.holdPastDist ?? 3.8,
      };
    });

    return { curve: c, totalLen: len, resolvedStops: stops };
  }, [cfg]);

  const simRef = useRef({
    dist: cfg.initialU * totalLen,
    speed: cfg.cruiseSpeed,
    state: "DRIVE" as "DRIVE" | "WAIT",
    waitTimer: 0,
    activeStopIdx: -1,
    wheelAngle: 0,
  });

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = simRef.current;
    const now = clock.elapsedTime;
    let isBraking = false;

    if (s.state === "WAIT") {
      isBraking = true;
      s.speed = 0;
      s.waitTimer -= delta;
      const st = resolvedStops[s.activeStopIdx];
      if (st?.gateId && s.waitTimer < st.waitSec - 0.25) {
        requestGateOpen(st.gateId, now, 1.2);
      }
      if (s.waitTimer <= 0) {
        s.state = "DRIVE";
      }
    } else {
      let targetSpeed = cfg.cruiseSpeed;

      for (let i = 0; i < resolvedStops.length; i++) {
        const st = resolvedStops[i];
        const dTo = (st.stopDist - s.dist + totalLen) % totalLen;
        const dPast = (s.dist - st.stopDist + totalLen) % totalLen;

        if (dTo < 6.0 && s.activeStopIdx !== i) {
          targetSpeed = Math.min(targetSpeed, Math.max(1.1, (dTo / 6.0) * cfg.cruiseSpeed));
          if (dTo < 4.0) isBraking = true;
          if (dTo < 0.42) {
            s.state = "WAIT";
            s.waitTimer = st.waitSec;
            s.activeStopIdx = i;
            s.speed = 0;
            isBraking = true;
            break;
          }
        }

        if (st.gateId && dPast < st.holdPastDist) {
          requestGateOpen(st.gateId, now, 0.45);
        }

        if (s.activeStopIdx === i && dPast > 2.2 && dPast < totalLen - 4.0) {
          s.activeStopIdx = -1;
        }
      }

      if (s.state === "DRIVE") {
        const accel = targetSpeed < s.speed ? 7.0 : 4.8;
        s.speed += (targetSpeed - s.speed) * Math.min(1, delta * accel);
        s.dist = (s.dist + s.speed * delta) % totalLen;
      }
    }

    const u = Math.max(0, Math.min(0.9999, s.dist / totalLen));
    curve.getPointAt(u, _posScratch);
    curve.getTangentAt(u, _tanScratch);

    if (rootRef.current) {
      rootRef.current.position.copy(_posScratch);
      rootRef.current.rotation.y = Math.atan2(_tanScratch.x, _tanScratch.z);
    }

    s.wheelAngle += (s.speed * delta) / 0.24;
    for (let i = 0; i < 2; i++) {
      const w = wheelRefs.current[i];
      if (w) w.rotation.x = s.wheelAngle;
    }

    if (tailMatRef.current) {
      tailMatRef.current.color.copy(
        isBraking ? COLOR_BRAKE_ON : isDaylight ? COLOR_TAIL_DAY : COLOR_TAIL_NIGHT,
      );
    }
  });

  const jacketCol = cfg.riderJacketColor || "#1e293b";
  const helmetCol = cfg.helmetColor || "#f8fafc";

  return (
    <group ref={rootRef}>
      {shadowTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <planeGeometry args={[0.9, 1.9]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.58} depthWrite={false} />
        </mesh>
      )}
      {[0.58, -0.56].map((wz, wi) => (
        <group
          key={`mmw-${wi}`}
          position={[0, 0.24, wz]}
          ref={(el) => {
            wheelRefs.current[wi] = el;
          }}
        >
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.11, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.12, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.36, -0.04]}>
        <boxGeometry args={[0.24, 0.24, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.56, -0.1]} castShadow>
        <boxGeometry args={[0.36, 0.24, 1.08]} />
        <meshStandardMaterial color={cfg.color} roughness={0.3} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.71, -0.24]}>
        <boxGeometry args={[0.32, 0.1, 0.7]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.64, 0.42]} rotation={[-0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.32, 0.58, 0.14]} />
        <meshStandardMaterial color={cfg.color} roughness={0.3} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.96, 0.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.7, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.76, 0.5]}>
        <boxGeometry args={[0.16, 0.09, 0.03]} />
        <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
      </mesh>
      <mesh position={[0, 0.64, -0.68]}>
        <boxGeometry args={[0.14, 0.075, 0.03]} />
        <meshBasicMaterial ref={tailMatRef} color={isDaylight ? "#991b1b" : "#ef4444"} />
      </mesh>

      {/* Pengendara Motor Clean Architectural Humanoid + Helm & Visor */}
      <group position={[0, 0.76, -0.16]}>
        {/* Torso & Jaket Miring Natural ke Depan */}
        <mesh position={[0, 0.28, 0.04]} rotation={[0.24, 0, 0]} castShadow>
          <capsuleGeometry args={[0.16, 0.3, 6, 10]} />
          <meshStandardMaterial color={jacketCol} roughness={0.72} />
        </mesh>
        {/* Helm + Visor Gelap */}
        <group position={[0, 0.64, 0.12]}>
          <mesh castShadow>
            <sphereGeometry args={[0.135, 12, 10]} />
            <meshStandardMaterial color={helmetCol} roughness={0.24} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.01, 0.085]}>
            <boxGeometry args={[0.18, 0.09, 0.09]} />
            <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.65} />
          </mesh>
        </group>
        {/* 2 Lengan Memegang Stang & 2 Kaki Menapak Footstep */}
        {[-1, 1].map((side) => (
          <React.Fragment key={`rlimb-${side}`}>
            <mesh
              position={[side * 0.22, 0.28, 0.26]}
              rotation={[1.05, side * -0.16, 0]}
              castShadow
            >
              <capsuleGeometry args={[0.048, 0.38, 4, 8]} />
              <meshStandardMaterial color={jacketCol} roughness={0.72} />
            </mesh>
            <mesh position={[side * 0.19, -0.18, 0.08]} rotation={[0.38, 0, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.34, 4, 8]} />
              <meshStandardMaterial color="#334155" roughness={0.82} />
            </mesh>
          </React.Fragment>
        ))}
      </group>
    </group>
  );
}

/**
 * V18 Fase 2 — Simulasi Lalu Lintas Kampus (10 Kendaraan Aktif · Sedang / Santai · 60 FPS).
 */
export function ExteriorTrafficSimulation({
  isDaylight,
  simulationActive = true,
}: ExteriorTrafficSimulationProps) {
  const shadowTex = useMemo(
    () => (typeof document !== "undefined" ? createVehicleContactShadowTexture() : null),
    [],
  );
  const configs = useMemo(() => buildTrafficConfigs(), []);

  useEffect(() => {
    if (!simulationActive) {
      resetAllGates();
    }
  }, [simulationActive]);

  useEffect(() => {
    return () => {
      shadowTex?.dispose();
      resetAllGates();
    };
  }, [shadowTex]);

  if (!simulationActive) return null;

  return (
    <group>
      {configs.map((cfg) =>
        cfg.kind === "car" ? (
          <MovingCarAgent
            key={cfg.id}
            cfg={cfg}
            isDaylight={isDaylight}
            shadowTex={shadowTex}
          />
        ) : (
          <MovingMotoAgent
            key={cfg.id}
            cfg={cfg}
            isDaylight={isDaylight}
            shadowTex={shadowTex}
          />
        ),
      )}
    </group>
  );
}
