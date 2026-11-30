"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { FutsalTrainingSimulation } from "./simulation/FutsalTrainingSimulation";
import { ArenaInteriorNPCs } from "./simulation/ArenaInteriorNPCs";
import {
  CctvCameraId,
  StadiumCctvNetwork,
  getCctvLensPosition,
  getCctvSpecById,
} from "./shared/StadiumCctvNetwork";
import { ArenaMicroDetails } from "./shared/ArenaMicroDetails";
import { FoldingChairsMesh, HoveredSeatInfo, getSeatFacingYaw } from "./FoldingChairsMesh";
import {
  ArenaZoneId,
  CameraTelemetry,
  RoofViewMode,
  ZONE_CAMERA_PRESETS,
  auditAllPresetsZeroSnap,
  clampCameraToSolidArena,
  clampToWalkablePortalGraph,
  detectWalkableZone,
  getActiveOrbitLimits,
  isExteriorZone,
  shouldOpenRoofByCamera,
} from "./ArenaCollisionBounds";
import {
  LiveLightingState,
  buildUniversalCameraRoute,
  resolveDynamicLightingState,
} from "./navigation/ArenaNavGraph";

export type StageMode = "OVERVIEW" | "STAND" | "BLOCK" | "POV";

interface StadiumSceneProps {
  seats: SeatItem[];
  blocks: BlockSummary[];
  stageMode: StageMode;
  activeZone?: ArenaZoneId;
  roofMode?: RoofViewMode;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  selectedSeats: SeatItem[];
  povSeat: SeatItem | null;
  cameraSnapTick?: number;
  isDaylight: boolean;
  simulationActive?: boolean;
  activeCctvId?: CctvCameraId | null;
  scoreboard: {
    competition: string;
    homeCode: string;
    awayCode: string;
  };
  onSelectSeat: (seat: SeatItem) => void;
  onHoverSeat?: (info: HoveredSeatInfo | null) => void;
  onZoneWalkChange?: (zone: ArenaZoneId) => void;
  onRoofOpenStateChange?: (isOpen: boolean) => void;
  cameraTelemetryRef?: React.MutableRefObject<CameraTelemetry>;
  children?: React.ReactNode;
}

function quinticSmootherstep(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function dampFactor(lambda: number, delta: number): number {
  return 1 - Math.exp(-lambda * Math.min(delta, 0.08));
}

function shortestAngleDelta(from: number, to: number): number {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

interface SafeGlidePath {
  points: THREE.Vector3[];
  cumLengths: number[];
  totalLength: number;
}

function buildSafeGlidePath(rawPoints: THREE.Vector3[], divisions = 120): SafeGlidePath | null {
  const cleanPts: THREE.Vector3[] = [];
  for (const p of rawPoints) {
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.z)) {
      continue;
    }
    if (cleanPts.length === 0 || cleanPts[cleanPts.length - 1].distanceToSquared(p) > 0.0025) {
      cleanPts.push(p.clone());
    }
  }
  if (cleanPts.length < 2) return null;

  const sampled: THREE.Vector3[] = [];
  if (cleanPts.length === 2) {
    for (let i = 0; i <= divisions; i++) {
      sampled.push(new THREE.Vector3().lerpVectors(cleanPts[0], cleanPts[1], i / divisions));
    }
  } else {
    const curve = new THREE.CatmullRomCurve3(cleanPts, false, "centripetal", 0.5);
    for (let i = 0; i <= divisions; i++) {
      if (i === 0) {
        sampled.push(cleanPts[0].clone());
      } else if (i === divisions) {
        sampled.push(cleanPts[cleanPts.length - 1].clone());
      } else {
        const pt = curve.getPoint(i / divisions);
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y) && Number.isFinite(pt.z)) {
          sampled.push(pt);
        }
      }
    }
  }

  if (sampled.length < 2) return null;

  const cumLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < sampled.length; i++) {
    total += sampled[i].distanceTo(sampled[i - 1]);
    cumLengths.push(total);
  }

  if (!Number.isFinite(total) || total < 0.15) return null;
  return { points: sampled, cumLengths, totalLength: total };
}

function sampleSafeGlidePath(
  path: SafeGlidePath,
  u: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const pts = path.points;
  const lens = path.cumLengths;
  const lastIdx = pts.length - 1;

  if (!Number.isFinite(u) || u >= 1) return out.copy(pts[lastIdx]);
  if (u <= 0) return out.copy(pts[0]);

  const targetDist = u * path.totalLength;
  let lo = 0;
  let hi = lastIdx;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (lens[mid] <= targetDist) lo = mid;
    else hi = mid;
  }

  const segLen = lens[hi] - lens[lo];
  if (segLen <= 1e-6) return out.copy(pts[lo]);
  const alpha = THREE.MathUtils.clamp((targetDist - lens[lo]) / segLen, 0, 1);
  return out.lerpVectors(pts[lo], pts[hi], alpha);
}

/**
 * Pencahayaan Stabil V17 (Anti Sky-Flash saat atap buka/tutup otomatis maupun manual).
 */
