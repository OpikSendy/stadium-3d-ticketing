"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { GateId, getGateState, isGateOpenRequested } from "./trafficRegistry";
import {
  PbrTextureSet,
  createAsphaltPbrSet,
  createCurbStripeTexture,
  createDisabledBayTexture,
  createDropOffZoneTexture,
  createNightLightPoolTexture,
  createPlazaPavingPbrSet,
  createSignTexture,
  createSpeedBumpTexture,
  createWoodPlankTexture,
} from "../ArenaTextures";
import {
  CAR_PARK_BAY_LINE_ZS,
  DISABLED_CAR_BAY_ZS,
  buildCarWheelStops,
  buildRingRoadDashes,
  makeRoundedRectHoleAt,
  makeRoundedRectShapeAt,
} from "./exteriorConfig";
import { ArchitecturalDoor3D } from "../shared/ArchitecturalDoors";

interface ExteriorRoadAndParkingProps {
  isDaylight: boolean;
  plazaPavingPbr: PbrTextureSet | null;
}

function InstancedRoadDashes({
  dashes,
}: {
  dashes: Array<{ x: number; z: number; rotY: number }>;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    dashes.forEach((d, i) => {
      dummy.position.set(d.x, -0.015, d.z);
      dummy.rotation.set(-Math.PI / 2, 0, d.rotY);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dashes]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, dashes.length]}>
      <planeGeometry args={[0.17, 2.5]} />
      <meshBasicMaterial color="#f8fafc" />
    </instancedMesh>
  );
}

function InstancedWheelStops() {
  const stops = useMemo(() => buildCarWheelStops(), []);
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    stops.forEach((s, i) => {
      dummy.position.set(s.x, 0.045, s.z);
      dummy.rotation.set(0, s.rotY, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [stops]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, stops.length]} castShadow receiveShadow>
      <boxGeometry args={[1.65, 0.12, 0.18]} />
      <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
    </instancedMesh>
  );
}

function HighMastParkingFloodlight({
  position,
  isDaylight,
  lightPoolTex,
}: {
  position: [number, number, number];
  isDaylight: boolean;
  lightPoolTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.42, 0.9, 10]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.78} />
      </mesh>
      <mesh position={[0, 5.8, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.19, 10.8, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 11.15, 0]}>
        <boxGeometry args={[1.55, 0.14, 1.55]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
      </mesh>
      {[
        [0, 0.82, 0],
        [0, -0.82, Math.PI],
        [0.82, 0, Math.PI / 2],
        [-0.82, 0, -Math.PI / 2],
      ].map(([hx, hz, rotY], hi) => (
        <group key={`hmf-${hi}`} position={[hx, 11.08, hz]} rotation={[0.35, rotY, 0]}>
          <mesh>
            <boxGeometry args={[0.68, 0.24, 0.14]} />
            <meshStandardMaterial color="#0f172a" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.02, 0.075]}>
            <planeGeometry args={[0.58, 0.18]} />
            <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
          </mesh>
        </group>
      ))}
      {!isDaylight && lightPoolTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.175, 0]}>
          <planeGeometry args={[30.0, 30.0]} />
          <meshBasicMaterial
            map={lightPoolTex}
            transparent
            opacity={0.68}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

function SpeedBump({
  position,
  rotY = 0,
  width = 7.4,
  tex,
}: {
  position: [number, number, number];
  rotY?: number;
  width?: number;
  tex: THREE.CanvasTexture | null;
}) {
  return (
    <mesh position={[position[0], 0.018, position[2]]} rotation={[0, rotY, 0]} receiveShadow>
      <boxGeometry args={[width, 0.09, 0.42]} />
      <meshStandardMaterial map={tex || undefined} color="#facc15" roughness={0.55} />
    </mesh>
  );
}

function CurbStrip({
  position,
  length,
  rotY = 0,
  curbTex,
}: {
  position: [number, number, number];
  length: number;
  rotY?: number;
  curbTex: THREE.CanvasTexture | null;
}) {
  return (
    <mesh position={[position[0], 0.045, position[2]]} rotation={[0, rotY, 0]} receiveShadow>
      <boxGeometry args={[length, 0.16, 0.24]} />
      <meshStandardMaterial map={curbTex || undefined} color="#e2e8f0" roughness={0.78} />
    </mesh>
  );
}

function WalkwayBollard({
  position,
  isDaylight,
}: {
  position: [number, number, number];
  isDaylight: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.1, 0.72, 8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.48} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.055, 8]} />
        <meshBasicMaterial color={isDaylight ? "#fef3c7" : "#fde047"} />
      </mesh>
    </group>
  );
}

const GATE_OPEN_ANGLE = 1.42; // ~81.4 derajat terbuka penuh ke atas
const COLOR_BEACON_OPEN = new THREE.Color("#22c55e");
const COLOR_BEACON_CLOSED = new THREE.Color("#ef4444");
const COLOR_SCANNER_OPEN = new THREE.Color("#34d399");
const COLOR_SCANNER_IDLE = new THREE.Color("#f59e0b");

