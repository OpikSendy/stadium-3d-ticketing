"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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

const _parentMat = new THREE.Matrix4();
const _localMat = new THREE.Matrix4();
const _finalMat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _col = new THREE.Color();
const _one = new THREE.Vector3(1, 1, 1);

function setPartMatrix(
  mesh: THREE.InstancedMesh | null,
  idx: number,
  parentMat: THREE.Matrix4,
  lx: number,
  ly: number,
  lz: number,
  sx: number,
  sy: number,
  sz: number,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  if (!mesh) return;
  _pos.set(lx, ly, lz);
  _euler.set(rx, ry, rz);
  _quat.setFromEuler(_euler);
  _scale.set(sx, sy, sz);
  _localMat.compose(_pos, _quat, _scale);
  _finalMat.multiplyMatrices(parentMat, _localMat);
  mesh.setMatrixAt(idx, _finalMat);
}

/**
 * V21 GPU-Instanced Parked Cars (39 Mobil -> 13 Draw Calls, bukan ~850 Draw Calls!).
 */
function InstancedParkedCars({
  cars,
  isDaylight,
  shadowTex,
}: {
  cars: CarSpec[];
  isDaylight: boolean;
  shadowTex: THREE.CanvasTexture | null;
}) {
  const n = cars.length;
  const shadowRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const hoodRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const cabinRef = useRef<THREE.InstancedMesh>(null);
  const frontGlassRef = useRef<THREE.InstancedMesh>(null);
  const rearGlassRef = useRef<THREE.InstancedMesh>(null);
  const trimRef = useRef<THREE.InstancedMesh>(null); // 2 bumper per mobil -> 2*n
  const headLightRef = useRef<THREE.InstancedMesh>(null); // 2 lampu depan -> 2*n
  const tailLightRef = useRef<THREE.InstancedMesh>(null); // 2 lampu belakang -> 2*n
  const tireRef = useRef<THREE.InstancedMesh>(null); // 4 roda -> 4*n
  const rimRef = useRef<THREE.InstancedMesh>(null); // 4 velg -> 4*n

  useLayoutEffect(() => {
    cars.forEach((car, i) => {
      const isSuv = car.bodyType === "suv";
      const isMpv = car.bodyType === "mpv";
      const length = isMpv ? 4.46 : isSuv ? 4.34 : 4.26;
      const width = isSuv ? 1.86 : 1.78;
      const chassisH = isSuv ? 0.56 : 0.48;
      const roofL = isMpv ? 2.15 : isSuv ? 1.85 : 1.48;
      const roofH = isMpv ? 0.56 : isSuv ? 0.52 : 0.44;
      const roofZ = isMpv ? -0.22 : isSuv ? -0.26 : -0.18;
      const beltY = 0.25 + chassisH;
      const activeNightLights = !isDaylight && Boolean(car.lightsOn);

      _pos.set(car.x, -0.032, car.z);
      _euler.set(0, car.rotY, 0);
      _quat.setFromEuler(_euler);
      _parentMat.compose(_pos, _quat, _one);

      // Contact Shadow
      setPartMatrix(shadowRef.current, i, _parentMat, 0, 0.01, 0, width + 0.52, length + 0.65, 1, -Math.PI / 2);

      // Colored Body Parts
      _col.set(car.color);
      setPartMatrix(bodyRef.current, i, _parentMat, 0, 0.25 + chassisH / 2, -0.06, width, chassisH, length - 0.36);
      bodyRef.current?.setColorAt(i, _col);

      setPartMatrix(hoodRef.current, i, _parentMat, 0, beltY - 0.11, length * 0.31, width * 0.94, 0.2, length * 0.34, 0.14);
      hoodRef.current?.setColorAt(i, _col);

      setPartMatrix(roofRef.current, i, _parentMat, 0, beltY + roofH - 0.02, roofZ, width * 0.8, 0.055, roofL * 0.96);
      roofRef.current?.setColorAt(i, _col);

      // Cabin Glass & Windshields
      setPartMatrix(cabinRef.current, i, _parentMat, 0, beltY + roofH * 0.46, roofZ, width * 0.82, roofH * 0.88, roofL);
      setPartMatrix(frontGlassRef.current, i, _parentMat, 0, beltY + roofH * 0.42, roofZ + roofL / 2 + 0.22, width * 0.78, roofH * 0.92, 0.06, -0.62);
      setPartMatrix(rearGlassRef.current, i, _parentMat, 0, beltY + roofH * 0.42, roofZ - roofL / 2 - 0.18, width * 0.78, roofH * 0.86, 0.06, 0.52);

      // Bumpers
      setPartMatrix(trimRef.current, i * 2, _parentMat, 0, 0.27, length / 2 - 0.02, width * 0.96, 0.22, 0.14);
      setPartMatrix(trimRef.current, i * 2 + 1, _parentMat, 0, 0.28, -length / 2 + 0.02, width * 0.96, 0.24, 0.12);

      // Headlights & Taillights
      const headCol = _col.set(activeNightLights ? "#fef08a" : "#f8fafc");
      setPartMatrix(headLightRef.current, i * 2, _parentMat, -width * 0.34, 0.48, length / 2 - 0.01, 0.28, 0.1, 0.04);
      setPartMatrix(headLightRef.current, i * 2 + 1, _parentMat, width * 0.34, 0.48, length / 2 - 0.01, 0.28, 0.1, 0.04);
      headLightRef.current?.setColorAt(i * 2, headCol);
      headLightRef.current?.setColorAt(i * 2 + 1, headCol);

      const tailCol = _col.set(activeNightLights ? "#ff2a2a" : "#dc2626");
      setPartMatrix(tailLightRef.current, i * 2, _parentMat, -width * 0.34, beltY - 0.08, -length / 2 + 0.02, 0.3, 0.09, 0.04);
      setPartMatrix(tailLightRef.current, i * 2 + 1, _parentMat, width * 0.34, beltY - 0.08, -length / 2 + 0.02, 0.3, 0.09, 0.04);
      tailLightRef.current?.setColorAt(i * 2, tailCol);
      tailLightRef.current?.setColorAt(i * 2 + 1, tailCol);

      // 4 Wheels & Alloy Rims
      const wheelCoords: Array<[number, number]> = [
        [-width / 2 + 0.05, length * 0.3],
        [width / 2 - 0.05, length * 0.3],
        [-width / 2 + 0.05, -length * 0.3],
        [width / 2 - 0.05, -length * 0.3],
      ];
      wheelCoords.forEach(([wx, wz], wi) => {
        setPartMatrix(tireRef.current, i * 4 + wi, _parentMat, wx, 0.3, wz, 1, 1, 1, 0, 0, Math.PI / 2);
        setPartMatrix(rimRef.current, i * 4 + wi, _parentMat, wx, 0.3, wz, 1, 1, 1, 0, 0, Math.PI / 2);
      });
    });

    const allMeshes = [
      shadowRef.current,
      bodyRef.current,
      hoodRef.current,
      roofRef.current,
      cabinRef.current,
      frontGlassRef.current,
      rearGlassRef.current,
      trimRef.current,
      headLightRef.current,
      tailLightRef.current,
      tireRef.current,
      rimRef.current,
    ];
    allMeshes.forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [cars, isDaylight]);

  return (
    <group>
      {shadowTex && (
        <instancedMesh ref={shadowRef} args={[undefined, undefined, n]} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={isDaylight ? 0.72 : 0.55}
            depthWrite={false}
          />
        </instancedMesh>
      )}
      <instancedMesh ref={bodyRef} args={[undefined, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.28} metalness={0.42} />
      </instancedMesh>
      <instancedMesh ref={hoodRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.26} metalness={0.44} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, n]} castShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.26} metalness={0.44} />
      </instancedMesh>
      <instancedMesh ref={cabinRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1e293b" roughness={0.12} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={frontGlassRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.08} metalness={0.68} />
      </instancedMesh>
      <instancedMesh ref={rearGlassRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.64} />
      </instancedMesh>
      <instancedMesh ref={trimRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1e293b" roughness={0.58} />
      </instancedMesh>
      <instancedMesh ref={headLightRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={tailLightRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
      <instancedMesh ref={tireRef} args={[undefined, undefined, n * 4]} frustumCulled={false}>
        <cylinderGeometry args={[0.3, 0.3, 0.22, 12]} />
        <meshStandardMaterial color="#111827" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={rimRef} args={[undefined, undefined, n * 4]} frustumCulled={false}>
        <cylinderGeometry args={[0.18, 0.18, 0.232, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.76} roughness={0.24} />
      </instancedMesh>
    </group>
  );
}

/**
 * V21 GPU-Instanced Parked Motorbikes (37 Motor -> 7 Draw Calls, bukan ~440 Draw Calls!).
 */
function InstancedParkedMotos({
  motos,
  shadowTex,
}: {
  motos: MotoSpec[];
  shadowTex: THREE.CanvasTexture | null;
}) {
  const n = motos.length;
  const shadowRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.InstancedMesh>(null); // main body + front shield -> 2*n
  const seatRef = useRef<THREE.InstancedMesh>(null);
  const wheelRef = useRef<THREE.InstancedMesh>(null); // 2 wheels -> 2*n
  const handleRef = useRef<THREE.InstancedMesh>(null);
  const lightRef = useRef<THREE.InstancedMesh>(null); // front + rear -> 2*n

  useLayoutEffect(() => {
    motos.forEach((m, i) => {
      _pos.set(m.x, -0.032, m.z);
      _euler.set(0, m.rotY, 0);
      _quat.setFromEuler(_euler);
      _parentMat.compose(_pos, _quat, _one);

      setPartMatrix(shadowRef.current, i, _parentMat, 0, 0.01, 0, 0.85, 1.85, 1, -Math.PI / 2);

      _col.set(m.color);
      setPartMatrix(bodyRef.current, i * 2, _parentMat, 0, 0.56, -0.1, 0.36, 0.24, 1.08);
      setPartMatrix(bodyRef.current, i * 2 + 1, _parentMat, 0, 0.64, 0.42, 0.32, 0.58, 0.14, -0.26);
      bodyRef.current?.setColorAt(i * 2, _col);
      bodyRef.current?.setColorAt(i * 2 + 1, _col);

      setPartMatrix(seatRef.current, i, _parentMat, 0, 0.71, -0.24, 0.32, 0.1, 0.7);
      setPartMatrix(wheelRef.current, i * 2, _parentMat, 0, 0.24, 0.58, 1, 1, 1, 0, 0, Math.PI / 2);
      setPartMatrix(wheelRef.current, i * 2 + 1, _parentMat, 0, 0.24, -0.56, 1, 1, 1, 0, 0, Math.PI / 2);
      setPartMatrix(handleRef.current, i, _parentMat, 0, 0.96, 0.32, 1, 1, 1, 0, 0, Math.PI / 2);

      setPartMatrix(lightRef.current, i * 2, _parentMat, 0, 0.76, 0.5, 0.16, 0.09, 0.03);
      lightRef.current?.setColorAt(i * 2, _col.set("#f8fafc"));
      setPartMatrix(lightRef.current, i * 2 + 1, _parentMat, 0, 0.64, -0.68, 0.14, 0.07, 0.03);
      lightRef.current?.setColorAt(i * 2 + 1, _col.set("#ef4444"));
    });

    [shadowRef.current, bodyRef.current, seatRef.current, wheelRef.current, handleRef.current, lightRef.current].forEach(
      (m) => {
        if (!m) return;
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      },
    );
  }, [motos]);

  return (
    <group>
      {shadowTex && (
        <instancedMesh ref={shadowRef} args={[undefined, undefined, n]} frustumCulled={false}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={shadowTex} transparent opacity={0.62} depthWrite={false} />
        </instancedMesh>
      )}
      <instancedMesh ref={bodyRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.36} />
      </instancedMesh>
      <instancedMesh ref={seatRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={wheelRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <cylinderGeometry args={[0.24, 0.24, 0.11, 10]} />
        <meshStandardMaterial color="#111827" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={handleRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.022, 0.022, 0.7, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.72} roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={lightRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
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
        <mesh key={`bac-${ai}`} position={[0, 3.22, az]}>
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
            <cylinderGeometry args={[0.52, 0.52, 0.32, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.34, 10]} />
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
      <InstancedParkedCars cars={parkedCars} isDaylight={isDaylight} shadowTex={shadowTex} />
      <InstancedParkedMotos motos={parkedMotos} shadowTex={shadowTex} />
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
