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

/**
 * Pohon Peneduh Tropis Organik (Ketapang / Trembesi):
 * Variasi rotasi & tajuk berlapis deterministik agar tidak tampak seragam.
 */
function TropicalShadeTree({
  position,
  scale = 1,
  rotY = 0,
  isDaylight,
}: {
  position: [number, number, number];
  scale?: number;
  rotY?: number;
  isDaylight: boolean;
}) {
  const c1 = isDaylight ? "#2f5d28" : "#1a3316";
  const c2 = isDaylight ? "#3f7333" : "#22401c";
  const c3 = isDaylight ? "#4e873e" : "#2a4d22";
  const c4 = isDaylight ? "#5c9947" : "#325928";

  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[scale, scale, scale]}>
      {/* Bak Pohon Batu & Tanah */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.74, 0.8, 0.08, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.64, 0.64, 0.03, 12]} />
        <meshStandardMaterial color="#52382b" roughness={0.94} />
      </mesh>
      {/* Batang Utama + 2 Cabang Miring */}
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.25, 2.75, 8]} />
        <meshStandardMaterial color="#5e4432" roughness={0.9} />
      </mesh>
      <mesh position={[0.35, 2.15, 0.12]} rotation={[0.15, 0, -0.58]} castShadow>
        <cylinderGeometry args={[0.06, 0.11, 1.25, 6]} />
        <meshStandardMaterial color="#5e4432" roughness={0.9} />
      </mesh>
      <mesh position={[-0.32, 2.05, -0.18]} rotation={[-0.22, 0, 0.54]} castShadow>
        <cylinderGeometry args={[0.06, 0.1, 1.15, 6]} />
        <meshStandardMaterial color="#5e4432" roughness={0.9} />
      </mesh>
      {/* Tajuk Organik Berlapis Asimetris */}
      <mesh position={[0, 3.25, 0]} scale={[1.18, 0.88, 1.12]} castShadow>
        <icosahedronGeometry args={[1.45, 1]} />
        <meshStandardMaterial color={c2} roughness={0.84} />
      </mesh>
      <mesh position={[0.92, 2.88, 0.42]} scale={[1.1, 0.82, 1.05]} castShadow>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color={c3} roughness={0.82} />
      </mesh>
      <mesh position={[-0.86, 2.95, -0.46]} scale={[1.12, 0.85, 1.0]} castShadow>
        <icosahedronGeometry args={[1.12, 1]} />
        <meshStandardMaterial color={c1} roughness={0.86} />
      </mesh>
      <mesh position={[0.24, 4.02, -0.18]} scale={[1.08, 0.78, 1.08]} castShadow>
        <icosahedronGeometry args={[0.98, 1]} />
        <meshStandardMaterial color={c4} roughness={0.8} />
      </mesh>
      <mesh position={[-0.38, 2.68, 0.78]} scale={[1.0, 0.76, 1.0]} castShadow>
        <icosahedronGeometry args={[0.82, 1]} />
        <meshStandardMaterial color={c2} roughness={0.84} />
      </mesh>
    </group>
  );
}

/**
 * Palem Raja (Royal Palm — ikon koridor stadion modern Indonesia seperti GBK / Indonesia Arena).
 */
