"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createPerimeterFenceTexture,
  createWoodPlankTexture,
} from "../ArenaTextures";
import { exteriorPrng } from "./exteriorConfig";

interface ExteriorLandscapeProps {
  isDaylight: boolean;
}

interface ShadeTreeSpec {
  pos: [number, number, number];
  scale: number;
  rotY: number;
}

interface PalmSpec {
  pos: [number, number, number];
  h: number;
  rot: number;
}

interface BenchSpec {
  pos: [number, number, number];
  rotY: number;
}

// Scratch transform objects (0 alokasi memori saat update matrix / toggle siang-malam)
const _pMat = new THREE.Matrix4();
const _gMat = new THREE.Matrix4();
const _lMat = new THREE.Matrix4();
const _fMat = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _scl = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _one = new THREE.Vector3(1, 1, 1);

function setPart(
  mesh: THREE.InstancedMesh | null,
  idx: number,
  parentMat: THREE.Matrix4,
  lx: number,
  ly: number,
  lz: number,
  sx = 1,
  sy = 1,
  sz = 1,
  rx = 0,
  ry = 0,
  rz = 0,
) {
  if (!mesh) return;
  _pos.set(lx, ly, lz);
  _euler.set(rx, ry, rz);
  _quat.setFromEuler(_euler);
  _scl.set(sx, sy, sz);
  _lMat.compose(_pos, _quat, _scl);
  _fMat.multiplyMatrices(parentMat, _lMat);
  mesh.setMatrixAt(idx, _fMat);
}

/**
 * V21 GPU-Instanced 65 Pohon Peneduh Tropis (650 Draw Calls -> 6 Draw Calls!).
 */
function InstancedTropicalShadeTrees({
  trees,
  isDaylight,
}: {
  trees: ShadeTreeSpec[];
  isDaylight: boolean;
}) {
  const n = trees.length;
  const planterRef = useRef<THREE.InstancedMesh>(null);
  const soilRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const branchRef = useRef<THREE.InstancedMesh>(null); // 2 cabang per pohon
  const foliageRef = useRef<THREE.InstancedMesh>(null); // 5 tajuk organik per pohon

  useLayoutEffect(() => {
    if (n === 0) return;

    const c1 = new THREE.Color(isDaylight ? "#2f5d28" : "#1a3316");
    const c2 = new THREE.Color(isDaylight ? "#3f7333" : "#22401c");
    const c3 = new THREE.Color(isDaylight ? "#4e873e" : "#2a4d22");
    const c4 = new THREE.Color(isDaylight ? "#5c9947" : "#325928");

    trees.forEach(({ pos: [x, y, z], scale, rotY }, i) => {
      _pos.set(x, y, z);
      _euler.set(0, rotY, 0);
      _quat.setFromEuler(_euler);
      _scl.set(scale, scale, scale);
      _pMat.compose(_pos, _quat, _scl);

      setPart(planterRef.current, i, _pMat, 0, 0.04, 0);
      setPart(soilRef.current, i, _pMat, 0, 0.085, 0);
      setPart(trunkRef.current, i, _pMat, 0, 1.4, 0);

      // 2 Cabang Miring
      setPart(branchRef.current, i * 2, _pMat, 0.35, 2.15, 0.12, 1, 1.25, 1, 0.15, 0, -0.58);
      setPart(branchRef.current, i * 2 + 1, _pMat, -0.32, 2.05, -0.18, 0.94, 1.15, 0.94, -0.22, 0, 0.54);

      // 5 Tajuk Organik Berlapis Asimetris (radius * scale asli)
      const fBase = i * 5;
      setPart(foliageRef.current, fBase + 0, _pMat, 0, 3.25, 0, 1.18 * 1.45, 0.88 * 1.45, 1.12 * 1.45);
      foliageRef.current?.setColorAt(fBase + 0, c2);

      setPart(foliageRef.current, fBase + 1, _pMat, 0.92, 2.88, 0.42, 1.1 * 1.05, 0.82 * 1.05, 1.05 * 1.05);
      foliageRef.current?.setColorAt(fBase + 1, c3);

      setPart(foliageRef.current, fBase + 2, _pMat, -0.86, 2.95, -0.46, 1.12 * 1.12, 0.85 * 1.12, 1.0 * 1.12);
      foliageRef.current?.setColorAt(fBase + 2, c1);

      setPart(foliageRef.current, fBase + 3, _pMat, 0.24, 4.02, -0.18, 1.08 * 0.98, 0.78 * 0.98, 1.08 * 0.98);
      foliageRef.current?.setColorAt(fBase + 3, c4);

      setPart(foliageRef.current, fBase + 4, _pMat, -0.38, 2.68, 0.78, 1.0 * 0.82, 0.76 * 0.82, 1.0 * 0.82);
      foliageRef.current?.setColorAt(fBase + 4, c2);
    });

    [
      planterRef.current,
      soilRef.current,
      trunkRef.current,
      branchRef.current,
      foliageRef.current,
    ].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [trees, n, isDaylight]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={planterRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.74, 0.8, 0.08, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={soilRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.64, 0.64, 0.03, 10]} />
        <meshStandardMaterial color="#52382b" roughness={0.94} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, n]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.14, 0.25, 2.75, 8]} />
        <meshStandardMaterial color="#5e4432" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={branchRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <cylinderGeometry args={[0.06, 0.11, 1, 6]} />
        <meshStandardMaterial color="#5e4432" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={foliageRef} args={[undefined, undefined, n * 5]} castShadow frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.84} />
      </instancedMesh>
    </group>
  );
}

