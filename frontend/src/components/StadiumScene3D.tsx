"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { BlockSummary, SeatItem } from "@/lib/api";
import { IndoorArenaMesh } from "./IndoorArenaMesh";
import { FoldingChairsMesh, getSeatFacingYaw } from "./FoldingChairsMesh";

export type StageMode = "OVERVIEW" | "STAND" | "BLOCK" | "POV";

interface StadiumSceneProps {
  seats: SeatItem[];
  blocks: BlockSummary[];
  stageMode: StageMode;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  selectedSeat: SeatItem | null;
  isDaylight: boolean;
  scoreboard: {
    competition: string;
    homeCode: string;
    awayCode: string;
  };
  onSelectSeat: (seat: SeatItem) => void;
}

function ArenaLightingAndIBL({ isDaylight }: { isDaylight: boolean }) {
  return (
    <>
      <color attach="background" args={[isDaylight ? "#d8e2ee" : "#0f172a"]} />
      <ambientLight intensity={isDaylight ? 0.65 : 0.38} />
      <hemisphereLight
        args={[
          isDaylight ? "#ffffff" : "#94a3b8",
          isDaylight ? "#64748b" : "#0f172a",
          isDaylight ? 0.85 : 0.45,
        ]}
      />
      <directionalLight
        position={[11, 22, 12]}
        intensity={isDaylight ? 1.45 : 0.9}
        color={isDaylight ? "#ffffff" : "#e2e8f0"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight
        position={[0, 14.2, -10]}
        intensity={isDaylight ? 75 : 105}
        distance={46}
        color="#f8fafc"
      />
      <pointLight
        position={[0, 14.2, 10]}
        intensity={isDaylight ? 75 : 105}
        distance={46}
        color="#f8fafc"
      />

      {/* Procedural Studio Arena IBL untuk pantulan PBR alami di lantai vinyl futsal & polimer kursi */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={isDaylight ? 2.4 : 1.6}
          color="#ffffff"
          position={[0, 14, -10]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 2.4 : 1.6}
          color="#ffffff"
          position={[0, 14, 10]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.1 : 0.55}
          color="#e0f2fe"
          position={[18, 9, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[32, 4, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.1 : 0.55}
          color="#e0f2fe"
          position={[-18, 9, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[32, 4, 1]}
        />
      </Environment>
    </>
  );
}

function SpatialCameraRig({
  stageMode,
  selectedStand,
  selectedBlock,
  selectedSeat,
}: {
  stageMode: StageMode;
  selectedStand: string | null;
  selectedBlock: BlockSummary | null;
  selectedSeat: SeatItem | null;
}) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);

  const desiredPos = useRef(new THREE.Vector3(8.5, 11.4, 24.4));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.0, -3.5));
  const desiredFov = useRef(52);
  const transitioning = useRef(false);

  // State khusus Stage 4 (True Anthropometric Seat POV)
  const povEyePos = useRef(new THREE.Vector3(14.79, 2.31, -4.46));
  const baseAzimuth = useRef(-Math.PI / 2);
  const baseElevation = useRef(-0.24);
  const yawOffset = useRef(0);
  const pitchOffset = useRef(0);
  const isDraggingPov = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const prevStageRef = useRef<StageMode>(stageMode);

  // Perbarui target kamera saat perpindahan tahap atau blok/kursi
  useEffect(() => {
    const prevStage = prevStageRef.current;
    prevStageRef.current = stageMode;

    if (stageMode === "POV" && selectedSeat) {
      const stand = selectedBlock?.standCode || "EAST";
      const facingYaw = getSeatFacingYaw(stand);
      const fwdX = Math.sin(facingYaw);
      const fwdZ = Math.cos(facingYaw);

      // Posisi mata duduk antropometris tepat di kursi terpilih (sandaran di z=-0.19, mata di z=-0.17, y=+0.56)
      // sehingga ujung dudukan oranye terbuka, kedua armrest, kursi tetangga, dan punggung baris depan terlihat alami!
      const backOffset = -0.17;
      povEyePos.current.set(
        selectedSeat.posX + fwdX * backOffset,
        selectedSeat.posY + 0.56,
        selectedSeat.posZ + fwdZ * backOffset,
      );

      // Arah pandang awal 100% tegak lurus searah hadap kursi (tanpa miring paksa ke pojok)
      baseAzimuth.current = facingYaw;
      baseElevation.current = -0.24 - (selectedSeat.rowNo - 1) * 0.024;
      yawOffset.current = 0;
      pitchOffset.current = 0;
      desiredFov.current = 68;
      transitioning.current = true;
      return;
    }

    // Jika tetap di tahap BLOCK dan user hanya mengklik kursi berbeda di blok yang sama, jangan ganggu sudut kamera
    if (stageMode === "BLOCK" && prevStage === "BLOCK" && selectedBlock) {
      return;
    }

    if (stageMode === "BLOCK" && selectedBlock) {
      const yaw = getSeatFacingYaw(selectedBlock.standCode);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      // Zoom 3/4 rendah tepat di depan 4 baris kursi lipat blok terpilih (1:1 Mock Stage 3)
      desiredPos.current.set(
        selectedBlock.centerX + fwdX * 6.0 + rightX * 2.1,
        selectedBlock.centerY + 1.35,
        selectedBlock.centerZ + fwdZ * 6.0 + rightZ * 2.1,
      );
      desiredTarget.current.set(
        selectedBlock.centerX,
        selectedBlock.centerY - 0.05,
        selectedBlock.centerZ,
      );
      desiredFov.current = 48;
      transitioning.current = true;
      return;
    }

    if (stageMode === "STAND" && selectedStand) {
      desiredFov.current = 52;
      if (selectedStand === "EAST") {
        desiredPos.current.set(-5.2, 3.65, 0.0);
        desiredTarget.current.set(15.2, 2.25, 0.0);
      } else if (selectedStand === "WEST") {
        desiredPos.current.set(5.2, 3.65, 0.0);
        desiredTarget.current.set(-15.2, 2.25, 0.0);
      } else if (selectedStand === "NORTH") {
        desiredPos.current.set(0.0, 3.65, -4.5);
        desiredTarget.current.set(0.0, 2.25, -25.0);
      } else {
        desiredPos.current.set(0.0, 3.65, 4.5);
        desiredTarget.current.set(0.0, 2.25, 25.0);
      }
      transitioning.current = true;
      return;
    }

    // Tahap 1: OVERVIEW (POV dari Luar / Atas Lapangan)
    desiredPos.current.set(8.5, 11.4, 24.4);
    desiredTarget.current.set(0, 1.0, -3.5);
    desiredFov.current = 52;
    transitioning.current = true;
  }, [stageMode, selectedStand, selectedBlock, selectedSeat]);

  // Pointer drag 360° khusus saat duduk di kursi (Stage 4 POV)
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    function onPointerDown(ev: PointerEvent) {
      if (stageMode !== "POV") return;
      isDraggingPov.current = true;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };
    }

    function onPointerMove(ev: PointerEvent) {
      if (!isDraggingPov.current || stageMode !== "POV") return;
      const dx = ev.clientX - lastPointer.current.x;
      const dy = ev.clientY - lastPointer.current.y;
      lastPointer.current = { x: ev.clientX, y: ev.clientY };

      // Putar kepala penuh 360° (yaw) & menunduk lihat kursi sendiri / menengadah ke atap (pitch)
      yawOffset.current -= dx * 0.0048;
      pitchOffset.current = THREE.MathUtils.clamp(
        pitchOffset.current - dy * 0.0042,
        -0.95,
        0.95,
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
  }, [gl, stageMode]);

  useFrame((_, delta) => {
    const perspCam = camera as THREE.PerspectiveCamera;
    const fovDiff = desiredFov.current - perspCam.fov;
    if (Math.abs(fovDiff) > 0.05) {
      perspCam.fov += fovDiff * Math.min(1, delta * 6.5);
      perspCam.updateProjectionMatrix();
    }

    if (stageMode === "POV") {
      const speed = Math.min(1, delta * 7.5);
      if (camera.position.distanceTo(povEyePos.current) > 0.015) {
        camera.position.lerp(povEyePos.current, speed);
      } else {
        camera.position.copy(povEyePos.current);
      }

      const az = baseAzimuth.current + yawOffset.current;
      const el = THREE.MathUtils.clamp(baseElevation.current + pitchOffset.current, -1.15, 0.78);

      const lookX = camera.position.x + Math.sin(az) * Math.cos(el) * 10;
      const lookY = camera.position.y + Math.sin(el) * 10;
      const lookZ = camera.position.z + Math.cos(az) * Math.cos(el) * 10;

      camera.up.set(0, 1, 0);
      camera.lookAt(lookX, lookY, lookZ);
      return;
    }

    if (!transitioning.current) return;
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
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={stageMode !== "POV"}
      enableDamping
      dampingFactor={0.08}
      minDistance={3.5}
      maxDistance={36}
      maxPolarAngle={Math.PI * 0.47}
      minPolarAngle={0.18}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
}

export function StadiumScene3D(props: StadiumSceneProps) {
  const isPov = props.stageMode === "POV";

  return (
    <div
      className={`w-full h-full relative ${isPov ? "cursor-grab active:cursor-grabbing" : ""}`}
      data-testid="stadium-3d-canvas"
      data-stage={props.stageMode}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ position: [8.5, 11.4, 24.4], fov: 52, near: 0.04, far: 180 }}
      >
        <ArenaLightingAndIBL isDaylight={props.isDaylight} />
        <IndoorArenaMesh isDaylight={props.isDaylight} scoreboard={props.scoreboard} />
        <FoldingChairsMesh
          seats={props.seats}
          blocks={props.blocks}
          selectedSeat={props.selectedSeat}
          isPovMode={isPov}
          onSelectSeat={props.onSelectSeat}
        />
        <SpatialCameraRig
          stageMode={props.stageMode}
          selectedStand={props.selectedStand}
          selectedBlock={props.selectedBlock}
          selectedSeat={props.selectedSeat}
        />
      </Canvas>
    </div>
  );
}
