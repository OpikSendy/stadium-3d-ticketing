"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { BlockSummary, SeatItem } from "@/lib/api";
import { IndoorArenaMesh } from "./IndoorArenaMesh";
import { ArenaCorridorsMesh } from "./ArenaCorridorsMesh";
import { ArenaBackOfHouseMesh } from "./ArenaBackOfHouseMesh";
import { ArenaLobbyAndUnderStandMesh } from "./ArenaLobbyAndUnderStandMesh";
import { ArenaSkyVipRestoMesh } from "./ArenaSkyVipRestoMesh";
import { ArenaExteriorCampusMesh } from "./ArenaExteriorCampusMesh";
import { FoldingChairsMesh, HoveredSeatInfo, getSeatFacingYaw } from "./FoldingChairsMesh";
import {
  ArenaZoneId,
  CameraTelemetry,
  ZONE_CAMERA_PRESETS,
  buildCorridorGlideWaypoints,
  clampCameraToSolidArena,
  clampToWalkablePortalGraph,
  detectWalkableZone,
} from "./ArenaCollisionBounds";
import { isExteriorZone } from "./ArenaCollisionBounds";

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
  onZoneWalkChange?: (zone: ArenaZoneId) => void;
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
      <fog
        attach="fog"
        args={[
          isDaylight ? (isCutawayOverview ? "#e8edf4" : "#cbd5e1") : "#0b1120",
          isDaylight ? 225 : 92,
          isDaylight ? 480 : 235,
        ]}
      />

      <ambientLight intensity={isDaylight ? (isCutawayOverview ? 0.62 : 0.44) : 0.24} />
      <hemisphereLight
        args={[
          isDaylight ? "#ffffff" : "#94a3b8",
          isDaylight ? "#475569" : "#090d16",
          isDaylight ? (isCutawayOverview ? 0.85 : 0.72) : 0.36,
        ]}
      />

      {/* Matahari Studio Arsitektural Lembut dengan Shadow-Map Luas Melingkupi Kampus Parkir & Stadion V12 (220m x 195m) */}
      <directionalLight
        position={[42, 74, 46]}
        intensity={isDaylight ? (isCutawayOverview ? 1.55 : 1.42) : 0.88}
        color={isDaylight ? "#ffffff" : "#e2e8f0"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-118}
        shadow-camera-right={118}
        shadow-camera-top={118}
        shadow-camera-bottom={-118}
        shadow-camera-near={5}
        shadow-camera-far={260}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {!isCutawayOverview && (
        <>
          <pointLight position={[0, 16.5, -14]} intensity={isDaylight ? 130 : 165} distance={68} color="#f8fafc" />
          <pointLight position={[0, 16.5, 14]} intensity={isDaylight ? 130 : 165} distance={68} color="#f8fafc" />
        </>
      )}

      <Environment resolution={64} frames={1}>
        {[-22, 0, 22].map((zOff) => (
          <React.Fragment key={`lf-${zOff}`}>
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.2 : 2.1}
              color="#ffffff"
              position={[-12, 17.5, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[6.4, 3.0, 1]}
            />
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.2 : 2.1}
              color="#ffffff"
              position={[12, 17.5, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[6.4, 3.0, 1]}
            />
          </React.Fragment>
        ))}
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.25 : 0.42}
          color="#e2e8f0"
          position={[33.5, 13, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[64, 5.0, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.25 : 0.42}
          color="#e2e8f0"
          position={[-33.5, 13, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[64, 5.0, 1]}
        />
      </Environment>
    </>
  );
}

function SpatialCameraRig({
  stageMode,
  activeZone,
  isCutawayOverview,
  selectedStand,
  selectedBlock,
  povSeat,
  cameraSnapTick = 0,
  onZoneWalkChange,
  cameraTelemetryRef,
}: {
  stageMode: StageMode;
  activeZone: ArenaZoneId;
  isCutawayOverview: boolean;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  povSeat: SeatItem | null;
  cameraSnapTick?: number;
  onZoneWalkChange?: (zone: ArenaZoneId) => void;
  cameraTelemetryRef?: React.MutableRefObject<CameraTelemetry>;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);

  const desiredPos = useRef(new THREE.Vector3(0.0, 84.0, 122.0));
  const desiredTarget = useRef(new THREE.Vector3(0.0, 0.0, 4.0));
  const desiredFov = useRef(46);
  const transitioning = useRef(false);

  // Smooth Waypoint Corridor Glide state (meluncur mulus melewati pintu & lorong nyata!)
  const glideCurveRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const glideProgressRef = useRef<number>(1);
  const glideDurationRef = useRef<number>(1.4);
  const glideEndTargetRef = useRef(new THREE.Vector3());
  const glideStartTargetRef = useRef(new THREE.Vector3());

  // Free-Walk keyboard state (WASD / Panah alami di level lantai interior)
  const keysPressedRef = useRef<Set<string>>(new Set());
  const walkFwdVec = useRef(new THREE.Vector3());
  const walkRightVec = useRef(new THREE.Vector3());
  const walkDeltaVec = useRef(new THREE.Vector3());
  const dirVec = useRef(new THREE.Vector3());

  const povEyePos = useRef(new THREE.Vector3(16.9, 3.1, -5.28));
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
  const walkedZoneRef = useRef<ArenaZoneId>(activeZone);
  const walkTriggeredRef = useRef<boolean>(false);

  const zonePreset = ZONE_CAMERA_PRESETS[activeZone];
  const isPov = activeZone === "MAIN_ARENA" && stageMode === "POV";

  // Listener Keyboard WASD / Arrow Keys untuk Free-Walk di dalam Kompleks Terhubung
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        keysPressedRef.current.add(k);
        glideCurveRef.current = null;
        transitioning.current = false;
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      keysPressedRef.current.delete(e.key.toLowerCase());
    }
    function onBlur() {
      keysPressedRef.current.clear();
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  useEffect(() => {
    const prevStage = prevStageRef.current;
    const prevBlockId = prevBlockIdRef.current;
    const prevZone = prevZoneRef.current;
    const zoneChanged = prevZone !== activeZone;
    const shouldInstantSnap = cameraSnapTick !== prevSnapTickRef.current;

    prevStageRef.current = stageMode;
    prevBlockIdRef.current = selectedBlock?.id || null;
    prevZoneRef.current = activeZone;
    prevSnapTickRef.current = cameraSnapTick;

    // Hanya skip glide jika perpindahan zona benar-benar berasal dari user berjalan WASD melewati pintu!
    if (zoneChanged && walkTriggeredRef.current) {
      walkTriggeredRef.current = false;
      const preset = ZONE_CAMERA_PRESETS[activeZone];
      desiredFov.current = preset.fov;
      return;
    }
    walkTriggeredRef.current = false;
    walkedZoneRef.current = activeZone;

    const applyInstantSnapIfNeeded = (pos: THREE.Vector3, target?: THREE.Vector3, fov?: number) => {
      if (!shouldInstantSnap) return;
      glideCurveRef.current = null;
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

    // Transisi antar-ruangan (Lorong & Mix Zone / Home Suite / Away Suite) -> Smooth Waypoint Corridor Glide!
    if (activeZone !== "MAIN_ARENA") {
      const preset = ZONE_CAMERA_PRESETS[activeZone];
      desiredPos.current.set(...preset.position);
      desiredTarget.current.set(...preset.target);
      desiredFov.current = preset.fov;

      if (shouldInstantSnap) {
        applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, preset.fov);
        return;
      }

      if (zoneChanged) {
        const waypoints = buildCorridorGlideWaypoints(camera.position, prevZone, activeZone);
        if (waypoints.length >= 2) {
          glideCurveRef.current = new THREE.CatmullRomCurve3(waypoints, false, "catmullrom", 0.2);
          glideProgressRef.current = 0;
          glideDurationRef.current = Math.min(2.1, 1.1 + waypoints.length * 0.22);
          glideStartTargetRef.current.copy(controlsRef.current?.target ?? desiredTarget.current);
          glideEndTargetRef.current.copy(desiredTarget.current);
          transitioning.current = false;
          return;
        }
      }
      transitioning.current = true;
      return;
    }

    // Jika kembali dari ruangan BOH ke Arena Utama (Overview Maquette) -> Glide mulus ke atas!
    if (zoneChanged && prevZone !== "MAIN_ARENA" && stageMode === "OVERVIEW" && !shouldInstantSnap) {
      const preset = ZONE_CAMERA_PRESETS.MAIN_ARENA;
      desiredPos.current.set(...preset.position);
      desiredTarget.current.set(...preset.target);
      desiredFov.current = preset.fov;
      const waypoints = buildCorridorGlideWaypoints(camera.position, prevZone, "MAIN_ARENA");
      glideCurveRef.current = new THREE.CatmullRomCurve3(waypoints, false, "catmullrom", 0.25);
      glideProgressRef.current = 0;
      glideDurationRef.current = 1.45;
      glideStartTargetRef.current.copy(controlsRef.current?.target ?? new THREE.Vector3(0, 1.5, -24));
      glideEndTargetRef.current.copy(desiredTarget.current);
      transitioning.current = false;
      return;
    }

    glideCurveRef.current = null;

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
        selectedBlock.centerX + fwdX * 7.1 + rightX * 2.5,
        selectedBlock.centerY + 1.55,
        selectedBlock.centerZ + fwdZ * 7.1 + rightZ * 2.5,
      );
      desiredTarget.current.set(
        selectedBlock.centerX,
        selectedBlock.centerY - 0.1,
        selectedBlock.centerZ,
      );
      clampCameraToSolidArena(desiredPos.current, desiredTarget.current, "MAIN_ARENA", false, false);
      desiredFov.current = 46;
      transitioning.current = true;
      applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, 46);
      return;
    }

    if (stageMode === "STAND" && selectedStand) {
      if (selectedStand === "EAST") {
        desiredFov.current = 58;
        desiredPos.current.set(-11.5, 6.4, 0.0);
        desiredTarget.current.set(20.5, 4.2, 0.0);
      } else if (selectedStand === "WEST") {
        desiredFov.current = 58;
        desiredPos.current.set(11.5, 6.4, 0.0);
        desiredTarget.current.set(-20.5, 4.4, 0.0);
      } else if (selectedStand === "NORTH") {
        desiredFov.current = 54;
        desiredPos.current.set(0.0, 6.0, -4.5);
        desiredTarget.current.set(0.0, 4.2, -31.5);
      } else {
        desiredFov.current = 54;
        desiredPos.current.set(0.0, 6.0, 4.5);
        desiredTarget.current.set(0.0, 4.2, 31.5);
      }
      transitioning.current = true;
      applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, desiredFov.current);
      return;
    }

    // STAGE 1: ARCHITECTURAL MAQUETTE CUTAWAY OVERVIEW (1:1 Target Render!)
    const ov = ZONE_CAMERA_PRESETS.MAIN_ARENA;
    desiredPos.current.set(...ov.position);
    desiredTarget.current.set(...ov.target);
    desiredFov.current = ov.fov;
    transitioning.current = true;
    applyInstantSnapIfNeeded(desiredPos.current, desiredTarget.current, ov.fov);
  }, [stageMode, activeZone, selectedStand, selectedBlock, povSeat, cameraSnapTick, camera]);

  // Helper diagnostik & uji fisika kolisi portal otomatis (Playwright E2E v6)
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__GARUDA_CAMERA_TEST__ = {
      getPosition: () => ({
        x: Number(camera.position.x.toFixed(2)),
        y: Number(camera.position.y.toFixed(2)),
        z: Number(camera.position.z.toFixed(2)),
        zone: activeZone,
      }),
      snapTo: (pos: [number, number, number], target: [number, number, number], fov?: number) => {
        glideCurveRef.current = null;
        transitioning.current = false;
        camera.position.set(...pos);
        if (typeof fov === "number") {
          const persp = camera as THREE.PerspectiveCamera;
          persp.fov = fov;
          persp.updateProjectionMatrix();
        }
        if (controlsRef.current) {
          controlsRef.current.target.set(...target);
          controlsRef.current.update();
        } else {
          camera.lookAt(...target);
        }
      },
      pushAndClamp: (x: number, y: number, z: number, forceEnclosed = false) => {
        glideCurveRef.current = null;
        transitioning.current = false;
        camera.position.set(x, y, z);
        clampCameraToSolidArena(
          camera.position,
          controlsRef.current?.target ?? null,
          activeZone,
          isPov,
          forceEnclosed ? false : isCutawayOverview,
        );
        controlsRef.current?.update();
        return {
          x: Number(camera.position.x.toFixed(2)),
          y: Number(camera.position.y.toFixed(2)),
          z: Number(camera.position.z.toFixed(2)),
        };
      },
      testPortalWalk: (x: number, z: number) => {
        const v = new THREE.Vector3(x, 1.6, z);
        const clamped = clampToWalkablePortalGraph(v);
        return {
          clamped,
          x: Number(v.x.toFixed(2)),
          z: Number(v.z.toFixed(2)),
          detectedZone: detectWalkableZone(v.x, v.z, activeZone),
        };
      },
    };
  }, [camera, activeZone, isPov, isCutawayOverview]);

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
    } else if (glideCurveRef.current && glideProgressRef.current < 1) {
      // Smooth Waypoint Corridor Glide melewati pintu & lorong nyata!
      glideProgressRef.current = Math.min(1, glideProgressRef.current + delta / glideDurationRef.current);
      const t = glideProgressRef.current;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const nextPos = glideCurveRef.current.getPoint(eased);
      camera.position.copy(nextPos);
      if (controlsRef.current) {
        const lookAheadT = Math.min(1, eased + 0.14);
        const lookAheadPt = glideCurveRef.current.getPoint(lookAheadT);
        const blendedTarget = lookAheadPt.lerp(glideEndTargetRef.current, eased * eased);
        controlsRef.current.target.lerp(blendedTarget, Math.min(1, delta * 10));
        controlsRef.current.update();
      }
      if (glideProgressRef.current >= 1) {
        glideCurveRef.current = null;
        if (controlsRef.current) {
          controlsRef.current.target.copy(glideEndTargetRef.current);
          controlsRef.current.update();
        }
      }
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

      // Natural WASD / Arrow Free-Walk di ruang interior terhubung (mengikuti 11-Rect Portal Collision!)
      const keys = keysPressedRef.current;
      if (activeZone !== "MAIN_ARENA" && keys.size > 0 && controlsRef.current) {
        camera.getWorldDirection(walkFwdVec.current);
        walkFwdVec.current.y = 0;
        if (walkFwdVec.current.lengthSq() > 0.0001) walkFwdVec.current.normalize();
        walkRightVec.current.crossVectors(walkFwdVec.current, THREE.Object3D.DEFAULT_UP).normalize();

        walkDeltaVec.current.set(0, 0, 0);
        if (keys.has("w") || keys.has("arrowup")) walkDeltaVec.current.add(walkFwdVec.current);
        if (keys.has("s") || keys.has("arrowdown")) walkDeltaVec.current.sub(walkFwdVec.current);
        if (keys.has("d") || keys.has("arrowright")) walkDeltaVec.current.add(walkRightVec.current);
        if (keys.has("a") || keys.has("arrowleft")) walkDeltaVec.current.sub(walkRightVec.current);

        if (walkDeltaVec.current.lengthSq() > 0) {
          walkDeltaVec.current.normalize().multiplyScalar(Math.min(delta, 0.05) * 4.6);
          const prevX = camera.position.x;
          const prevZ = camera.position.z;
          camera.position.x += walkDeltaVec.current.x;
          camera.position.z += walkDeltaVec.current.z;
          if (
            activeZone === "COMMENTATOR_BOOTH" ||
            activeZone === "SKY_VIP_RESTO" ||
            isExteriorZone(activeZone)
          ) {
            clampCameraToSolidArena(camera.position, null, activeZone, false, false);
          } else {
            clampToWalkablePortalGraph(camera.position);
          }
          const movedX = camera.position.x - prevX;
          const movedZ = camera.position.z - prevZ;
          controlsRef.current.target.x += movedX;
          controlsRef.current.target.z += movedZ;
          controlsRef.current.update();

          if (
            activeZone !== "COMMENTATOR_BOOTH" &&
            activeZone !== "SKY_VIP_RESTO" &&
            !isExteriorZone(activeZone)
          ) {
            const detected = detectWalkableZone(camera.position.x, camera.position.z, activeZone);
            if (detected !== walkedZoneRef.current && detected !== "MAIN_ARENA") {
              walkedZoneRef.current = detected;
              walkTriggeredRef.current = true;
              onZoneWalkChange?.(detected);
            }
          }
        }
      }

      // Kolisi Fisik Solid Always-On di setiap frame (11-Rect Portal Graph + Beton Tribun Solid)
      clampCameraToSolidArena(
        camera.position,
        controlsRef.current?.target ?? null,
        activeZone,
        false,
        isCutawayOverview,
      );
    }

    // Update telemetri kamera real-time untuk Mini-Map CAD (0 React re-render!)
    if (cameraTelemetryRef) {
      camera.getWorldDirection(dirVec.current);
      cameraTelemetryRef.current.x = camera.position.x;
      cameraTelemetryRef.current.y = camera.position.y;
      cameraTelemetryRef.current.z = camera.position.z;
      cameraTelemetryRef.current.yawRad = Math.atan2(dirVec.current.x, dirVec.current.z);
      cameraTelemetryRef.current.zone = walkedZoneRef.current;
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
      maxPolarAngle={activeZone === "MAIN_ARENA" ? Math.PI * 0.47 : Math.PI * 0.62}
      minPolarAngle={0.14}
      onStart={() => {
        transitioning.current = false;
        glideCurveRef.current = null;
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
          toneMappingExposure: props.isDaylight ? 1.03 : 1.0,
        }}
        camera={{ position: [0.0, 84.0, 122.0], fov: 46, near: 0.18, far: 620 }}
      >
        <ArenaLightingAndIBL isDaylight={props.isDaylight} isCutawayOverview={isCutawayOverview} />
        <ArenaExteriorCampusMesh
          isDaylight={props.isDaylight}
          isCutawayOverview={isCutawayOverview}
          scoreboard={props.scoreboard}
        />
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
        <ArenaBackOfHouseMesh activeZone={activeZone} isCutawayOverview={isCutawayOverview} />
        <ArenaSkyVipRestoMesh
          isCutawayOverview={isCutawayOverview}
          lightsActive={activeZone === "SKY_VIP_RESTO"}
        />
        <ArenaLobbyAndUnderStandMesh
          isDaylight={props.isDaylight}
          isCutawayOverview={isCutawayOverview}
          lightsActive={
            activeZone === "MAIN_LOBBY" ||
            activeZone === "WEST_PROMENADE" ||
            activeZone === "UNDERSTAND_CORRIDOR" ||
            activeZone === "MUSHOLA_PAVILION" ||
            activeZone === "FNB_PAVILION"
          }
        />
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
          isCutawayOverview={isCutawayOverview}
          selectedStand={props.selectedStand}
          selectedBlock={props.selectedBlock}
          povSeat={props.povSeat}
          cameraSnapTick={props.cameraSnapTick}
          onZoneWalkChange={props.onZoneWalkChange}
          cameraTelemetryRef={props.cameraTelemetryRef}
        />
      </Canvas>
    </div>
  );
}