/**
 * V21 GPU-Instanced 14 Palem Raja (294 Draw Calls -> 6 Draw Calls!).
 */
function InstancedRoyalPalms({
  palms,
  isDaylight,
}: {
  palms: PalmSpec[];
  isDaylight: boolean;
}) {
  const n = palms.length;
  const planterRef = useRef<THREE.InstancedMesh>(null);
  const soilRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const shaftRef = useRef<THREE.InstancedMesh>(null);
  const frondRef = useRef<THREE.InstancedMesh>(null); // 8 pelepah x 2 segmen = 16 per palem
  const spearRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (n === 0) return;

    const frondAngles = [0, 0.78, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5];
    const colA = new THREE.Color(isDaylight ? "#35702c" : "#1d3d18");
    const colB = new THREE.Color(isDaylight ? "#46893a" : "#264d1f");

    palms.forEach(({ pos: [x, y, z], h, rot }, i) => {
      const trunkH = h * 0.74;
      const crownShaftH = h * 0.16;
      const topY = trunkH + crownShaftH;

      _pos.set(x, y, z);
      _euler.set(0, rot, 0);
      _quat.setFromEuler(_euler);
      _pMat.compose(_pos, _quat, _one);

      setPart(planterRef.current, i, _pMat, 0, 0.08, 0);
      setPart(soilRef.current, i, _pMat, 0, 0.165, 0);
      setPart(trunkRef.current, i, _pMat, 0, trunkH / 2 + 0.12, 0, 1, trunkH, 1);
      setPart(shaftRef.current, i, _pMat, 0, trunkH + crownShaftH / 2 + 0.08, 0, 1, crownShaftH, 1);
      setPart(spearRef.current, i, _pMat, 0, topY + 0.55, 0);

      frondAngles.forEach((ang, fi) => {
        const isUpper = fi % 2 === 0;
        const tilt1 = isUpper ? 0.35 : 0.62;
        const tilt2 = isUpper ? 0.85 : 1.12;
        const col = isUpper ? colB : colA;

        // Transform sub-group pelepah: translate(0, topY, 0) * rotateY(ang)
        _pos.set(0, topY, 0);
        _euler.set(0, ang, 0);
        _quat.setFromEuler(_euler);
        _lMat.compose(_pos, _quat, _one);
        _gMat.multiplyMatrices(_pMat, _lMat);

        const idx = i * 16 + fi * 2;
        setPart(frondRef.current, idx, _gMat, 0, 0.32, 0.75, 0.38, 0.05, 1.65, tilt1);
        frondRef.current?.setColorAt(idx, col);

        setPart(frondRef.current, idx + 1, _gMat, 0, 0.08, 2.02, 0.28, 0.04, 1.35, tilt2);
        frondRef.current?.setColorAt(idx + 1, col);
      });
    });

    [
      planterRef.current,
      soilRef.current,
      trunkRef.current,
      shaftRef.current,
      frondRef.current,
      spearRef.current,
    ].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [palms, n, isDaylight]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={planterRef} args={[undefined, undefined, n]} receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.68, 0.74, 0.16, 12]} />
        <meshStandardMaterial color="#d6d3cd" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={soilRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.56, 0.56, 0.03, 12]} />
        <meshStandardMaterial color="#4b3628" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, n]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.17, 0.28, 1, 10]} />
        <meshStandardMaterial color={isDaylight ? "#b8b4aa" : "#6b6e75"} roughness={0.84} />
      </instancedMesh>
      <instancedMesh ref={shaftRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.15, 0.18, 1, 10]} />
        <meshStandardMaterial color={isDaylight ? "#427d37" : "#22451c"} roughness={0.72} />
      </instancedMesh>
      <instancedMesh ref={frondRef} args={[undefined, undefined, n * 16]} castShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={spearRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <coneGeometry args={[0.22, 1.15, 6]} />
        <meshStandardMaterial color={isDaylight ? "#46893a" : "#264d1f"} roughness={0.76} />
      </instancedMesh>
    </group>
  );
}