function ArenaLightingAndIBL({
  isDaylight,
  isRoofCutaway,
}: {
  isDaylight: boolean;
  isRoofCutaway: boolean;
}) {
  return (
    <>
      <color attach="background" args={[isDaylight ? "#d8e2ee" : "#0b1120"]} />
      <fog
        attach="fog"
        args={[isDaylight ? "#d8e2ee" : "#0b1120", isDaylight ? 235 : 96, isDaylight ? 500 : 245]}
      />

      <ambientLight intensity={isDaylight ? 0.54 : 0.25} />
      <hemisphereLight
        args={[
          isDaylight ? "#ffffff" : "#94a3b8",
          isDaylight ? "#475569" : "#090d16",
          isDaylight ? 0.78 : 0.36,
        ]}
      />

      <directionalLight
        position={[42, 74, 46]}
        intensity={isDaylight ? 1.48 : 0.88}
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

      {!isRoofCutaway && (
        <>
          <pointLight position={[0, 16.2, -14]} intensity={isDaylight ? 115 : 165} distance={68} color="#f8fafc" />
          <pointLight position={[0, 16.2, 14]} intensity={isDaylight ? 115 : 165} distance={68} color="#f8fafc" />
        </>
      )}

      <Environment resolution={64} frames={1}>
        {[-22, 0, 22].map((zOff) => (
          <React.Fragment key={`lf-${zOff}`}>
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.0 : 2.1}
              color="#ffffff"
              position={[-12, 17.5, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[6.4, 3.0, 1]}
            />
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.0 : 2.1}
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

/**
 * V21: Menghentikan render ulang shadow map 2048x2048 di setiap frame.
 * - Saat simulasi hidup: update bayangan 1x tiap 4 frame (~15 Hz) -> hemat 75% GPU shadow pass.
 * - Saat simulasi mati / diam: 0x shadow pass per frame (hanya re-bake saat atap/siang-malam/zona berubah).
 */
function SmartShadowManager({
  simulationActive,
  dirtyKey,
}: {
  simulationActive: boolean;
  dirtyKey: string;
}) {
  const { gl } = useThree();
  const frameRef = useRef(0);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
  }, [gl, dirtyKey]);

  useFrame(() => {
    if (!simulationActive) return;
    frameRef.current += 1;
    if (frameRef.current % 4 === 0) {
      gl.shadowMap.needsUpdate = true;
    }
  });

  return null;
}

function PerfDiagnosticsBridge() {
  const { gl } = useThree();
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__GARUDA_PERF__ = () => ({
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      dpr: gl.getPixelRatio(),
    });
  }, [gl]);
  return null;
}

