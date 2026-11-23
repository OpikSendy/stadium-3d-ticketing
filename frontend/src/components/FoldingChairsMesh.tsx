"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import type { BlockSummary, SeatItem } from "@/lib/api";
import { createContactShadowTexture } from "./ArenaTextures";
import { buildSculptedChairGeometries, SculptedChairGeometries } from "./SculptedChairGeometry";

const COLOR_FREE = new THREE.Color("#1d4ed8");
const COLOR_FREE_HOVER = new THREE.Color("#2563eb");
const COLOR_HELD = new THREE.Color("#d97706");
const COLOR_SOLD = new THREE.Color("#64748b");
const COLOR_SELECTED_HEX = "#ea580c";
const COLOR_FREE_HEX = "#1d4ed8";
const COLOR_SOLD_HEX = "#64748b";
const COLOR_HELD_HEX = "#d97706";
const COLOR_STEEL = new THREE.Color("#1f2937");
const COLOR_SILVER_HINGE = new THREE.Color("#cbd5e1");
const COLOR_ARMREST = new THREE.Color("#18181b");

const CUSHION_FOLDED_ANGLE = -1.28;
const CUSHION_OPEN_ANGLE = 0.04;
const HINGE_Y = -0.008;
const HINGE_Z = -0.112;
const DRAG_CLICK_THRESHOLD_PX = 6;

export interface HoveredSeatInfo {
  seat: SeatItem;
  x: number;
  y: number;
}

export function getSeatFacingYaw(standCode: string): number {
  if (standCode === "EAST") return -Math.PI / 2;
  if (standCode === "WEST") return Math.PI / 2;
  if (standCode === "NORTH") return 0;
  return Math.PI;
}

function getSeatColorHex(seat: SeatItem, isSelected: boolean): string {
  if (isSelected) return COLOR_SELECTED_HEX;
  if (seat.status === "SOLD") return COLOR_SOLD_HEX;
  if (seat.status === "HELD" && !seat.heldByMe) return COLOR_HELD_HEX;
  return COLOR_FREE_HEX;
}

/**
 * Kursi lipat 3D individual beranimasi dua arah:
 * - mode="open"  : dudukan turun mulus dari -73.5° -> 0° (saat dipilih)
 * - mode="close" : dudukan naik mulus dari 0° -> -73.5° (saat ditinggalkan/dilepas)
 */
