"use client";

import React, { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";

export type HumanPoseType =
  | "idle_stand"
  | "walk"
  | "jog"
  | "kick"
  | "gk_ready"
  | "gk_dive_left"
  | "gk_dive_right"
  | "sit_idle"
  | "sit_talk"
  | "sit_desk"
  | "coach_observe";

export interface HumanRigHandle {
  root: THREE.Group | null;
  pelvis: THREE.Group | null;
  torso: THREE.Group | null;
  head: THREE.Group | null;
  leftLeg: THREE.Group | null;
  rightLeg: THREE.Group | null;
  leftKnee: THREE.Group | null;
  rightKnee: THREE.Group | null;
  leftArm: THREE.Group | null;
  rightArm: THREE.Group | null;
  leftElbow: THREE.Group | null;
  rightElbow: THREE.Group | null;
}

export interface HumanRigProps {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  skinColor?: string;
  hairColor?: string;
  topColor?: string;
  topAccentColor?: string;
  bottomColor?: string;
  sockColor?: string;
  shoeColor?: string;
  shortSleeves?: boolean;
  shorts?: boolean;
  glovesColor?: string | null;
  headAccessory?: "none" | "cap" | "headset";
  handProp?: "none" | "clipboard" | "camera" | "coffee";
  showContactShadow?: boolean;
  castShadow?: boolean;
}

// Shared Geometry Cache (1 set BufferGeometry di GPU untuk seluruh karakter di stadion -> 60 FPS!)
let cachedGeoms: {
  head: THREE.SphereGeometry;
  hair: THREE.SphereGeometry;
  neck: THREE.CylinderGeometry;
  torso: THREE.CylinderGeometry;
  pelvis: THREE.CylinderGeometry;
  upperArm: THREE.CapsuleGeometry;
  forearm: THREE.CapsuleGeometry;
  hand: THREE.SphereGeometry;
  thigh: THREE.CapsuleGeometry;
  shin: THREE.CapsuleGeometry;
  shoe: THREE.BoxGeometry;
  shadowDisc: THREE.CircleGeometry;
} | null = null;

function getHumanSharedGeometries() {
  if (cachedGeoms) return cachedGeoms;
  cachedGeoms = {
    head: new THREE.SphereGeometry(0.112, 14, 12),
    hair: new THREE.SphereGeometry(0.118, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    neck: new THREE.CylinderGeometry(0.044, 0.052, 0.08, 10),
    torso: new THREE.CylinderGeometry(0.185, 0.142, 0.48, 12),
    pelvis: new THREE.CylinderGeometry(0.145, 0.135, 0.14, 12),
    upperArm: new THREE.CapsuleGeometry(0.046, 0.2, 4, 8),
    forearm: new THREE.CapsuleGeometry(0.038, 0.19, 4, 8),
    hand: new THREE.SphereGeometry(0.044, 8, 8),
    thigh: new THREE.CapsuleGeometry(0.068, 0.28, 4, 8),
    shin: new THREE.CapsuleGeometry(0.052, 0.28, 4, 8),
    shoe: new THREE.BoxGeometry(0.1, 0.075, 0.23),
    shadowDisc: new THREE.CircleGeometry(0.32, 14),
  };
  return cachedGeoms;
}

/**
 * Menggerakkan seluruh sendi karakter secara prosedural di dalam `useFrame` (0 alokasi memori).
 * Konvensi orientasi lokal: +Z = depan, +Y = atas, +X = kiri karakter.
 */
export function applyHumanPose(
  rig: HumanRigHandle | null,
  pose: HumanPoseType,
  phase: number,
  intensity = 1,
): void {
  if (!rig || !rig.pelvis || !rig.torso || !rig.head) return;
  const {
    pelvis,
    torso,
    head,
    leftLeg,
    rightLeg,
    leftKnee,
    rightKnee,
    leftArm,
    rightArm,
    leftElbow,
    rightElbow,
  } = rig;

  // Reset transform dasar sebelum menerapkan pose aktif
  pelvis.position.set(0, 0.88, 0);
  pelvis.rotation.set(0, 0, 0);
  torso.rotation.set(0, 0, 0);
  head.rotation.set(0, 0, 0);

  if (pose === "walk") {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const amp = 0.46 * intensity;

    pelvis.position.y = 0.87 + Math.abs(c) * 0.035;
    torso.rotation.x = 0.05;
    torso.rotation.y = -s * 0.08 * intensity;

    if (leftLeg) leftLeg.rotation.x = -s * amp;
    if (rightLeg) rightLeg.rotation.x = s * amp;
    if (leftKnee) leftKnee.rotation.x = Math.max(0.05, c * 0.42 * intensity);
    if (rightKnee) rightKnee.rotation.x = Math.max(0.05, -c * 0.42 * intensity);

    if (leftArm) {
      leftArm.rotation.x = s * amp * 0.85;
      leftArm.rotation.z = 0.06;
    }
    if (rightArm) {
      rightArm.rotation.x = -s * amp * 0.85;
      rightArm.rotation.z = -0.06;
    }
    if (leftElbow) leftElbow.rotation.x = -0.22 - Math.max(0, -s) * 0.25;
    if (rightElbow) rightElbow.rotation.x = -0.22 - Math.max(0, s) * 0.25;
    return;
  }

  if (pose === "jog") {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const amp = 0.78 * intensity;

    pelvis.position.y = 0.84 + Math.abs(c) * 0.065;
    torso.rotation.x = 0.16;
    torso.rotation.y = -s * 0.14 * intensity;
    head.rotation.x = -0.1;

    if (leftLeg) leftLeg.rotation.x = -s * amp;
    if (rightLeg) rightLeg.rotation.x = s * amp;
    if (leftKnee) leftKnee.rotation.x = Math.max(0.14, (0.35 + c * 0.75) * intensity);
    if (rightKnee) rightKnee.rotation.x = Math.max(0.14, (0.35 - c * 0.75) * intensity);

    if (leftArm) {
      leftArm.rotation.x = s * amp * 0.9;
      leftArm.rotation.z = 0.12;
    }
    if (rightArm) {
      rightArm.rotation.x = -s * amp * 0.9;
      rightArm.rotation.z = -0.12;
    }
    if (leftElbow) leftElbow.rotation.x = -1.05;
    if (rightElbow) rightElbow.rotation.x = -1.05;
    return;
  }

  if (pose === "kick") {
    // phase: 0..1 (0..0.45 windup, 0.45..0.75 snap strike, 0.75..1.0 follow-through)
    const p = THREE.MathUtils.clamp(phase, 0, 1);
    const kickSwing =
      p < 0.45
        ? THREE.MathUtils.lerp(0.1, 0.75, p / 0.45)
        : p < 0.72
          ? THREE.MathUtils.lerp(0.75, -1.05, (p - 0.45) / 0.27)
          : THREE.MathUtils.lerp(-1.05, -0.15, (p - 0.72) / 0.28);
    const kickKnee =
      p < 0.45 ? THREE.MathUtils.lerp(0.15, 1.05, p / 0.45) : THREE.MathUtils.lerp(0.9, 0.12, (p - 0.45) / 0.55);

    pelvis.position.y = 0.84;
    torso.rotation.x = 0.12;
    torso.rotation.y = kickSwing * 0.28;

    if (leftLeg) leftLeg.rotation.x = -0.18;
    if (leftKnee) leftKnee.rotation.x = 0.24;
    if (rightLeg) rightLeg.rotation.x = kickSwing;
    if (rightKnee) rightKnee.rotation.x = kickKnee;

    if (leftArm) {
      leftArm.rotation.x = -0.55;
      leftArm.rotation.z = 0.32;
    }
    if (rightArm) {
      rightArm.rotation.x = 0.35;
      rightArm.rotation.z = -0.28;
    }
    if (leftElbow) leftElbow.rotation.x = -0.5;
    if (rightElbow) rightElbow.rotation.x = -0.45;
    return;
  }

  if (pose === "gk_ready") {
    const bounce = Math.sin(phase) * 0.035;
    pelvis.position.y = 0.77 + bounce;
    torso.rotation.x = 0.28;
    head.rotation.x = -0.2;

    if (leftLeg) {
      leftLeg.rotation.x = -0.42;
      leftLeg.rotation.z = 0.16;
    }
    if (rightLeg) {
      rightLeg.rotation.x = -0.42;
      rightLeg.rotation.z = -0.16;
    }
    if (leftKnee) leftKnee.rotation.x = 0.78;
    if (rightKnee) rightKnee.rotation.x = 0.78;

    if (leftArm) {
      leftArm.rotation.x = -0.78;
      leftArm.rotation.z = 0.42;
    }
    if (rightArm) {
      rightArm.rotation.x = -0.78;
      rightArm.rotation.z = -0.42;
    }
    if (leftElbow) leftElbow.rotation.x = -0.75;
    if (rightElbow) rightElbow.rotation.x = -0.75;
    return;
  }

  if (pose === "gk_dive_left" || pose === "gk_dive_right") {
    // dir = +1 -> dive ke lokal +X (kiri kiper), -1 -> dive ke lokal -X (kanan kiper)
    const dir = pose === "gk_dive_left" ? 1 : -1;
    const ext = THREE.MathUtils.clamp(intensity, 0, 1);

    pelvis.position.y = THREE.MathUtils.lerp(0.77, 0.38, ext);
    pelvis.rotation.z = -dir * 1.24 * ext;
    torso.rotation.x = 0.08;

    if (leftLeg) leftLeg.rotation.x = -0.18 * ext;
    if (rightLeg) rightLeg.rotation.x = 0.22 * ext;
    if (leftKnee) leftKnee.rotation.x = 0.25;
    if (rightKnee) rightKnee.rotation.x = 0.35;

    if (leftArm) {
      leftArm.rotation.x = -2.55 * ext;
      leftArm.rotation.z = 0.18;
    }
    if (rightArm) {
      rightArm.rotation.x = -2.45 * ext;
      rightArm.rotation.z = -0.18;
    }
    if (leftElbow) leftElbow.rotation.x = -0.15;
    if (rightElbow) rightElbow.rotation.x = -0.15;
    return;
  }

  if (pose === "sit_idle" || pose === "sit_talk" || pose === "sit_desk") {
    const breath = Math.sin(phase) * 0.015;
    pelvis.position.set(0, 0.45, 0.02);
    torso.rotation.x = pose === "sit_desk" ? 0.12 : -0.05 + breath;
    head.rotation.y = pose === "sit_talk" ? Math.sin(phase * 0.7) * 0.22 : Math.sin(phase * 0.45) * 0.12;
    head.rotation.x = pose === "sit_desk" ? 0.12 : Math.sin(phase * 0.9) * 0.05;

    if (leftLeg) {
      leftLeg.rotation.set(-1.52, 0, 0.06);
    }
    if (rightLeg) {
      rightLeg.rotation.set(-1.52, 0, -0.06);
    }
    if (leftKnee) leftKnee.rotation.x = 1.48;
    if (rightKnee) rightKnee.rotation.x = 1.48;

    if (pose === "sit_desk") {
      if (leftArm) {
        leftArm.rotation.set(-0.62, 0, 0.1);
      }
      if (rightArm) {
        rightArm.rotation.set(-0.62 + Math.sin(phase * 1.4) * 0.06, 0, -0.1);
      }
      if (leftElbow) leftElbow.rotation.x = -0.85;
      if (rightElbow) rightElbow.rotation.x = -0.88;
    } else {
      const gesture = pose === "sit_talk" ? Math.sin(phase * 1.3) * 0.14 : 0;
      if (leftArm) leftArm.rotation.set(-0.34, 0, 0.1);
      if (rightArm) rightArm.rotation.set(-0.42 - gesture, 0, -0.1);
      if (leftElbow) leftElbow.rotation.x = -0.95;
      if (rightElbow) rightElbow.rotation.x = -1.05 - gesture * 0.6;
    }
    return;
  }

  if (pose === "coach_observe") {
    const s = Math.sin(phase);
    pelvis.position.y = 0.87 + Math.abs(Math.cos(phase)) * 0.02 * intensity;
    torso.rotation.x = 0.04;
    head.rotation.y = Math.sin(phase * 0.35) * 0.28;

    if (leftLeg) leftLeg.rotation.x = -s * 0.28 * intensity;
    if (rightLeg) rightLeg.rotation.x = s * 0.28 * intensity;
    if (leftKnee) leftKnee.rotation.x = Math.max(0.04, Math.cos(phase) * 0.24 * intensity);
    if (rightKnee) rightKnee.rotation.x = Math.max(0.04, -Math.cos(phase) * 0.24 * intensity);

    // Tangan kiri memegang clipboard di depan dada, tangan kanan memberi isyarat taktik
    if (leftArm) {
      leftArm.rotation.set(-0.45, 0, 0.14);
    }
    if (leftElbow) leftElbow.rotation.x = -1.15;
    if (rightArm) {
      rightArm.rotation.set(-0.32 + Math.sin(phase * 0.6) * 0.22, 0, -0.16);
    }
    if (rightElbow) rightElbow.rotation.x = -0.78 + Math.sin(phase * 0.6) * 0.18;
    return;
  }

  // Default: idle_stand (bernapas & menoleh halus natural)
  pelvis.position.y = 0.88;
  torso.rotation.x = Math.sin(phase * 0.8) * 0.02;
  head.rotation.y = Math.sin(phase * 0.45) * 0.18;
  if (leftLeg) leftLeg.rotation.set(0, 0, 0.03);
  if (rightLeg) rightLeg.rotation.set(0, 0, -0.03);
  if (leftKnee) leftKnee.rotation.x = 0.04;
  if (rightKnee) rightKnee.rotation.x = 0.04;
  if (leftArm) leftArm.rotation.set(-0.04, 0, 0.08);
  if (rightArm) rightArm.rotation.set(-0.04, 0, -0.08);
  if (leftElbow) leftElbow.rotation.x = -0.14;
  if (rightElbow) rightElbow.rotation.x = -0.14;
}

/**
 * Clean Architectural Humanoid 3D (~1.72m) dengan sendi aktif & Shared Geometry Cache.
 */
export const HumanRig3D = forwardRef<HumanRigHandle, HumanRigProps>(function HumanRig3D(
  {
    position = [0, 0, 0],
    rotationY = 0,
    scale = 1,
    skinColor = "#d9a984",
    hairColor = "#1f242c",
    topColor = "#dc2626",
    topAccentColor,
    bottomColor = "#111827",
    sockColor = "#f8fafc",
    shoeColor = "#1e293b",
    shortSleeves = true,
    shorts = true,
    glovesColor = null,
    headAccessory = "none",
    handProp = "none",
    showContactShadow = true,
    castShadow = true,
  },
  ref,
) {
  const rootRef = useRef<THREE.Group>(null);
  const pelvisRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);

  useImperativeHandle(
    ref,
    () => ({
      get root() {
        return rootRef.current;
      },
      get pelvis() {
        return pelvisRef.current;
      },
      get torso() {
        return torsoRef.current;
      },
      get head() {
        return headRef.current;
      },
      get leftLeg() {
        return leftLegRef.current;
      },
      get rightLeg() {
        return rightLegRef.current;
      },
      get leftKnee() {
        return leftKneeRef.current;
      },
      get rightKnee() {
        return rightKneeRef.current;
      },
      get leftArm() {
        return leftArmRef.current;
      },
      get rightArm() {
        return rightArmRef.current;
      },
      get leftElbow() {
        return leftElbowRef.current;
      },
      get rightElbow() {
        return rightElbowRef.current;
      },
    }),
    [],
  );

  const g = useMemo(() => getHumanSharedGeometries(), []);
  const forearmCol = shortSleeves ? skinColor : topColor;
  const handCol = glovesColor || skinColor;
  const shinCol = shorts ? sockColor : bottomColor;

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Soft Ground Contact Shadow Disc */}
      {showContactShadow && (
        <mesh geometry={g.shadowDisc} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
          <meshBasicMaterial color="#090d16" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      )}

      {/* PELVIS ROOT (y = 0.88m saat berdiri) */}
      <group ref={pelvisRef} position={[0, 0.88, 0]}>
        <mesh geometry={g.pelvis} position={[0, 0, 0]} castShadow={castShadow}>
          <meshStandardMaterial color={bottomColor} roughness={0.78} />
        </mesh>

        {/* TORSO, KEPALA & LENGAN */}
        <group ref={torsoRef} position={[0, 0.06, 0]}>
          <mesh geometry={g.torso} position={[0, 0.25, 0]} scale={[1.04, 1, 0.72]} castShadow={castShadow}>
            <meshStandardMaterial color={topColor} roughness={0.72} />
          </mesh>
          {/* Strip Aksen Jersey / Rompi Dada */}
          {topAccentColor && (
            <mesh position={[0, 0.31, 0.118]}>
              <boxGeometry args={[0.26, 0.085, 0.032]} />
              <meshStandardMaterial color={topAccentColor} roughness={0.55} />
            </mesh>
          )}

          {/* KEPALA & LEHER */}
          <group ref={headRef} position={[0, 0.54, 0]}>
            <mesh geometry={g.neck} position={[0, 0.01, 0]}>
              <meshStandardMaterial color={skinColor} roughness={0.72} />
            </mesh>
            <mesh geometry={g.head} position={[0, 0.13, 0.01]} castShadow={castShadow}>
              <meshStandardMaterial color={skinColor} roughness={0.68} />
            </mesh>
            <mesh geometry={g.hair} position={[0, 0.145, -0.005]} rotation={[-0.18, 0, 0]}>
              <meshStandardMaterial color={hairColor} roughness={0.85} />
            </mesh>
            {headAccessory === "cap" && (
              <group position={[0, 0.19, 0.02]}>
                <mesh position={[0, 0, 0]}>
                  <cylinderGeometry args={[0.115, 0.12, 0.055, 12]} />
                  <meshStandardMaterial color={topColor} roughness={0.7} />
                </mesh>
                <mesh position={[0, -0.02, 0.12]}>
                  <boxGeometry args={[0.16, 0.016, 0.12]} />
                  <meshStandardMaterial color={topColor} roughness={0.7} />
                </mesh>
              </group>
            )}
            {headAccessory === "headset" && (
              <group position={[0, 0.14, 0.01]}>
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[0.122, 0.012, 6, 16, Math.PI]} />
                  <meshStandardMaterial color="#18181b" roughness={0.4} />
                </mesh>
                {[-0.12, 0.12].map((ex, ei) => (
                  <mesh key={`hs-${ei}`} position={[ex, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[0.036, 0.036, 0.026, 10]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.4} />
                  </mesh>
                ))}
              </group>
            )}
          </group>

          {/* LENGAN KIRI (+X) */}
          <group ref={leftArmRef} position={[0.22, 0.43, 0]}>
            <mesh geometry={g.upperArm} position={[0, -0.13, 0]} castShadow={castShadow}>
              <meshStandardMaterial color={topColor} roughness={0.74} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.27, 0]}>
              <mesh geometry={g.forearm} position={[0, -0.12, 0]} castShadow={castShadow}>
                <meshStandardMaterial color={forearmCol} roughness={0.7} />
              </mesh>
              <mesh geometry={g.hand} position={[0, -0.26, 0]} scale={glovesColor ? [1.2, 1.2, 1.2] : [1, 1, 1]}>
                <meshStandardMaterial color={handCol} roughness={0.62} />
              </mesh>
              {handProp === "clipboard" && (
                <mesh position={[0.02, -0.27, 0.1]} rotation={[0.45, -0.2, 0]}>
                  <boxGeometry args={[0.22, 0.02, 0.3]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.45} />
                </mesh>
              )}
              {handProp === "coffee" && (
                <mesh position={[0, -0.27, 0.06]}>
                  <cylinderGeometry args={[0.036, 0.028, 0.11, 10]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.35} />
                </mesh>
              )}
            </group>
          </group>

          {/* LENGAN KANAN (-X) */}
          <group ref={rightArmRef} position={[-0.22, 0.43, 0]}>
            <mesh geometry={g.upperArm} position={[0, -0.13, 0]} castShadow={castShadow}>
              <meshStandardMaterial color={topColor} roughness={0.74} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.27, 0]}>
              <mesh geometry={g.forearm} position={[0, -0.12, 0]} castShadow={castShadow}>
                <meshStandardMaterial color={forearmCol} roughness={0.7} />
              </mesh>
              <mesh geometry={g.hand} position={[0, -0.26, 0]} scale={glovesColor ? [1.2, 1.2, 1.2] : [1, 1, 1]}>
                <meshStandardMaterial color={handCol} roughness={0.62} />
              </mesh>
              {handProp === "camera" && (
                <group position={[0.04, -0.25, 0.12]}>
                  <mesh>
                    <boxGeometry args={[0.14, 0.1, 0.11]} />
                    <meshStandardMaterial color="#18181b" roughness={0.4} />
                  </mesh>
                  <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.042, 0.036, 0.18, 10]} />
                    <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>

        {/* KAKI KIRI (+X) */}
        <group ref={leftLegRef} position={[0.095, -0.04, 0]}>
          <mesh geometry={g.thigh} position={[0, -0.19, 0]} castShadow={castShadow}>
            <meshStandardMaterial color={bottomColor} roughness={0.8} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.4, 0]}>
            <mesh geometry={g.shin} position={[0, -0.19, 0]} castShadow={castShadow}>
              <meshStandardMaterial color={shinCol} roughness={0.74} />
            </mesh>
            <mesh geometry={g.shoe} position={[0, -0.4, 0.045]} castShadow={castShadow}>
              <meshStandardMaterial color={shoeColor} roughness={0.55} />
            </mesh>
          </group>
        </group>

        {/* KAKI KANAN (-X) */}
        <group ref={rightLegRef} position={[-0.095, -0.04, 0]}>
          <mesh geometry={g.thigh} position={[0, -0.19, 0]} castShadow={castShadow}>
            <meshStandardMaterial color={bottomColor} roughness={0.8} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.4, 0]}>
            <mesh geometry={g.shin} position={[0, -0.19, 0]} castShadow={castShadow}>
              <meshStandardMaterial color={shinCol} roughness={0.74} />
            </mesh>
            <mesh geometry={g.shoe} position={[0, -0.4, 0.045]} castShadow={castShadow}>
              <meshStandardMaterial color={shoeColor} roughness={0.55} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
});
