"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createSignTexture, createWoodPlankTexture } from "./ArenaTextures";

interface CarSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
  bodyType: "sedan" | "suv" | "mpv";
}

interface MotoSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
}

function makeRoundedRectShapeAt(
  cx: number,
  cy: number,
  hw: number,
  hl: number,
  rad: number,
): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(cx - hw + rad, cy - hl);
  s.lineTo(cx + hw - rad, cy - hl);
  s.quadraticCurveTo(cx + hw, cy - hl, cx + hw, cy - hl + rad);
  s.lineTo(cx + hw, cy + hl - rad);
  s.quadraticCurveTo(cx + hw, cy + hl, cx + hw - rad, cy + hl);
  s.lineTo(cx - hw + rad, cy + hl);
  s.quadraticCurveTo(cx - hw, cy + hl, cx - hw, cy + hl - rad);
  s.lineTo(cx - hw, cy - hl + rad);
  s.quadraticCurveTo(cx - hw, cy - hl, cx - hw + rad, cy - hl);
  return s;
}

function makeRoundedRectHoleAt(
  cx: number,
  cy: number,
  hw: number,
  hl: number,
  rad: number,
): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(cx - hw + rad, cy - hl);
  p.lineTo(cx - hw, cy - hl + rad);
  p.lineTo(cx - hw, cy + hl - rad);
  p.quadraticCurveTo(cx - hw, cy + hl, cx - hw + rad, cy + hl);
  p.lineTo(cx + hw - rad, cy + hl);
  p.quadraticCurveTo(cx + hw, cy + hl, cx + hw, cy + hl - rad);
  p.lineTo(cx + hw, cy - hl + rad);
  p.quadraticCurveTo(cx + hw, cy - hl, cx + hw - rad, cy - hl);
  p.lineTo(cx - hw + rad, cy - hl);
  return p;
}

/**
 * Multi-Mesh 3D Car: sloped hood, angled front/rear cabin glass, sculpted wheel arches,
 * alloy rims + tires, side mirrors, grille, headlights & taillights.
 */
