"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import type { BlockSummary, SeatItem } from "@/lib/api";
import { buildSculptedChairGeometries, SculptedChairGeometries } from "./SculptedChairGeometry";

const COLOR_FREE = new THREE.Color("#1d4ed8");
const COLOR_HELD = new THREE.Color("#d97706");
const COLOR_SOLD = new THREE.Color("#64748b");
const COLOR_SELECTED = "#ea580c";
const COLOR_STEEL = new THREE.Color("#1e293b");
const COLOR_ARMREST = new THREE.Color("#18181b");

// Dudukan kosong terlipat naik 73.5° terhadap engsel belakang; kursi terpilih terbuka datar ~0°
const CUSHION_FOLDED_ANGLE = -1.28;
const CUSHION_OPEN_ANGLE = 0.04;
const HINGE_Y = -0.008;
const HINGE_Z = -0.112;

export function getSeatFacingYaw(standCode: string): number {
  if (standCode === "EAST") return -Math.PI / 2;
  if (standCode === "WEST") return Math.PI / 2;
  if (standCode === "NORTH") return 0;
  return Math.PI;
}

function SelectedSculptedChair({
  seat,
  yaw,
  geoms,
  isPovMode,
}: {
  seat: SeatItem;
  yaw: number;
  geoms: SculptedChairGeometries;
  isPovMode: boolean;
}) {
  const cushionPivotRef = useRef<THREE.Group>(null);
  const currentAngleRef = useRef<number>(CUSHION_FOLDED_ANGLE);

  // Setiap kali berpindah kursi, mulai dari posisi terlipat naik lalu animasikan mulus terbuka datar
  useEffect(() => {
    currentAngleRef.current = isPovMode ? CUSHION_OPEN_ANGLE : CUSHION_FOLDED_ANGLE;
    if (cushionPivotRef.current) {
      cushionPivotRef.current.rotation.x = currentAngleRef.current;
    }
  }, [seat.id, isPovMode]);

  useFrame((_, delta) => {
    const pivot = cushionPivotRef.current;
    if (!pivot) return;
    const diff = CUSHION_OPEN_ANGLE - currentAngleRef.current;
    if (Math.abs(diff) > 0.002) {
      currentAngleRef.current += diff * Math.min(1, delta * 9.5);
      pivot.rotation.x = currentAngleRef.current;
    } else if (pivot.rotation.x !== CUSHION_OPEN_ANGLE) {
      currentAngleRef.current = CUSHION_OPEN_ANGLE;
      pivot.rotation.x = CUSHION_OPEN_ANGLE;
    }
  });

  return (
    <group position={[seat.posX, seat.posY, seat.posZ]} rotation={[0, yaw, 0]}>
      {/* Rangka pipa baja melengkung & poros engsel */}
      <mesh geometry={geoms.frame} castShadow receiveShadow>
        <meshStandardMaterial color="#1f2937" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Armrest kiri & kanan tetap tampil utuh saat duduk di mode POV */}
      <mesh geometry={geoms.armrests} castShadow>
        <meshStandardMaterial color="#18181b" roughness={0.62} metalness={0.18} />
      </mesh>

      {/* Sandaran punggung: hanya disembunyikan di belakang kepala saat kamera duduk di kursi (POV) */}
      {!isPovMode && (
        <mesh
          geometry={geoms.backrest}
          position={[0, 0.305, -0.195]}
          rotation={[-0.17, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={COLOR_SELECTED}
            roughness={0.34}
            metalness={0.04}
            clearcoat={0.22}
            clearcoatRoughness={0.28}
          />
        </mesh>
      )}

      {/* Dudukan waterfall-edge oranye yang beranimasi terbuka datar 0° & tetap terlihat saat POV */}
      <group ref={cushionPivotRef} position={[0, HINGE_Y, HINGE_Z]}>
        <mesh geometry={geoms.cushion} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={COLOR_SELECTED}
            roughness={0.34}
            metalness={0.04}
            clearcoat={0.2}
            clearcoatRoughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}

export function FoldingChairsMesh({
  seats,
  blocks,
  selectedSeat,
  isPovMode = false,
  onSelectSeat,
}: {
  seats: SeatItem[];
  blocks: BlockSummary[];
  selectedSeat: SeatItem | null;
  isPovMode?: boolean;
  onSelectSeat?: (seat: SeatItem) => void;
}) {
  const frameRef = useRef<THREE.InstancedMesh>(null);
  const armrestsRef = useRef<THREE.InstancedMesh>(null);
  const backrestRef = useRef<THREE.InstancedMesh>(null);
  const cushionRef = useRef<THREE.InstancedMesh>(null);

  const geoms = useMemo(() => buildSculptedChairGeometries(), []);

  useEffect(() => {
    return () => {
      geoms.dispose();
    };
  }, [geoms]);

  const blockStandMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const b of blocks) m.set(b.id, b.standCode);
    return m;
  }, [blocks]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const hingeOffset = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const frame = frameRef.current;
    const arms = armrestsRef.current;
    const back = backrestRef.current;
    const cush = cushionRef.current;
    if (!frame || !arms || !back || !cush || !seats.length) return;

    seats.forEach((seat, idx) => {
      const stand = blockStandMap.get(seat.blockId) || "EAST";
      const yaw = getSeatFacingYaw(stand);
      const isSelected = Boolean(selectedSeat && selectedSeat.id === seat.id);

      // Kursi yang sedang dipilih dirender oleh <SelectedSculptedChair /> agar dudukannya bisa beranimasi turun mulus
      if (isSelected) {
        dummy.position.set(0, -100, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
        dummy.updateMatrix();
        frame.setMatrixAt(idx, dummy.matrix);
        arms.setMatrixAt(idx, dummy.matrix);
        back.setMatrixAt(idx, dummy.matrix);
        cush.setMatrixAt(idx, dummy.matrix);
        return;
      }

      dummy.scale.set(1, 1, 1);

      let seatColor = COLOR_FREE;
      if (seat.status === "SOLD") {
        seatColor = COLOR_SOLD;
      } else if (seat.status === "HELD") {
        seatColor = COLOR_HELD;
      }

      // 1. Rangka pipa baja A-frame & engsel
      dummy.position.set(seat.posX, seat.posY, seat.posZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      frame.setMatrixAt(idx, dummy.matrix);
      frame.setColorAt(idx, COLOR_STEEL);

      // 2. Armrest melengkung kiri-kanan
      arms.setMatrixAt(idx, dummy.matrix);
      arms.setColorAt(idx, COLOR_ARMREST);

      // 3. Sandaran punggung sculpted miring ergonomis -10°
      dummy.position.set(seat.posX, seat.posY, seat.posZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.translateY(0.305);
      dummy.translateZ(-0.195);
      dummy.rotateX(-0.17);
      dummy.updateMatrix();
      back.setMatrixAt(idx, dummy.matrix);
      back.setColorAt(idx, seatColor);

      // 4. Dudukan lipat waterfall-edge terlipat naik 73.5° di poros engsel
      hingeOffset.set(0, HINGE_Y, HINGE_Z).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
      dummy.position.set(
        seat.posX + hingeOffset.x,
        seat.posY + hingeOffset.y,
        seat.posZ + hingeOffset.z,
      );
      dummy.rotation.set(0, yaw, 0);
      dummy.rotateX(CUSHION_FOLDED_ANGLE);
      dummy.updateMatrix();
      cush.setMatrixAt(idx, dummy.matrix);
      cush.setColorAt(idx, seatColor);
    });

    for (const m of [frame, arms, back, cush]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [seats, selectedSeat, blockStandMap, dummy, hingeOffset]);

  function handleClick(e: ThreeEvent<MouseEvent>) {
    if (!onSelectSeat) return;
    e.stopPropagation();
    if (typeof e.instanceId !== "number") return;
    const seat = seats[e.instanceId];
    if (seat) onSelectSeat(seat);
  }

  function handlePointerOver(e: ThreeEvent<PointerEvent>) {
    if (!onSelectSeat) return;
    e.stopPropagation();
    document.body.style.cursor = "pointer";
  }

  function handlePointerOut() {
    document.body.style.cursor = "auto";
  }

  if (!seats.length) return null;

  const selectedStandCode = selectedSeat ? blockStandMap.get(selectedSeat.blockId) || "EAST" : "EAST";
  const selectedYaw = getSeatFacingYaw(selectedStandCode);

  return (
    <group>
      <instancedMesh
        ref={frameRef}
        args={[geoms.frame, undefined, seats.length]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.34} metalness={0.68} />
      </instancedMesh>

      <instancedMesh
        ref={armrestsRef}
        args={[geoms.armrests, undefined, seats.length]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.62} metalness={0.18} />
      </instancedMesh>

      <instancedMesh
        ref={backrestRef}
        args={[geoms.backrest, undefined, seats.length]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.34} metalness={0.08} />
      </instancedMesh>

      <instancedMesh
        ref={cushionRef}
        args={[geoms.cushion, undefined, seats.length]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.35} metalness={0.08} />
      </instancedMesh>

      {selectedSeat && (
        <SelectedSculptedChair
          seat={selectedSeat}
          yaw={selectedYaw}
          geoms={geoms}
          isPovMode={isPovMode}
        />
      )}
    </group>
  );
}
