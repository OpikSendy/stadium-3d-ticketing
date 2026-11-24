"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { BlockSummary, SeatItem } from "@/lib/api";
import { IndoorArenaMesh } from "./IndoorArenaMesh";
import { ArenaCorridorsMesh } from "./ArenaCorridorsMesh";
import { ArenaBackOfHouseMesh } from "./ArenaBackOfHouseMesh";
import { FoldingChairsMesh, HoveredSeatInfo, getSeatFacingYaw } from "./FoldingChairsMesh";
import {
  ArenaZoneId,
  CameraTelemetry,
  ZONE_CAMERA_PRESETS,
  clampCameraToSolidArena,
} from "./ArenaCollisionBounds";

export type StageMode = "OVERVIEW" | "STAND" | "BLOCK" | "POV";

interface StadiumSceneProps {
  seats: SeatItem[];
  blocks: BlockSummary[];
  stageMode: StageMode;
  activeZone?: ArenaZoneId;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  selectedSeats: SeatItem[];
  povSeat: SeatItem | null;
  cameraSnapTick?: number;
  isDaylight: boolean;
  scoreboard: {
    competition: string;
    homeCode: string;
    awayCode: string;
  };
  onSelectSeat: (seat: SeatItem) => void;
  onHoverSeat?: (info: HoveredSeatInfo | null) => void;
  cameraTelemetryRef?: React.MutableRefObject<CameraTelemetry>;
  children?: React.ReactNode;
}