function RoyalPalmTree({
  position,
  height = 7.4,
  rotY = 0,
  isDaylight,
}: {
  position: [number, number, number];
  height?: number;
  rotY?: number;
  isDaylight: boolean;
}) {
  const trunkH = height * 0.74;
  const crownShaftH = height * 0.16;
  const topY = trunkH + crownShaftH;
  const frondColorA = isDaylight ? "#35702c" : "#1d3d18";
  const frondColorB = isDaylight ? "#46893a" : "#264d1f";

  const frondAngles = [0, 0.78, 1.57, 2.36, 3.14, 3.93, 4.71, 5.5];

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Ring Planter Batu */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.68, 0.74, 0.16, 12]} />
        <meshStandardMaterial color="#d6d3cd" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.165, 0]}>
        <cylinderGeometry args={[0.56, 0.56, 0.03, 12]} />
        <meshStandardMaterial color="#4b3628" roughness={0.92} />
      </mesh>

      {/* Batang Bawah Abu-Abu Halus Khas Palem Raja */}
      <mesh position={[0, trunkH / 2 + 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.28, trunkH, 10]} />
        <meshStandardMaterial color={isDaylight ? "#b8b4aa" : "#6b6e75"} roughness={0.84} />
      </mesh>

      {/* Pelepah Hijau (Crownshaft) */}
      <mesh position={[0, trunkH + crownShaftH / 2 + 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.18, crownShaftH, 10]} />
        <meshStandardMaterial color={isDaylight ? "#427d37" : "#22451c"} roughness={0.72} />
      </mesh>

      {/* 8 Pelepah Daun Melengkung (2-Segmen Arching Fronds) */}
      {frondAngles.map((ang, fi) => {
        const isUpper = fi % 2 === 0;
        const tilt1 = isUpper ? 0.35 : 0.62;
        const tilt2 = isUpper ? 0.85 : 1.12;
        const col = isUpper ? frondColorB : frondColorA;
        return (
          <group key={`pf-${fi}`} position={[0, topY, 0]} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.32, 0.75]} rotation={[tilt1, 0, 0]} castShadow>
              <boxGeometry args={[0.38, 0.05, 1.65]} />
              <meshStandardMaterial color={col} roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.08, 2.02]} rotation={[tilt2, 0, 0]} castShadow>
              <boxGeometry args={[0.28, 0.04, 1.35]} />
              <meshStandardMaterial color={col} roughness={0.78} />
            </mesh>
          </group>
        );
      })}
      {/* Pucuk Daun Atas */}
      <mesh position={[0, topY + 0.55, 0]} castShadow>
        <coneGeometry args={[0.22, 1.15, 6]} />
        <meshStandardMaterial color={frondColorB} roughness={0.76} />
      </mesh>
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