function AnimatedSculptedChair({
  seat,
  yaw,
  geoms,
  shadowTex,
  mode,
  hideBackrest,
  onFinishedClose,
  onPointerDown,
  onClick,
  onPointerMove,
  onPointerOut,
}: {
  seat: SeatItem;
  yaw: number;
  geoms: SculptedChairGeometries;
  shadowTex: THREE.CanvasTexture | null;
  mode: "open" | "close";
  hideBackrest: boolean;
  onFinishedClose?: (seatId: string) => void;
  onPointerDown?: (e: ThreeEvent<PointerEvent>) => void;
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  onPointerMove?: (e: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: () => void;
}) {
  const cushionPivotRef = useRef<THREE.Group>(null);
  const angleRef = useRef<number>(
    mode === "open" ? (hideBackrest ? CUSHION_OPEN_ANGLE : CUSHION_FOLDED_ANGLE) : CUSHION_OPEN_ANGLE,
  );
  const completedRef = useRef<boolean>(false);

  const targetAngle = mode === "open" ? CUSHION_OPEN_ANGLE : CUSHION_FOLDED_ANGLE;
  const colorHex = getSeatColorHex(seat, mode === "open");

  useEffect(() => {
    completedRef.current = false;
    if (mode === "open" && hideBackrest) {
      angleRef.current = CUSHION_OPEN_ANGLE;
      if (cushionPivotRef.current) {
        cushionPivotRef.current.rotation.x = CUSHION_OPEN_ANGLE;
      }
    }
  }, [mode, hideBackrest]);

  useFrame((_, delta) => {
    const pivot = cushionPivotRef.current;
    if (!pivot) return;
    const diff = targetAngle - angleRef.current;
    if (Math.abs(diff) > 0.008) {
      const stiffness = mode === "open" ? 10.5 : 11.5;
      angleRef.current += diff * Math.min(1, delta * stiffness);
      pivot.rotation.x = angleRef.current;
    } else {
      if (pivot.rotation.x !== targetAngle) {
        angleRef.current = targetAngle;
        pivot.rotation.x = targetAngle;
      }
      if (mode === "close" && !completedRef.current && onFinishedClose) {
        completedRef.current = true;
        onFinishedClose(seat.id);
      }
    }
  });

  return (
    <group
      position={[seat.posX, seat.posY, seat.posZ]}
      rotation={[0, yaw, 0]}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerOut={onPointerOut}
    >
      {shadowTex && (
        <mesh geometry={geoms.shadowPlane}>
          <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
        </mesh>
      )}

      <mesh geometry={geoms.frame} castShadow receiveShadow>
        <meshStandardMaterial color="#1f2937" metalness={0.72} roughness={0.32} />
      </mesh>

      <mesh geometry={geoms.hinges} castShadow>
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.26} />
      </mesh>

      <mesh geometry={geoms.armrests} castShadow>
        <meshStandardMaterial color="#18181b" roughness={0.6} metalness={0.16} />
      </mesh>

      {/* Di mode POV, hanya sandaran belakang kursi yang sedang diduduki (povSeatId) yang disembunyikan */}
      {!hideBackrest && (
        <mesh
          geometry={geoms.backrest}
          position={[0, 0.305, -0.195]}
          rotation={[-0.17, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={colorHex}
            roughness={0.34}
            metalness={0.04}
            clearcoat={0.22}
            clearcoatRoughness={0.28}
          />
        </mesh>
      )}

      <group ref={cushionPivotRef} position={[0, HINGE_Y, HINGE_Z]}>
        <mesh geometry={geoms.cushion} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={colorHex}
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
  selectedSeats,
  povSeatId = null,
  isPovMode = false,
  onSelectSeat,
  onHoverSeat,
}: {
  seats: SeatItem[];
  blocks: BlockSummary[];
  selectedSeats: SeatItem[];
  povSeatId?: string | null;
  isPovMode?: boolean;
  onSelectSeat?: (seat: SeatItem) => void;
  onHoverSeat?: (info: HoveredSeatInfo | null) => void;
}) {
  const frameRef = useRef<THREE.InstancedMesh>(null);
  const hingesRef = useRef<THREE.InstancedMesh>(null);
  const armrestsRef = useRef<THREE.InstancedMesh>(null);
  const backrestRef = useRef<THREE.InstancedMesh>(null);
  const cushionRef = useRef<THREE.InstancedMesh>(null);
  const shadowRef = useRef<THREE.InstancedMesh>(null);

  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const [closingSeats, setClosingSeats] = useState<Record<string, SeatItem>>({});
  const prevSelectedMapRef = useRef<Map<string, SeatItem>>(new Map());
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const geoms = useMemo(() => buildSculptedChairGeometries(), []);
  const shadowTex = useMemo(
    () => (typeof document !== "undefined" ? createContactShadowTexture() : null),
    [],
  );

  useEffect(() => {
    return () => {
      geoms.dispose();
      shadowTex?.dispose();
    };
  }, [geoms, shadowTex]);

  const blockStandMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const b of blocks) m.set(b.id, b.standCode);
    return m;
  }, [blocks]);

  const seatById = useMemo(() => {
    const m = new Map<string, SeatItem>();
    for (const s of seats) m.set(s.id, s);
    return m;
  }, [seats]);

  const selectedIds = useMemo(() => new Set(selectedSeats.map((s) => s.id)), [selectedSeats]);

  // Deteksi kursi yang baru ditinggalkan -> masukkan ke pool closingSeats agar beranimasi menutup 0° -> -73.5°
  useEffect(() => {
    const prevMap = prevSelectedMapRef.current;
    const newlyClosed: SeatItem[] = [];
    for (const [id, prevSeat] of prevMap.entries()) {
      if (!selectedIds.has(id)) {
        newlyClosed.push(seatById.get(id) || prevSeat);
      }
    }

    if (newlyClosed.length > 0 || Object.keys(closingSeats).some((id) => selectedIds.has(id))) {
      setClosingSeats((curr) => {
        const next = { ...curr };
        for (const id of selectedIds) {
          delete next[id];
        }
        for (const s of newlyClosed) {
          next[s.id] = s;
        }
        return next;
      });
    }

    const nextPrev = new Map<string, SeatItem>();
    for (const s of selectedSeats) nextPrev.set(s.id, s);
    prevSelectedMapRef.current = nextPrev;
  }, [selectedSeats, selectedIds, seatById]);

  const handleFinishedClose = useCallback((seatId: string) => {
    setClosingSeats((curr) => {
      if (!curr[seatId]) return curr;
      const next = { ...curr };
      delete next[seatId];
      return next;
    });
  }, []);

  const closingSeatList = useMemo(() => Object.values(closingSeats), [closingSeats]);
  const closingIds = useMemo(() => new Set(Object.keys(closingSeats)), [closingSeats]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const hingeOffset = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const frame = frameRef.current;
    const hinges = hingesRef.current;
    const arms = armrestsRef.current;
    const back = backrestRef.current;
    const cush = cushionRef.current;
    const shad = shadowRef.current;
    if (!frame || !hinges || !arms || !back || !cush || !shad || !seats.length) return;

    seats.forEach((seat, idx) => {
      const stand = blockStandMap.get(seat.blockId) || "EAST";
      const yaw = getSeatFacingYaw(stand);
      const isAnimated = selectedIds.has(seat.id) || closingIds.has(seat.id);

      // Kursi yang sedang terbuka atau sedang beranimasi menutup dirender oleh <AnimatedSculptedChair />
      if (isAnimated) {
        dummy.position.set(0, -100, 0);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.0001, 0.0001, 0.0001);
        dummy.updateMatrix();
        frame.setMatrixAt(idx, dummy.matrix);
        hinges.setMatrixAt(idx, dummy.matrix);
        arms.setMatrixAt(idx, dummy.matrix);
        back.setMatrixAt(idx, dummy.matrix);
        cush.setMatrixAt(idx, dummy.matrix);
        shad.setMatrixAt(idx, dummy.matrix);
        return;
      }

      dummy.scale.set(1, 1, 1);

      let seatColor = COLOR_FREE;
      if (seat.status === "SOLD") {
        seatColor = COLOR_SOLD;
      } else if (seat.status === "HELD" && !seat.heldByMe) {
        seatColor = COLOR_HELD;
      } else if (hoveredSeatId === seat.id) {
        seatColor = COLOR_FREE_HOVER;
      }

      dummy.position.set(seat.posX, seat.posY, seat.posZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      frame.setMatrixAt(idx, dummy.matrix);
      frame.setColorAt(idx, COLOR_STEEL);

      hinges.setMatrixAt(idx, dummy.matrix);
      hinges.setColorAt(idx, COLOR_SILVER_HINGE);

      arms.setMatrixAt(idx, dummy.matrix);
      arms.setColorAt(idx, COLOR_ARMREST);

      shad.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(seat.posX, seat.posY, seat.posZ);
      dummy.rotation.set(0, yaw, 0);
      dummy.translateY(0.305);
      dummy.translateZ(-0.195);
      dummy.rotateX(-0.17);
      dummy.updateMatrix();
      back.setMatrixAt(idx, dummy.matrix);
      back.setColorAt(idx, seatColor);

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

    // Wajib hitung ulang boundingSphere & boundingBox pasca setMatrixAt agar raycast & frustum tidak pernah basi saat zoom/refresh
    for (const m of [frame, hinges, arms, back, cush, shad]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingBox();
      m.computeBoundingSphere();
    }
  }, [seats, selectedIds, closingIds, hoveredSeatId, blockStandMap, dummy, hingeOffset]);

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const isValidClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    const down = pointerDownPosRef.current;
    if (!down) return true;
    return Math.hypot(e.clientX - down.x, e.clientY - down.y) <= DRAG_CLICK_THRESHOLD_PX;
  }, []);

  function handleInstancedClick(e: ThreeEvent<MouseEvent>) {
    if (!onSelectSeat || !isValidClick(e)) return;
    e.stopPropagation();
    if (typeof e.instanceId !== "number") return;
    const seat = seats[e.instanceId];
    if (seat) onSelectSeat(seat);
  }

  function handleInstancedPointerMove(e: ThreeEvent<PointerEvent>) {
    if (typeof e.instanceId !== "number") return;
    e.stopPropagation();
    const seat = seats[e.instanceId];
    if (!seat) return;
    document.body.style.cursor = seat.status === "SOLD" || (seat.status === "HELD" && !seat.heldByMe) ? "not-allowed" : "pointer";
    if (hoveredSeatId !== seat.id) {
      setHoveredSeatId(seat.id);
    }
    onHoverSeat?.({ seat, x: e.clientX, y: e.clientY });
  }

  function handlePointerOut() {
    document.body.style.cursor = "auto";
    setHoveredSeatId(null);
    onHoverSeat?.(null);
  }

  if (!seats.length) return null;

  return (
    <group>
      {/* frustumCulled={false} mencegah seluruh 576 kursi hilang saat zoom-in ketika origin (0,0,0) keluar layar */}
      <instancedMesh
        ref={shadowRef}
        args={[geoms.shadowPlane, undefined, seats.length]}
        frustumCulled={false}
      >
        <meshBasicMaterial map={shadowTex || undefined} transparent depthWrite={false} />
      </instancedMesh>

      <instancedMesh
        ref={frameRef}
        args={[geoms.frame, undefined, seats.length]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onClick={handleInstancedClick}
        onPointerMove={handleInstancedPointerMove}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.34} metalness={0.72} />
      </instancedMesh>

      <instancedMesh
        ref={hingesRef}
        args={[geoms.hinges, undefined, seats.length]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onClick={handleInstancedClick}
        onPointerMove={handleInstancedPointerMove}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.26} metalness={0.82} />
      </instancedMesh>

      <instancedMesh
        ref={armrestsRef}
        args={[geoms.armrests, undefined, seats.length]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onClick={handleInstancedClick}
        onPointerMove={handleInstancedPointerMove}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.6} metalness={0.16} />
      </instancedMesh>

      <instancedMesh
        ref={backrestRef}
        args={[geoms.backrest, undefined, seats.length]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onClick={handleInstancedClick}
        onPointerMove={handleInstancedPointerMove}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.34} metalness={0.07} />
      </instancedMesh>

      <instancedMesh
        ref={cushionRef}
        args={[geoms.cushion, undefined, seats.length]}
        frustumCulled={false}
        onPointerDown={handlePointerDown}
        onClick={handleInstancedClick}
        onPointerMove={handleInstancedPointerMove}
        onPointerOut={handlePointerOut}
      >
        <meshStandardMaterial roughness={0.35} metalness={0.07} />
      </instancedMesh>

      {/* Kursi Terpilih (1-4 Kursi Grup): beranimasi buka -73.5° -> 0° */}
      {selectedSeats.map((seat) => {
        const standCode = blockStandMap.get(seat.blockId) || "EAST";
        const yaw = getSeatFacingYaw(standCode);
        return (
          <AnimatedSculptedChair
            key={`open-${seat.id}`}
            seat={seat}
            yaw={yaw}
            geoms={geoms}
            shadowTex={shadowTex}
            mode="open"
            hideBackrest={Boolean(isPovMode && povSeatId === seat.id)}
            onPointerDown={handlePointerDown}
            onClick={(e) => {
              if (!onSelectSeat || !isValidClick(e)) return;
              e.stopPropagation();
              onSelectSeat(seat);
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
              onHoverSeat?.({ seat, x: e.clientX, y: e.clientY });
            }}
            onPointerOut={handlePointerOut}
          />
        );
      })}

      {/* Kursi Ditinggalkan/Dilepas: beranimasi tutup halus 0° -> -73.5° */}
      {closingSeatList.map((seat) => {
        const standCode = blockStandMap.get(seat.blockId) || "EAST";
        const yaw = getSeatFacingYaw(standCode);
        return (
          <AnimatedSculptedChair
            key={`close-${seat.id}`}
            seat={seat}
            yaw={yaw}
            geoms={geoms}
            shadowTex={shadowTex}
            mode="close"
            hideBackrest={false}
            onFinishedClose={handleFinishedClose}
          />
        );
      })}
    </group>
  );
}
