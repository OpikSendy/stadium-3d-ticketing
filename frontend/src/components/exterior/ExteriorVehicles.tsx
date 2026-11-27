"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createSignTexture,
  createVehicleContactShadowTexture,
} from "../ArenaTextures";
import {
  CarSpec,
  MotoSpec,
  buildOrganicParkedCars,
  buildOrganicParkedMotos,
} from "./exteriorConfig";

interface ExteriorVehiclesProps {
  isDaylight: boolean;
}

function DetailedParkedCar({
  x,
  z,
  rotY,
  color,
  bodyType,
  lightsOn,
  isDaylight,
  shadowTex,
}: CarSpec & {
  isDaylight: boolean;
  shadowTex: THREE.CanvasTexture | null;
}) {
  const isSuv = bodyType === "suv";
  const isMpv = bodyType === "mpv";
  const length = isMpv ? 4.46 : isSuv ? 4.34 : 4.26;
  const width = isSuv ? 1.86 : 1.78;
  const chassisH = isSuv ? 0.56 : 0.48;
  const roofL = isMpv ? 2.15 : isSuv ? 1.85 : 1.48;
  const roofH = isMpv ? 0.56 : isSuv ? 0.52 : 0.44;
  const roofZ = isMpv ? -0.22 : isSuv ? -0.26 : -0.18;
  const beltY = 0.25 + chassisH;
  const activeNightLights = !isDaylight && lightsOn;

  return (
    <group position={[x, -0.032, z]} rotation={[0, rotY, 0]}>
      {/* Underbody Contact Shadow (Fake AO) */}
      {shadowTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[width + 0.52, length + 0.65]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={isDaylight ? 0.72 : 0.55}
            depthWrite={false}
          />
        </mesh>
      )}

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
      {/* Front & Rear Bumpers + Grille + Plat Nomor */}
      <mesh position={[0, 0.27, length / 2 - 0.02]}>
        <boxGeometry args={[width * 0.96, 0.22, 0.14]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.43, length / 2 + 0.01]}>
        <boxGeometry args={[width * 0.52, 0.16, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.28, length / 2 + 0.055]}>
        <boxGeometry args={[0.42, 0.11, 0.015]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.28, -length / 2 + 0.02]}>
        <boxGeometry args={[width * 0.96, 0.24, 0.12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.32, -length / 2 - 0.045]}>
        <boxGeometry args={[0.42, 0.11, 0.015]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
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

      {/* SUV Roof Rails */}
      {isSuv &&
        [-width * 0.34, width * 0.34].map((rx, ri) => (
          <mesh key={`rr-${ri}`} position={[rx, beltY + roofH + 0.03, roofZ]}>
            <boxGeometry args={[0.045, 0.045, roofL * 0.82]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.28} />
          </mesh>
        ))}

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

      {/* Side Mirrors */}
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
            <meshBasicMaterial color={activeNightLights ? "#fef08a" : "#f8fafc"} />
          </mesh>
          <mesh position={[lx, beltY - 0.08, -length / 2 + 0.02]}>
            <boxGeometry args={[0.3, 0.09, 0.04]} />
            <meshBasicMaterial color={activeNightLights ? "#ff2a2a" : "#dc2626"} />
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

function DetailedParkedMotorbike({
  x,
  z,
  rotY,
  color,
  shadowTex,
}: MotoSpec & { shadowTex: THREE.CanvasTexture | null }) {
  return (
    <group position={[x, -0.032, z]} rotation={[0, rotY, 0]}>
      {shadowTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <planeGeometry args={[0.85, 1.85]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
      )}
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
      <mesh position={[0, 0.36, -0.04]}>
        <boxGeometry args={[0.24, 0.24, 0.78]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.56, -0.1]} castShadow>
        <boxGeometry args={[0.36, 0.24, 1.08]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.71, -0.24]}>
        <boxGeometry args={[0.32, 0.1, 0.7]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.64, 0.42]} rotation={[-0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.32, 0.58, 0.14]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.36} />
      </mesh>
      <mesh position={[0, 0.96, 0.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.7, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.28} />
      </mesh>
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

function DetailedTeamBus({
  position,
  rotY,
  bodyColor,
  stripeColor,
  signTex,
  shadowTex,
  isDaylight,
}: {
  position: [number, number, number];
  rotY: number;
  bodyColor: string;
  stripeColor: string;
  signTex: THREE.CanvasTexture | null;
  shadowTex: THREE.CanvasTexture | null;
  isDaylight: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {shadowTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <planeGeometry args={[3.4, 12.8]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.78} depthWrite={false} />
        </mesh>
      )}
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
      {/* Pintu Penumpang Sisi Timur (menghadap tangga kedatangan BOH) */}
      <mesh position={[1.295, 1.38, 4.4]}>
        <boxGeometry args={[0.025, 2.08, 1.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.14} metalness={0.58} />
      </mesh>

      <mesh position={[0, 2.15, 5.91]}>
        <boxGeometry args={[2.36, 1.28, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.65} />
      </mesh>
      <mesh position={[0, 2.22, -5.91]}>
        <boxGeometry args={[2.26, 0.92, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.6} />
      </mesh>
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
            <meshBasicMaterial color={isDaylight ? "#fef9c3" : "#fde047"} />
          </mesh>
          <mesh position={[lx, 0.86, -5.92]}>
            <boxGeometry args={[0.34, 0.18, 0.02]} />
            <meshBasicMaterial color={isDaylight ? "#dc2626" : "#ff2a2a"} />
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

export function ExteriorVehicles({ isDaylight }: ExteriorVehiclesProps) {
  const shadowTex = useMemo(
    () => (typeof document !== "undefined" ? createVehicleContactShadowTexture() : null),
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

  const parkedCars = useMemo(() => buildOrganicParkedCars(), []);
  const parkedMotos = useMemo(() => buildOrganicParkedMotos(), []);

  useEffect(() => {
    return () => {
      shadowTex?.dispose();
      homeBusTex?.dispose();
      awayBusTex?.dispose();
    };
  }, [shadowTex, homeBusTex, awayBusTex]);

  return (
    <group>
      {parkedCars.map((car, ci) => (
        <DetailedParkedCar
          key={`car-${ci}`}
          {...car}
          isDaylight={isDaylight}
          shadowTex={shadowTex}
        />
      ))}
      {parkedMotos.map((m, mi) => (
        <DetailedParkedMotorbike key={`moto-${mi}`} {...m} shadowTex={shadowTex} />
      ))}
      <DetailedTeamBus
        position={[-56.5, -0.032, 8.6]}
        rotY={0}
        bodyColor="#f8fafc"
        stripeColor="#dc2626"
        signTex={homeBusTex}
        shadowTex={shadowTex}
        isDaylight={isDaylight}
      />
      <DetailedTeamBus
        position={[-56.5, -0.032, -8.6]}
        rotY={0}
        bodyColor="#334155"
        stripeColor="#0284c7"
        signTex={awayBusTex}
        shadowTex={shadowTex}
        isDaylight={isDaylight}
      />
    </group>
  );
}