function OutdoorParkBench({
  position,
  rotY = 0,
  oakTex,
}: {
  position: [number, number, number];
  rotY?: number;
  oakTex: THREE.CanvasTexture | null;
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

function StonePlanter({
  position,
  isDaylight,
}: {
  position: [number, number, number];
  isDaylight: boolean;
}) {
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
          <icosahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial
            color={
              isDaylight
                ? si === 1
                  ? "#4d7f3e"
                  : "#3f6e33"
                : "#1f3d19"
            }
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Pagar Perimeter Kompleks Modern (Dinding beton rendah 0.65m + kisi besi gelap + Instanced pilar beton).
 * Terbuka presisi di Gerbang Utama Selatan (X=-9.2..+9.2) & 3 bukaan pejalan kaki (Utara, Timur, Barat).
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

  // 8 Segmen Pagar mengelilingi X = -86..+96, Z = -67..+86
  const segments = useMemo(
    () => [
      // Selatan Kiri (-86..-9.2) & Selatan Kanan (+9.2..+96)
      { cx: -47.6, cz: 86.0, len: 76.8, rotY: 0, tex: fenceTexMed },
      { cx: 52.6, cz: 86.0, len: 86.8, rotY: 0, tex: fenceTexLong },
      // Utara Kiri (-86..-3.4) & Utara Kanan (+3.4..+96)
      { cx: -44.7, cz: -67.0, len: 82.6, rotY: 0, tex: fenceTexLong },
      { cx: 49.7, cz: -67.0, len: 92.6, rotY: 0, tex: fenceTexLong },
      // Timur Utara (-67..-2.5) & Timur Selatan (+2.5..+86)
      { cx: 96.0, cz: -34.75, len: 64.5, rotY: Math.PI / 2, tex: fenceTexMed },
      { cx: 96.0, cz: 44.25, len: 83.5, rotY: Math.PI / 2, tex: fenceTexLong },
      // Barat Utara (-67..-2.5) & Barat Selatan (+2.5..+86)
      { cx: -86.0, cz: -34.75, len: 64.5, rotY: Math.PI / 2, tex: fenceTexMed },
      { cx: -86.0, cz: 44.25, len: 83.5, rotY: Math.PI / 2, tex: fenceTexLong },
    ],
    [fenceTexLong, fenceTexMed],
  );

  // Hitung koordinat pilar beton tiap ~8m sepanjang segmen pagar untuk InstancedMesh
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
          {/* Dinding Beton Ekspos Rendah (0.65m) */}
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[seg.len, 0.68, 0.28]} />
            <meshStandardMaterial color={wallCol} roughness={0.82} />
          </mesh>
          {/* Kisi Besi Vertikal Gelap (0.65m .. 2.20m) */}
          {seg.tex && (
            <mesh position={[0, 1.44, 0]} castShadow>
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

      {/* Instanced Pilar Beton & Cap Gelap */}
      <instancedMesh
        ref={pillarRef}
        args={[undefined, undefined, pillarCoords.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.42, 2.34, 0.42]} />
        <meshStandardMaterial color={wallCol} roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={capRef} args={[undefined, undefined, pillarCoords.length]}>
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

  // Sabuk Pepohonan Luar Pagar (deterministik & variatif mengelilingi kampus + tepi selatan Arteri)
  const perimeterBeltTrees = useMemo(() => {
    const rand = exteriorPrng(30301);
    const coords: Array<[number, number]> = [
      // Sisi Utara luar pagar (Z = -75..-84)
      [-76, -76], [-52, -78], [-28, -75], [-10, -78], [12, -76], [34, -79], [58, -75], [82, -78], [104, -74],
      // Sisi Timur luar pagar (X = +104..+114)
      [105, -52], [108, -28], [105, -10], [107, 14], [105, 38], [109, 62], [104, 84],
      // Sisi Barat luar pagar (X = -94..-104)
      [-95, -54], [-98, -28], [-95, -10], [-97, 14], [-95, 40], [-98, 64], [-94, 86],
      // Sisi Selatan sepanjang antara pagar (Z=+86) & trotoar Arteri (Z=+109)
      [-72, 97], [-48, 98], [-26, 97], [28, 97], [52, 98], [76, 97],
      // Seberang Selatan Jalan Raya Arteri (Z = +134..+138)
      [-105, 136], [-72, 135], [-40, 136], [-12, 135], [16, 136], [46, 135], [78, 136], [112, 135],
    ];
    return coords.map(([x, z]) => ({
      x,
      z,
      scale: Number((0.92 + rand() * 0.42).toFixed(2)),
      rotY: Number((rand() * Math.PI * 2).toFixed(2)),
    }));
  }, []);

  // Deretan Palem Raja (Boulevard Selatan, Koridor Kedatangan South Forecourt & Depan Gerbang)
  const royalPalms = useMemo(
    () => [
      // Mengapit Trotoar Main Boulevard Selatan (X = ±9.6)
      { pos: [-9.6, -0.05, 89.5] as [number, number, number], h: 7.6, rot: 0.2 },
      { pos: [9.6, -0.05, 89.5] as [number, number, number], h: 7.5, rot: 1.4 },
      { pos: [-9.6, -0.05, 98.0] as [number, number, number], h: 7.8, rot: 2.1 },
      { pos: [9.6, -0.05, 98.0] as [number, number, number], h: 7.4, rot: 0.8 },
      { pos: [-9.6, -0.05, 106.5] as [number, number, number], h: 7.5, rot: 3.1 },
      { pos: [9.6, -0.05, 106.5] as [number, number, number], h: 7.9, rot: 2.5 },
      // Mengapit Aksis Kedatangan South Forecourt Plaza (X = ±10.4, bebas tangga & pocket park)
      { pos: [-10.4, -0.003, 58.2] as [number, number, number], h: 7.2, rot: 0.6 },
      { pos: [10.4, -0.003, 58.2] as [number, number, number], h: 7.4, rot: 1.9 },
      { pos: [-10.4, -0.003, 64.0] as [number, number, number], h: 7.0, rot: 2.8 },
      { pos: [10.4, -0.003, 64.0] as [number, number, number], h: 7.1, rot: 1.1 },
      // Aksen Depan Pagar Selatan menghadap Jalan Raya Arteri
      { pos: [-20.0, -0.05, 106.2] as [number, number, number], h: 7.3, rot: 0.9 },
      { pos: [-34.0, -0.05, 106.2] as [number, number, number], h: 7.6, rot: 2.2 },
      { pos: [20.0, -0.05, 106.2] as [number, number, number], h: 7.4, rot: 1.6 },
      { pos: [34.0, -0.05, 106.2] as [number, number, number], h: 7.2, rot: 3.0 },
    ],
    [],
  );

  const lawnColor = isDaylight ? "#55833d" : "#243b1d";

  return (
    <group>
      {/* 1. 4 LANDSCAPED POCKET PARKS (South Forecourt, NW & SW) */}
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
          <StonePlanter position={[-4.4, 0.2, 2.5]} isDaylight={isDaylight} />
          <StonePlanter position={[4.4, 0.2, 2.5]} isDaylight={isDaylight} />
          <OutdoorParkBench position={[-2.4, 0.2, 0]} rotY={Math.PI / 2} oakTex={oakTex} />
          <OutdoorParkBench position={[2.4, 0.2, 0]} rotY={-Math.PI / 2} oakTex={oakTex} />
          <TropicalShadeTree position={[-4.8, 0.18, -2.0]} scale={0.86} rotY={0.4 + pi} isDaylight={isDaylight} />
          <TropicalShadeTree position={[4.8, 0.18, -2.0]} scale={0.9} rotY={1.8 + pi} isDaylight={isDaylight} />
          <TropicalShadeTree position={[-4.8, 0.18, 1.4]} scale={0.82} rotY={2.7 + pi} isDaylight={isDaylight} />
          <TropicalShadeTree position={[4.8, 0.18, 1.4]} scale={0.85} rotY={0.9 + pi} isDaylight={isDaylight} />
        </group>
      ))}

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
          <StonePlanter position={[-3.8, 0.2, pzi === 0 ? -2.8 : 2.8]} isDaylight={isDaylight} />
          <StonePlanter position={[3.8, 0.2, pzi === 0 ? -2.8 : 2.8]} isDaylight={isDaylight} />
          <OutdoorParkBench
            position={[0, 0.2, pzi === 0 ? -2.5 : 2.5]}
            rotY={wp.rotB}
            oakTex={oakTex}
          />
          <TropicalShadeTree position={[-4.4, 0.18, 0.2]} scale={0.92} rotY={0.6 + pzi} isDaylight={isDaylight} />
          <TropicalShadeTree position={[0.2, 0.18, pzi === 0 ? 1.8 : -1.8]} scale={0.86} rotY={2.2 + pzi} isDaylight={isDaylight} />
          <TropicalShadeTree position={[4.4, 0.18, 0.2]} scale={0.88} rotY={1.3 + pzi} isDaylight={isDaylight} />
        </group>
      ))}

      {/* 2. TREE ISLANDS (East Car Park & West Bus Median) */}
      {[
        { x: 60.8, z: -16.0, w: 2.2, l: 20.5, trees: [-7.2, 7.2], horizontal: false },
        { x: 60.8, z: 16.0, w: 2.2, l: 20.5, trees: [-7.2, 7.2], horizontal: false },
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
            <TropicalShadeTree
              key={`pt-${ti}`}
              position={isl.horizontal ? [tp, 0.16, 0] : [0, 0.16, tp]}
              scale={0.85}
              rotY={(ii * 1.1 + ti * 1.7) % (Math.PI * 2)}
              isDaylight={isDaylight}
            />
          ))}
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
          <TropicalShadeTree position={[0, 0.16, -4.4]} scale={0.84} rotY={0.5 + ii} isDaylight={isDaylight} />
          <TropicalShadeTree position={[0, 0.16, 4.4]} scale={0.86} rotY={2.1 + ii} isDaylight={isDaylight} />
        </group>
      ))}

      {/* 3. SEMAK HIAS (Pemisah Promenade Timur <-> Parkir P1 & Depan Pagar Selatan) */}
      <TrimmedHedge position={[40.1, -0.02, -18.5]} length={27.0} rotY={Math.PI / 2} isDaylight={isDaylight} />
      <TrimmedHedge position={[40.1, -0.02, 18.5]} length={27.0} rotY={Math.PI / 2} isDaylight={isDaylight} />
      <TrimmedHedge position={[-24.0, -0.04, 87.2]} length={26.0} isDaylight={isDaylight} />
      <TrimmedHedge position={[24.0, -0.04, 87.2]} length={26.0} isDaylight={isDaylight} />

      {/* 4. DERETAN PALEM RAJA */}
      {royalPalms.map((p, pi) => (
        <RoyalPalmTree
          key={`palm-${pi}`}
          position={p.pos}
          height={p.h}
          rotY={p.rot}
          isDaylight={isDaylight}
        />
      ))}

      {/* 5. PAGAR PERIMETER KOMPLEKS MODERN */}
      <CampusPerimeterFence isDaylight={isDaylight} />

      {/* 6. SABUK PEPOHONAN LUAR PAGAR */}
      {perimeterBeltTrees.map((t, ti) => (
        <TropicalShadeTree
          key={`belt-${ti}`}
          position={[t.x, -0.06, t.z]}
          scale={t.scale}
          rotY={t.rotY}
          isDaylight={isDaylight}
        />
      ))}
    </group>
  );
}