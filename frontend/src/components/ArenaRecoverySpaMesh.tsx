"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createSignTexture } from "./ArenaTextures";
import {
  PottedMonsteraPlant,
  createTubeFromPoints,
  getBeveledPadGeometry,
  getHollowRoundedFrameGeometry,
  getWaveLoungerGeometry,
} from "./OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "./shared/ArchitecturalDoors";
import {
  JetHandDryer3D,
  PedalWasteBin3D,
  RealisticToilet3D,
  RealisticVanityRow,
} from "./shared/RealisticSanitaryware";

/**
 * 1 Unit Kubikel Walk-In Slate Rain Shower V19 (lebar kompak 1.20m -> memberi ruang lega untuk WC & Dry Vanity).
 */
function V19IndividualRainShowerUnit({
  zPos,
  slateTex,
  woodTex,
}: {
  zPos: number;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
}) {
  const hoseGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [-52.26, 1.18, 0.05],
          [-52.18, 0.86, 0.11],
          [-52.2, 0.82, 0.25],
          [-52.22, 1.32, 0.3],
        ],
        0.011,
        16,
      ),
    [],
  );

  useEffect(() => () => hoseGeom.dispose(), [hoseGeom]);

  return (
    <group position={[0, 0, zPos]}>
      {/* Curb batu slate rendah + linear slotted stainless drain */}
      <mesh position={[-50.28, 0.045, 0]} receiveShadow>
        <boxGeometry args={[0.1, 0.07, 1.12]} />
        <meshStandardMaterial map={slateTex || undefined} color="#3b434f" roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-50.56, 0.025, 0]}>
        <planeGeometry args={[0.14, 0.96]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-50.56, 0.028, 0]}>
        <planeGeometry args={[0.035, 0.88]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>

      {/* Bingkai atas stabilizer matte-black + panel kaca tetap & pintu kaca frameless auto-open */}
      <mesh position={[-50.28, 2.58, 0]}>
        <boxGeometry args={[0.06, 0.05, 1.12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[-50.28, 1.34, -0.33]}>
        <boxGeometry args={[0.03, 2.48, 0.42]} />
        <meshStandardMaterial
          color="#cbd5e1"
          transparent
          opacity={0.22}
          roughness={0.05}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-50.28, 1.34, -0.53]}>
        <boxGeometry args={[0.055, 2.52, 0.045]} />
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </mesh>
      <ArchitecturalDoor3D
        position={[-50.28, 0.08, 0.21]}
        rotY={Math.PI / 2}
        width={0.66}
        height={2.48}
        variant="sauna_frameless_glass"
        oakTex={woodTex}
        isDouble={false}
        triggerDistance={2.5}
      />

      {/* Overhead Matte-Black Rainfall Shower Arm & 38cm Square Rain Head */}
      <mesh position={[-51.88, 2.66, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.88, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh position={[-51.44, 2.61, 0]} castShadow>
        <boxGeometry args={[0.38, 0.035, 0.38]} />
        <meshStandardMaterial color="#111827" metalness={0.84} roughness={0.22} />
      </mesh>

      {/* Ceruk Rak Sabun Berlampu LED Hangat + 3 Botol Pump */}
      <group position={[-52.3, 1.58, 0]}>
        <mesh>
          <boxGeometry args={[0.14, 0.4, 0.68]} />
          <meshStandardMaterial map={slateTex || undefined} color="#242a34" roughness={0.65} />
        </mesh>
        <mesh position={[0.04, -0.19, 0]}>
          <boxGeometry args={[0.16, 0.032, 0.7]} />
          <meshStandardMaterial color="#3c4452" roughness={0.48} />
        </mesh>
        <mesh position={[0.04, 0.17, 0]}>
          <boxGeometry args={[0.04, 0.025, 0.6]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        {[
          { z: -0.18, h: 0.21, color: "#f8fafc" },
          { z: 0.0, h: 0.23, color: "#1e293b" },
          { z: 0.18, h: 0.19, color: "#b45309" },
        ].map((b, bi) => (
          <group key={`sbot-${bi}`} position={[0.04, -0.17 + b.h / 2, b.z]}>
            <mesh>
              <cylinderGeometry args={[0.034, 0.036, b.h, 10]} />
              <meshStandardMaterial color={b.color} roughness={0.32} />
            </mesh>
            <mesh position={[0, b.h / 2 + 0.025, 0]}>
              <cylinderGeometry args={[0.011, 0.013, 0.048, 8]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Thermostatic Dual-Knob Mixer + Handheld Wand */}
      <group position={[-52.3, 1.18, 0]}>
        <mesh>
          <boxGeometry args={[0.04, 0.12, 0.28]} />
          <meshStandardMaterial color="#181c24" metalness={0.86} roughness={0.22} />
        </mesh>
        {[-0.075, 0.075].map((zk, ki) => (
          <mesh key={`knb-${ki}`} position={[0.035, 0, zk]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.028, 0.028, 0.04, 12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
      </group>
      <mesh position={[-52.26, 1.48, 0.3]}>
        <cylinderGeometry args={[0.011, 0.011, 0.7, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.84} roughness={0.22} />
      </mesh>
      <mesh geometry={hoseGeom}>
        <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[-52.18, 1.4, 0.3]}>
        <cylinderGeometry args={[0.026, 0.017, 0.21, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.22} />
      </mesh>

      {/* Bangku Sudut Batu Slate + Teak Top */}
      <group position={[-51.92, 0, -0.32]}>
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.46, 0.42, 0.42]} />
          <meshStandardMaterial map={slateTex || undefined} color="#3d4654" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.055, 0.46]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c7955d" roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Bak Mandi Hydrotherapy Berongga Nyata (Cold Plunge 8.0°C) dengan arah panjang sejajar Z.
 */
function V12HollowHydrotherapyBath({
  position,
  slateTex,
  woodTex,
  tempTex,
}: {
  position: [number, number, number];
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  tempTex: THREE.CanvasTexture | null;
}) {
  const tubBodyGeom = useMemo(
    () => getHollowRoundedFrameGeometry(2.55, 1.66, 2.12, 1.24, 0.72, 0.16, 0.08, 0.022),
    [],
  );
  const copingGeom = useMemo(
    () => getHollowRoundedFrameGeometry(2.68, 1.78, 2.1, 1.22, 0.12, 0.2, 0.08, 0.036),
    [],
  );
  const uRailGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [-0.84, 0.72, 0.68],
          [-0.84, 1.42, 0.68],
          [-0.44, 1.42, 0.14],
          [-0.22, 0.88, -0.32],
          [-0.22, 0.36, -0.32],
        ],
        0.024,
        24,
      ),
    [],
  );

  useEffect(() => () => uRailGeom.dispose(), [uRailGeom]);

  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={tubBodyGeom} position={[0, 0.37, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={slateTex || undefined} color="#3d4654" roughness={0.52} />
      </mesh>
      <mesh geometry={copingGeom} position={[0, 0.74, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={slateTex || undefined} color="#586475" roughness={0.4} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} receiveShadow>
        <planeGeometry args={[2.12, 1.24]} />
        <meshStandardMaterial color="#163b4d" roughness={0.38} />
      </mesh>
      <mesh position={[0.72, 0.22, 0]}>
        <boxGeometry args={[0.62, 0.28, 1.2]} />
        <meshStandardMaterial color="#275c73" roughness={0.35} />
      </mesh>
      <mesh position={[0.86, 0.44, 0]}>
        <boxGeometry args={[0.34, 0.22, 1.2]} />
        <meshStandardMaterial color="#31708a" roughness={0.32} />
      </mesh>

      {[-0.52, 0.34].map((xj, ji) => (
        <React.Fragment key={`ujet-${ji}`}>
          <mesh position={[xj, 0.34, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 14]} />
            <meshBasicMaterial color="#67e8f9" />
          </mesh>
          <mesh position={[xj, 0.48, -0.59]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.04, 12]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
          </mesh>
        </React.Fragment>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.68, 0]}>
        <planeGeometry args={[2.12, 1.24]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive="#0284c7"
          emissiveIntensity={0.48}
          transparent
          opacity={0.7}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>

      <group position={[0, 0.82, -0.76]}>
        <mesh position={[0, 0.09, 0]}>
          <boxGeometry args={[0.24, 0.18, 0.14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.15, 0.14]}>
          <boxGeometry args={[0.22, 0.032, 0.24]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.94} roughness={0.12} />
        </mesh>
      </group>

      <mesh geometry={uRailGeom}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
      </mesh>

      <group position={[0.56, 0, 1.04]}>
        <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.22, 0.36]} />
          <meshStandardMaterial map={woodTex || undefined} color="#bf8b54" roughness={0.5} />
        </mesh>
        {[-0.1, 0, 0.1].map((zs, si) => (
          <mesh key={`tsl-${si}`} position={[0, 0.23, zs]}>
            <boxGeometry args={[0.9, 0.022, 0.075]} />
            <meshStandardMaterial map={woodTex || undefined} color="#d4a068" roughness={0.48} />
          </mesh>
        ))}
      </group>

      <group position={[-0.7, 0.82, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.036, 1.44]} />
          <meshStandardMaterial map={woodTex || undefined} color="#c8955d" roughness={0.48} />
        </mesh>
        {[-0.16, 0.16].map((zt, ti) => (
          <mesh key={`ctwl-${ti}`} position={[0, 0.09, zt]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.068, 0.068, 0.22, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.88} />
          </mesh>
        ))}
      </group>

      {tempTex && (
        <mesh position={[0, 0.54, 0.85]}>
          <planeGeometry args={[0.64, 0.24]} />
          <meshBasicMaterial map={tempTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Kompleks Sauna Nordic Cedar 3-Tier (x = -52.35 .. -48.65, |z| = 7.08 .. 11.45).
 */
function V12Complex3TierNordicSauna({
  zSign,
  cedarTex,
  isCutawayOverview,
}: {
  zSign: -1 | 1;
  cedarTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const headrestGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.08, 0.28, 0.05, 0.025), []);
  const basaltOffsets = useMemo(
    () => [
      [-0.16, 0.04, -0.12],
      [0.14, 0.05, -0.13],
      [-0.02, 0.07, 0.02],
      [0.16, 0.04, 0.1],
      [-0.15, 0.05, 0.13],
      [0.05, 0.11, -0.07],
      [-0.09, 0.1, 0.07],
      [0.09, 0.09, 0.07],
      [0.0, 0.15, 0.0],
      [-0.12, 0.08, -0.02],
      [0.12, 0.08, -0.02],
      [0.0, 0.07, -0.15],
      [0.0, 0.07, 0.15],
      [-0.06, 0.13, -0.05],
      [0.06, 0.13, 0.04],
      [-0.07, 0.12, 0.04],
      [0.07, 0.12, -0.05],
      [0.02, 0.17, -0.01],
    ],
    [],
  );

  return (
    <group position={[-50.5, 0, zSign * 9.25]} scale={[1, 1, zSign]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]} receiveShadow>
        <planeGeometry args={[3.72, 4.3]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#cf8d4e" roughness={0.58} />
      </mesh>
      {!isCutawayOverview && (
        <mesh position={[0, 2.94, 0]}>
          <boxGeometry args={[3.82, 0.14, 4.4]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#bf7c3e" roughness={0.62} />
        </mesh>
      )}

      <mesh position={[0, 1.48, -2.12]} receiveShadow>
        <boxGeometry args={[3.72, 2.92, 0.14]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>
      <mesh position={[-1.82, 1.48, 0]} receiveShadow>
        <boxGeometry args={[0.14, 2.92, 4.3]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d99655" roughness={0.56} />
      </mesh>

      <mesh position={[0, 1.15, -1.66]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.08, 0.72]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e5aa6c" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.94, -1.32]} receiveShadow>
        <boxGeometry args={[3.46, 0.39, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.74, -1.04]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.08, 0.58]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#dc9d5e" roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.54, -0.77]} receiveShadow>
        <boxGeometry args={[3.46, 0.39, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#bf7f43" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.34, -0.52]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.08, 0.48]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#d49455" roughness={0.54} />
      </mesh>
      <mesh position={[0, 0.18, -0.3]} receiveShadow>
        <boxGeometry args={[3.46, 0.32, 0.07]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#b5763c" roughness={0.62} />
      </mesh>

      <mesh position={[-1.4, 1.15, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.08, 3.1]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#e5aa6c" roughness={0.5} />
      </mesh>
      <mesh position={[-1.08, 0.94, 0.25]} receiveShadow>
        <boxGeometry args={[0.07, 0.39, 3.06]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.58} />
      </mesh>
      <mesh position={[-0.82, 0.74, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.08, 2.75]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#dc9d5e" roughness={0.52} />
      </mesh>
      <mesh position={[-0.56, 0.54, 0.4]} receiveShadow>
        <boxGeometry args={[0.07, 0.39, 2.71]} />
        <meshStandardMaterial map={cedarTex || undefined} color="#bf7f43" roughness={0.6} />
      </mesh>

      {[1.5, 1.64, 1.78].map((yb, bi) => (
        <React.Fragment key={`sback-${bi}`}>
          <mesh position={[0, yb, -2.0]}>
            <boxGeometry args={[3.35, 0.09, 0.05]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
          <mesh position={[-1.7, yb, 0.25]}>
            <boxGeometry args={[0.05, 0.09, 2.95]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e6ab6e" roughness={0.5} />
          </mesh>
        </React.Fragment>
      ))}
      <mesh position={[0, 1.9, -2.04]}>
        <boxGeometry args={[3.35, 0.06, 0.05]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>
      <mesh position={[-1.73, 1.9, 0.25]}>
        <boxGeometry args={[0.05, 0.06, 2.95]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      <mesh geometry={headrestGeom} position={[0.95, 1.23, -1.64]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh geometry={headrestGeom} position={[-0.65, 1.23, -1.64]} rotation={[0.14, 0, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>
      <mesh geometry={headrestGeom} position={[-1.38, 1.23, 0.95]} rotation={[0.14, Math.PI / 2, 0]}>
        <meshStandardMaterial map={cedarTex || undefined} color="#ebaf72" roughness={0.48} />
      </mesh>

      <group position={[1.05, 0.03, 0.85]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.31, 1.08, 16]} />
          <meshStandardMaterial color="#1f242c" metalness={0.6} roughness={0.52} />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 0.06, 14]} />
          <meshStandardMaterial color="#7c2d12" emissive="#ea580c" emissiveIntensity={0.75} roughness={0.9} />
        </mesh>
        {basaltOffsets.map(([bx, by, bz], ri) => (
          <mesh key={`rock-${ri}`} position={[bx, 1.08 + by, bz]} rotation={[ri * 0.7, ri * 1.1, 0]}>
            <icosahedronGeometry args={[0.074, 0]} />
            <meshStandardMaterial
              color="#2d333d"
              emissive="#c2410c"
              emissiveIntensity={ri % 2 === 0 ? 0.36 : 0.12}
              roughness={0.92}
            />
          </mesh>
        ))}
        {[0.58, 0.94].map((yg, gi) => (
          <mesh key={`sgrd-${gi}`} position={[0, yg, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.44, 0.028, 8, 24]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#df9f5e" roughness={0.5} />
          </mesh>
        ))}
        {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, pi) => (
          <mesh key={`sgp-${pi}`} position={[Math.cos(ang) * 0.44, 0.5, Math.sin(ang) * 0.44]}>
            <cylinderGeometry args={[0.022, 0.022, 1.0, 8]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#c78548" roughness={0.55} />
          </mesh>
        ))}
        <mesh position={[0, 2.38, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.08, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.82, 0]}>
          <cylinderGeometry args={[0.17, 0.07, 0.11, 18]} />
          <meshStandardMaterial color="#c87544" metalness={0.86} roughness={0.24} />
        </mesh>
      </group>

      <group position={[-0.82, 0.78, -0.35]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.12, 0.28, 14]} />
          <meshStandardMaterial map={cedarTex || undefined} color="#cf8a48" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.138, 0.008, 6, 16]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.06, 0.28, 0]} rotation={[0, 0, -0.35]}>
          <cylinderGeometry args={[0.012, 0.014, 0.36, 8]} />
          <meshStandardMaterial color="#df9f5e" roughness={0.5} />
        </mesh>
      </group>

      {[0.65, 1.1].map((xd, di) => (
        <mesh key={`sdial-${di}`} position={[xd, 2.15, -2.0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.038, 16]} />
          <meshStandardMaterial color="#c8a256" metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      <mesh position={[0, 2.88, 2.15]}>
        <boxGeometry args={[3.76, 0.08, 0.08]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      {[-1.82, 0.38, 1.48, 1.85].map((xm, mi) => (
        <mesh key={`smul-${mi}`} position={[xm, 1.46, 2.15]}>
          <boxGeometry args={[0.075, 2.88, 0.08]} />
          <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0.93, 2.38, 2.15]}>
        <boxGeometry args={[1.16, 0.07, 0.08]} />
        <meshStandardMaterial color="#14181f" metalness={0.76} roughness={0.28} />
      </mesh>
      <mesh position={[-0.72, 1.46, 2.15]}>
        <boxGeometry args={[2.12, 2.8, 0.028]} />
        <meshStandardMaterial
          color="#fef3c7"
          transparent
          opacity={0.18}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <ArchitecturalDoor3D
        position={[0.93, 0.032, 2.15]}
        rotY={0}
        width={1.04}
        height={2.34}
        variant="sauna_frameless_glass"
        oakTex={cedarTex}
        isDouble={false}
        triggerDistance={2.8}
      />
    </group>
  );
}

/**
 * Zona 5 — Post-Sauna Cool-Down & Hydration Zone.
 */
function V12PostSaunaCoolDownLounge({
  zSign,
  slateTex,
  woodTex,
}: {
  zSign: -1 | 1;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
}) {
  const waveGeom = useMemo(() => getWaveLoungerGeometry(0.66), []);

  return (
    <group>
      <group position={[-51.72, 0, zSign * 14.9]}>
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.48, 0.42, 0.88, 22]} />
          <meshStandardMaterial map={slateTex || undefined} color="#3a4350" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.89, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.43, 0.055, 10, 22]} />
          <meshStandardMaterial color="#586475" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.92, 0]}>
          <coneGeometry args={[0.36, 0.24, 14]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={0.46}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[-0.42, 1.24, 0]}>
          <boxGeometry args={[0.14, 0.86, 0.18]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[-0.18, 1.54, 0]} rotation={[0, 0, -0.45]}>
          <cylinderGeometry args={[0.044, 0.052, 0.42, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.15} />
        </mesh>
      </group>

      <group position={[-51.55, 0.02, zSign * 15.72]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.22, 0.56, 18]} />
          <meshStandardMaterial map={slateTex || undefined} color="#47515e" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.69, 0]}>
          <cylinderGeometry args={[0.055, 0.075, 0.24, 12]} />
          <meshStandardMaterial color="#fcd34d" transparent opacity={0.62} roughness={0.12} />
        </mesh>
        {[-0.1, 0.1].map((zc, ci) => (
          <mesh key={`tcup-${ci}`} position={[0.08, 0.6, zc]}>
            <cylinderGeometry args={[0.032, 0.028, 0.065, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.28} />
          </mesh>
        ))}
      </group>

      <group position={[-51.32, 0.02, zSign * 16.52]}>
        <mesh geometry={waveGeom} position={[0, 0.06, 0]} castShadow receiveShadow>
          <meshStandardMaterial map={woodTex || undefined} color="#7d5636" roughness={0.48} />
        </mesh>
        <mesh geometry={waveGeom} position={[0, 0.14, 0]} scale={[0.98, 0.94, 0.94]} castShadow>
          <meshStandardMaterial color="#e8e2d8" roughness={0.86} />
        </mesh>
        <mesh position={[-0.78, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.54, 12]} />
          <meshStandardMaterial color="#586a60" roughness={0.84} />
        </mesh>
        {[-0.52, 0.42].map((xl, ki) => (
          <mesh key={`wleg-${ki}`} position={[xl, 0.16, 0]}>
            <boxGeometry args={[0.07, 0.3, 0.54]} />
            <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
          </mesh>
        ))}
      </group>

      <group position={[-51.95, 0.02, zSign * 17.28]}>
        <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 1.92, 0.82]} />
          <meshStandardMaterial map={woodTex || undefined} color="#5e432d" roughness={0.55} />
        </mesh>
        {[0.52, 1.04, 1.54].map((yr, ri) => (
          <mesh key={`rbt-${ri}`} position={[0.2, yr, 0]}>
            <boxGeometry args={[0.26, 0.22, 0.64]} />
            <meshStandardMaterial color={ri === 1 ? "#e2e8f0" : "#f8fafc"} roughness={0.88} />
          </mesh>
        ))}
      </group>
      <PottedMonsteraPlant position={[-50.85, 0.02, zSign * 17.32]} />
    </group>
  );
}

/**
 * V19 OPSI 2 — Recovery Spa & Full Player Restroom (x = -52.5..-48.5m, |z| = 6.95..23.8m, elevasi +0.85m):
 * - Sauna Cedar (|z| = 7.1..11.45) -> Cold Plunge 8.0°C (|z| = 11.6..14.3) -> Cool-Down (|z| = 14.4..17.65)
 * - 2 Walk-In Rain Showers (|z| = 17.75..20.15) -> 1 Bilik WC Porselen Pemain Tertutup (|z| = 20.15..21.39)
 * - Dry Vanity & Grooming Zone (|z| = 21.46..23.66 -> 1.60m ruang kering bersih di depan wastafel!)
 */
export function ArenaRecoverySpaMesh({
  side,
  slateTex,
  woodTex,
  cedarTex,
  isCutawayOverview,
}: {
  side: "home" | "away";
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  cedarTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const isHome = side === "home";
  const zSign: -1 | 1 = isHome ? 1 : -1;

  const tempTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("8.0°C · CHILL ON", {
            width: 384,
            height: 112,
            bg: "#09111f",
            fg: "#67e8f9",
            fontSize: 44,
            border: "#38bdf8",
          })
        : null,
    [],
  );

  const wcSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("WC PEMAIN", {
            width: 384,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 46,
            border: "#94a3b8",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      tempTex?.dispose();
      wcSignTex?.dispose();
    };
  }, [tempTex, wcSignTex]);

  return (
    <group>
      {/* Lantai Ubin Batu Slate Gelap Spa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-50.5, 0.016, zSign * 15.375]} receiveShadow>
        <planeGeometry args={[4.0, 16.85]} />
        <meshStandardMaterial map={slateTex || undefined} color="#48505c" roughness={0.54} />
      </mesh>

      {/* Plafon Spa + Warm Recessed Downlights */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[-50.5, 3.6, zSign * 15.375]}>
            <boxGeometry args={[4.1, 0.14, 16.95]} />
            <meshStandardMaterial color="#dcd6cd" roughness={0.78} />
          </mesh>
          {[9.2, 13.0, 16.0, 19.0, 22.4].map((dz, j) => (
            <mesh key={`spdl-${j}`} position={[-49.3, 3.51, zSign * dz]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.1, 12]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          ))}
        </group>
      )}

      {/* Dinding Ubin Slate Ujung Luar (|z|=23.8) & Ujung Dalam (|z|=6.95) */}
      <mesh position={[-50.5, 1.82, zSign * 23.8]} receiveShadow>
        <boxGeometry args={[4.1, 3.64, 0.28]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>
      <mesh position={[-50.5, 1.82, zSign * 6.95]} receiveShadow>
        <boxGeometry args={[4.1, 3.64, 0.24]} />
        <meshStandardMaterial map={slateTex || undefined} color="#525b68" roughness={0.62} />
      </mesh>

      {/* ==================== ZONA 1: DRY VANITY & GROOMING ZONE (|z| = 21.46..23.66 -> 1.60m RUANG KERING!) ==================== */}
      <RealisticVanityRow
        position={[-50.45, 0.02, zSign * 23.36]}
        rotY={isHome ? Math.PI : 0}
        sinkCount={2}
      />
      {/* Keset Kayu Teak Hangat di Depan Meja Wastafel */}
      <mesh position={[-50.45, 0.028, zSign * 22.58]} receiveShadow>
        <boxGeometry args={[2.0, 0.022, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color="#b58352" roughness={0.58} />
      </mesh>
      {/* Pedal Waste Bin di Sisi Barat Wastafel & Jet Hand Dryer di Dinding Timur */}
      <PedalWasteBin3D position={[-51.92, 0.02, zSign * 23.22]} />
      <JetHandDryer3D position={[-48.68, 1.24, zSign * 22.02]} rotY={-Math.PI / 2} />

      {/* Heated Towel Warmer Rail di Dinding Timur Dry Zone (|z| = 22.92) */}
      <group position={[-48.66, 1.56, zSign * 22.92]} rotation={[0, Math.PI / 2, 0]}>
        {[-0.32, 0.32].map((xr, ri) => (
          <mesh key={`twrv-${ri}`} position={[xr, 0, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 1.02, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        {[-0.36, -0.12, 0.12, 0.36].map((yr, ri) => (
          <mesh key={`twrh-${ri}`} position={[0, yr, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.011, 0.011, 0.66, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.16} />
          </mesh>
        ))}
        <mesh position={[-0.12, 0.18, -0.025]}>
          <boxGeometry args={[0.26, 0.4, 0.04]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        <mesh position={[0.16, -0.18, -0.025]}>
          <boxGeometry args={[0.24, 0.36, 0.04]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
        </mesh>
      </group>

      {/* ==================== ZONA 2A: 2 WALK-IN SLATE RAIN SHOWERS (|z| = 17.75..20.15) ==================== */}
      <group>
        {[17.75, 18.95, 20.15].map((zd, di) => (
          <mesh key={`shdiv-${di}`} position={[-51.3, 1.72, zSign * zd]} receiveShadow>
            <boxGeometry args={[2.12, 3.44, 0.12]} />
            <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
          </mesh>
        ))}
        <V19IndividualRainShowerUnit zPos={zSign * 18.35} slateTex={slateTex} woodTex={woodTex} />
        <V19IndividualRainShowerUnit zPos={zSign * 19.55} slateTex={slateTex} woodTex={woodTex} />
      </group>

      {/* ==================== ZONA 2B: 1 BILIK WC PORSELEN PEMAIN TERTUTUP (|z| = 20.15..21.39) ==================== */}
      <group>
        {/* Dinding Pembatas Penuh antara Bilik WC dan Dry Vanity Zone (|z| = 21.39) */}
        <mesh position={[-51.3, 1.72, zSign * 21.39]} receiveShadow>
          <boxGeometry args={[2.12, 3.44, 0.14]} />
          <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
        </mesh>
        {/* Dinding Depan Bilik WC (x = -50.28) + Pintu Solid Oak Auto-Open + Transom Penuh */}
        <mesh position={[-50.28, 2.91, zSign * 20.77]} receiveShadow>
          <boxGeometry args={[0.14, 1.06, 1.24]} />
          <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
        </mesh>
        <mesh position={[-50.28, 1.19, zSign * 20.23]} receiveShadow>
          <boxGeometry args={[0.14, 2.38, 0.18]} />
          <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
        </mesh>
        <mesh position={[-50.28, 1.19, zSign * 21.31]} receiveShadow>
          <boxGeometry args={[0.14, 2.38, 0.18]} />
          <meshStandardMaterial map={slateTex || undefined} color="#454e5a" roughness={0.64} />
        </mesh>
        <ArchitecturalDoor3D
          position={[-50.28, 0.02, zSign * 20.77]}
          rotY={Math.PI / 2}
          width={0.9}
          height={2.36}
          variant="single_oak_wet"
          oakTex={woodTex}
          frameDepth={0.18}
          triggerDistance={2.8}
        />
        {wcSignTex && (
          <mesh position={[-50.19, 2.66, zSign * 20.77]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.74, 0.2]} />
            <meshBasicMaterial map={wcSignTex} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        )}
        {/* Kloset Duduk Porselen Sculpted + Jet-Washer + Dispenser Tisu di Dalam Bilik WC */}
        <RealisticToilet3D position={[-51.92, 0.02, zSign * 20.77]} rotY={Math.PI / 2} />
      </group>

      {/* ZONA 5: POST-SAUNA COOL-DOWN LOUNGE & CRUSHED ICE FOUNTAIN (|z| = 14.4..17.65) */}
      <V12PostSaunaCoolDownLounge zSign={zSign} slateTex={slateTex} woodTex={woodTex} />

      {/* ZONA 3: BAK MANDI HYDROTHERAPY COLD PLUNGE 8.0°C (x = -51.35, |z| = 12.95) */}
      <V12HollowHydrotherapyBath
        position={[-51.35, 0, zSign * 12.95]}
        slateTex={slateTex}
        woodTex={woodTex}
        tempTex={tempTex}
      />

      {/* ZONA 4: KOMPLEKS SAUNA NORDIC CEDAR 3-TIER + COPPER DRIPPER (|z| = 7.1..11.45) */}
      <V12Complex3TierNordicSauna zSign={zSign} cedarTex={cedarTex} isCutawayOverview={isCutawayOverview} />
    </group>
  );
}