function ArenaLightingAndIBL({
  isDaylight,
  isCutawayOverview,
}: {
  isDaylight: boolean;
  isCutawayOverview: boolean;
}) {
  return (
    <>
      <color
        attach="background"
        args={[isDaylight ? (isCutawayOverview ? "#e8edf4" : "#cbd5e1") : "#0b1120"]}
      />
      {!isDaylight && <fog attach="fog" args={["#0b1120", 62, 130]} />}

      <ambientLight intensity={isDaylight ? (isCutawayOverview ? 0.56 : 0.44) : 0.24} />
      <hemisphereLight
        args={[
          isDaylight ? "#f8fafc" : "#94a3b8",
          isDaylight ? "#334155" : "#090d16",
          isDaylight ? 0.74 : 0.36,
        ]}
      />

      <directionalLight
        position={[12, 26, 14]}
        intensity={isDaylight ? 1.48 : 0.92}
        color={isDaylight ? "#ffffff" : "#e2e8f0"}
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />

      <pointLight position={[0, 14.2, -12]} intensity={isDaylight ? 115 : 150} distance={54} color="#f8fafc" />
      <pointLight position={[0, 14.2, 12]} intensity={isDaylight ? 115 : 150} distance={54} color="#f8fafc" />

      <Environment resolution={64} frames={1}>
        {[-14, 0, 14].map((zOff) => (
          <React.Fragment key={`lf-${zOff}`}>
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.4 : 2.2}
              color="#ffffff"
              position={[-7, 15.0, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[5.0, 2.4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.4 : 2.2}
              color="#ffffff"
              position={[7, 15.0, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[5.0, 2.4, 1]}
            />
          </React.Fragment>
        ))}
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.2 : 0.4}
          color="#e2e8f0"
          position={[22.5, 11, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[42, 3.6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.2 : 0.4}
          color="#e2e8f0"
          position={[-22.5, 11, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[42, 3.6, 1]}
        />
      </Environment>
    </>
  );
}

function SpatialCameraRig({
  stageMode,
  activeZone,
  selectedStand,
  selectedBlock,
  povSeat,
  cameraSnapTick = 0,
  cameraTelemetryRef,
}: {
  stageMode: StageMode;
  activeZone: ArenaZoneId;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  povSeat: SeatItem | null;
  cameraSnapTick?: number;
  cameraTelemetryRef?: React.MutableRefObject<CameraTelemetry>;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);

  const desiredPos = useRef(new THREE.Vector3(3.8, 12.2, 29.8));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.6, -4.2));
  const desiredFov = useRef(56);
  const transitioning = useRef(false);
  const dirVec = useRef(new THREE.Vector3());

  const povEyePos = useRef(new THREE.Vector3(16.2, 3.1, -5.28));
  const baseAzimuth = useRef(-Math.PI / 2);
  const baseElevation = useRef(-0.18);
  const yawOffset = useRef(0);
  const pitchOffset = useRef(0);
  const isDraggingPov = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const prevStageRef = useRef<StageMode | null>(null);
  const prevBlockIdRef = useRef<string | null>(null);
  const prevZoneRef = useRef<ArenaZoneId>(activeZone);
  const prevSnapTickRef = useRef<number>(0);

  const zonePreset = ZONE_CAMERA_PRESETS[activeZone];
  const isPov = activeZone === "MAIN_ARENA" && stageMode === "POV";

  useEffect(() => {
    const prevStage = prevStageRef.current;
    const prevBlockId = prevBlockIdRef.current;
    const prevZone = prevZoneRef.current;
    const zoneChanged = prevZone !== activeZone;
    const shouldInstantSnap = cameraSnapTick !== prevSnapTickRef.current || zoneChanged;

    prevStageRef.current = stageMode;
    prevBlockIdRef.current = selectedBlock?.id || null;
    prevZoneRef.current = activeZone;
    prevSnapTickRef.current = cameraSnapTick;

    const applyInstantSnapIfNeeded = (pos: THREE.Vector3, target?: THREE.Vector3, fov?: number) => {
      if (!shouldInstantSnap) return;
      camera.position.copy(pos);
      if (typeof fov === "number") {
        const persp = camera as THREE.PerspectiveCamera;
        persp.fov = fov;
        persp.updateProjectionMatrix();
      }
      if (target && controlsRef.current) {
        controlsRef.current.target.copy(target);
        controlsRef.current.update();
      } else if (target) {
        camera.lookAt(target);
      }
      transitioning.current = false;
    };

    // Jika sedang mengeksplorasi properti eksklusif (Lorong Pemain / Locker / Shower & Sauna)
    if (activeZone !== "MAIN_ARENA") {
      const preset = ZONE_CAMERA_PRESETS[activeZone];
      desiredPos.current.set(...preset.position);
      desiredTarget.current.set(...preset.target);
      desiredFov.current = preset.fov;
      transitioning.current = !zoneChanged;
      applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, preset.fov);
      return;
    }

    if (stageMode === "POV" && povSeat) {
      const stand = selectedBlock?.standCode || "EAST";
      const facingYaw = getSeatFacingYaw(stand);
      const fwdX = Math.sin(facingYaw);
      const fwdZ = Math.cos(facingYaw);

      const backOffset = -0.165;
      povEyePos.current.set(
        povSeat.posX + fwdX * backOffset,
        povSeat.posY + 0.53,
        povSeat.posZ + fwdZ * backOffset,
      );

      baseAzimuth.current = facingYaw;
      baseElevation.current = -0.19 - (povSeat.rowNo - 1) * 0.018;
      yawOffset.current = 0;
      pitchOffset.current = 0;
      desiredFov.current = 72;
      transitioning.current = true;
      applyInstantSnapIfNeeded(povEyePos.current, undefined, 72);
      return;
    }

    // Tetap stabil saat user klik beberapa kursi di blok yang sama pada tahap BLOCK
    if (
      !shouldInstantSnap &&
      stageMode === "BLOCK" &&
      prevStage === "BLOCK" &&
      selectedBlock &&
      prevBlockId === selectedBlock.id
    ) {
      return;
    }

    if (stageMode === "BLOCK" && selectedBlock) {
      const yaw = getSeatFacingYaw(selectedBlock.standCode);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      desiredPos.current.set(
        selectedBlock.centerX + fwdX * 6.8 + rightX * 2.5,
        selectedBlock.centerY + 1.55,
        selectedBlock.centerZ + fwdZ * 6.8 + rightZ * 2.5,
      );
      desiredTarget.current.set(
        selectedBlock.centerX,
        selectedBlock.centerY - 0.1,
        selectedBlock.centerZ,
      );
      clampCameraToSolidArena(desiredPos.current, desiredTarget.current, "MAIN_ARENA", false);
      desiredFov.current = 46;
      transitioning.current = true;
      applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, 46);
      return;
    }

    if (stageMode === "STAND" && selectedStand) {
      desiredFov.current = 52;
      if (selectedStand === "EAST") {
        desiredPos.current.set(-6.4, 4.65, 0.0);
        desiredTarget.current.set(17.6, 3.35, 0.0);
      } else if (selectedStand === "WEST") {
        desiredPos.current.set(6.4, 4.65, 0.0);
        desiredTarget.current.set(-17.6, 3.35, 0.0);
      } else if (selectedStand === "NORTH") {
        desiredPos.current.set(0.0, 4.65, -4.6);
        desiredTarget.current.set(0.0, 3.35, -28.0);
      } else {
        desiredPos.current.set(0.0, 4.65, 4.6);
        desiredTarget.current.set(0.0, 3.35, 28.0);
      }
      transitioning.current = true;
      applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, 52);
      return;
    }

    desiredPos.current.set(3.8, 12.2, 29.8);
    desiredTarget.current.set(0, 1.6, -4.2);
    desiredFov.current = 56;
    transitioning.current = !zoneChanged;
    applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, 56);
  }, [stageMode, activeZone, selectedStand, selectedBlock, povSeat, cameraSnapTick, camera]);

  // Helper diagnostik untuk uji kolisi solid otomatis (Playwright verification)
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__GARUDA_CAMERA_TEST__ = {
      getPosition: () => ({
        x: Number(camera.position.x.toFixed(2)),
        y: Number(camera.position.y.toFixed(2)),
        z: Number(camera.position.z.toFixed(2)),
        zone: activeZone,
      }),
      pushAndClamp: (x: number, y: number, z: number) => {
        transitioning.current = false;
        camera.position.set(x, y, z);
        clampCameraToSolidArena(
          camera.position,
          controlsRef.current?.target ?? null,
          activeZone,
          isPov,
        );
        controlsRef.current?.update();
        return {
          x: Number(camera.position.x.toFixed(2)),
          y: Number(camera.position.y.toFixed(2)),
          z: Number(camera.position.z.toFixed(2)),
        };
      },
    };
  }, [camera, activeZone, isPov]);

  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    function onPointerDown(ev: PointerEvent) {
      if (!isPov) return;
      isDraggingPov.current = true;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };
    }

    function onPointerMove(ev: PointerEvent) {
      if (!isDraggingPov.current || !isPov) return;
      const dx = ev.clientX - lastPointer.current.x;
      const dy = ev.clientY - lastPointer.current.y;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };

      yawOffset.current -= dx * 0.0048;
      pitchOffset.current = THREE.MathUtils.clamp(
        pitchOffset.current - dy * 0.0042,
        -0.98,
        0.92,
      );
    }

    function onPointerUp() {
      isDraggingPov.current = false;
    }

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [gl, isPov]);

  useFrame((_, delta) => {
    const perspCam = camera as THREE.PerspectiveCamera;
    const fovDiff = desiredFov.current - perspCam.fov;
    if (Math.abs(fovDiff) > 0.05) {
      perspCam.fov += fovDiff * Math.min(1, delta * 6.5);
      perspCam.updateProjectionMatrix();
    }

    if (isPov) {
      const speed = Math.min(1, delta * 7.8);
      if (camera.position.distanceTo(povEyePos.current) > 0.015) {
        camera.position.lerp(povEyePos.current, speed);
      } else {
        camera.position.copy(povEyePos.current);
      }

      const az = baseAzimuth.current + yawOffset.current;
      const el = THREE.MathUtils.clamp(baseElevation.current + pitchOffset.current, -1.18, 0.78);

      const lookX = camera.position.x + Math.sin(az) * Math.cos(el) * 10;
      const lookY = camera.position.y + Math.sin(el) * 10;
      const lookZ = camera.position.z + Math.cos(az) * Math.cos(el) * 10;

      camera.up.set(0, 1, 0);
      camera.lookAt(lookX, lookY, lookZ);
    } else {
      if (transitioning.current) {
        const speed = Math.min(1, delta * 5.2);
        camera.position.lerp(desiredPos.current, speed);
        if (controlsRef.current) {
          controlsRef.current.target.lerp(desiredTarget.current, speed);
          controlsRef.current.update();
        }
        if (
          camera.position.distanceTo(desiredPos.current) < 0.08 &&
          (!controlsRef.current || controlsRef.current.target.distanceTo(desiredTarget.current) < 0.08)
        ) {
          transitioning.current = false;
        }
      }

      // Kolisi Fisik Solid Always-On di setiap frame (dinding luar + beton tribun + ruangan BOH)
      clampCameraToSolidArena(
        camera.position,
        controlsRef.current?.target ?? null,
        activeZone,
        false,
      );
    }

    // Update telemetri kamera real-time untuk Mini-Map HUD (0 React re-render!)
    if (cameraTelemetryRef) {
      camera.getWorldDirection(dirVec.current);
      cameraTelemetryRef.current.x = camera.position.x;
      cameraTelemetryRef.current.y = camera.position.y;
      cameraTelemetryRef.current.z = camera.position.z;
      cameraTelemetryRef.current.yawRad = Math.atan2(dirVec.current.x, dirVec.current.z);
      cameraTelemetryRef.current.zone = activeZone;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isPov}
      enableDamping
      dampingFactor={0.08}
      minDistance={zonePreset.minDistance}
      maxDistance={zonePreset.maxDistance}
      maxPolarAngle={activeZone === "MAIN_ARENA" ? Math.PI * 0.48 : Math.PI * 0.62}
      minPolarAngle={0.18}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
}

export function StadiumScene3D(props: StadiumSceneProps) {
  const activeZone = props.activeZone ?? "MAIN_ARENA";
  const isPov = activeZone === "MAIN_ARENA" && props.stageMode === "POV";
  const isCutawayOverview = activeZone === "MAIN_ARENA" && props.stageMode === "OVERVIEW";

  return (
    <div
      className={`w-full h-full relative ${isPov ? "cursor-grab active:cursor-grabbing" : ""}`}
      data-testid="stadium-3d-canvas"
      data-stage={props.stageMode}
      data-zone={activeZone}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: props.isDaylight ? 1.04 : 1.02,
        }}
        camera={{ position: [0.0, 44.0, 58.0], fov: 44, near: 0.04, far: 300 }}
      >
        <ArenaLightingAndIBL isDaylight={props.isDaylight} isCutawayOverview={isCutawayOverview} />
        <IndoorArenaMesh
          isDaylight={props.isDaylight}
          scoreboard={props.scoreboard}
          isCutawayOverview={isCutawayOverview}
        />
        <ArenaCorridorsMesh
          isDaylight={props.isDaylight}
          activeZone={activeZone}
          isCutawayOverview={isCutawayOverview}
        />
        <ArenaBackOfHouseMesh activeZone={activeZone} />
        <FoldingChairsMesh
          seats={props.seats}
          blocks={props.blocks}
          selectedSeats={props.selectedSeats}
          povSeatId={props.povSeat?.id || null}
          isPovMode={isPov}
          onSelectSeat={props.onSelectSeat}
          onHoverSeat={props.onHoverSeat}
        />
        {props.children}
        <SpatialCameraRig
          stageMode={props.stageMode}
          activeZone={activeZone}
          selectedStand={props.selectedStand}
          selectedBlock={props.selectedBlock}
          povSeat={props.povSeat}
          cameraSnapTick={props.cameraSnapTick}
          cameraTelemetryRef={props.cameraTelemetryRef}
        />
      </Canvas>
    </div>
  );
}