function AnimatedParkingBoomPost({
  side,
  postZ,
  armLength,
  gateId,
}: {
  side: -1 | 1;
  postZ: number;
  armLength: number;
  gateId: GateId;
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const scannerMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const shouldOpen = isGateOpenRequested(gateId, clock.elapsedTime);
    const st = getGateState(gateId);
    const targetAngle = shouldOpen ? GATE_OPEN_ANGLE : 0;
    const speed = shouldOpen ? 6.8 : 4.2;
    st.currentAngle += (targetAngle - st.currentAngle) * Math.min(1, delta * speed);

    if (pivotRef.current) {
      pivotRef.current.rotation.z = side * st.currentAngle;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.color.copy(shouldOpen ? COLOR_BEACON_OPEN : COLOR_BEACON_CLOSED);
    }
    if (scannerMatRef.current) {
      scannerMatRef.current.color.copy(shouldOpen ? COLOR_SCANNER_OPEN : COLOR_SCANNER_IDLE);
    }
  });

  const stripeOffsets = armLength > 2.3 ? [-0.65, 0, 0.65] : [-0.45, 0.45];

  return (
    <group position={[side * 0.58, 0.18, postZ]}>
      <mesh position={[0, 0.56, 0]} castShadow>
        <boxGeometry args={[0.34, 1.12, 0.36]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.36} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.36, 0.22, 0.38]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      {/* Lampu Beacon Status Atas (Merah = Tutup, Hijau = Buka) */}
      <mesh position={[0, 1.14, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.1, 10]} />
        <meshBasicMaterial ref={beaconMatRef} color="#ef4444" />
      </mesh>
      {/* Layar Scanner QR / Tap E-Money */}
      <mesh position={[0, 0.8, 0.19]}>
        <planeGeometry args={[0.2, 0.16]} />
        <meshBasicMaterial ref={scannerMatRef} color="#f59e0b" />
      </mesh>
      {/* Engsel Pivot Palang di Sisi Dispenser */}
      <group ref={pivotRef} position={[side * 0.14, 0.92, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.065, 0.065, 0.09, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[side * (armLength / 2), 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, armLength, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {stripeOffsets.map((stOff, sti) => (
          <mesh
            key={`pgst-${sti}`}
            position={[side * (armLength / 2 + stOff), 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.044, 0.044, 0.28, 8]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function AnimatedBusBoomPost({
  s,
  postZ,
  armLength,
  gateId,
}: {
  s: -1 | 1;
  postZ: number;
  armLength: number;
  gateId: GateId;
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const beaconMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const shouldOpen = isGateOpenRequested(gateId, clock.elapsedTime);
    const st = getGateState(gateId);
    const targetAngle = shouldOpen ? GATE_OPEN_ANGLE : 0;
    st.currentAngle += (targetAngle - st.currentAngle) * Math.min(1, delta * (shouldOpen ? 5.5 : 3.6));

    if (pivotRef.current) {
      pivotRef.current.rotation.x = s * st.currentAngle;
    }
    if (beaconMatRef.current) {
      beaconMatRef.current.color.copy(shouldOpen ? COLOR_BEACON_OPEN : COLOR_BEACON_CLOSED);
    }
  });

  return (
    <group position={[-0.95, 0.18, postZ]}>
      <mesh position={[0, 0.58, 0]} castShadow>
        <boxGeometry args={[0.38, 1.16, 0.38]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.36} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <boxGeometry args={[0.4, 0.24, 0.4]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.17, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.11, 10]} />
        <meshBasicMaterial ref={beaconMatRef} color="#ef4444" />
      </mesh>
      <mesh position={[-0.2, 0.82, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.22, 0.16]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      <group ref={pivotRef} position={[0, 0.94, -s * 0.16]}>
        <mesh position={[0, 0, -s * (armLength / 2)]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.044, 0.044, armLength, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
        {[-1.9, -0.65, 0.65, 1.9].map((stOff, sti) => (
          <mesh
            key={`bst-${sti}`}
            position={[0, 0, -s * (armLength / 2 + stOff)]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.048, 0.048, 0.36, 8]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * V15 — FASAD LOKET PARKIR ARSITEKTURAL 2-LAJUR (Serasi dengan BusGatehouseFacade!):
 * - Kanopi baja gelap + plafon kayu oak + LED strip melintang penuh di atas lajur masuk & keluar
 * - Pos jaga travertine + kisi oak + kaca 3-sisi + pintu staf 3D realistis di sisi belakang pos
 * - 2 unit QR/E-Money Dispenser menyala + palang merah-putih presisi di dalam batas aspal
 */
function ParkingGatehouseFacade({
  position,
  rotY = 0,
  spanW = 8.4,
  canopyY = 3.85,
  armLength = 2.65,
  islandLen = 4.2,
  isDaylight,
  curbTex,
  oakTex,
  signTex,
  lightPoolTex,
  gateIdLeft,
  gateIdRight,
}: {
  position: [number, number, number];
  rotY?: number;
  spanW?: number;
  canopyY?: number;
  armLength?: number;
  islandLen?: number;
  isDaylight: boolean;
  curbTex: THREE.CanvasTexture | null;
  oakTex: THREE.CanvasTexture | null;
  signTex: THREE.CanvasTexture | null;
  lightPoolTex: THREE.CanvasTexture | null;
  gateIdLeft: GateId;
  gateIdRight: GateId;
}) {
  const boothZ = -islandLen * 0.1;
  const postZ = islandLen * 0.28;
  const pillarX = spanW / 2 - 0.16;

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Pulau Beton Tengah Berkanstin Hitam-Putih */}
      <mesh position={[0, 0.055, 0]} receiveShadow>
        <boxGeometry args={[1.56, 0.25, islandLen]} />
        <meshStandardMaterial map={curbTex || undefined} color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Pos Jaga Arsitektural (Travertine + Kaca 3-Sisi + Trim Oak + Pintu Staf 3D di Belakang) */}
      <group position={[0, 0.18, boothZ]}>
        <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.36, 2.24, 1.88]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.74} />
        </mesh>
        {/* Kaca Jendela Loket 3-Sisi (Depan, Kiri, Kanan) */}
        <mesh position={[0, 1.44, 0.12]}>
          <boxGeometry args={[1.41, 0.96, 1.48]} />
          <meshStandardMaterial color="#0f172a" roughness={0.14} metalness={0.62} />
        </mesh>
        {/* Meja Counter Loket Kiri & Kanan */}
        {[-0.72, 0.72].map((cx, ci) => (
          <mesh key={`pgc-${ci}`} position={[cx, 0.94, 0.12]}>
            <boxGeometry args={[0.16, 0.06, 1.1]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
          </mesh>
        ))}
        {/* Pintu Akses Staf 3D Realistis di Dinding Belakang Pos Loket */}
        <ArchitecturalDoor3D
          position={[0, 0.02, -0.94]}
          rotY={Math.PI}
          width={0.82}
          height={1.98}
          variant="security_rfid_steel"
          frameDepth={0.14}
          showRfidReader={false}
          triggerDistance={2.8}
        />
        {/* Atap Penutup Kecil Pos menyambung ke Plafon Kanopi */}
        <mesh position={[0, 2.28, 0]} castShadow>
          <boxGeometry args={[1.5, 0.12, 2.02]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.4} />
        </mesh>
      </group>

      {/* 2 Pilar Baja Portal di Bahu Kiri & Kanan Jalan (0% ganggu lajur aspal!) */}
      {[-pillarX, pillarX].map((px, pi) => (
        <group key={`pgp-${pi}`} position={[px, 0, 0]}>
          <mesh position={[0, 0.22, 0]} receiveShadow>
            <boxGeometry args={[0.54, 0.44, 0.54]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          </mesh>
          <mesh position={[0, canopyY / 2, 0]} castShadow>
            <boxGeometry args={[0.26, canopyY, 0.28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
          </mesh>
          <mesh position={[0, canopyY / 2, 0.15]}>
            <boxGeometry args={[0.16, canopyY - 0.6, 0.04]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Kanopi Portal Melintang Penuh (Travertine + Trim Baja Gelap + Plafon Oak + LED Strip) */}
      <group position={[0, canopyY + 0.18, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[spanW + 0.5, 0.46, 3.2]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[spanW + 0.6, 0.1, 3.3]} />
          <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[0, -0.24, 0]}>
          <boxGeometry args={[spanW + 0.2, 0.04, 2.95]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
        </mesh>
        <mesh position={[0, -0.27, 0]}>
          <boxGeometry args={[spanW - 0.8, 0.03, 0.2]} />
          <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
        </mesh>
        {/* Fascia Signage 2-Sisi Menghadap Depan (+Z) & Belakang (-Z) */}
        {signTex && (
          <>
            <mesh position={[0, 0.02, 1.64]}>
              <planeGeometry args={[Math.min(spanW - 0.8, 6.4), 0.52]} />
              <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[0, 0.02, -1.64]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[Math.min(spanW - 0.8, 6.4), 0.52]} />
              <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}
      </group>

      {/* 2 Unit QR / E-Money Dispenser + Palang Animasi Buka-Tutup Independen */}
      <AnimatedParkingBoomPost side={-1} postZ={postZ} armLength={armLength} gateId={gateIdLeft} />
      <AnimatedParkingBoomPost side={1} postZ={postZ} armLength={armLength} gateId={gateIdRight} />

      {/* Ground Light Pool di Atas Aspal (Mode Malam) */}
      {!isDaylight && lightPoolTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[spanW + 1.4, 8.2]} />
          <meshBasicMaterial
            map={lightPoolTex}
            transparent
            opacity={0.58}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

/**
 * Fasad Loket Tiket & Gatehouse Bus Tim (Utara Z=-23 & Selatan Z=+23) + Pintu Staf 3D & Fix Night Glow.
 */
function BusGatehouseFacade({
  centerX,
  centerZ,
  side,
  isDaylight,
  curbTex,
  oakTex,
  signTex,
  lightPoolTex,
}: {
  centerX: number;
  centerZ: number;
  side: "north" | "south";
  isDaylight: boolean;
  curbTex: THREE.CanvasTexture | null;
  oakTex: THREE.CanvasTexture | null;
  signTex: THREE.CanvasTexture | null;
  lightPoolTex?: THREE.CanvasTexture | null;
}) {
  const s = side === "south" ? 1 : -1;
  const boothZ = s * 4.65;
  const postZ = s * 3.55;
  const farPillarZ = -s * 3.85;
  const armLength = 5.8;

  return (
    <group position={[centerX, 0, centerZ]}>
      <mesh position={[0, 0.055, boothZ]} receiveShadow>
        <boxGeometry args={[3.4, 0.25, 2.3]} />
        <meshStandardMaterial map={curbTex || undefined} color="#cbd5e1" roughness={0.8} />
      </mesh>

      <mesh position={[0.15, 1.32, boothZ]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 2.3, 1.68]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.74} />
      </mesh>
      <mesh position={[0.15, 1.62, boothZ]}>
        <boxGeometry args={[2.26, 1.05, 1.54]} />
        <meshStandardMaterial color="#0f172a" roughness={0.14} metalness={0.62} />
      </mesh>
      <mesh position={[0.15, 1.06, boothZ - s * 0.9]}>
        <boxGeometry args={[1.45, 0.08, 0.28]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
      </mesh>
      <mesh position={[-0.98, 1.32, boothZ]}>
        <boxGeometry args={[0.08, 2.26, 1.58]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
      </mesh>
      {/* Pintu Akses Staf 3D di Sisi Timur Pos Loket Bus */}
      <ArchitecturalDoor3D
        position={[1.26, 0.18, boothZ]}
        rotY={Math.PI / 2}
        width={0.86}
        height={2.02}
        variant="security_rfid_steel"
        frameDepth={0.14}
        showRfidReader={false}
        triggerDistance={2.8}
      />

      <mesh position={[0, 2.35, boothZ + s * 0.82]} castShadow>
        <boxGeometry args={[0.32, 4.7, 0.32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
      </mesh>
      <mesh position={[0, 2.35, farPillarZ]} castShadow>
        <boxGeometry args={[0.32, 4.7, 0.32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.22, farPillarZ]} receiveShadow>
        <boxGeometry args={[0.62, 0.44, 0.62]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
      </mesh>

      <group position={[0, 4.72, s * 0.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.48, 10.1]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[3.18, 0.1, 10.2]} />
          <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.38} />
        </mesh>
        <mesh position={[0, -0.255, 0]}>
          <boxGeometry args={[2.86, 0.04, 9.7]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.54} />
        </mesh>
        <mesh position={[0, -0.285, 0]}>
          <boxGeometry args={[0.24, 0.03, 7.6]} />
          <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
        </mesh>
        {signTex && (
          <>
            <mesh position={[-1.58, 0, -s * 0.6]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[6.4, 0.54]} />
              <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[1.58, 0, -s * 0.6]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[6.4, 0.54]} />
              <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}
      </group>

      {/* Fix: Ground Light Pool menempel tepat di aspal (y = -0.01m), bukan melayang di atap! */}
      {!isDaylight && lightPoolTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[8.5, 10.5]} />
          <meshBasicMaterial
            map={lightPoolTex}
            transparent
            opacity={0.56}
            depthWrite={false}
          />
        </mesh>
      )}

      <AnimatedBusBoomPost
        s={s}
        postZ={postZ}
        armLength={armLength}
        gateId={side === "north" ? "BUS_IN" : "BUS_OUT"}
      />
    </group>
  );
}

function ZebraCrosswalk({
  position,
  rotY = 0,
  width = 6.6,
  stripeLen = 2.8,
}: {
  position: [number, number, number];
  rotY?: number;
  width?: number;
  stripeLen?: number;
}) {
  const count = Math.floor(width / 0.85);
  const xs = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * 0.85);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {xs.map((sx, si) => (
        <mesh key={`zc-${si}`} rotation={[-Math.PI / 2, 0, 0]} position={[sx, -0.014, 0]}>
          <planeGeometry args={[0.44, stripeLen]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
    </group>
  );
}

function RoadLaneArrow({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.014, 0.45]}>
        <planeGeometry args={[0.24, 1.8]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.014, -0.65]}>
        <circleGeometry args={[0.58, 3]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
    </group>
  );
}

export function ExteriorRoadAndParking({
  isDaylight,
  plazaPavingPbr,
}: ExteriorRoadAndParkingProps) {
  const ringRoadAsphaltPbr = useMemo(
    () => (typeof document !== "undefined" ? createAsphaltPbrSet(isDaylight, 0.14, 0.14) : null),
    [isDaylight],
  );
  const carLotAsphaltPbr = useMemo(
    () => (typeof document !== "undefined" ? createAsphaltPbrSet(isDaylight, 7, 16) : null),
    [isDaylight],
  );
  const smallRoadAsphaltPbr = useMemo(
    () => (typeof document !== "undefined" ? createAsphaltPbrSet(isDaylight, 2.5, 6) : null),
    [isDaylight],
  );
  const arterialAsphaltPbr = useMemo(
    () => (typeof document !== "undefined" ? createAsphaltPbrSet(isDaylight, 52, 2.5) : null),
    [isDaylight],
  );
  const curbTexLong = useMemo(
    () => (typeof document !== "undefined" ? createCurbStripeTexture(24) : null),
    [],
  );
  const curbTexArterial = useMemo(
    () => (typeof document !== "undefined" ? createCurbStripeTexture(110) : null),
    [],
  );
  const curbTexMed = useMemo(
    () => (typeof document !== "undefined" ? createCurbStripeTexture(10) : null),
    [],
  );
  const curbTexShort = useMemo(
    () => (typeof document !== "undefined" ? createCurbStripeTexture(4) : null),
    [],
  );
  const speedBumpTex = useMemo(
    () => (typeof document !== "undefined" ? createSpeedBumpTexture(7) : null),
    [],
  );
  const walkwayPavingPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 2.5, 2.5) : null),
    [isDaylight],
  );
  const sidewalkLongPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 1.5, 14) : null),
    [isDaylight],
  );
  const sidewalkArtPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 65, 1.5) : null),
    [isDaylight],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const disabledBayTex = useMemo(
    () => (typeof document !== "undefined" ? createDisabledBayTexture() : null),
    [],
  );
  const dropOffTex = useMemo(
    () => (typeof document !== "undefined" ? createDropOffZoneTexture() : null),
    [],
  );
  const lightPoolTex = useMemo(
    () => (typeof document !== "undefined" ? createNightLightPoolTexture() : null),
    [],
  );
  const p1GateSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("P1 · PARKIR MOBIL  |  MASUK · KELUAR", {
            width: 1024,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#0284c7",
          })
        : null,
    [],
  );
  const p2GateSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("P2 · PARKIR MOTOR  |  MASUK · KELUAR", {
            width: 1024,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#f59e0b",
          })
        : null,
    [],
  );
  const motoSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("P2  ·  PARKIR MOTOR", {
            width: 768,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 54,
            border: "#38bdf8",
          })
        : null,
    [],
  );
  const busInSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LOKET & GATE BUS  ·  MASUK", {
            width: 896,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 44,
            border: "#10b981",
          })
        : null,
    [],
  );
  const busOutSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LOKET & GATE BUS  ·  KELUAR", {
            width: 896,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 44,
            border: "#f59e0b",
          })
        : null,
    [],
  );

  const ringRoadGeom = useMemo(() => {
    const outer = makeRoundedRectShapeAt(5.0, -8.0, 85.2, 70.2, 22.2);
    outer.holes.push(makeRoundedRectHoleAt(5.0, -8.0, 76.8, 61.8, 13.8));
    return new THREE.ShapeGeometry(outer, 24);
  }, []);

  const ringRoadDashes = useMemo(() => buildRingRoadDashes(), []);

  const motoCanopyPanels = useMemo(() => {
    const segs = 7;
    const totalW = 7.6;
    const segW = totalW / segs;
    return Array.from({ length: segs }, (_, i) => {
      const t = (i + 0.5) / segs - 0.5;
      const zOff = t * totalW;
      const yOff = 2.95 + 0.42 * (1 - 4 * t * t);
      const tiltX = Math.atan2(-8 * t * 0.42, totalW);
      return { zOff, yOff, tiltX, segW: segW + 0.04 };
    });
  }, []);

  useEffect(() => {
    return () => {
      ringRoadAsphaltPbr?.dispose();
      carLotAsphaltPbr?.dispose();
      smallRoadAsphaltPbr?.dispose();
      arterialAsphaltPbr?.dispose();
      curbTexLong?.dispose();
      curbTexArterial?.dispose();
      curbTexMed?.dispose();
      curbTexShort?.dispose();
      speedBumpTex?.dispose();
      walkwayPavingPbr?.dispose();
      sidewalkLongPbr?.dispose();
      sidewalkArtPbr?.dispose();
      oakTex?.dispose();
      disabledBayTex?.dispose();
      dropOffTex?.dispose();
      lightPoolTex?.dispose();
      p1GateSignTex?.dispose();
      p2GateSignTex?.dispose();
      motoSignTex?.dispose();
      busInSignTex?.dispose();
      busOutSignTex?.dispose();
      ringRoadGeom.dispose();
    };
  }, [
    ringRoadAsphaltPbr,
    carLotAsphaltPbr,
    smallRoadAsphaltPbr,
    arterialAsphaltPbr,
    curbTexLong,
    curbTexArterial,
    curbTexMed,
    curbTexShort,
    speedBumpTex,
    walkwayPavingPbr,
    sidewalkLongPbr,
    sidewalkArtPbr,
    oakTex,
    disabledBayTex,
    dropOffTex,
    lightPoolTex,
    p1GateSignTex,
    p2GateSignTex,
    motoSignTex,
    busInSignTex,
    busOutSignTex,
    ringRoadGeom,
  ]);

  const asphaltTint = isDaylight ? "#d8dee9" : "#94a3b8";
  const walkTint = isDaylight ? "#ece7de" : "#949ca8";

  return (
    <group>
      {/* ==================== 1. RING ROAD, MAIN BOULEVARD & JALAN RAYA ARTERI 4-LAJUR ==================== */}
      <group>
        <mesh
          geometry={ringRoadGeom}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.032, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={asphaltTint}
            map={ringRoadAsphaltPbr?.map}
            bumpMap={ringRoadAsphaltPbr?.bumpMap}
            bumpScale={0.035}
            roughnessMap={ringRoadAsphaltPbr?.roughnessMap}
            roughness={0.92}
          />
        </mesh>

        {/* Main Boulevard Selatan + Trotoar Pejalan Kaki */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.031, 95.1]} receiveShadow>
          <planeGeometry args={[10.4, 33.8]} />
          <meshStandardMaterial
            color={asphaltTint}
            map={smallRoadAsphaltPbr?.map}
            bumpMap={smallRoadAsphaltPbr?.bumpMap}
            bumpScale={0.03}
            roughnessMap={smallRoadAsphaltPbr?.roughnessMap}
            roughness={0.92}
          />
        </mesh>
        {[-6.75, 6.75].map((sx, si) => (
          <group key={`blvd-sw-${si}`}>
            <mesh position={[sx, 0.025, 95.0]} receiveShadow>
              <boxGeometry args={[2.55, 0.12, 33.4]} />
              <meshStandardMaterial
                color={walkTint}
                map={sidewalkLongPbr?.map}
                bumpMap={sidewalkLongPbr?.bumpMap}
                bumpScale={0.018}
                roughness={0.78}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0.088, 95.0]}>
              <planeGeometry args={[0.38, 32.8]} />
              <meshStandardMaterial color="#eab308" roughness={0.65} />
            </mesh>
          </group>
        ))}
        <CurbStrip position={[-5.35, 0, 95.1]} length={33.4} rotY={Math.PI / 2} curbTex={curbTexMed} />
        <CurbStrip position={[5.35, 0, 95.1]} length={33.4} rotY={Math.PI / 2} curbTex={curbTexMed} />
        <RoadLaneArrow position={[2.6, 0, 90.0]} rotY={0} />
        <RoadLaneArrow position={[-2.6, 0, 90.0]} rotY={Math.PI} />

        {/* Jalan Raya Arteri 4-Lajur Melintang (Z = +120.0) */}
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.033, 120.0]} receiveShadow>
            <planeGeometry args={[680, 16.0]} />
            <meshStandardMaterial
              color={asphaltTint}
              map={arterialAsphaltPbr?.map}
              bumpMap={arterialAsphaltPbr?.bumpMap}
              bumpScale={0.03}
              roughnessMap={arterialAsphaltPbr?.roughnessMap}
              roughness={0.92}
            />
          </mesh>
          {[-96.0, 96.0].map((ax, ai) => (
            <mesh key={`art-sw-${ai}`} position={[ax, 0.025, 110.4]} receiveShadow>
              <boxGeometry args={[176.0, 0.12, 2.6]} />
              <meshStandardMaterial color={walkTint} map={sidewalkArtPbr?.map} roughness={0.78} />
            </mesh>
          ))}
          {[-173.5, 173.5].map((cx, ci) => (
            <React.Fragment key={`art-yel-${ci}`}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.015, 119.82]}>
                <planeGeometry args={[333, 0.16]} />
                <meshBasicMaterial color="#facc15" />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.015, 120.18]}>
                <planeGeometry args={[333, 0.16]} />
                <meshBasicMaterial color="#facc15" />
              </mesh>
            </React.Fragment>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.015, 127.6]}>
            <planeGeometry args={[680, 0.18]} />
            <meshBasicMaterial color="#e2e8f0" />
          </mesh>
          <CurbStrip position={[-172.7, 0, 111.85]} length={334.6} curbTex={curbTexArterial} />
          <CurbStrip position={[172.7, 0, 111.85]} length={334.6} curbTex={curbTexArterial} />
          <CurbStrip position={[0, 0, 128.15]} length={680.0} curbTex={curbTexArterial} />
          <RoadLaneArrow position={[-38, 0, 118.0]} rotY={-Math.PI / 2} />
          <RoadLaneArrow position={[38, 0, 118.0]} rotY={-Math.PI / 2} />
          <RoadLaneArrow position={[-38, 0, 122.0]} rotY={Math.PI / 2} />
          <RoadLaneArrow position={[38, 0, 122.0]} rotY={Math.PI / 2} />
        </group>

        {/* South Drop-Off Lay-By + Tactile Paving */}
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.031, 69.1]} receiveShadow>
            <planeGeometry args={[23.0, 2.2]} />
            <meshStandardMaterial color={asphaltTint} map={smallRoadAsphaltPbr?.map} roughness={0.92} />
          </mesh>
          {dropOffTex && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.014, 69.25]}>
              <planeGeometry args={[18.5, 1.85]} />
              <meshBasicMaterial map={dropOffTex} transparent depthWrite={false} />
            </mesh>
          )}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 62.2]}>
            <planeGeometry args={[0.55, 12.2]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
        </group>

        {/* East Car Park North Collector Road (Dipulihkan penuh!) & South Collector Road (Bersih di X = +68.0!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60.2, -0.032, -50.4]} receiveShadow>
          <planeGeometry args={[8.4, 6.8]} />
          <meshStandardMaterial color={asphaltTint} map={smallRoadAsphaltPbr?.map} roughness={0.92} />
        </mesh>
        <CurbStrip position={[55.88, 0, -50.4]} length={6.6} rotY={Math.PI / 2} curbTex={curbTexShort} />
        <CurbStrip position={[64.52, 0, -50.4]} length={6.6} rotY={Math.PI / 2} curbTex={curbTexShort} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[68.0, -0.032, 58.4]} receiveShadow>
          <planeGeometry args={[7.6, 22.8]} />
          <meshStandardMaterial
            color={asphaltTint}
            map={smallRoadAsphaltPbr?.map}
            bumpMap={smallRoadAsphaltPbr?.bumpMap}
            bumpScale={0.03}
            roughness={0.92}
          />
        </mesh>
        <CurbStrip position={[64.08, 0, 58.3]} length={22.0} rotY={Math.PI / 2} curbTex={curbTexMed} />
        <CurbStrip position={[71.92, 0, 58.0]} length={21.4} rotY={Math.PI / 2} curbTex={curbTexMed} />

        {/* SW Moto Park Entry Throat */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-41.5, -0.032, 66.4]} receiveShadow>
          <planeGeometry args={[7.4, 6.8]} />
          <meshStandardMaterial color={asphaltTint} map={smallRoadAsphaltPbr?.map} roughness={0.92} />
        </mesh>
        <CurbStrip position={[-45.32, 0, 66.4]} length={6.6} rotY={Math.PI / 2} curbTex={curbTexShort} />
        <CurbStrip position={[-37.68, 0, 66.4]} length={6.6} rotY={Math.PI / 2} curbTex={curbTexShort} />

        {/* West Team Bus Drop-Off North/South Connectors */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68.9, -0.032, -23.0]} receiveShadow>
          <planeGeometry args={[5.8, 7.0]} />
          <meshStandardMaterial color={asphaltTint} map={smallRoadAsphaltPbr?.map} roughness={0.92} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68.9, -0.032, 23.0]} receiveShadow>
          <planeGeometry args={[5.8, 7.0]} />
          <meshStandardMaterial color={asphaltTint} map={smallRoadAsphaltPbr?.map} roughness={0.92} />
        </mesh>

        {/* ==================== JARINGAN WALKING AREA / PEDESTRIAN TERPADU ==================== */}
        {/* A. NORTH PEDESTRIAN SPINE */}
        <group>
          <mesh position={[0, 0.015, -51.7]} receiveShadow>
            <boxGeometry args={[6.2, 0.09, 4.4]} />
            <meshStandardMaterial
              color={walkTint}
              map={walkwayPavingPbr?.map}
              bumpMap={walkwayPavingPbr?.bumpMap}
              bumpScale={0.018}
              roughness={0.76}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.064, -51.7]}>
            <planeGeometry args={[0.5, 4.2]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          {[-3.2, 3.2].map((bx, bi) => (
            <React.Fragment key={`nbol-${bi}`}>
              <WalkwayBollard position={[bx, 0, -50.4]} isDaylight={isDaylight} />
              <WalkwayBollard position={[bx, 0, -53.0]} isDaylight={isDaylight} />
            </React.Fragment>
          ))}
          <mesh position={[0, 0.005, -63.6]} receiveShadow>
            <boxGeometry args={[6.2, 0.09, 2.8]} />
            <meshStandardMaterial color={walkTint} map={walkwayPavingPbr?.map} roughness={0.78} />
          </mesh>
        </group>

        {/* B. EAST CAR PARK CENTRAL PEDESTRIAN SPINE */}
        <group>
          <mesh position={[40.9, 0.018, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.09, 4.0]} />
            <meshStandardMaterial
              color={walkTint}
              map={walkwayPavingPbr?.map}
              bumpMap={walkwayPavingPbr?.bumpMap}
              bumpScale={0.018}
              roughness={0.76}
            />
          </mesh>
          {[
            { x: 45.3, w: 5.4 },
            { x: 60.8, w: 11.2 },
            { x: 77.7, w: 8.2 },
          ].map((isl, ii) => (
            <group key={`eped-${ii}`} position={[isl.x, 0, 0]}>
              <mesh position={[0, 0.025, 0]} receiveShadow>
                <boxGeometry args={[isl.w, 0.11, 3.4]} />
                <meshStandardMaterial
                  color={walkTint}
                  map={walkwayPavingPbr?.map}
                  bumpMap={walkwayPavingPbr?.bumpMap}
                  bumpScale={0.018}
                  roughness={0.76}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.084, 0]}>
                <planeGeometry args={[isl.w - 0.3, 0.45]} />
                <meshStandardMaterial color="#eab308" roughness={0.65} />
              </mesh>
              <WalkwayBollard position={[-isl.w / 2 + 0.35, 0.06, -1.45]} isDaylight={isDaylight} />
              <WalkwayBollard position={[-isl.w / 2 + 0.35, 0.06, 1.45]} isDaylight={isDaylight} />
              <WalkwayBollard position={[isl.w / 2 - 0.35, 0.06, -1.45]} isDaylight={isDaylight} />
              <WalkwayBollard position={[isl.w / 2 - 0.35, 0.06, 1.45]} isDaylight={isDaylight} />
            </group>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40.9, 0.066, 0]}>
            <planeGeometry args={[3.2, 0.45]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <mesh position={[91.8, 0.005, 0]} receiveShadow>
            <boxGeometry args={[3.2, 0.09, 4.2]} />
            <meshStandardMaterial color={walkTint} map={walkwayPavingPbr?.map} roughness={0.78} />
          </mesh>
        </group>

        {/* C. WEST PEDESTRIAN SPINE */}
        <group>
          <mesh position={[-81.8, 0.005, 0]} receiveShadow>
            <boxGeometry args={[3.2, 0.09, 4.2]} />
            <meshStandardMaterial color={walkTint} map={walkwayPavingPbr?.map} roughness={0.78} />
          </mesh>
          <mesh position={[-68.9, 0.02, 0]} receiveShadow>
            <boxGeometry args={[5.8, 0.1, 4.2]} />
            <meshStandardMaterial
              color={walkTint}
              map={walkwayPavingPbr?.map}
              bumpMap={walkwayPavingPbr?.bumpMap}
              bumpScale={0.018}
              roughness={0.76}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68.9, 0.074, 0]}>
            <planeGeometry args={[5.6, 0.45]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <WalkwayBollard position={[-66.3, 0.05, -1.8]} isDaylight={isDaylight} />
          <WalkwayBollard position={[-66.3, 0.05, 1.8]} isDaylight={isDaylight} />
          <WalkwayBollard position={[-71.4, 0.05, -1.8]} isDaylight={isDaylight} />
          <WalkwayBollard position={[-71.4, 0.05, 1.8]} isDaylight={isDaylight} />
        </group>

        {/* D. SW MOTO PARK WALKWAYS */}
        <group>
          <mesh position={[-35.0, 0.015, 56.0]} receiveShadow>
            <boxGeometry args={[4.4, 0.09, 6.4]} />
            <meshStandardMaterial
              color={walkTint}
              map={walkwayPavingPbr?.map}
              bumpMap={walkwayPavingPbr?.bumpMap}
              bumpScale={0.018}
              roughness={0.76}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-35.0, 0.064, 56.0]}>
            <planeGeometry args={[4.2, 0.45]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
          <WalkwayBollard position={[-36.9, 0.04, 53.3]} isDaylight={isDaylight} />
          <WalkwayBollard position={[-36.9, 0.04, 58.7]} isDaylight={isDaylight} />

          <mesh position={[-51.0, 0.015, 47.4]} receiveShadow>
            <boxGeometry args={[3.8, 0.09, 3.4]} />
            <meshStandardMaterial color={walkTint} map={walkwayPavingPbr?.map} roughness={0.76} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-51.0, 0.064, 47.4]}>
            <planeGeometry args={[0.45, 3.2]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>

          <mesh position={[-14.5, 0.01, 69.1]} receiveShadow>
            <boxGeometry args={[4.4, 0.08, 1.9]} />
            <meshStandardMaterial color={walkTint} map={walkwayPavingPbr?.map} roughness={0.76} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.5, 0.054, 68.7]}>
            <planeGeometry args={[0.45, 2.4]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>
        </group>

        {/* Kanstin Hitam-Putih Terpecah Presisi (0% Duplikasi!) */}
        <CurbStrip position={[-51.65, 0, 69.7]} length={12.7} curbTex={curbTexShort} />
        <CurbStrip position={[-27.25, 0, 69.7]} length={20.9} curbTex={curbTexMed} />
        <CurbStrip position={[37.9, 0, 69.7]} length={52.2} curbTex={curbTexLong} />
        <CurbStrip position={[-23.2, 0, -53.7]} length={39.6} curbTex={curbTexMed} />
        <CurbStrip position={[28.2, 0, -53.7]} length={49.6} curbTex={curbTexLong} />
        <CurbStrip position={[81.7, 0, -20.1]} length={35.8} rotY={Math.PI / 2} curbTex={curbTexMed} />
        <CurbStrip position={[81.7, 0, 28.1]} length={51.8} rotY={Math.PI / 2} curbTex={curbTexLong} />
        <CurbStrip position={[-71.7, 0, -34.6]} length={10.8} rotY={Math.PI / 2} curbTex={curbTexShort} />
        <CurbStrip position={[-71.7, 0, 42.35]} length={26.3} rotY={Math.PI / 2} curbTex={curbTexMed} />

        {/* Instanced Dashed Centerlines */}
        <InstancedRoadDashes dashes={ringRoadDashes} />

        {/* Lane Directional Arrows */}
        <RoadLaneArrow position={[-26.0, 0, 72.1]} rotY={-Math.PI / 2} />
        <RoadLaneArrow position={[22.0, 0, 75.9]} rotY={Math.PI / 2} />
        <RoadLaneArrow position={[84.1, 0, 20.0]} rotY={0} />
        <RoadLaneArrow position={[87.9, 0, -18.0]} rotY={Math.PI} />
        <RoadLaneArrow position={[-74.1, 0, 18.0]} rotY={Math.PI} />
        <RoadLaneArrow position={[18.0, 0, -56.1]} rotY={-Math.PI / 2} />

        {/* ZEBRA CROSSINGS PRESISI (0% Duplikasi!) */}
        <ZebraCrosswalk position={[0, 0, 80.5]} rotY={0} width={9.4} stripeLen={2.8} />
        <ZebraCrosswalk position={[-14.5, 0, 74.0]} rotY={Math.PI / 2} width={7.2} stripeLen={2.8} />
        <ZebraCrosswalk position={[0, 0, -58.0]} rotY={Math.PI / 2} width={7.2} stripeLen={3.2} />
        <ZebraCrosswalk position={[86.0, 0, 0]} rotY={0} width={7.4} stripeLen={3.0} />
        <ZebraCrosswalk position={[68.0, 0, 66.8]} rotY={0} width={6.8} stripeLen={2.6} />
        <ZebraCrosswalk position={[60.2, 0, -52.4]} rotY={0} width={7.2} stripeLen={2.4} />
        <ZebraCrosswalk position={[51.5, 0, 0]} rotY={0} width={6.2} stripeLen={3.0} />
        <ZebraCrosswalk position={[70.05, 0, 0]} rotY={0} width={6.2} stripeLen={3.0} />
        <ZebraCrosswalk position={[-76.0, 0, 0]} rotY={0} width={7.4} stripeLen={3.0} />
        <ZebraCrosswalk position={[-62.4, 0, 0]} rotY={0} width={5.2} stripeLen={2.8} />
        <ZebraCrosswalk position={[-41.5, 0, 69.0]} rotY={0} width={6.6} stripeLen={1.4} />
      </group>

      {/* ==================== 2. 48-BAY EAST CAR PARK (P1 — GATEHOUSE ARSITEKTURAL) ==================== */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60.8, -0.032, 0]} receiveShadow>
          <planeGeometry args={[39.6, 94.0]} />
          <meshStandardMaterial
            color={asphaltTint}
            map={carLotAsphaltPbr?.map}
            bumpMap={carLotAsphaltPbr?.bumpMap}
            bumpScale={0.03}
            roughnessMap={carLotAsphaltPbr?.roughnessMap}
            roughness={0.92}
          />
        </mesh>

        {/* P1 South Gatehouse di X = +68.0 (2.9m clear dari Garuda Food Hall!) & P1 North Gatehouse di X = +60.2 */}
        <ParkingGatehouseFacade
          position={[68.0, 0, 57.5]}
          rotY={0}
          spanW={8.2}
          canopyY={3.85}
          armLength={2.65}
          islandLen={4.2}
          isDaylight={isDaylight}
          curbTex={curbTexShort}
          oakTex={oakTex}
          signTex={p1GateSignTex}
          lightPoolTex={lightPoolTex}
          gateIdLeft="P1_SOUTH_OUT"
          gateIdRight="P1_SOUTH_IN"
        />
        <ParkingGatehouseFacade
          position={[60.2, 0, -46.2]}
          rotY={Math.PI}
          spanW={8.8}
          canopyY={3.85}
          armLength={2.95}
          islandLen={4.2}
          isDaylight={isDaylight}
          curbTex={curbTexShort}
          oakTex={oakTex}
          signTex={p1GateSignTex}
          lightPoolTex={lightPoolTex}
          gateIdLeft="P1_NORTH_OUT"
          gateIdRight="P1_NORTH_IN"
        />

        <SpeedBump position={[68.0, 0, 63.2]} width={7.0} tex={speedBumpTex} />
        <SpeedBump position={[60.2, 0, -49.8]} width={7.6} tex={speedBumpTex} />

        {/* 4 Slot Disabilitas Biru */}
        {disabledBayTex &&
          DISABLED_CAR_BAY_ZS.map((dz, di) => (
            <mesh
              key={`disbay-${di}`}
              rotation={[-Math.PI / 2, 0, Math.PI / 2]}
              position={[45.2, -0.014, dz]}
            >
              <planeGeometry args={[2.9, 4.7]} />
              <meshBasicMaterial map={disabledBayTex} />
            </mesh>
          ))}

        {/* White Parking Bay Lines */}
        {CAR_PARK_BAY_LINE_ZS.map((lz, li) => (
          <React.Fragment key={`pbln-${li}`}>
            {[45.2, 57.8, 63.8, 76.3].map((bx, bi) => (
              <mesh key={`pb-${bi}`} rotation={[-Math.PI / 2, 0, 0]} position={[bx, -0.015, lz]}>
                <planeGeometry args={[4.8, 0.1]} />
                <meshBasicMaterial color="#e2e8f0" />
              </mesh>
            ))}
          </React.Fragment>
        ))}

        <InstancedWheelStops />

        <HighMastParkingFloodlight position={[60.8, 0.16, -16.0]} isDaylight={isDaylight} lightPoolTex={lightPoolTex} />
        <HighMastParkingFloodlight position={[60.8, 0.16, 16.0]} isDaylight={isDaylight} lightPoolTex={lightPoolTex} />
      </group>

      {/* ==================== 3. 40-SPACE SW MOTORCYCLE PARK (P2 — GATEHOUSE KOMPAK) ==================== */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-51.0, -0.032, 56.0]} receiveShadow>
          <planeGeometry args={[28.0, 14.0]} />
          <meshStandardMaterial
            color={asphaltTint}
            map={smallRoadAsphaltPbr?.map}
            bumpMap={smallRoadAsphaltPbr?.bumpMap}
            bumpScale={0.03}
            roughness={0.92}
          />
        </mesh>

        <CurbStrip position={[-65.12, 0, 56.0]} length={14.2} rotY={Math.PI / 2} curbTex={curbTexMed} />
        <CurbStrip position={[-59.0, 0, 48.88]} length={12.0} curbTex={curbTexMed} />
        <CurbStrip position={[-43.0, 0, 48.88]} length={12.0} curbTex={curbTexMed} />
        <CurbStrip position={[-55.15, 0, 63.12]} length={19.8} curbTex={curbTexMed} />

        {/* P2 Motor Gatehouse Arsitektural Kompak */}
        <ParkingGatehouseFacade
          position={[-41.5, 0, 65.0]}
          rotY={0}
          spanW={7.8}
          canopyY={3.25}
          armLength={2.05}
          islandLen={3.2}
          isDaylight={isDaylight}
          curbTex={curbTexShort}
          oakTex={oakTex}
          signTex={p2GateSignTex}
          lightPoolTex={lightPoolTex}
          gateIdLeft="P2_MOTO_OUT"
          gateIdRight="P2_MOTO_IN"
        />
        <SpeedBump position={[-41.5, 0, 67.6]} width={6.8} tex={speedBumpTex} />

        {/* Curved Steel-Truss & Polycarbonate Canopy (25.0m x 7.6m, center X = -51.0) */}
        <group position={[-51.0, 0, 56.0]}>
          {/* Fix: Night Light Pool tepat di bawah kanopi motor P2 */}
          {!isDaylight && lightPoolTex && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
              <planeGeometry args={[26.5, 11.5]} />
              <meshBasicMaterial
                map={lightPoolTex}
                transparent
                opacity={0.58}
                depthWrite={false}
              />
            </mesh>
          )}

          {[-11.8, -5.9, 0, 5.9, 11.8].map((cx, ci) => (
            <React.Fragment key={`mcol-${ci}`}>
              <mesh position={[cx, 1.46, -3.5]} castShadow>
                <cylinderGeometry args={[0.08, 0.095, 3.0, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
              </mesh>
              <mesh position={[cx, 1.46, 3.5]} castShadow>
                <cylinderGeometry args={[0.08, 0.095, 3.0, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
              </mesh>
              {motoCanopyPanels.map((p, pi) => (
                <mesh
                  key={`mar-${pi}`}
                  position={[cx, p.yOff - 0.08, p.zOff]}
                  rotation={[p.tiltX, 0, 0]}
                >
                  <boxGeometry args={[0.11, 0.12, p.segW]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
                </mesh>
              ))}
            </React.Fragment>
          ))}

          {[-3.5, -1.75, 0, 1.75, 3.5].map((rz, ri) => {
            const t = rz / 7.6;
            const py = 2.95 + 0.42 * (1 - 4 * t * t) - 0.05;
            return (
              <mesh key={`mbeam-${ri}`} position={[0, py, rz]}>
                <boxGeometry args={[24.8, 0.09, 0.09]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
            );
          })}

          {[-1.75, 1.75].map((lz, li) => (
            <mesh key={`mled-${li}`} position={[0, 3.16, lz]}>
              <boxGeometry args={[23.4, 0.04, 0.12]} />
              <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
            </mesh>
          ))}

          {motoSignTex && (
            <>
              <mesh position={[0, 3.12, 3.92]}>
                <planeGeometry args={[5.4, 0.78]} />
                <meshBasicMaterial map={motoSignTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              <mesh position={[12.58, 3.12, 0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[4.6, 0.68]} />
                <meshBasicMaterial map={motoSignTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            </>
          )}

          {motoCanopyPanels.map((p, pi) => (
            <mesh
              key={`mpoly-${pi}`}
              position={[0, p.yOff, p.zOff]}
              rotation={[p.tiltX, 0, 0]}
              castShadow
            >
              <boxGeometry args={[25.0, 0.045, p.segW]} />
              <meshStandardMaterial
                color="#e2e8f0"
                transparent
                opacity={0.56}
                roughness={0.2}
                metalness={0.18}
              />
            </mesh>
          ))}
        </group>

        {Array.from({ length: 21 }, (_, i) => -62.79 + i * 1.18).map((mx, mi) => (
          <React.Fragment key={`mline-${mi}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.015, 53.4]}>
              <planeGeometry args={[0.06, 1.85]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.015, 58.6]}>
              <planeGeometry args={[0.06, 1.85]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* ==================== 4. WEST TEAM BUS DROP-OFF BAY + DUAL GATEHOUSE FACADES ==================== */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-59.25, -0.032, 0]} receiveShadow>
          <planeGeometry args={[13.5, 53.0]} />
          <meshStandardMaterial
            color={asphaltTint}
            map={smallRoadAsphaltPbr?.map}
            bumpMap={smallRoadAsphaltPbr?.bumpMap}
            bumpScale={0.03}
            roughness={0.92}
          />
        </mesh>

        {[-16.8, 16.8].map((bz, bi) => (
          <mesh key={`busmark-h-${bi}`} rotation={[-Math.PI / 2, 0, 0]} position={[-56.5, -0.014, bz]}>
            <planeGeometry args={[4.4, 0.16]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-58.7, -0.014, 0]}>
          <planeGeometry args={[0.16, 33.6]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>

        <BusGatehouseFacade
          centerX={-68.2}
          centerZ={-23.0}
          side="north"
          isDaylight={isDaylight}
          curbTex={curbTexShort}
          oakTex={oakTex}
          signTex={busInSignTex}
          lightPoolTex={lightPoolTex}
        />
        <BusGatehouseFacade
          centerX={-68.2}
          centerZ={23.0}
          side="south"
          isDaylight={isDaylight}
          curbTex={curbTexShort}
          oakTex={oakTex}
          signTex={busOutSignTex}
          lightPoolTex={lightPoolTex}
        />

        <SpeedBump position={[-70.6, 0, -23.0]} rotY={Math.PI / 2} width={6.4} tex={speedBumpTex} />
        <SpeedBump position={[-70.6, 0, 23.0]} rotY={Math.PI / 2} width={6.4} tex={speedBumpTex} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-53.2, -0.018, 0]} receiveShadow>
          <planeGeometry args={[1.6, 8.2]} />
          <meshStandardMaterial
            color={isDaylight ? "#e2ddd4" : "#8b929e"}
            map={plazaPavingPbr?.map}
            roughness={0.76}
          />
        </mesh>
      </group>
    </group>
  );
}