/**
 * V21 GPU-Instanced Park Benches (36 Draw Calls -> 2 Draw Calls!).
 */
function InstancedParkBenches({
  benches,
  oakTex,
}: {
  benches: BenchSpec[];
  oakTex: THREE.CanvasTexture | null;
}) {
  const n = benches.length;
  const legRef = useRef<THREE.InstancedMesh>(null); // 2 kaki per bangku
  const woodRef = useRef<THREE.InstancedMesh>(null); // 3 dudukan + 1 sandaran = 4 per bangku

  useLayoutEffect(() => {
    if (n === 0) return;
    const seatCol = new THREE.Color("#b48250");
    const backCol = new THREE.Color("#a97748");

    benches.forEach(({ pos: [x, y, z], rotY }, i) => {
      _pos.set(x, y, z);
      _euler.set(0, rotY, 0);
      _quat.setFromEuler(_euler);
      _pMat.compose(_pos, _quat, _one);

      setPart(legRef.current, i * 2, _pMat, -0.82, 0.22, 0, 0.1, 0.44, 0.56);
      setPart(legRef.current, i * 2 + 1, _pMat, 0.82, 0.22, 0, 0.1, 0.44, 0.56);

      const wBase = i * 4;
      [-0.16, 0, 0.16].forEach((sz, si) => {
        setPart(woodRef.current, wBase + si, _pMat, 0, 0.46, sz, 2.1, 0.045, 0.13);
        woodRef.current?.setColorAt(wBase + si, seatCol);
      });
      setPart(woodRef.current, wBase + 3, _pMat, 0, 0.74, -0.24, 2.1, 0.32, 0.045, 0.18);
      woodRef.current?.setColorAt(wBase + 3, backCol);
    });

    [legRef.current, woodRef.current].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [benches, n]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={legRef} args={[undefined, undefined, n * 2]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={woodRef} args={[undefined, undefined, n * 4]} castShadow frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={oakTex || undefined} color="#ffffff" roughness={0.48} />
      </instancedMesh>
    </group>
  );
}

/**
 * V21 GPU-Instanced Stone Planters (40 Draw Calls -> 3 Draw Calls!).
 */
function InstancedStonePlanters({
  positions,
  isDaylight,
}: {
  positions: Array<[number, number, number]>;
  isDaylight: boolean;
}) {
  const n = positions.length;
  const stoneRef = useRef<THREE.InstancedMesh>(null);
  const soilRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null); // 3 semak per planter

  useLayoutEffect(() => {
    if (n === 0) return;
    const colA = new THREE.Color(isDaylight ? "#3f6e33" : "#1f3d19");
    const colB = new THREE.Color(isDaylight ? "#4d7f3e" : "#1f3d19");

    positions.forEach(([x, y, z], i) => {
      _pos.set(x, y, z);
      _quat.identity();
      _pMat.compose(_pos, _quat, _one);

      setPart(stoneRef.current, i, _pMat, 0, 0.22, 0);
      setPart(soilRef.current, i, _pMat, 0, 0.45, 0);

      [-0.35, 0, 0.35].forEach((sx, si) => {
        setPart(bushRef.current, i * 3 + si, _pMat, sx, 0.62, 0);
        bushRef.current?.setColorAt(i * 3 + si, si === 1 ? colB : colA);
      });
    });

    [stoneRef.current, soilRef.current, bushRef.current].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [positions, n, isDaylight]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={stoneRef} args={[undefined, undefined, n]} receiveShadow frustumCulled={false}>
        <boxGeometry args={[1.5, 0.44, 0.8]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </instancedMesh>
      <instancedMesh ref={soilRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[1.32, 0.06, 0.62]} />
        <meshStandardMaterial color="#4b3628" roughness={0.92} />
      </instancedMesh>
      <instancedMesh ref={bushRef} args={[undefined, undefined, n * 3]} frustumCulled={false}>
        <icosahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}

/**
 * Semak Hias Berkanstin (Trimmed Hedge) pemisah jalur kendaraan & promenade.
 */
function TrimmedHedge({
  position,
  length,
  rotY = 0,
  isDaylight,
}: {
  position: [number, number, number];
  length: number;
  rotY?: number;
  isDaylight: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <boxGeometry args={[length, 0.24, 0.86]} />
        <meshStandardMaterial color="#d4d0c8" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[length - 0.18, 0.62, 0.68]} />
        <meshStandardMaterial color={isDaylight ? "#3b6e30" : "#1f3d19"} roughness={0.88} />
      </mesh>
    </group>
  );
}

/**
 * Pagar Perimeter Kompleks Modern (Dinding beton rendah 0.65m + kisi besi gelap + Instanced pilar beton).
 */
function CampusPerimeterFence({ isDaylight }: { isDaylight: boolean }) {
  const fenceTexLong = useMemo(
    () => (typeof document !== "undefined" ? createPerimeterFenceTexture(32) : null),
    [],
  );
  const fenceTexMed = useMemo(
    () => (typeof document !== "undefined" ? createPerimeterFenceTexture(24) : null),
    [],
  );

  useEffect(() => {
    return () => {
      fenceTexLong?.dispose();
      fenceTexMed?.dispose();
    };
  }, [fenceTexLong, fenceTexMed]);

  const segments = useMemo(
    () => [
      { cx: -47.6, cz: 86.0, len: 76.8, rotY: 0, tex: fenceTexMed },
      { cx: 52.6, cz: 86.0, len: 86.8, rotY: 0, tex: fenceTexLong },
      { cx: -44.7, cz: -67.0, len: 82.6, rotY: 0, tex: fenceTexLong },
      { cx: 49.7, cz: -67.0, len: 92.6, rotY: 0, tex: fenceTexLong },
      { cx: 96.0, cz: -34.75, len: 64.5, rotY: Math.PI / 2, tex: fenceTexMed },
      { cx: 96.0, cz: 44.25, len: 83.5, rotY: Math.PI / 2, tex: fenceTexLong },
      { cx: -86.0, cz: -34.75, len: 64.5, rotY: Math.PI / 2, tex: fenceTexMed },
      { cx: -86.0, cz: 44.25, len: 83.5, rotY: Math.PI / 2, tex: fenceTexLong },
    ],
    [fenceTexLong, fenceTexMed],
  );

  const pillarCoords = useMemo(() => {
    const pts: Array<[number, number]> = [];
    segments.forEach((seg) => {
      const count = Math.max(2, Math.round(seg.len / 8.0));
      for (let i = 0; i <= count; i++) {
        const offset = -seg.len / 2 + (i / count) * seg.len;
        const px = seg.rotY === 0 ? seg.cx + offset : seg.cx;
        const pz = seg.rotY === 0 ? seg.cz : seg.cz + offset;
        pts.push([px, pz]);
      }
    });
    return pts;
  }, [segments]);

  const pillarRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const pMesh = pillarRef.current;
    const cMesh = capRef.current;
    if (!pMesh || !cMesh) return;
    const dummy = new THREE.Object3D();
    pillarCoords.forEach(([px, pz], i) => {
      dummy.position.set(px, 1.15, pz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      pMesh.setMatrixAt(i, dummy.matrix);

      dummy.position.set(px, 2.34, pz);
      dummy.updateMatrix();
      cMesh.setMatrixAt(i, dummy.matrix);
    });
    pMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
  }, [pillarCoords]);

  const wallCol = isDaylight ? "#d4d0c8" : "#64748b";

  return (
    <group>
      {segments.map((seg, si) => (
        <group key={`fseg-${si}`} position={[seg.cx, 0, seg.cz]} rotation={[0, seg.rotY, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[seg.len, 0.68, 0.28]} />
            <meshStandardMaterial color={wallCol} roughness={0.82} />
          </mesh>
          {/* Tanpa castShadow pada plane alphaTest tipis agar shadow pass ringan di GPU */}
          {seg.tex && (
            <mesh position={[0, 1.44, 0]}>
              <planeGeometry args={[seg.len, 1.56]} />
              <meshStandardMaterial
                map={seg.tex}
                alphaTest={0.45}
                transparent
                side={THREE.DoubleSide}
                metalness={0.55}
                roughness={0.4}
              />
            </mesh>
          )}
        </group>
      ))}

      <instancedMesh
        ref={pillarRef}
        args={[undefined, undefined, pillarCoords.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[0.42, 2.34, 0.42]} />
        <meshStandardMaterial color={wallCol} roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, pillarCoords.length]} frustumCulled={false}>
        <boxGeometry args={[0.48, 0.08, 0.48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.42} />
      </instancedMesh>
    </group>
  );
}

export function ExteriorLandscape({ isDaylight }: ExteriorLandscapeProps) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
    };
  }, [oakTex]);

  const carParkIslands = useMemo(
    () => [
      { x: 60.8, z: -16.0, w: 2.2, l: 20.5, trees: [-7.2, 7.2], horizontal: false },
      { x: 60.8, z: 16.0, w: 2.2, l: 20.5, trees: [-7.2, 7.2], horizontal: false },
      { x: 51.5, z: -33.5, w: 14.5, l: 2.6, trees: [-5.0, 0, 5.0], horizontal: true },
      { x: 51.5, z: 33.5, w: 14.5, l: 2.6, trees: [-5.0, 0, 5.0], horizontal: true },
    ],
    [],
  );

  // Kumpulkan seluruh 65 Pohon Peneduh, 8 Stone Planters & 6 Park Benches untuk GPU Instancing
  const { allShadeTrees, allPlanters, allBenches } = useMemo(() => {
    const trees: ShadeTreeSpec[] = [];
    const planters: Array<[number, number, number]> = [];
    const benches: BenchSpec[] = [];

    // 1. 2 South Pocket Parks (px = -19.0, +19.0, z = 60.5)
    [-19.0, 19.0].forEach((px, pi) => {
      planters.push([px - 4.4, 0.2, 60.5 + 2.5], [px + 4.4, 0.2, 60.5 + 2.5]);
      benches.push(
        { pos: [px - 2.4, 0.2, 60.5], rotY: Math.PI / 2 },
        { pos: [px + 2.4, 0.2, 60.5], rotY: -Math.PI / 2 },
      );
      trees.push(
        { pos: [px - 4.8, 0.18, 60.5 - 2.0], scale: 0.86, rotY: 0.4 + pi },
        { pos: [px + 4.8, 0.18, 60.5 - 2.0], scale: 0.9, rotY: 1.8 + pi },
        { pos: [px - 4.8, 0.18, 60.5 + 1.4], scale: 0.82, rotY: 2.7 + pi },
        { pos: [px + 4.8, 0.18, 60.5 + 1.4], scale: 0.85, rotY: 0.9 + pi },
      );
    });

    // 2. 2 West Pocket Parks (NW & SW)
    [
      { x: -61.5, z: -39.5, rotB: 0 },
      { x: -61.5, z: 36.5, rotB: Math.PI },
    ].forEach((wp, pzi) => {
      planters.push(
        [wp.x - 3.8, 0.2, wp.z + (pzi === 0 ? -2.8 : 2.8)],
        [wp.x + 3.8, 0.2, wp.z + (pzi === 0 ? -2.8 : 2.8)],
      );
      benches.push({
        pos: [wp.x, 0.2, wp.z + (pzi === 0 ? -2.5 : 2.5)],
        rotY: wp.rotB,
      });
      trees.push(
        { pos: [wp.x - 4.4, 0.18, wp.z + 0.2], scale: 0.92, rotY: 0.6 + pzi },
        { pos: [wp.x + 0.2, 0.18, wp.z + (pzi === 0 ? 1.8 : -1.8)], scale: 0.86, rotY: 2.2 + pzi },
        { pos: [wp.x + 4.4, 0.18, wp.z + 0.2], scale: 0.88, rotY: 1.3 + pzi },
      );
    });

    // 3. 4 East Car Park Tree Islands
    carParkIslands.forEach((isl, ii) => {
      isl.trees.forEach((tp, ti) => {
        trees.push({
          pos: isl.horizontal ? [isl.x + tp, 0.16, isl.z] : [isl.x, 0.16, isl.z + tp],
          scale: 0.85,
          rotY: (ii * 1.1 + ti * 1.7) % (Math.PI * 2),
        });
      });
    });

    // 4. 2 West Bus Medians
    [-11.7, 11.7].forEach((iz, ii) => {
      trees.push(
        { pos: [-67.2, 0.16, iz - 4.4], scale: 0.84, rotY: 0.5 + ii },
        { pos: [-67.2, 0.16, iz + 4.4], scale: 0.86, rotY: 2.1 + ii },
      );
    });

    // 5. 37 Sabuk Pepohonan Luar Pagar
    const rand = exteriorPrng(30301);
    const beltCoords: Array<[number, number]> = [
      [-76, -76], [-52, -78], [-28, -75], [-10, -78], [12, -76], [34, -79], [58, -75], [82, -78], [104, -74],
      [105, -52], [108, -28], [105, -10], [107, 14], [105, 38], [109, 62], [104, 84],
      [-95, -54], [-98, -28], [-95, -10], [-97, 14], [-95, 40], [-98, 64], [-94, 86],
      [-72, 97], [-48, 98], [-26, 97], [28, 97], [52, 98], [76, 97],
      [-105, 136], [-72, 135], [-40, 136], [-12, 135], [16, 136], [46, 135], [78, 136], [112, 135],
    ];
    beltCoords.forEach(([x, z]) => {
      trees.push({
        pos: [x, -0.06, z],
        scale: Number((0.92 + rand() * 0.42).toFixed(2)),
        rotY: Number((rand() * Math.PI * 2).toFixed(2)),
      });
    });

    return { allShadeTrees: trees, allPlanters: planters, allBenches: benches };
  }, [carParkIslands]);

  const royalPalms = useMemo<PalmSpec[]>(
    () => [
      { pos: [-9.6, -0.05, 89.5], h: 7.6, rot: 0.2 },
      { pos: [9.6, -0.05, 89.5], h: 7.5, rot: 1.4 },
      { pos: [-9.6, -0.05, 98.0], h: 7.8, rot: 2.1 },
      { pos: [9.6, -0.05, 98.0], h: 7.4, rot: 0.8 },
      { pos: [-9.6, -0.05, 106.5], h: 7.5, rot: 3.1 },
      { pos: [9.6, -0.05, 106.5], h: 7.9, rot: 2.5 },
      { pos: [-10.4, -0.003, 58.2], h: 7.2, rot: 0.6 },
      { pos: [10.4, -0.003, 58.2], h: 7.4, rot: 1.9 },
      { pos: [-10.4, -0.003, 64.0], h: 7.0, rot: 2.8 },
      { pos: [10.4, -0.003, 64.0], h: 7.1, rot: 1.1 },
      { pos: [-20.0, -0.05, 106.2], h: 7.3, rot: 0.9 },
      { pos: [-34.0, -0.05, 106.2], h: 7.6, rot: 2.2 },
      { pos: [20.0, -0.05, 106.2], h: 7.4, rot: 1.6 },
      { pos: [34.0, -0.05, 106.2], h: 7.2, rot: 3.0 },
    ],
    [],
  );

  const lawnColor = isDaylight ? "#55833d" : "#243b1d";

  return (
    <group>
      {/* 1. ALAS 4 LANDSCAPED POCKET PARKS (South Forecourt, NW & SW) */}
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
        </group>
      ))}

      {[
        { x: -61.5, z: -39.5 },
        { x: -61.5, z: 36.5 },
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
        </group>
      ))}

      {/* 2. ALAS TREE ISLANDS (East Car Park & West Bus Median) */}
      {carParkIslands.map((isl, ii) => (
        <group key={`pisl-${ii}`} position={[isl.x, 0, isl.z]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[isl.w, 0.2, isl.l]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[isl.w - 0.36, 0.03, isl.l - 0.36]} />
            <meshStandardMaterial color={lawnColor} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {[-11.7, 11.7].map((iz, ii) => (
        <group key={`bisl-${ii}`} position={[-67.2, 0, iz]}>
          <mesh position={[0, 0.045, 0]} receiveShadow>
            <boxGeometry args={[2.0, 0.23, 14.4]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[1.64, 0.03, 13.9]} />
            <meshStandardMaterial color={lawnColor} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* 3. SEMAK HIAS */}
      <TrimmedHedge position={[40.1, -0.02, -18.5]} length={27.0} rotY={Math.PI / 2} isDaylight={isDaylight} />
      <TrimmedHedge position={[40.1, -0.02, 18.5]} length={27.0} rotY={Math.PI / 2} isDaylight={isDaylight} />
      <TrimmedHedge position={[-24.0, -0.04, 87.2]} length={26.0} isDaylight={isDaylight} />
      <TrimmedHedge position={[24.0, -0.04, 87.2]} length={26.0} isDaylight={isDaylight} />

      {/* 4. GPU-INSTANCED TREES, PALMS, PLANTERS & BENCHES (1,020 -> 17 Draw Calls!) */}
      <InstancedTropicalShadeTrees trees={allShadeTrees} isDaylight={isDaylight} />
      <InstancedRoyalPalms palms={royalPalms} isDaylight={isDaylight} />
      <InstancedStonePlanters positions={allPlanters} isDaylight={isDaylight} />
      <InstancedParkBenches benches={allBenches} oakTex={oakTex} />

      {/* 5. PAGAR PERIMETER KOMPLEKS MODERN */}
      <CampusPerimeterFence isDaylight={isDaylight} />
    </group>
  );
}
