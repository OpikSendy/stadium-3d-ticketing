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
      <color attach="background" args={[isDaylight ? "#cbd5e1" : "#0b1120"]} />
      {!isDaylight && <fog attach="fog" args={["#0b1120", 48, 96]} />}

      {/* Ambient rendah-sedang agar tangga beton, sudut terowongan, & rangka atap punya kontras kedalaman realistis */}
      <ambientLight intensity={isDaylight ? 0.42 : 0.22} />
      <hemisphereLight
        args={[
          isDaylight ? "#f8fafc" : "#94a3b8",
          isDaylight ? "#334155" : "#090d16",
          isDaylight ? 0.72 : 0.36,
        ]}
      />

      {/* Key Directional Light dari atas arena */}
      <directionalLight
        position={[10, 24, 12]}
        intensity={isDaylight ? 1.4 : 0.85}
        color={isDaylight ? "#ffffff" : "#e2e8f0"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* 4 Studio Overhead Arena Floodlight Pools untuk highlight lantai vinyl & kursi */}
      <pointLight position={[-7, 12.8, -11]} intensity={isDaylight ? 65 : 95} distance={42} color="#f8fafc" />
      <pointLight position={[7, 12.8, -11]} intensity={isDaylight ? 65 : 95} distance={42} color="#f8fafc" />
      <pointLight position={[-7, 12.8, 11]} intensity={isDaylight ? 65 : 95} distance={42} color="#f8fafc" />
      <pointLight position={[7, 12.8, 11]} intensity={isDaylight ? 65 : 95} distance={42} color="#f8fafc" />

      {/* Studio Arena IBL: 6 panel LED plafon memantul realistis di lantai vinyl biru & engsel silver */}
      <Environment resolution={128} frames={1}>
        {[-12, 0, 12].map((zOff) => (
          <React.Fragment key={`lf-${zOff}`}>
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.2 : 2.2}
              color="#ffffff"
              position={[-6, 13.5, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[4.5, 2.2, 1]}
            />
            <Lightformer
              form="rect"
              intensity={isDaylight ? 3.2 : 2.2}
              color="#ffffff"
              position={[6, 13.5, zOff]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[4.5, 2.2, 1]}
            />
          </React.Fragment>
        ))}
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.15 : 0.4}
          color="#e2e8f0"
          position={[20, 10, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[36, 3.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={isDaylight ? 1.15 : 0.4}
          color="#e2e8f0"
          position={[-20, 10, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[36, 3.2, 1]}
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

  // Tahap 1 Default: Sudut tinggi arsitektural dari Selatan membingkai 4 tribun, 2 gawang, & jumbotron utuh (1:1 Mockup Stage 1)
  const desiredPos = useRef(new THREE.Vector3(3.4, 11.2, 27.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.4, -3.6));
  const desiredFov = useRef(56);
  const transitioning = useRef(false);

  // State khusus Stage 4 (True Anthropometric Seat POV)
  const povEyePos = useRef(new THREE.Vector3(14.55, 2.14, -5.28));
  const baseAzimuth = useRef(-Math.PI / 2);
  const baseElevation = useRef(-0.18);
  const yawOffset = useRef(0);
  const pitchOffset = useRef(0);
  const isDraggingPov = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const prevStageRef = useRef<StageMode>(stageMode);

  useEffect(() => {
    const prevStage = prevStageRef.current;
    prevStageRef.current = stageMode;

    if (stageMode === "POV" && selectedSeat) {
      const stand = selectedBlock?.standCode || "EAST";
      const facingYaw = getSeatFacingYaw(stand);
      const fwdX = Math.sin(facingYaw);
      const fwdZ = Math.cos(facingYaw);

      // Kalibrasi antropometris 1:1 Mockup Stage 4:
      // Mata di z = -0.165, y = +0.53 dengan fov = 72° & pitch -10° membingkai:
      // - Atas: rangka atap baja lengkung + jumbotron BTS 0 - 0 BSP
      // - Tengah: lapangan futsal royal-blue + gawang + tribun seberang 6 baris penuh
      // - Bawah: punggung kursi baris depan + kedua armrest hitam + bibir depan dudukan oranye kursi sendiri!
      const backOffset = -0.165;
      povEyePos.current.set(
        selectedSeat.posX + fwdX * backOffset,
        selectedSeat.posY + 0.53,
        selectedSeat.posZ + fwdZ * backOffset,
      );

      // Arah pandang awal 100% tegak lurus searah hadap kursi
      baseAzimuth.current = facingYaw;
      baseElevation.current = -0.17 - (selectedSeat.rowNo - 1) * 0.018;
      yawOffset.current = 0;
      pitchOffset.current = 0;
      desiredFov.current = 72;
      transitioning.current = true;
      return;
    }

    // Tetap stabil saat user klik kursi berbeda di dalam blok yang sama pada tahap BLOCK
    if (stageMode === "BLOCK" && prevStage === "BLOCK" && selectedBlock) {
      return;
    }

    if (stageMode === "BLOCK" && selectedBlock) {
      const yaw = getSeatFacingYaw(selectedBlock.standCode);
      const fwdX = Math.sin(yaw);
      const fwdZ = Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);

      // Zoom 3/4 rendah tepat di depan 6x12 kursi lipat blok terpilih (1:1 Mockup Stage 3)
      desiredPos.current.set(
        selectedBlock.centerX + fwdX * 6.5 + rightX * 2.5,
        selectedBlock.centerY + 1.45,
        selectedBlock.centerZ + fwdZ * 6.5 + rightZ * 2.5,
      );
      desiredTarget.current.set(
        selectedBlock.centerX,
        selectedBlock.centerY - 0.1,
        selectedBlock.centerZ,
      );
      desiredFov.current = 46;
      transitioning.current = true;
      return;
    }

    if (stageMode === "STAND" && selectedStand) {
      desiredFov.current = 52;
      if (selectedStand === "EAST") {
        desiredPos.current.set(-6.4, 3.65, 0.0);
        desiredTarget.current.set(15.6, 2.35, 0.0);
      } else if (selectedStand === "WEST") {
        desiredPos.current.set(6.4, 3.65, 0.0);
        desiredTarget.current.set(-15.6, 2.35, 0.0);
      } else if (selectedStand === "NORTH") {
        desiredPos.current.set(0.0, 3.65, -4.2);
        desiredTarget.current.set(0.0, 2.35, -25.4);
      } else {
        desiredPos.current.set(0.0, 3.65, 4.2);
        desiredTarget.current.set(0.0, 2.35, 25.4);
      }
      transitioning.current = true;
      return;
    }

    // Tahap 1: OVERVIEW (POV dari Luar / Atas Lapangan)
    desiredPos.current.set(3.4, 11.2, 27.6);
    desiredTarget.current.set(0, 1.4, -3.6);
    desiredFov.current = 56;
    transitioning.current = true;
  }, [stageMode, selectedStand, selectedBlock, selectedSeat]);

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
  }, [gl, stageMode]);

  useFrame((_, delta) => {
    const perspCam = camera as THREE.PerspectiveCamera;
    const fovDiff = desiredFov.current - perspCam.fov;
    if (Math.abs(fovDiff) > 0.05) {
      perspCam.fov += fovDiff * Math.min(1, delta * 6.5);
      perspCam.updateProjectionMatrix();
    }

    if (stageMode === "POV") {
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
      maxDistance={38}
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
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: props.isDaylight ? 1.06 : 1.02,
        }}
        camera={{ position: [3.4, 11.2, 27.6], fov: 56, near: 0.04, far: 180 }}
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