function DetailedParkedCar({ x, z, rotY, color, bodyType }: CarSpec) {
  const isSuv = bodyType === "suv";
  const isMpv = bodyType === "mpv";
  const length = isMpv ? 4.46 : isSuv ? 4.34 : 4.26;
  const width = isSuv ? 1.86 : 1.78;
  const chassisH = isSuv ? 0.56 : 0.48;
  const roofL = isMpv ? 2.15 : isSuv ? 1.85 : 1.48;
  const roofH = isMpv ? 0.56 : isSuv ? 0.52 : 0.44;
  const roofZ = isMpv ? -0.22 : isSuv ? -0.26 : -0.18;
  const beltY = 0.25 + chassisH;

  return (
    <group position={[x, -0.032, z]} rotation={[0, rotY, 0]}>
      {/* Lower Chassis Body */}
      <mesh position={[0, 0.25 + chassisH / 2, -0.06]} castShadow receiveShadow>
        <boxGeometry args={[width, chassisH, length - 0.36]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.42} />
      </mesh>
      {/* Sloped Front Hood */}
      <mesh position={[0, beltY - 0.11, length * 0.31]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[width * 0.94, 0.2, length * 0.34]} />
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.44} />
      </mesh>
      {/* Front & Rear Bumpers + Front Grille */}
      <mesh position={[0, 0.27, length / 2 - 0.02]}>
        <boxGeometry args={[width * 0.96, 0.22, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.43, length / 2 + 0.01]}>
        <boxGeometry args={[width * 0.52, 0.16, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.28, -length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.96, 0.24, 0.12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>

      {/* Cabin Core Glass & Roof Panel */}
      <mesh position={[0, beltY + roofH * 0.46, roofZ]} castShadow>
        <boxGeometry args={[width * 0.82, roofH * 0.88, roofL]} />
        <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.6} />
      </mesh>
      <mesh position={[0, beltY + roofH - 0.02, roofZ]} castShadow>
        <boxGeometry args={[width * 0.8, 0.055, roofL * 0.96]} />
        <meshStandardMaterial color={color} roughness={0.26} metalness={0.44} />
      </mesh>
      {/* Angled Front Windshield & Rear Window */}
      <mesh
        position={[0, beltY + roofH * 0.42, roofZ + roofL / 2 + 0.22]}
        rotation={[-0.62, 0, 0]}
      >
        <boxGeometry args={[width * 0.78, roofH * 0.92, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.68} />
      </mesh>
      <mesh
        position={[0, beltY + roofH * 0.42, roofZ - roofL / 2 - 0.18]}
        rotation={[0.52, 0, 0]}
      >
        <boxGeometry args={[width * 0.78, roofH * 0.86, 0.06]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.64} />
      </mesh>

      {/* Side Mirrors (Left & Right) */}
      {[-1, 1].map((side) => (
        <group key={`sm-${side}`} position={[side * (width * 0.49), beltY + 0.06, 0.44]}>
          <mesh position={[side * 0.06, 0, 0]}>
            <boxGeometry args={[0.14, 0.04, 0.05]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} />
          </mesh>
          <mesh position={[side * 0.12, 0.02, -0.02]}>
            <boxGeometry args={[0.12, 0.1, 0.09]} />
            <meshStandardMaterial color={color} roughness={0.28} metalness={0.42} />
          </mesh>
        </group>
      ))}

      {/* Headlights & Taillights */}
      {[-width * 0.34, width * 0.34].map((lx, li) => (
        <React.Fragment key={`cl-${li}`}>
          <mesh position={[lx, 0.48, length / 2 - 0.01]}>
            <boxGeometry args={[0.28, 0.1, 0.04]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[lx, beltY - 0.08, -length / 2 + 0.02]}>
            <boxGeometry args={[0.3, 0.09, 0.04]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </React.Fragment>
      ))}

      {/* 4 Wheel Arches + Tires + Alloy Rims */}
      {[
        [-width / 2 + 0.05, length * 0.3],
        [width / 2 - 0.05, length * 0.3],
        [-width / 2 + 0.05, -length * 0.3],
        [width / 2 - 0.05, -length * 0.3],
      ].map(([wx, wz], wi) => (
        <group key={`cw-${wi}`} position={[wx, 0.3, wz]}>
          <mesh position={[0, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.36, 0.045, 8, 14, Math.PI]} />
            <meshStandardMaterial color="#1e293b" roughness={0.68} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.22, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.232, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.76} roughness={0.24} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Multi-Mesh 3D Motorcycle: tubular frame, sculpted body cowl/tank, seat, angled fork,
 * handlebars, front/rear wheels & rims, headlight & taillight.
 */
function DetailedParkedMotorbike({ x, z, rotY, color }: MotoSpec) {
  return (
    <group position={[x, -0.032, z]} rotation={[0, rotY, 0]}>
      {/* Front & Rear Tires + Alloy Rims */}
      {[0.58, -0.56].map((wz, wi) => (
        <group key={`mw-${wi}`} position={[0, 0.24, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.11, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.12, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
          </mesh>
        </group>
      ))}
      {/* Frame & Engine Block */}
      <mesh position={[0, 0.36, -0.04]}>
        <boxGeometry args={[0.24, 0.24, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.42} />
      </mesh>
      {/* Body Cowl / Tank */}
      <mesh position={[0, 0.56, -0.1]} castShadow>
        <boxGeometry args={[0.36, 0.24, 1.08]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.36} />
      </mesh>
      {/* Sculpted Black Seat */}
      <mesh position={[0, 0.71, -0.24]}>
        <boxGeometry args={[0.32, 0.1, 0.7]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      {/* Angled Front Fork & Shield */}
      <mesh position={[0, 0.64, 0.42]} rotation={[-0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.32, 0.58, 0.14]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.36} />
      </mesh>
      {/* Handlebars + Grips */}
      <mesh position={[0, 0.96, 0.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.7, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.28} />
      </mesh>
      {/* Headlight & Taillight */}
      <mesh position={[0, 0.76, 0.5]}>
        <boxGeometry args={[0.16, 0.09, 0.03]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.64, -0.68]}>
        <boxGeometry args={[0.14, 0.07, 0.03]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

/**
 * Multi-Part Team Coach Bus (11.8m) with sloped windshield, livery, side mirrors & 6 wheels.
 */
function DetailedTeamBus({
  position,
  rotY,
  bodyColor,
  stripeColor,
  signTex,
}: {
  position: [number, number, number];
  rotY: number;
  bodyColor: string;
  stripeColor: string;
  signTex: ReturnType<typeof createSignTexture> | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.56, 2.76, 11.8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.26} metalness={0.32} />
      </mesh>
      {[-1.288, 1.288].map((sx, si) => (
        <React.Fragment key={`bs-${si}`}>
          <mesh position={[sx, 1.22, 0]}>
            <boxGeometry args={[0.015, 0.34, 11.5]} />
            <meshStandardMaterial color={stripeColor} roughness={0.35} />
          </mesh>
          <mesh position={[sx, 2.26, -0.15]}>
            <boxGeometry args={[0.02, 0.96, 10.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.62} />
          </mesh>
          {signTex && (
            <mesh
              position={[sx + (si === 0 ? -0.016 : 0.016), 1.66, 0]}
              rotation={[0, si === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
            >
              <planeGeometry args={[4.8, 0.42]} />
              <meshBasicMaterial map={signTex} />
            </mesh>
          )}
        </React.Fragment>
      ))}
      <mesh position={[0, 2.15, 5.91]}>
        <boxGeometry args={[2.36, 1.28, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.65} />
      </mesh>
      <mesh position={[0, 2.22, -5.91]}>
        <boxGeometry args={[2.26, 0.92, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.6} />
      </mesh>
      {/* Side Coach Mirrors */}
      {[-1.4, 1.4].map((mx, mi) => (
        <mesh key={`bm-${mi}`} position={[mx, 2.25, 5.65]}>
          <boxGeometry args={[0.16, 0.36, 0.14]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
      ))}
      {[-2.2, 1.8].map((az, ai) => (
        <mesh key={`bac-${ai}`} position={[0, 3.22, az]} castShadow>
          <boxGeometry args={[1.68, 0.24, 2.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
        </mesh>
      ))}
      {[-0.92, 0.92].map((lx, li) => (
        <React.Fragment key={`bl-${li}`}>
          <mesh position={[lx, 0.78, 5.92]}>
            <boxGeometry args={[0.38, 0.16, 0.02]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          <mesh position={[lx, 0.86, -5.92]}>
            <boxGeometry args={[0.34, 0.18, 0.02]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </React.Fragment>
      ))}
      {[
        [-1.22, 3.65],
        [1.22, 3.65],
        [-1.22, -2.55],
        [1.22, -2.55],
        [-1.22, -3.85],
        [1.22, -3.85],
      ].map(([wx, wz], wi) => (
        <group key={`bw-${wi}`} position={[wx, 0.52, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.52, 0.52, 0.32, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.34, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ShadeCampusTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.08, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.03, 12]} />
        <meshStandardMaterial color="#5c4033" roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 2.6, 8]} />
        <meshStandardMaterial color="#6b4f3a" roughness={0.88} />
      </mesh>
      <mesh position={[0, 3.15, 0]} castShadow>
        <dodecahedronGeometry args={[1.48, 1]} />
        <meshStandardMaterial color="#3f6e33" roughness={0.82} />
      </mesh>
      <mesh position={[0.78, 2.75, 0.45]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#4d7f3e" roughness={0.8} />
      </mesh>
      <mesh position={[-0.75, 2.82, -0.42]} castShadow>
        <dodecahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#365e2b" roughness={0.84} />
      </mesh>
      <mesh position={[0.18, 3.92, -0.22]} castShadow>
        <dodecahedronGeometry args={[0.96, 1]} />
        <meshStandardMaterial color="#588e47" roughness={0.78} />
      </mesh>
    </group>
  );
}

function OutdoorParkBench({
  position,
  rotY = 0,
  oakTex,
}: {
  position: [number, number, number];
  rotY?: number;
  oakTex: ReturnType<typeof createWoodPlankTexture> | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-0.82, 0.82].map((lx, li) => (
        <mesh key={`pbl-${li}`} position={[lx, 0.22, 0]} castShadow>
          <boxGeometry args={[0.1, 0.44, 0.56]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
        </mesh>
      ))}
      {[-0.16, 0, 0.16].map((sz, si) => (
        <mesh key={`pbs-${si}`} position={[0, 0.46, sz]} castShadow>
          <boxGeometry args={[2.1, 0.045, 0.13]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48250" roughness={0.48} />
        </mesh>
      ))}
      <mesh position={[0, 0.74, -0.24]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[2.1, 0.32, 0.045]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a97748" roughness={0.5} />
      </mesh>
    </group>
  );
}

function StonePlanter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.44, 0.8]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.32, 0.06, 0.62]} />
        <meshStandardMaterial color="#4b3628" roughness={0.92} />
      </mesh>
      {[-0.35, 0, 0.35].map((sx, si) => (
        <mesh key={`sp-${si}`} position={[sx, 0.62, 0]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color={si === 1 ? "#4d7f3e" : "#3f6e33"} roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function BoomGateCheckpoint({
  position,
  rotY = 0,
  armLength = 3.2,
}: {
  position: [number, number, number];
  rotY?: number;
  armLength?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.055, 0]} receiveShadow>
        <boxGeometry args={[1.65, 0.25, 4.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.24, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 2.12, 1.65]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.42, -0.5]}>
        <boxGeometry args={[1.32, 0.88, 1.42]} />
        <meshStandardMaterial color="#1e293b" roughness={0.18} metalness={0.55} />
      </mesh>
      <mesh position={[0, 2.36, -0.5]} castShadow>
        <boxGeometry args={[1.48, 0.14, 1.9]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} />
      </mesh>
      {[-1, 1].map((side, si) => (
        <group key={`bg-${si}`} position={[side * 0.62, 0.18, 1.15]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[0.32, 1.08, 0.34]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.36]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          <mesh position={[side * (armLength / 2 + 0.12), 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, armLength, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          {[-0.9, 0, 0.9].map((stOff, sti) => (
            <mesh
              key={`st-${sti}`}
              position={[side * (armLength / 2 + 0.12 + stOff), 0.92, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.043, 0.043, 0.34, 8]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          ))}
        </group>
      ))}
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
        <mesh key={`zc-${si}`} rotation={[-Math.PI / 2, 0, 0]} position={[sx, -0.016, 0]}>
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
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.016, 0.45]}>
        <planeGeometry args={[0.24, 1.8]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.016, -0.65]}>
        <circleGeometry args={[0.58, 3]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
    </group>
  );
}

function CampusStreetLamp({
  position,
  rotY = 0,
  isDaylight,
}: {
  position: [number, number, number];
  rotY?: number;
  isDaylight: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 6.4, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0.62, 6.32, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[1.35, 0.08, 0.12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[1.15, 6.18, 0]}>
        <boxGeometry args={[0.48, 0.06, 0.24]} />
        <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
      </mesh>
    </group>
  );
}

/**
 * V12 EXTERIOR STADIUM CAMPUS (220m x 195m Natural Campus):
 * - Smooth-Filleted 8.4m 2-Lane Asphalt Ring Road (X: -80.2..+90.2, Z: -62.2..+78.2, R=18m centerline)
 * - 6 Zebra Crossings + 4 Boom-Gate Guard Stations
 * - 48-Bay East Car Park (X: +42.0..+78.5) with 4 Shaded Tree Islands & Multi-Mesh 3D Cars
 * - 44-Space SW Motorcycle Park (X: -67.5..-37.5, Z: +48.5..+64.5) under Curved Steel-Polycarbonate Canopy
 * - West Team Bus Drop-Off at x = -56.5m outside Arrival Steps (x = -52.5..-51.5m, z = -3.4..+3.4m)
 * - Natural Stone Apron (zero overlap inside 68x88m arena or Z=+54m Atrium), Bollards & 4 Pocket Parks
 */
export function ArenaExteriorCampusMesh({ isDaylight = true }: { isDaylight?: boolean }) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const homeBusTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BINTANG TIMUR  ·  OFFICIAL TEAM COACH", {
            width: 896,
            height: 96,
            bg: "#991b1b",
            fg: "#ffffff",
            fontSize: 34,
          })
        : null,
    [],
  );
  const awayBusTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BLACK STEEL  ·  OFFICIAL TEAM COACH", {
            width: 896,
            height: 96,
            bg: "#1e3a8a",
            fg: "#f8fafc",
            fontSize: 34,
          })
        : null,
    [],
  );

  // Smooth-Filleted 2-Lane Asphalt Ring Road Geometry (8.4m wide, R_center=18m, X:-76..+86, Z:-58..+74)
  const ringRoadGeom = useMemo(() => {
    const outer = makeRoundedRectShapeAt(5.0, -8.0, 85.2, 70.2, 22.2);
    outer.holes.push(makeRoundedRectHoleAt(5.0, -8.0, 76.8, 61.8, 13.8));
    return new THREE.ShapeGeometry(outer, 20);
  }, []);

  // Dashed Centerline Segments along straight + curved corners of the Ring Road
  const ringRoadDashes = useMemo(() => {
    const cx = 5.0;
    const cz = 8.0;
    const hw = 81.0;
    const hl = 66.0;
    const r = 18.0;
    const dashes: Array<{ x: number; z: number; rotY: number }> = [];

    // North & South straight dashes (X: -58 .. +68)
    for (let x = -56; x <= 66; x += 5.8) {
      dashes.push({ x, z: -58.0, rotY: Math.PI / 2 });
      dashes.push({ x, z: 74.0, rotY: Math.PI / 2 });
    }
    // West & East straight dashes (Z: -40 .. +56)
    for (let z = -38; z <= 54; z += 5.8) {
      dashes.push({ x: -76.0, z, rotY: 0 });
      dashes.push({ x: 86.0, z, rotY: 0 });
    }
    // 4 Filleted Corner Quarter-Arcs (R = 18.0m)
    const corners = [
      { ccx: cx + hw - r, ccz: cz + hl - r, a0: 0 },
      { ccx: cx - hw + r, ccz: cz + hl - r, a0: Math.PI / 2 },
      { ccx: cx - hw + r, ccz: cz - hl + r, a0: Math.PI },
      { ccx: cx + hw - r, ccz: cz - hl + r, a0: Math.PI * 1.5 },
    ];
    for (const c of corners) {
      for (let i = 1; i <= 4; i++) {
        const ang = c.a0 + (i / 5) * (Math.PI / 2);
        dashes.push({
          x: c.ccx + r * Math.cos(ang),
          z: c.ccz + r * Math.sin(ang),
          rotY: -ang,
        });
      }
    }
    return dashes;
  }, []);

  // Natural Stone Apron around 68x88m Curved Stadium (zero interior floor overlap!)
  const stoneApronRingGeom = useMemo(() => {
    const outer = makeRoundedRectShapeAt(0, 0, 39.2, 49.6, 12.6);
    outer.holes.push(makeRoundedRectHoleAt(0, 0, 33.8, 43.8, 8.4));
    return new THREE.ShapeGeometry(outer, 16);
  }, []);

  // Curved Steel-Polycarbonate Canopy Roof Profile for SW Moto Park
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
      oakTex?.dispose();
      homeBusTex?.dispose();
      awayBusTex?.dispose();
      ringRoadGeom.dispose();
      stoneApronRingGeom.dispose();
    };
  }, [oakTex, homeBusTex, awayBusTex, ringRoadGeom, stoneApronRingGeom]);

  // 48-Bay East Car Park (4 columns x 12 rows = 48 cars, X: +45.2..+76.3, Z: -24.5..+24.5)
  const parkedCars = useMemo<CarSpec[]>(() => {
    const palette = [
      "#f8fafc",
      "#cbd5e1",
      "#475569",
      "#1e293b",
      "#94a3b8",
      "#1e3a8a",
      "#e2e8f0",
      "#334155",
    ];
    const types: Array<"sedan" | "suv" | "mpv"> = ["sedan", "suv", "mpv"];
    const zs = [
      -24.5, -21.1, -17.7, -14.3, -10.9, -7.5, 7.5, 10.9, 14.3, 17.7, 21.1, 24.5,
    ];
    const cols: Array<{ x: number; rotY: number }> = [
      { x: 45.2, rotY: Math.PI / 2 },
      { x: 57.8, rotY: -Math.PI / 2 },
      { x: 63.8, rotY: Math.PI / 2 },
      { x: 76.3, rotY: -Math.PI / 2 },
    ];
    const list: CarSpec[] = [];
    let idx = 0;
    for (const col of cols) {
      for (const z of zs) {
        list.push({
          x: col.x,
          z,
          rotY: col.rotY,
          color: palette[idx % palette.length],
          bodyType: types[idx % 3],
        });
        idx++;
      }
    }
    return list;
  }, []);

  // 44-Space SW Motorcycle Park (2 rows x 22 spaces = 44 bikes, X: -64.9..-40.1, Z: +53.4 & +58.6)
  const parkedMotos = useMemo<MotoSpec[]>(() => {
    const motoColors = ["#111827", "#f8fafc", "#334155", "#991b1b", "#1e3a8a", "#475569", "#d6d3d1"];
    const list: MotoSpec[] = [];
    let m = 0;
    for (let i = 0; i < 22; i++) {
      const x = Number((-64.9 + i * 1.18).toFixed(2));
      list.push({ x, z: 53.4, rotY: 0, color: motoColors[m % motoColors.length] });
      m++;
      list.push({ x, z: 58.6, rotY: Math.PI, color: motoColors[m % motoColors.length] });
      m++;
    }
    return list;
  }, []);

  const southPlazaBollardXs = [
    -28.5, -25.5, -22.5, -19.5, -16.5, -13.5, -10.5, -7.5, -4.5, -2.4, 2.4, 4.5, 7.5, 10.5,
    13.5, 16.5, 19.5, 22.5, 25.5, 28.5,
  ];

  const asphaltColor = isDaylight ? "#2c333e" : "#181f29";
  const lawnColor = isDaylight ? "#55833d" : "#243b1d";
  const outerTurfColor = isDaylight ? "#638f49" : "#1c2e17";
  const campusTurfColor = isDaylight ? "#5c8843" : "#20341a";
  const plazaStoneColor = isDaylight ? "#ded9d0" : "#8b929e";

  return (
    <group>
      {/* 1. OUTER HORIZON TURF (320m x 280m, receiveShadow={false}) & 220m x 195m CAMPUS SITE */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 7.5]} receiveShadow={false}>
        <planeGeometry args={[320, 280]} />
        <meshStandardMaterial color={outerTurfColor} roughness={0.95} metalness={0.02} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 7.5]} receiveShadow={false}>
        <planeGeometry args={[220, 195]} />
        <meshStandardMaterial color={campusTurfColor} roughness={0.93} metalness={0.02} />
      </mesh>

      {/* 2. SMOOTH-FILLETED 2-LANE ASPHALT RING ROAD (8.4m wide, y = -0.032m, R=18m corners) */}
      <group>
        <mesh geometry={ringRoadGeom} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.032, 0]} receiveShadow>
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* East Car Park Collector Throats linking Ring Road North & South (zero overlap at y = -0.032m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60.2, -0.032, -50.4]} receiveShadow>
          <planeGeometry args={[8.4, 6.8]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60.2, -0.032, 66.25]} receiveShadow>
          <planeGeometry args={[8.4, 7.1]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        {/* SW Moto Park Entry Throat linking South Ring Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-41.5, -0.032, 67.15]} receiveShadow>
          <planeGeometry args={[7.4, 5.3]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        {/* West Team Bus Drop-Off North/South Connectors to West Ring Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68.9, -0.032, -24.5]} receiveShadow>
          <planeGeometry args={[5.8, 7.2]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-68.9, -0.032, 24.5]} receiveShadow>
          <planeGeometry args={[5.8, 7.2]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Dashed White Centerlines along Straights & Filleted Corners (y = -0.016m) */}
        {ringRoadDashes.map((d, di) => (
          <mesh key={`rdd-${di}`} rotation={[-Math.PI / 2, 0, d.rotY]} position={[d.x, -0.016, d.z]}>
            <planeGeometry args={[0.16, 2.5]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}

        {/* Lane Directional Arrows */}
        <RoadLaneArrow position={[-22.0, 0, 72.1]} rotY={-Math.PI / 2} />
        <RoadLaneArrow position={[22.0, 0, 75.9]} rotY={Math.PI / 2} />
        <RoadLaneArrow position={[84.1, 0, 20.0]} rotY={0} />
        <RoadLaneArrow position={[87.9, 0, -18.0]} rotY={Math.PI} />
        <RoadLaneArrow position={[-74.1, 0, 18.0]} rotY={Math.PI} />
        <RoadLaneArrow position={[18.0, 0, -56.1]} rotY={-Math.PI / 2} />

        {/* 6 Zebra Crossings */}
        <ZebraCrosswalk position={[0, 0, 74.0]} rotY={Math.PI / 2} width={7.2} stripeLen={3.2} />
        <ZebraCrosswalk position={[0, 0, -58.0]} rotY={Math.PI / 2} width={7.2} stripeLen={3.2} />
        <ZebraCrosswalk position={[60.2, 0, 67.2]} rotY={0} width={7.2} stripeLen={2.6} />
        <ZebraCrosswalk position={[60.2, 0, -51.0]} rotY={0} width={7.2} stripeLen={2.6} />
        <ZebraCrosswalk position={[-69.5, 0, 0]} rotY={Math.PI / 2} width={6.8} stripeLen={2.6} />
        <ZebraCrosswalk position={[-35.6, 0, 56.0]} rotY={Math.PI / 2} width={6.2} stripeLen={2.4} />
      </group>

      {/* 3. NATURAL STONE APRON, BOLLARDS & 4 LANDSCAPED POCKET PARKS (y = -0.003m) */}
      <group>
        {/* Curved Perimeter Stone Apron outside 68x88m Stadium (no interior overlap) */}
        <mesh geometry={stoneApronRingGeom} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.003, 0]} receiveShadow>
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>

        {/* South Forecourt Stone Plaza (Z: +54.0 .. +68.5, X: -33.0 .. +33.0) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.003, 61.25]} receiveShadow>
          <planeGeometry args={[66.0, 14.5]} />
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>

        {/* South Atrium Wide Arrival Steps (Z: +54.0 .. +56.4) */}
        {[0, 1].map((st) => (
          <mesh key={`est-${st}`} position={[0, 0.01 + st * 0.015, 55.6 - st * 0.85]} receiveShadow>
            <boxGeometry args={[16.0, 0.04, 1.05]} />
            <meshStandardMaterial color="#e7e2d8" roughness={0.62} />
          </mesh>
        ))}

        {/* West BOH Perimeter Stone Apron (clear of BOH x=-52.5..-34, z=-24.3..+24.3 & NW Security) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44.5, -0.003, -39.5]} receiveShadow>
          <planeGeometry args={[21.0, 16.0]} />
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44.5, -0.003, 35.5]} receiveShadow>
          <planeGeometry args={[21.0, 21.0]} />
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>

        {/* Rhythmic Stone/Steel Bollards along South Forecourt Edge & Pedestrian Crossings */}
        {southPlazaBollardXs.map((bx, bi) => (
          <group key={`sbol-${bi}`} position={[bx, -0.003, 67.4]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.125, 0.84, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <cylinderGeometry args={[0.115, 0.115, 0.06, 10]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}
        {/* East & West Promenade Bollards */}
        {[-28, -20, -12, -4, 4, 12, 20, 28].map((bz, bi) => (
          <group key={`ebol-${bi}`} position={[38.8, -0.003, bz]}>
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.115, 0.8, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.104, 0.104, 0.05, 10]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}

        {/* 4 LANDSCAPED POCKET PARKS (Warm Wood Benches, Shade Trees & Stone Planters) */}
        {/* Pocket Park 1 & 2: South Forecourt Left & Right (X = ±19.0, Z = +60.5) */}
        {[-19.0, 19.0].map((px, pi) => (
          <group key={`spark-${pi}`} position={[px, 0, 60.5]}>
            <mesh position={[0, 0.085, 0]} receiveShadow>
              <boxGeometry args={[13.6, 0.19, 7.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.19, 0]} receiveShadow>
              <boxGeometry args={[13.0, 0.04, 7.0]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.215, 0]} receiveShadow>
              <boxGeometry args={[3.2, 0.02, 7.05]} />
              <meshStandardMaterial color="#e5e0d6" roughness={0.68} />
            </mesh>
            <StonePlanter position={[-4.4, 0.2, 2.5]} />
            <StonePlanter position={[4.4, 0.2, 2.5]} />
            <OutdoorParkBench position={[-2.4, 0.2, 0]} rotY={Math.PI / 2} oakTex={oakTex} />
            <OutdoorParkBench position={[2.4, 0.2, 0]} rotY={-Math.PI / 2} oakTex={oakTex} />
            <ShadeCampusTree position={[-4.8, 0.18, -2.0]} scale={0.94} />
            <ShadeCampusTree position={[4.8, 0.18, -2.0]} scale={0.96} />
            <ShadeCampusTree position={[-4.8, 0.18, 1.4]} scale={0.88} />
            <ShadeCampusTree position={[4.8, 0.18, 1.4]} scale={0.92} />
          </group>
        ))}

        {/* Pocket Park 3 (NW outside Security) & Pocket Park 4 (SW between Bus Bay & Moto Park) */}
        {[
          { x: -61.5, z: -39.5, rotB: 0 },
          { x: -61.5, z: 36.5, rotB: Math.PI },
        ].map((wp, pzi) => (
          <group key={`wpark-${pzi}`} position={[wp.x, 0, wp.z]}>
            <mesh position={[0, 0.055, 0]} receiveShadow>
              <boxGeometry args={[13.2, 0.25, 8.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.19, 0]} receiveShadow>
              <boxGeometry args={[12.6, 0.04, 8.0]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            <StonePlanter position={[-3.8, 0.2, pzi === 0 ? -2.8 : 2.8]} />
            <StonePlanter position={[3.8, 0.2, pzi === 0 ? -2.8 : 2.8]} />
            <OutdoorParkBench
              position={[0, 0.2, pzi === 0 ? -2.5 : 2.5]}
              rotY={wp.rotB}
              oakTex={oakTex}
            />
            <ShadeCampusTree position={[-4.4, 0.18, 0.2]} scale={0.96} />
            <ShadeCampusTree position={[0.2, 0.18, pzi === 0 ? 1.8 : -1.8]} scale={0.88} />
            <ShadeCampusTree position={[4.4, 0.18, 0.2]} scale={0.92} />
          </group>
        ))}
      </group>

      {/* 4. 48-BAY EAST CAR PARK + 4 SHADED TREE ISLANDS + 2 BOOM-GATES (X: +41.0 .. +80.5) */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[60.8, -0.032, 0]} receiveShadow>
          <planeGeometry args={[39.6, 94.0]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Boom-Gate Stations #1 & #2 (East Car Park North & South) */}
        <BoomGateCheckpoint position={[60.2, 0, 62.5]} rotY={0} armLength={3.2} />
        <BoomGateCheckpoint position={[60.2, 0, -46.8]} rotY={Math.PI} armLength={3.2} />

        {/* 4 Shaded Tree Islands with Stone Curbs */}
        {[
          { x: 60.8, z: -16.0, w: 2.2, l: 20.5, trees: [-7.2, 0, 7.2], horizontal: false },
          { x: 60.8, z: 16.0, w: 2.2, l: 20.5, trees: [-7.2, 0, 7.2], horizontal: false },
          { x: 51.5, z: -33.5, w: 14.5, l: 2.6, trees: [-5.0, 0, 5.0], horizontal: true },
          { x: 51.5, z: 33.5, w: 14.5, l: 2.6, trees: [-5.0, 0, 5.0], horizontal: true },
        ].map((isl, ii) => (
          <group key={`pisl-${ii}`} position={[isl.x, 0, isl.z]}>
            <mesh position={[0, 0.06, 0]} receiveShadow>
              <boxGeometry args={[isl.w, 0.2, isl.l]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[isl.w - 0.36, 0.03, isl.l - 0.36]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            {isl.trees.map((tp, ti) => (
              <ShadeCampusTree
                key={`pt-${ti}`}
                position={isl.horizontal ? [tp, 0.16, 0] : [0, 0.16, tp]}
                scale={0.88}
              />
            ))}
          </group>
        ))}

        {/* White Parking Bay Lines (48 Bays) */}
        {[
          -26.2, -22.8, -19.4, -16.0, -12.6, -9.2, -5.8,
          5.8, 9.2, 12.6, 16.0, 19.4, 22.8, 26.2,
        ].map((lz, li) => (
          <React.Fragment key={`pbln-${li}`}>
            {[45.2, 57.8, 63.8, 76.3].map((bx, bi) => (
              <mesh key={`pb-${bi}`} rotation={[-Math.PI / 2, 0, 0]} position={[bx, -0.016, lz]}>
                <planeGeometry args={[4.8, 0.1]} />
                <meshBasicMaterial color="#e2e8f0" />
              </mesh>
            ))}
          </React.Fragment>
        ))}

        {/* 48 Multi-Mesh 3D Cars */}
        {parkedCars.map((car, ci) => (
          <DetailedParkedCar key={`car-${ci}`} {...car} />
        ))}
      </group>

      {/* 5. 44-SPACE SW MOTORCYCLE PARK UNDER CURVED STEEL-POLYCARBONATE CANOPY */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-52.5, -0.032, 56.5]} receiveShadow>
          <planeGeometry args={[31.0, 16.0]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Boom-Gate Station #3 (SW Moto Entry) */}
        <BoomGateCheckpoint position={[-39.2, 0, 62.5]} rotY={0} armLength={2.2} />

        {/* Curved Steel-Truss & Translucent Polycarbonate Canopy (27.8m x 7.6m) */}
        <group position={[-52.5, 0, 56.0]}>
          {[-13.0, -6.5, 0, 6.5, 13.0].map((cx, ci) => (
            <React.Fragment key={`mcol-${ci}`}>
              <mesh position={[cx, 1.46, -3.5]} castShadow>
                <cylinderGeometry args={[0.08, 0.095, 3.0, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
              </mesh>
              <mesh position={[cx, 1.46, 3.5]} castShadow>
                <cylinderGeometry args={[0.08, 0.095, 3.0, 10]} />
                <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
              </mesh>
              {/* Curved Steel Truss Arch Ribs */}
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

          {/* Longitudinal Steel Purlins */}
          {[-3.5, -1.75, 0, 1.75, 3.5].map((rz, ri) => {
            const t = rz / 7.6;
            const py = 2.95 + 0.42 * (1 - 4 * t * t) - 0.05;
            return (
              <mesh key={`mbeam-${ri}`} position={[0, py, rz]}>
                <boxGeometry args={[27.8, 0.09, 0.09]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
            );
          })}

          {/* Curved Translucent Polycarbonate Panels */}
          {motoCanopyPanels.map((p, pi) => (
            <mesh
              key={`mpoly-${pi}`}
              position={[0, p.yOff, p.zOff]}
              rotation={[p.tiltX, 0, 0]}
              castShadow
            >
              <boxGeometry args={[28.0, 0.045, p.segW]} />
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

        {/* Motorcycle Space Striping (22 spaces x 2 rows) */}
        {Array.from({ length: 23 }, (_, i) => -65.5 + i * 1.18).map((mx, mi) => (
          <React.Fragment key={`mline-${mi}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.016, 53.4]}>
              <planeGeometry args={[0.06, 1.85]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.016, 58.6]}>
              <planeGeometry args={[0.06, 1.85]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
          </React.Fragment>
        ))}

        {/* 44 Multi-Mesh 3D Motorcycles */}
        {parkedMotos.map((m, mi) => (
          <DetailedParkedMotorbike key={`moto-${mi}`} {...m} />
        ))}
      </group>

      {/* 6. WEST TEAM BUS DROP-OFF BAY (x = -56.5m) + ARRIVAL STEPS (x = -52.5..-51.5m) + BOOM-GATE #4 */}
      <group>
        {/* Bus Bay Asphalt Apron (X: -66.0 .. -52.5, Z: -24.0 .. +24.0) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-59.25, -0.032, 0]} receiveShadow>
          <planeGeometry args={[13.5, 48.0]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Landscaped Separator Median between West Ring Road & Bus Drop-Off */}
        {[-12.5, 12.5].map((iz, ii) => (
          <group key={`bisl-${ii}`} position={[-67.2, 0, iz]}>
            <mesh position={[0, 0.045, 0]} receiveShadow>
              <boxGeometry args={[2.0, 0.23, 16.0]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[1.64, 0.03, 15.5]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            <ShadeCampusTree position={[0, 0.16, -4.8]} scale={0.88} />
            <ShadeCampusTree position={[0, 0.16, 4.8]} scale={0.88} />
          </group>
        ))}

        {/* Boom-Gate Station #4 (West Team Bus Security Gate) */}
        <BoomGateCheckpoint position={[-65.2, 0, 24.5]} rotY={Math.PI} armLength={3.1} />

        {/* West Arrival Stone Steps (x = -52.5..-51.5m, z = -3.4..+3.4m, rising 0.0 -> +0.85m) */}
        {[0, 1, 2, 3].map((st) => (
          <mesh
            key={`wbst-${st}`}
            position={[-52.45 + st * 0.28, st === 0 ? 0.0775 : 0.11 + st * 0.2, 0]}
            receiveShadow
          >
            <boxGeometry args={[0.32, st === 0 ? 0.285 : 0.22, 6.8]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.72} />
          </mesh>
        ))}

        {/* 2 Official Team Coach Buses aligned at x = -56.5m */}
        <DetailedTeamBus
          position={[-56.5, -0.032, 8.6]}
          rotY={0}
          bodyColor="#f8fafc"
          stripeColor="#dc2626"
          signTex={homeBusTex}
        />
        <DetailedTeamBus
          position={[-56.5, -0.032, -8.6]}
          rotY={0}
          bodyColor="#334155"
          stripeColor="#0284c7"
          signTex={awayBusTex}
        />
      </group>

      {/* 7. PERIMETER CAMPUS TREES & ARCHITECTURAL STREET LAMPS */}
      <group>
        {[
          [-46, 82],
          [-18, 82],
          [18, 82],
          [46, 82],
          [95, -42],
          [95, -14],
          [95, 16],
          [95, 44],
          [-86, -42],
          [-86, -12],
          [-86, 18],
          [-86, 46],
          [-28, -66],
          [0, -66],
          [28, -66],
        ].map(([tx, tz], ti) => (
          <ShadeCampusTree key={`ptree-${ti}`} position={[tx, -0.06, tz]} scale={1.06} />
        ))}

        {[
          [-26, -0.003, 68.5, -Math.PI / 2],
          [26, -0.003, 68.5, -Math.PI / 2],
          [-54, -0.06, 68.5, -Math.PI / 2],
          [80.8, -0.06, 38, Math.PI],
          [80.8, -0.06, 0, Math.PI],
          [80.8, -0.06, -38, Math.PI],
          [-70.8, -0.06, 36, 0],
          [-70.8, -0.06, -36, 0],
          [-26, -0.06, -53.0, Math.PI / 2],
          [26, -0.06, -53.0, Math.PI / 2],
        ].map(([lx, ly, lz, lrot], li) => (
          <CampusStreetLamp
            key={`slamp-${li}`}
            position={[lx, ly, lz]}
            rotY={lrot}
            isDaylight={isDaylight}
          />
        ))}
      </group>
    </group>
  );
}