function SpatialCameraRig({
  stageMode,
  activeZone,
  roofMode,
  isRoofCutaway,
  activeCctvId = null,
  selectedStand,
  selectedBlock,
  povSeat,
  cameraSnapTick = 0,
  onZoneWalkChange,
  onLiveLightingChange,
  onRoofCutawayChange,
  onGlidingChange,
  cameraTelemetryRef,
}: {
  stageMode: StageMode;
  activeZone: ArenaZoneId;
  roofMode: RoofViewMode;
  isRoofCutaway: boolean;
  activeCctvId?: CctvCameraId | null;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  povSeat: SeatItem | null;
  cameraSnapTick?: number;
  onZoneWalkChange?: (zone: ArenaZoneId) => void;
  onLiveLightingChange?: (state: LiveLightingState) => void;
  onRoofCutawayChange?: (isOpen: boolean) => void;
  onGlidingChange?: (gliding: boolean) => void;
  cameraTelemetryRef?: React.MutableRefObject<CameraTelemetry>;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);

  const desiredPos = useRef(new THREE.Vector3(...ZONE_CAMERA_PRESETS.MAIN_ARENA.position));
  const desiredTarget = useRef(new THREE.Vector3(...ZONE_CAMERA_PRESETS.MAIN_ARENA.target));
  const desiredFov = useRef(ZONE_CAMERA_PRESETS.MAIN_ARENA.fov);

  // V17 Decoupled Centripetal Spline State (OrbitControls dimatikan penuh selama glide -> 0% tarikan!)
  const glideCurveRef = useRef<SafeGlidePath | null>(null);
  const glideLengthRef = useRef<number>(1);
  const glideProgressRef = useRef<number>(1);
  const glideDurationRef = useRef<number>(2.4);
  const glideIsWalkthroughRef = useRef<boolean>(true);
  const glideIsOverheadRef = useRef<boolean>(false);
  const glideLookAheadMRef = useRef<number>(4.5);
  const glideStartTargetRef = useRef(new THREE.Vector3());
  const glideEndTargetRef = useRef(new THREE.Vector3());
  const glideCurrentTargetRef = useRef(new THREE.Vector3(...ZONE_CAMERA_PRESETS.MAIN_ARENA.target));

  // Scratch vectors (0 alokasi memori per-frame)
  const keysPressedRef = useRef<Set<string>>(new Set());
  const walkFwdVec = useRef(new THREE.Vector3());
  const walkRightVec = useRef(new THREE.Vector3());
  const walkDeltaVec = useRef(new THREE.Vector3());
  const dirVec = useRef(new THREE.Vector3());
  const lookAheadScratch = useRef(new THREE.Vector3());
  const desiredLookScratch = useRef(new THREE.Vector3());

  // Ultra-Smooth Damped POV State
  const povEyePos = useRef(new THREE.Vector3(16.9, 3.1, -5.28));
  const baseAzimuth = useRef(-Math.PI / 2);
  const baseElevation = useRef(-0.18);
  const yawOffset = useRef(0);
  const pitchOffset = useRef(0);
  const curPovAzimuth = useRef(-Math.PI / 2);
  const curPovElevation = useRef(-0.18);
  const isDraggingPov = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });

  const prevStageRef = useRef<StageMode | null>(null);
  const prevBlockIdRef = useRef<string | null>(null);
  const prevZoneRef = useRef<ArenaZoneId>(activeZone);
  const prevSnapTickRef = useRef<number>(0);
  const walkedZoneRef = useRef<ArenaZoneId>(activeZone);
  const walkTriggeredRef = useRef<boolean>(false);
  const lastLightKeyRef = useRef<string>("");
  const roofOpenRef = useRef<boolean>(isRoofCutaway);
  const initializedRef = useRef<boolean>(false);
  const wasGlidingRef = useRef<boolean>(false);

  // V19 Live CCTV POV + PTZ Pan/Tilt State
  const savedPreCctvRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    fov: number;
  } | null>(null);
  const prevCctvIdRef = useRef<CctvCameraId | null>(null);
  const cctvBaseYaw = useRef(0);
  const cctvBasePitch = useRef(0);
  const cctvPanOffset = useRef(0);
  const cctvTiltOffset = useRef(0);
  const curCctvYaw = useRef(0);
  const curCctvPitch = useRef(0);
  const isDraggingCctv = useRef(false);

  const isPov = activeZone === "MAIN_ARENA" && stageMode === "POV";
  const isCctvPov = Boolean(activeCctvId);
  const allowOverheadZoom = activeZone === "MAIN_ARENA" && stageMode === "OVERVIEW";
  const orbitLimits = getActiveOrbitLimits(activeZone, stageMode);

  /**
   * Zero-Momentum Handoff ke OrbitControls (menghapus sisa sphericalDelta -> 0.000m post-glide snap!).
   */
  const handoffToOrbitControls = useCallback(
    (finalTarget: THREE.Vector3, lockPos?: THREE.Vector3) => {
      if (lockPos) {
        camera.position.copy(lockPos);
      }
      camera.lookAt(finalTarget);
      const ctrl = controlsRef.current;
      if (ctrl) {
        ctrl.target.copy(finalTarget);
        const prevDamp = ctrl.enableDamping;
        ctrl.enableDamping = false;
        ctrl.enabled = !isPov && !isCctvPov;
        ctrl.update();
        ctrl.enableDamping = prevDamp;
      }
    },
    [camera, isPov, isCctvPov],
  );

  // Sinkronkan orientasi kamera awal di frame mount pertama tanpa snap
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const p = new THREE.Vector3(...ZONE_CAMERA_PRESETS.MAIN_ARENA.position);
    const t = new THREE.Vector3(...ZONE_CAMERA_PRESETS.MAIN_ARENA.target);
    handoffToOrbitControls(t, p);
  }, [handoffToOrbitControls]);

  const emitLightingIfChanged = useCallback(
    (pos: THREE.Vector3, zone: ArenaZoneId, isGliding: boolean) => {
      if (!onLiveLightingChange) return;
      const next = resolveDynamicLightingState(pos, zone, isGliding);
      const key = `${next.lobbyAndPavilions ? 1 : 0}${next.skyVip ? 1 : 0}${next.backOfHouse ? 1 : 0}${next.corridors ? 1 : 0}`;
      if (key !== lastLightKeyRef.current) {
        lastLightKeyRef.current = key;
        onLiveLightingChange(next);
      }
    },
    [onLiveLightingChange],
  );

  const updateRoofStateIfChanged = useCallback(
    (pos: THREE.Vector3, zone: ArenaZoneId, stage: StageMode, isOverheadGlide: boolean) => {
      const nextOpen = shouldOpenRoofByCamera(
        pos,
        zone,
        stage,
        roofOpenRef.current,
        roofMode,
        isOverheadGlide,
      );
      if (nextOpen !== roofOpenRef.current) {
        roofOpenRef.current = nextOpen;
        onRoofCutawayChange?.(nextOpen);
      }
    },
    [roofMode, onRoofCutawayChange],
  );

  // Sinkron segera ketika user menekan tombol manual Auto / Buka / Tutup Atap
  useEffect(() => {
    updateRoofStateIfChanged(
      camera.position,
      activeZone,
      stageMode,
      Boolean(glideCurveRef.current && glideIsOverheadRef.current),
    );
  }, [roofMode, activeZone, stageMode, camera, updateRoofStateIfChanged]);

  // Keyboard WASD / Arrow Free-Walk (membatalkan glide mulus bila ditekan di tengah perjalanan)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        if (glideCurveRef.current) {
          glideCurveRef.current = null;
          handoffToOrbitControls(glideCurrentTargetRef.current);
        }
        keysPressedRef.current.add(k);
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
  }, [handoffToOrbitControls]);

  // V19 Live CCTV POV Entry / Switch / Zero-Snap Exit
  useEffect(() => {
    const prevId = prevCctvIdRef.current;
    prevCctvIdRef.current = activeCctvId ?? null;

    if (activeCctvId) {
      // Simpan posisi Ruang CCTV sebelum pindah ke kamera pertama kali
      if (!prevId) {
        const curTarget = controlsRef.current
          ? controlsRef.current.target.clone()
          : desiredTarget.current.clone();
        savedPreCctvRef.current = {
          pos: camera.position.clone(),
          target: curTarget,
          fov: (camera as THREE.PerspectiveCamera).fov,
        };
      }

      const spec = getCctvSpecById(activeCctvId);
      const lensPos = getCctvLensPosition(spec);
      const lookVec = new THREE.Vector3(...spec.lookAt).sub(lensPos).normalize();

      glideCurveRef.current = null;
      glideIsOverheadRef.current = false;
      if (controlsRef.current) controlsRef.current.enabled = false;

      camera.position.copy(lensPos);
      cctvBaseYaw.current = Math.atan2(lookVec.x, lookVec.z);
      cctvBasePitch.current = Math.asin(THREE.MathUtils.clamp(lookVec.y, -0.96, 0.96));
      cctvPanOffset.current = 0;
      cctvTiltOffset.current = 0;
      curCctvYaw.current = cctvBaseYaw.current;
      curCctvPitch.current = cctvBasePitch.current;

      desiredFov.current = spec.fov;
      const persp = camera as THREE.PerspectiveCamera;
      persp.fov = spec.fov;
      persp.updateProjectionMatrix();

      // Nyalakan lampu interior zona yang sedang dipantau & tutup atap agar interior utuh
      emitLightingIfChanged(lensPos, activeZone, true);
      updateRoofStateIfChanged(lensPos, activeZone, stageMode, false);
      return;
    }

    // Keluar dari mode CCTV POV -> pulihkan persis posisi terakhir di Ruang CCTV (Zero-Snap!)
    if (prevId && savedPreCctvRef.current) {
      const saved = savedPreCctvRef.current;
      savedPreCctvRef.current = null;
      desiredFov.current = saved.fov;
      const persp = camera as THREE.PerspectiveCamera;
      persp.fov = saved.fov;
      persp.updateProjectionMatrix();
      handoffToOrbitControls(saved.target, saved.pos);
      emitLightingIfChanged(saved.pos, activeZone, false);
      updateRoofStateIfChanged(saved.pos, activeZone, stageMode, false);
    }
  }, [
    activeCctvId,
    activeZone,
    stageMode,
    camera,
    handoffToOrbitControls,
    emitLightingIfChanged,
    updateRoofStateIfChanged,
  ]);

  // Pointer Listener: (1) CCTV PTZ Pan/Tilt, (2) POV 360° look, (3) Interupsi halus bila user drag mouse di tengah glide
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    function onPointerDown(ev: PointerEvent) {
      if (isCctvPov) {
        isDraggingCctv.current = true;
        lastPointer.current = { x: ev.clientX, y: ev.clientY };
        return;
      }
      if (isPov) {
        isDraggingPov.current = true;
        lastPointer.current = { x: ev.clientX, y: ev.clientY };
        return;
      }
      if (glideCurveRef.current) {
        glideCurveRef.current = null;
        glideIsOverheadRef.current = false;
        handoffToOrbitControls(glideCurrentTargetRef.current);
      }
    }

    function onPointerMove(ev: PointerEvent) {
      if (isDraggingCctv.current && activeCctvId) {
        const spec = getCctvSpecById(activeCctvId);
        const dx = ev.clientX - lastPointer.current.x;
        const dy = ev.clientY - lastPointer.current.y;
        lastPointer.current = { x: ev.clientX, y: ev.clientY };
        cctvPanOffset.current = THREE.MathUtils.clamp(
          cctvPanOffset.current - dx * 0.0038,
          -spec.panLimitRad,
          spec.panLimitRad,
        );
        cctvTiltOffset.current = THREE.MathUtils.clamp(
          cctvTiltOffset.current - dy * 0.0032,
          -spec.tiltLimitRad,
          spec.tiltLimitRad,
        );
        return;
      }
      if (!isDraggingPov.current || !isPov) return;
      const dx = ev.clientX - lastPointer.current.x;
      const dy = ev.clientY - lastPointer.current.y;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };

      yawOffset.current -= dx * 0.0046;
      pitchOffset.current = THREE.MathUtils.clamp(
        pitchOffset.current - dy * 0.004,
        -0.98,
        0.92,
      );
    }

    function onPointerUp() {
      isDraggingPov.current = false;
      isDraggingCctv.current = false;
    }

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [gl, isPov, isCctvPov, activeCctvId, handoffToOrbitControls]);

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

    // Seamless POV -> OrbitControls Handoff saat keluar dari duduk POV
    if (prevStage === "POV" && (stageMode !== "POV" || activeZone !== "MAIN_ARENA")) {
      camera.getWorldDirection(dirVec.current);
      const handoffTarget = camera.position.clone().addScaledVector(dirVec.current, 9.0);
      glideCurrentTargetRef.current.copy(handoffTarget);
      handoffToOrbitControls(handoffTarget);
    }

    // Skip glide hanya jika perpindahan zona berasal dari user berjalan kaki WASD melewati pintu
    if (zoneChanged && walkTriggeredRef.current) {
      walkTriggeredRef.current = false;
      desiredFov.current = ZONE_CAMERA_PRESETS[activeZone].fov;
      emitLightingIfChanged(camera.position, activeZone, false);
      return;
    }
    walkTriggeredRef.current = false;
    walkedZoneRef.current = activeZone;

    const getCurrentLookTarget = () => {
      if (glideCurveRef.current) return glideCurrentTargetRef.current.clone();
      if (controlsRef.current) return controlsRef.current.target.clone();
      camera.getWorldDirection(dirVec.current);
      return camera.position.clone().addScaledVector(dirVec.current, 10.0);
    };

    const startSpline = (
      points: THREE.Vector3[],
      targetPos: THREE.Vector3,
      targetLook: THREE.Vector3,
      fov: number,
      durationSec: number,
      isWalkthrough: boolean,
      isOverhead: boolean,
      lookAheadMeters: number,
    ) => {
      desiredPos.current.copy(targetPos);
      desiredTarget.current.copy(targetLook);
      desiredFov.current = fov;

      const safePath = shouldInstantSnap ? null : buildSafeGlidePath(points);

      if (shouldInstantSnap || !safePath) {
        glideCurveRef.current = null;
        glideIsOverheadRef.current = false;
        const persp = camera as THREE.PerspectiveCamera;
        persp.fov = fov;
        persp.updateProjectionMatrix();
        handoffToOrbitControls(targetLook, targetPos);
        emitLightingIfChanged(targetPos, activeZone, false);
        updateRoofStateIfChanged(targetPos, activeZone, stageMode, false);
        return;
      }

      const startLook = getCurrentLookTarget();
      glideCurveRef.current = safePath;
      glideLengthRef.current = safePath.totalLength;
      glideProgressRef.current = 0;
      glideDurationRef.current =
        Number.isFinite(durationSec) && durationSec > 0.25 ? durationSec : 2.0;
      glideIsWalkthroughRef.current = isWalkthrough;
      glideIsOverheadRef.current = isOverhead;
      glideLookAheadMRef.current = Number.isFinite(lookAheadMeters) ? lookAheadMeters : 0;

      glideStartTargetRef.current.copy(startLook);
      glideCurrentTargetRef.current.copy(startLook);
      glideEndTargetRef.current.copy(targetLook);

      if (controlsRef.current) {
        controlsRef.current.enabled = false;
      }
      emitLightingIfChanged(camera.position, activeZone, true);
    };

    // Helper kurva halus untuk stage dalam MAIN_ARENA (OVERVIEW <-> STAND <-> BLOCK)
    const startBowlStageCurve = (targetPos: THREE.Vector3, targetLook: THREE.Vector3, fov: number) => {
      const dist = camera.position.distanceTo(targetPos);
      if (dist < 0.4 && !shouldInstantSnap) {
        desiredFov.current = fov;
        return;
      }
      const mid = camera.position.clone().lerp(targetPos, 0.5);
      mid.y = Math.min(13.8, Math.max(mid.y + Math.min(2.6, dist * 0.08), 5.0));
      const pts = dist > 4.0 ? [camera.position.clone(), mid, targetPos.clone()] : [camera.position.clone(), targetPos.clone()];
      const dur = THREE.MathUtils.clamp(0.95 + dist / 34, 1.05, 2.0);
      startSpline(pts, targetPos, targetLook, fov, dur, false, false, 0);
    };

    // 1. Navigasi menuju/antar zona non-MAIN_ARENA (skip bila zona sama & tidak ada snap!)
    if (activeZone !== "MAIN_ARENA") {
      if (!zoneChanged && !shouldInstantSnap) {
        return;
      }
      const preset = ZONE_CAMERA_PRESETS[activeZone];
      const tPos = new THREE.Vector3(...preset.position);
      const tLook = new THREE.Vector3(...preset.target);
      const plan = buildUniversalCameraRoute(camera.position, prevZone, activeZone);
      startSpline(
        plan.points,
        tPos,
        tLook,
        preset.fov,
        plan.durationSec,
        plan.isWalkthrough,
        plan.isOverheadGlide,
        plan.lookAheadMeters,
      );
      return;
    }

    // 2. Kembali dari zona mana pun ke MAIN_ARENA OVERVIEW (Full Interior)
    if (zoneChanged && prevZone !== "MAIN_ARENA" && stageMode === "OVERVIEW") {
      const preset = ZONE_CAMERA_PRESETS.MAIN_ARENA;
      const tPos = new THREE.Vector3(...preset.position);
      const tLook = new THREE.Vector3(...preset.target);
      const plan = buildUniversalCameraRoute(camera.position, prevZone, "MAIN_ARENA");
      startSpline(
        plan.points,
        tPos,
        tLook,
        preset.fov,
        plan.durationSec,
        plan.isWalkthrough,
        plan.isOverheadGlide,
        plan.lookAheadMeters,
      );
      return;
    }

    // 3. STAGE 4: ULTRA-SMOOTH POV DUDUK DI KURSI
    if (stageMode === "POV" && povSeat) {
      glideCurveRef.current = null;
      glideIsOverheadRef.current = false;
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

      if (prevStage !== "POV" || shouldInstantSnap) {
        camera.getWorldDirection(dirVec.current);
        curPovAzimuth.current = Math.atan2(dirVec.current.x, dirVec.current.z);
        curPovElevation.current = Math.asin(THREE.MathUtils.clamp(dirVec.current.y, -0.98, 0.98));
      }

      baseAzimuth.current = facingYaw;
      baseElevation.current = -0.19 - (povSeat.rowNo - 1) * 0.018;
      yawOffset.current = 0;
      pitchOffset.current = 0;
      desiredFov.current = 72;

      if (shouldInstantSnap) {
        camera.position.copy(povEyePos.current);
        curPovAzimuth.current = baseAzimuth.current;
        curPovElevation.current = baseElevation.current;
        const persp = camera as THREE.PerspectiveCamera;
        persp.fov = 72;
        persp.updateProjectionMatrix();
      }
      return;
    }

    // Jangan menggeser kamera saat user mengklik kursi di dalam blok yang sama
    if (
      !shouldInstantSnap &&
      stageMode === "BLOCK" &&
      prevStage === "BLOCK" &&
      selectedBlock &&
      prevBlockId === selectedBlock.id
    ) {
      return;
    }

    // 4. STAGE 3: BLOCK VIEW (Curved Bowl Descent)
    if (stageMode === "BLOCK" && selectedBlock) {
      const yaw = getSeatFacingYaw(selectedBlock.standCode);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      const tPos = new THREE.Vector3(
        selectedBlock.centerX + fwdX * 7.1 + rightX * 2.5,
        selectedBlock.centerY + 1.55,
        selectedBlock.centerZ + fwdZ * 7.1 + rightZ * 2.5,
      );
      const tLook = new THREE.Vector3(
        selectedBlock.centerX,
        selectedBlock.centerY - 0.1,
        selectedBlock.centerZ,
      );
      clampCameraToSolidArena(tPos, tLook, "MAIN_ARENA", false, false);
      startBowlStageCurve(tPos, tLook, 46);
      return;
    }

    // 5. STAGE 2: STAND VIEW (Curved Bowl Swing)
    if (stageMode === "STAND" && selectedStand) {
      const tPos = new THREE.Vector3();
      const tLook = new THREE.Vector3();
      let fov = 56;
      if (selectedStand === "EAST") {
        fov = 58;
        tPos.set(-11.5, 6.4, 0.0);
        tLook.set(20.5, 4.2, 0.0);
      } else if (selectedStand === "WEST") {
        fov = 58;
        tPos.set(11.5, 6.4, 0.0);
        tLook.set(-20.5, 4.4, 0.0);
      } else if (selectedStand === "NORTH") {
        fov = 54;
        tPos.set(0.0, 6.0, -4.5);
        tLook.set(0.0, 4.2, -31.5);
      } else {
        fov = 54;
        tPos.set(0.0, 6.0, 4.5);
        tLook.set(0.0, 4.2, 31.5);
      }
      startBowlStageCurve(tPos, tLook, fov);
      return;
    }

    // 6. STAGE 1: MAIN_ARENA FULL-INTERIOR OVERVIEW
    if (prevStage !== null || shouldInstantSnap) {
      const ov = ZONE_CAMERA_PRESETS.MAIN_ARENA;
      startBowlStageCurve(
        new THREE.Vector3(...ov.position),
        new THREE.Vector3(...ov.target),
        ov.fov,
      );
    }
  }, [
    stageMode,
    activeZone,
    selectedStand,
    selectedBlock,
    povSeat,
    cameraSnapTick,
    camera,
    handoffToOrbitControls,
    emitLightingIfChanged,
    updateRoofStateIfChanged,
  ]);

  // Helper diagnostik & verifikasi otomatis Zero-Snap seluruh 20 zona
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as any).__GARUDA_CAMERA_TEST__ = {
      getPosition: () => ({
        x: Number(camera.position.x.toFixed(2)),
        y: Number(camera.position.y.toFixed(2)),
        z: Number(camera.position.z.toFixed(2)),
        zone: activeZone,
        isRoofCutaway: roofOpenRef.current,
      }),
      auditZeroSnap: () => auditAllPresetsZeroSnap(),
      snapTo: (pos: [number, number, number], target: [number, number, number], fov?: number) => {
        glideCurveRef.current = null;
        glideIsOverheadRef.current = false;
        if (typeof fov === "number") {
          const persp = camera as THREE.PerspectiveCamera;
          persp.fov = fov;
          persp.updateProjectionMatrix();
        }
        handoffToOrbitControls(new THREE.Vector3(...target), new THREE.Vector3(...pos));
      },
      pushAndClamp: (x: number, y: number, z: number, forceEnclosed = false) => {
        glideCurveRef.current = null;
        camera.position.set(x, y, z);
        clampCameraToSolidArena(
          camera.position,
          controlsRef.current?.target ?? null,
          activeZone,
          isPov,
          forceEnclosed ? false : allowOverheadZoom,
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
  }, [camera, activeZone, isPov, allowOverheadZoom, handoffToOrbitControls]);

  useFrame((_, rawDelta) => {
    const delta = Number.isFinite(rawDelta) ? THREE.MathUtils.clamp(rawDelta, 0, 0.05) : 0.016;
    const perspCam = camera as THREE.PerspectiveCamera;
    const fovDiff = desiredFov.current - perspCam.fov;
    if (Math.abs(fovDiff) > 0.04) {
      perspCam.fov += fovDiff * dampFactor(5.8, delta);
      perspCam.updateProjectionMatrix();
    }

    if (isCctvPov && activeCctvId) {
      const angDamp = dampFactor(isDraggingCctv.current ? 14.0 : 7.5, delta);
      const targetYaw = cctvBaseYaw.current + cctvPanOffset.current;
      const targetPitch = THREE.MathUtils.clamp(
        cctvBasePitch.current + cctvTiltOffset.current,
        -1.18,
        0.55,
      );
      curCctvYaw.current += shortestAngleDelta(curCctvYaw.current, targetYaw) * angDamp;
      curCctvPitch.current += (targetPitch - curCctvPitch.current) * angDamp;

      const az = curCctvYaw.current;
      const el = curCctvPitch.current;
      camera.up.set(0, 1, 0);
      camera.lookAt(
        camera.position.x + Math.sin(az) * Math.cos(el) * 12,
        camera.position.y + Math.sin(el) * 12,
        camera.position.z + Math.cos(az) * Math.cos(el) * 12,
      );
      return;
    }

    if (isPov) {
      const posDamp = dampFactor(6.2, delta);
      if (camera.position.distanceToSquared(povEyePos.current) > 0.0001) {
        camera.position.lerp(povEyePos.current, posDamp);
      } else {
        camera.position.copy(povEyePos.current);
      }

      const targetAz = baseAzimuth.current + yawOffset.current;
      const targetEl = THREE.MathUtils.clamp(baseElevation.current + pitchOffset.current, -1.18, 0.78);
      const angDamp = dampFactor(isDraggingPov.current ? 16.0 : 6.8, delta);

      curPovAzimuth.current += shortestAngleDelta(curPovAzimuth.current, targetAz) * angDamp;
      curPovElevation.current += (targetEl - curPovElevation.current) * angDamp;

      const az = curPovAzimuth.current;
      const el = curPovElevation.current;
      camera.up.set(0, 1, 0);
      camera.lookAt(
        camera.position.x + Math.sin(az) * Math.cos(el) * 10,
        camera.position.y + Math.sin(el) * 10,
        camera.position.z + Math.cos(az) * Math.cos(el) * 10,
      );
    } else if (glideCurveRef.current && glideProgressRef.current < 1) {
      const path = glideCurveRef.current;
      const safeDur =
        Number.isFinite(glideDurationRef.current) && glideDurationRef.current > 0.1
          ? glideDurationRef.current
          : 2.0;

      glideProgressRef.current = Math.min(1, glideProgressRef.current + delta / safeDur);
      const t = glideProgressRef.current;
      const eased = quinticSmootherstep(t);

      sampleSafeGlidePath(path, eased, camera.position);

      if (glideIsWalkthroughRef.current && glideLookAheadMRef.current > 0) {
        const lookAheadU = Math.min(0.18, glideLookAheadMRef.current / path.totalLength);
        const aheadT = Math.min(1, eased + lookAheadU);
        sampleSafeGlidePath(path, aheadT, lookAheadScratch.current);

        const endBlend = THREE.MathUtils.smoothstep(eased, 0.72, 1.0);
        desiredLookScratch.current
          .copy(lookAheadScratch.current)
          .lerp(glideEndTargetRef.current, endBlend);

        const lookLambda = THREE.MathUtils.lerp(5.8, 13.0, endBlend);
        glideCurrentTargetRef.current.lerp(desiredLookScratch.current, dampFactor(lookLambda, delta));
      } else {
        desiredLookScratch.current
          .copy(glideStartTargetRef.current)
          .lerp(glideEndTargetRef.current, eased);
        glideCurrentTargetRef.current.lerp(desiredLookScratch.current, dampFactor(8.5, delta));
      }

      camera.up.set(0, 1, 0);
      camera.lookAt(glideCurrentTargetRef.current);

      emitLightingIfChanged(camera.position, activeZone, t < 0.99);
      updateRoofStateIfChanged(camera.position, activeZone, stageMode, glideIsOverheadRef.current);

      if (glideProgressRef.current >= 1) {
        glideCurveRef.current = null;
        glideIsOverheadRef.current = false;
        handoffToOrbitControls(glideEndTargetRef.current, desiredPos.current);
        emitLightingIfChanged(camera.position, activeZone, false);
        updateRoofStateIfChanged(camera.position, activeZone, stageMode, false);
      }
    } else {
      // Free-Walk WASD / Arrow di zona interior terhubung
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
          walkDeltaVec.current.normalize().multiplyScalar(delta * 4.6);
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

      // Kolisi Fisik Solid Always-On (terverifikasi 0.000m delta di semua preset!)
      clampCameraToSolidArena(
        camera.position,
        controlsRef.current?.target ?? null,
        activeZone,
        false,
        allowOverheadZoom,
      );

      // Smart Altitude Roof State Machine saat user zoom-out / zoom-in manual!
      updateRoofStateIfChanged(camera.position, activeZone, stageMode, false);
    }

    if (cameraTelemetryRef) {
      camera.getWorldDirection(dirVec.current);
      cameraTelemetryRef.current.x = camera.position.x;
      cameraTelemetryRef.current.y = camera.position.y;
      cameraTelemetryRef.current.z = camera.position.z;
      cameraTelemetryRef.current.yawRad = Math.atan2(dirVec.current.x, dirVec.current.z);
      cameraTelemetryRef.current.zone = walkedZoneRef.current;
    }

    const nowGliding = Boolean(glideCurveRef.current && glideProgressRef.current < 1);
    if (nowGliding !== wasGlidingRef.current) {
      wasGlidingRef.current = nowGliding;
      onGlidingChange?.(nowGliding);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isPov && !isCctvPov}
      enableDamping
      dampingFactor={0.075}
      minDistance={orbitLimits.minDistance}
      maxDistance={orbitLimits.maxDistance}
      minPolarAngle={orbitLimits.minPolarAngle}
      maxPolarAngle={orbitLimits.maxPolarAngle}
    />
  );
}

export function StadiumScene3D(props: StadiumSceneProps) {
  const activeZone = props.activeZone ?? "MAIN_ARENA";
  const roofMode = props.roofMode ?? "AUTO";
  const isPov = activeZone === "MAIN_ARENA" && props.stageMode === "POV";

  const [isRoofCutaway, setIsRoofCutaway] = useState<boolean>(roofMode === "OPEN");
  const [isGliding, setIsGliding] = useState<boolean>(false);
  const [liveLights, setLiveLights] = useState<LiveLightingState>({
    lobbyAndPavilions: false,
    skyVip: false,
    backOfHouse: false,
    corridors: false,
  });

  const handleRoofChange = useCallback(
    (open: boolean) => {
      setIsRoofCutaway(open);
      props.onRoofOpenStateChange?.(open);
    },
    [props.onRoofOpenStateChange],
  );

  const lobbyLightsOn =
    liveLights.lobbyAndPavilions ||
    activeZone === "MAIN_LOBBY" ||
    activeZone === "WEST_PROMENADE" ||
    activeZone === "UNDERSTAND_CORRIDOR" ||
    activeZone === "MUSHOLA_PAVILION" ||
    activeZone === "FNB_PAVILION";

  const skyVipLightsOn = liveLights.skyVip || activeZone === "SKY_VIP_RESTO";

  // V21 Smart Zone Occlusion Culling (memakai visible={...}, bukan unmount -> 0 ms stutter saat pindah zona)
  const simOn = props.simulationActive ?? true;
  const isBohZone =
    activeZone === "PLAYER_TUNNEL" ||
    activeZone === "SECURITY_CENTER" ||
    activeZone.startsWith("HOME_") ||
    activeZone.startsWith("AWAY_");
  const isEnclosedBohRoom =
    activeZone.startsWith("HOME_") || activeZone.startsWith("AWAY_");
  const isLobbyOrConcourse =
    activeZone === "MAIN_LOBBY" ||
    activeZone === "WEST_PROMENADE" ||
    activeZone === "UNDERSTAND_CORRIDOR" ||
    activeZone === "MUSHOLA_PAVILION" ||
    activeZone === "FNB_PAVILION";
  const isMainBowl =
    activeZone === "MAIN_ARENA" ||
    activeZone === "SKY_VIP_RESTO" ||
    activeZone === "COMMENTATOR_BOOTH";
  const isExt = isExteriorZone(activeZone);
  const showAll =
    isRoofCutaway || isGliding || activeZone === "SECURITY_CENTER" || Boolean(props.activeCctvId);

  const showExteriorCampus = showAll || !isEnclosedBohRoom;
  const showBackOfHouse = showAll || isBohZone || isExt;
  const showLobbyAndPavilions = showAll || isLobbyOrConcourse || isExt;
  const showSkyVip = showAll || isMainBowl || isExt;
  const showFoldingChairs = showAll || isMainBowl;
  const showTraining = showAll || isMainBowl || activeZone === "PLAYER_TUNNEL";
  const showInteriorNpcs = showAll || !isEnclosedBohRoom;

  return (
    <div
      className={`w-full h-full relative ${isPov || Boolean(props.activeCctvId) ? "cursor-grab active:cursor-grabbing" : ""}`}
      data-testid="stadium-3d-canvas"
      data-stage={props.stageMode}
      data-zone={activeZone}
      data-roof-open={isRoofCutaway ? "true" : "false"}
    >
      <Canvas
        shadows
        dpr={[1, 1.25]}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: props.isDaylight ? 1.03 : 1.0,
        }}
        camera={{ position: [0.0, 11.4, 33.8], fov: 58, near: 0.18, far: 620 }}
      >
        <SmartShadowManager
          simulationActive={simOn}
          dirtyKey={`${props.isDaylight}-${isRoofCutaway}-${activeZone}-${simOn}-${showAll}`}
        />
        <PerfDiagnosticsBridge />
        <ArenaLightingAndIBL isDaylight={props.isDaylight} isRoofCutaway={isRoofCutaway} />

        <group visible={showExteriorCampus}>
          <ArenaExteriorCampusMesh
            isDaylight={props.isDaylight}
            isCutawayOverview={isRoofCutaway}
            scoreboard={props.scoreboard}
            simulationActive={simOn && showExteriorCampus}
          />
        </group>

        <IndoorArenaMesh
          isDaylight={props.isDaylight}
          scoreboard={props.scoreboard}
          isCutawayOverview={isRoofCutaway}
          simulationActive={simOn && showTraining}
        />
        <ArenaMicroDetails isCutawayOverview={isRoofCutaway} />

        <group visible={showTraining}>
          <FutsalTrainingSimulation simulationActive={simOn && showTraining} />
        </group>

        <group visible={showInteriorNpcs}>
          <ArenaInteriorNPCs simulationActive={simOn && showInteriorNpcs} />
        </group>

        <StadiumCctvNetwork activeZone={activeZone} activeCctvId={props.activeCctvId ?? null} />

        <group visible={showBackOfHouse}>
          <ArenaCorridorsMesh
            isDaylight={props.isDaylight}
            activeZone={liveLights.corridors ? "PLAYER_TUNNEL" : activeZone}
            isCutawayOverview={isRoofCutaway}
          />
          <ArenaBackOfHouseMesh activeZone={activeZone} isCutawayOverview={isRoofCutaway} />
        </group>

        <group visible={showSkyVip}>
          <ArenaSkyVipRestoMesh
            isCutawayOverview={isRoofCutaway}
            lightsActive={skyVipLightsOn}
          />
        </group>

        <group visible={showLobbyAndPavilions}>
          <ArenaLobbyAndUnderStandMesh
            isDaylight={props.isDaylight}
            isCutawayOverview={isRoofCutaway}
            lightsActive={lobbyLightsOn}
          />
        </group>

        <group visible={showFoldingChairs}>
          <FoldingChairsMesh
            seats={props.seats}
            blocks={props.blocks}
            selectedSeats={props.selectedSeats}
            povSeatId={props.povSeat?.id || null}
            isPovMode={isPov}
            onSelectSeat={props.onSelectSeat}
            onHoverSeat={props.onHoverSeat}
          />
        </group>

        {props.children}
        <SpatialCameraRig
          stageMode={props.stageMode}
          activeZone={activeZone}
          roofMode={roofMode}
          isRoofCutaway={isRoofCutaway}
          activeCctvId={props.activeCctvId ?? null}
          selectedStand={props.selectedStand}
          selectedBlock={props.selectedBlock}
          povSeat={props.povSeat}
          cameraSnapTick={props.cameraSnapTick}
          onZoneWalkChange={props.onZoneWalkChange}
          onLiveLightingChange={setLiveLights}
          onRoofCutawayChange={handleRoofChange}
          onGlidingChange={setIsGliding}
          cameraTelemetryRef={props.cameraTelemetryRef}
        />
      </Canvas>
    </div>
  );
}
