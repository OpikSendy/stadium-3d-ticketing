"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createConcretePbrSet,
  createFutsalWallScoreboardTexture,
  createSignTexture,
  createStairAoTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import { ArenaCourtAndDugout } from "./ArenaCourtAndDugout";
import { ArenaMainUpgradesMesh } from "./ArenaMainUpgradesMesh";

// Konstanta Geometri V12 (68.0m x 88.0m, 9 Baris Tribun, Top Concourse +6.20m, South Atrium Z=+54.0m)
// Sinkron presisi 1:1 dengan backend/src/stadium/geometry.ts & ArenaCollisionBounds.ts
export const ARENA_ROWS = 9;
export const FRONT_TREAD = 1.45;
export const ROW_DEPTH = 1.05;
export const ROW_RISE = 0.5;
export const BASE_STEP_H = 1.7;
export const TOP_CONCOURSE_H = 6.2; // Baris 9 di +5.70m + 0.50m transisi tangga ke +6.20m
export const BASE_DIST_EW = 15.88;
export const BASE_DIST_NS = 26.28;
export const PIT_WALL_X = 14.8;
export const PIT_WALL_Z = 25.2;
export const OUTER_WALL_X = 34.0;
export const OUTER_WALL_Z = 44.0;
export const SOUTH_ATRIUM_Z = 54.0;

const FACADE_CORNER_R = 8.5;

function makeRoundedRectShape(w: number, l: number, rad: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w + rad, -l);
  s.lineTo(w - rad, -l);
  s.quadraticCurveTo(w, -l, w, -l + rad);
  s.lineTo(w, l - rad);
  s.quadraticCurveTo(w, l, w - rad, l);
  s.lineTo(-w + rad, l);
  s.quadraticCurveTo(-w, l, -w, l - rad);
  s.lineTo(-w, -l + rad);
  s.quadraticCurveTo(-w, -l, -w + rad, -l);
  return s;
}

function makeRoundedRectHolePath(w: number, l: number, rad: number): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(-w + rad, -l);
  p.lineTo(w - rad, -l);
  p.quadraticCurveTo(w, -l, w, -l + rad);
  p.lineTo(w, l - rad);
  p.quadraticCurveTo(w, l, w - rad, l);
  p.lineTo(-w + rad, l);
  p.quadraticCurveTo(-w, l, -w, l - rad);
  p.lineTo(-w, -l + rad);
  p.quadraticCurveTo(-w, -l, -w + rad, -l);
  return p;
}

function roofArchY(x: number, baseY = 15.1, rise = 4.5, halfSpan = 33.5): number {
  const t = Math.min(1, Math.abs(x) / halfSpan);
  return baseY + rise * (1 - t * t);
}

/**
 * Membangun perimeter loop halus untuk bangunan rounded-chamfer (R = 8.5m) agar
 * overhang atap 2.6m dan sabuk fasad lengkung tidak memiliki celah sudut.
 */
function sampleRoundedRectLoop(
  hw: number,
  hl: number,
  rad: number,
  cornerSegments = 8,
): Array<{ x: number; z: number; nx: number; nz: number }> {
  const cx = hw - rad;
  const cz = hl - rad;
  const pts: Array<{ x: number; z: number; nx: number; nz: number }> = [];
  const corners: Array<{ sx: number; sz: number; a0: number; a1: number }> = [
    { sx: 1, sz: 1, a0: 0, a1: Math.PI / 2 },
    { sx: -1, sz: 1, a0: Math.PI / 2, a1: Math.PI },
    { sx: -1, sz: -1, a0: Math.PI, a1: Math.PI * 1.5 },
    { sx: 1, sz: -1, a0: Math.PI * 1.5, a1: Math.PI * 2 },
  ];
  for (const c of corners) {
    for (let i = 0; i <= cornerSegments; i++) {
      const ang = c.a0 + (i / cornerSegments) * (c.a1 - c.a0);
      const nx = Math.cos(ang);
      const nz = Math.sin(ang);
      pts.push({
        x: c.sx * cx + rad * nx,
        z: c.sz * cz + rad * nz,
        nx,
        nz,
      });
    }
  }
  return pts;
}

function buildAngledOverhangRingGeometry(
  innerHw: number,
  innerHl: number,
  innerRad: number,
  projection: number,
  yInner: number,
  yOuter: number,
  thickness: number,
): THREE.BufferGeometry {
  const innerPts = sampleRoundedRectLoop(innerHw, innerHl, innerRad, 8);
  const outerPts = sampleRoundedRectLoop(
    innerHw + projection,
    innerHl + projection,
    innerRad + projection,
    8,
  );
  const n = innerPts.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // Bottom soffit + Top sloped fascia + Outer rim
  for (let i = 0; i < n; i++) {
    const pIn = innerPts[i];
    const pOut = outerPts[i];
    const u = i / n;
    // 0: inner bottom, 1: outer bottom, 2: outer top, 3: inner top
    positions.push(pIn.x, yInner, pIn.z);
    positions.push(pOut.x, yOuter, pOut.z);
    positions.push(pOut.x, yOuter + thickness, pOut.z);
    positions.push(pIn.x, yInner + thickness, pIn.z);
    uvs.push(0, u * 16, 1, u * 16, 1, u * 16, 0, u * 16);
  }

  for (let i = 0; i < n; i++) {
    const nxt = (i + 1) % n;
    const b0 = i * 4;
    const b1 = nxt * 4;
    // Bottom soffit (facing down)
    indices.push(b0 + 0, b0 + 1, b1 + 1, b0 + 0, b1 + 1, b1 + 0);
    // Outer fascia
    indices.push(b0 + 1, b0 + 2, b1 + 2, b0 + 1, b1 + 2, b1 + 1);
    // Top surface
    indices.push(b0 + 2, b0 + 3, b1 + 3, b0 + 2, b1 + 3, b1 + 2);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildVaultedRoofGeometry(
  halfSpan: number,
  lengthZ: number,
  baseY: number,
  rise: number,
  segX = 28,
): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(halfSpan * 2, lengthZ, segX, 1);
  geom.rotateX(-Math.PI / 2);
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, roofArchY(x, baseY, rise, halfSpan));
  }
  geom.computeVertexNormals();
  return geom;
}

function buildVaultedArchBeamGeometry(
  halfSpan: number,
  baseY: number,
  rise: number,
  widthZ: number,
  heightY: number,
): THREE.BufferGeometry {
  const segments = 24;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const x = -halfSpan + (i / segments) * (halfSpan * 2);
    pts.push(new THREE.Vector3(x, roofArchY(x, baseY, rise, halfSpan), 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const shape = new THREE.Shape();
  shape.moveTo(-widthZ / 2, -heightY / 2);
  shape.lineTo(widthZ / 2, -heightY / 2);
  shape.lineTo(widthZ / 2, heightY / 2);
  shape.lineTo(-widthZ / 2, heightY / 2);
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    steps: segments,
    bevelEnabled: false,
    extrudePath: curve,
  });
  return geom;
}

function buildGableWallGeometry(
  halfSpan: number,
  baseY: number,
  rise: number,
  thickness: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, baseY);
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const x = -halfSpan + (i / segs) * (halfSpan * 2);
    shape.lineTo(x, roofArchY(x, baseY, rise, halfSpan));
  }
  shape.lineTo(halfSpan, baseY);
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  });
  geom.translate(0, 0, -thickness / 2);
  return geom;
}

function WallLabel({
  text,
  position,
  rotation,
  size = [6.2, 1.5],
  fg = "#1e293b",
  bg = "transparent",
  fontSize = 86,
  border,
}: {
  text: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size?: [number, number];
  fg?: string;
  bg?: string;
  fontSize?: number;
  border?: string;
}) {
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture(text, { fg, bg, fontSize, border });
  }, [text, fg, bg, fontSize, border]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  if (!tex) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial
        map={tex}
        transparent={bg === "transparent"}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}

function GlassBalustradeRun({
  position,
  length,
  rotationY = 0,
  height = 0.92,
}: {
  position: [number, number, number];
  length: number;
  rotationY?: number;
  height?: number;
}) {
  const postCount = Math.max(2, Math.round(length / 2.6) + 1);
  const postOffsets = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < postCount; i++) {
      arr.push(-length / 2 + (i / (postCount - 1)) * length);
    }
    return arr;
  }, [length, postCount]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.035, 0]}>
        <boxGeometry args={[length, 0.07, 0.06]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
      </mesh>
      <mesh position={[0, height / 2 + 0.02, 0]}>
        <planeGeometry args={[length - 0.04, height - 0.08]} />
        <meshStandardMaterial
          color="#e2e8f0"
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, height + 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.024, 0.024, length + 0.04, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.18} />
      </mesh>
      {postOffsets.map((xOff, idx) => (
        <mesh key={idx} position={[xOff, height / 2 + 0.01, 0]}>
          <cylinderGeometry args={[0.02, 0.02, height + 0.02, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

function InclinedStairHandrail({
  start,
  end,
}: {
  start: [number, number, number];
  end: [number, number, number];
}) {
  const { railGeom, posts } = useMemo(() => {
    const pA = new THREE.Vector3(start[0], start[1] + 0.92, start[2]);
    const pB = new THREE.Vector3(end[0], end[1] + 0.92, end[2]);
    const railCurve = new THREE.LineCurve3(pA, pB);
    const railGeom = new THREE.TubeGeometry(railCurve, 8, 0.024, 8, false);
    const posts: Array<[number, number, number]> = [0, 0.25, 0.5, 0.75, 1].map((t) => [
      THREE.MathUtils.lerp(start[0], end[0], t),
      THREE.MathUtils.lerp(start[1], end[1], t) + 0.46,
      THREE.MathUtils.lerp(start[2], end[2], t),
    ]);
    return { railGeom, posts };
  }, [start, end]);

  useEffect(() => () => railGeom.dispose(), [railGeom]);

  return (
    <group>
      <mesh geometry={railGeom}>
        <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
      </mesh>
      {posts.map((p, idx) => (
        <mesh key={idx} position={p}>
          <cylinderGeometry args={[0.018, 0.018, 0.92, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Fasad Arsitektural V12 Curved-Chamfer (68.0m x 88.0m, R=8.5m):
 * - Sirip batu travertine vertikal 0.35m x 0.85m mengelilingi ke-4 sudut lengkung + sayap samping
 * - Panel kisi kayu oak hangat di sabuk atas
 * - Curtain-wall kaca 5.8m bermullion tipis di lantai dasar (terbuka bersih di South Atrium & West Player Portal)
 * - Atap lengkung standing-seam + sabuk clerestory + overhang kayu miring 2.6m (saat !isCutawayOverview)
 */
function SculptedCurvedArenaFacade({
  isDaylight,
  oakTex,
  isCutawayOverview,
}: {
  isDaylight: boolean;
  oakTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
}) {
  const {
    baseDeckGeom,
    hallFloorGeom,
    cutawayRimGeom,
    upperShellGeom,
    overhangGeom,
    roofShellGeom,
    roofUndersideGeom,
    archRibGeom,
    standingSeamGeom,
    gableWallGeom,
    cornerCurveGeom,
    cornerGlassGeom,
    finPlacements,
  } = useMemo(() => {
    const hw = OUTER_WALL_X; // 34.0
    const hl = OUTER_WALL_Z; // 44.0
    const r = FACADE_CORNER_R; // 8.5

    // Plinth beton luar stadium (y = -0.38 .. -0.03 -> bebas Z-fighting dengan hall floor y = -0.02)
    const baseShape = makeRoundedRectShape(hw + 0.45, hl + 0.45, r + 0.45);
    const baseDeckGeom = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.35,
      bevelEnabled: false,
      curveSegments: 16,
    });
    baseDeckGeom.rotateX(Math.PI / 2);
    baseDeckGeom.translate(0, -0.03, 0);

    // Lantai beton hall dalam mengikuti kurva R=8.5m (tidak menembus taman luar!)
    const floorShape = makeRoundedRectShape(hw - 0.1, hl - 0.1, r - 0.1);
    const hallFloorGeom = new THREE.ShapeGeometry(floorShape, 16);
    hallFloorGeom.rotateX(Math.PI / 2);

    // Parapet ring cutaway overview (y = 5.90 .. 7.45m)
    const rimOuter = makeRoundedRectShape(hw + 0.25, hl + 0.25, r + 0.25);
    rimOuter.holes.push(makeRoundedRectHolePath(hw - 0.32, hl - 0.32, r - 0.32));
    const cutawayRimGeom = new THREE.ExtrudeGeometry(rimOuter, {
      depth: 1.55,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.06,
      bevelSegments: 2,
      curveSegments: 16,
    });
    cutawayRimGeom.rotateX(Math.PI / 2);
    cutawayRimGeom.translate(0, 7.45, 0);

    // Sabuk dinding atas tertutup (y = 5.80 .. 12.60m, tinggi 6.80m)
    const upperOuter = makeRoundedRectShape(hw + 0.15, hl + 0.15, r + 0.15);
    upperOuter.holes.push(makeRoundedRectHolePath(hw - 0.32, hl - 0.32, r - 0.32));
    const upperShellGeom = new THREE.ExtrudeGeometry(upperOuter, {
      depth: 6.8,
      bevelEnabled: false,
      curveSegments: 16,
    });
    upperShellGeom.rotateX(Math.PI / 2);
    upperShellGeom.translate(0, 12.6, 0);

    // Overhang miring kayu oak 2.6m (y = 12.60 .. 13.75m)
    const overhangGeom = buildAngledOverhangRingGeometry(
      hw - 0.1,
      hl - 0.1,
      r - 0.1,
      2.65,
      12.6,
      13.75,
      0.34,
    );

    // Kubah atap standing-seam lengkung + underside plafon akustik
    const roofShellGeom = buildVaultedRoofGeometry(33.5, 86.0, 15.1, 4.5, 30);
    const roofUndersideGeom = buildVaultedRoofGeometry(33.2, 85.4, 14.82, 4.5, 28);
    const archRibGeom = buildVaultedArchBeamGeometry(33.0, 14.42, 4.5, 0.32, 0.56);
    const standingSeamGeom = buildVaultedArchBeamGeometry(33.55, 15.16, 4.5, 0.08, 0.11);
    const gableWallGeom = buildGableWallGeometry(31.8, 15.05, 4.5, 0.38);

    // Kaca melengkung R=8.38m untuk 4 sudut lantai dasar (y = 0 .. 5.80m)
    const cornerGlassGeom = new THREE.CylinderGeometry(
      r - 0.12,
      r - 0.12,
      5.8,
      16,
      1,
      true,
      0,
      Math.PI / 2,
    );

    // Strip ring lengkung travertine tipis di atas/bawah sudut
    const cornerCurveGeom = new THREE.CylinderGeometry(
      r + 0.08,
      r + 0.08,
      0.42,
      16,
      1,
      true,
      0,
      Math.PI / 2,
    );

    // Sirip vertikal batu travertine (0.35m x 0.85m) di 4 sudut lengkung + sayap lurus pengapit portal tengah
    const fins: Array<{ x: number; z: number; rotY: number }> = [];
    const cx = hw - r; // 25.5
    const cz = hl - r; // 35.5
    const cornerConfigs = [
      { sx: 1, sz: 1, a0: 0, a1: Math.PI / 2 },
      { sx: -1, sz: 1, a0: Math.PI / 2, a1: Math.PI },
      { sx: -1, sz: -1, a0: Math.PI, a1: Math.PI * 1.5 },
      { sx: 1, sz: -1, a0: Math.PI * 1.5, a1: Math.PI * 2 },
    ];
    for (const c of cornerConfigs) {
      const finCount = 9;
      for (let i = 0; i < finCount; i++) {
        const ang = c.a0 + ((i + 0.5) / finCount) * (c.a1 - c.a0);
        const nx = Math.cos(ang);
        const nz = Math.sin(ang);
        fins.push({
          x: c.sx * cx + (r + 0.28) * nx,
          z: c.sz * cz + (r + 0.28) * nz,
          rotY: Math.atan2(nx, nz),
        });
      }
    }

    // Sirip samping Timur & Barat (mengapit portal kayu tengah |Z| = 20.5 .. 35.0)
    const sideFinZs = [-34.0, -31.8, -29.6, -27.4, -25.2, -23.0, -20.8, 20.8, 23.0, 25.2, 27.4, 29.6, 31.8, 34.0];
    for (const zf of sideFinZs) {
      fins.push({ x: hw + 0.28, z: zf, rotY: Math.PI / 2 });
      fins.push({ x: -(hw + 0.28), z: zf, rotY: -Math.PI / 2 });
    }

    // Sirip Utara & Selatan (mengapit portal kayu tengah |X| = 16.5 .. 24.5)
    const nsFinXs = [-24.2, -22.2, -20.2, -18.2, -16.2, 16.2, 18.2, 20.2, 22.2, 24.2];
    for (const xf of nsFinXs) {
      fins.push({ x: xf, z: -(hl + 0.28), rotY: Math.PI });
      fins.push({ x: xf, z: hl + 0.28, rotY: 0 });
    }

    return {
      baseDeckGeom,
      hallFloorGeom,
      cutawayRimGeom,
      upperShellGeom,
      overhangGeom,
      roofShellGeom,
      roofUndersideGeom,
      archRibGeom,
      standingSeamGeom,
      gableWallGeom,
      cornerCurveGeom,
      cornerGlassGeom,
      finPlacements: fins,
    };
  }, []);

  useEffect(() => {
    return () => {
      baseDeckGeom.dispose();
      hallFloorGeom.dispose();
      cutawayRimGeom.dispose();
      upperShellGeom.dispose();
      overhangGeom.dispose();
      roofShellGeom.dispose();
      roofUndersideGeom.dispose();
      archRibGeom.dispose();
      standingSeamGeom.dispose();
      gableWallGeom.dispose();
      cornerCurveGeom.dispose();
      cornerGlassGeom.dispose();
    };
  }, [
    baseDeckGeom,
    hallFloorGeom,
    cutawayRimGeom,
    upperShellGeom,
    overhangGeom,
    roofShellGeom,
    roofUndersideGeom,
    archRibGeom,
    standingSeamGeom,
    gableWallGeom,
    cornerCurveGeom,
    cornerGlassGeom,
  ]);

  const travertineColor = isDaylight ? "#dad5cd" : "#4b4a46";
  const travertineLight = isDaylight ? "#e5e0d8" : "#5c5952";
  const charcoalFrame = isDaylight ? "#2d2a26" : "#1c1917";
  const oakColor = isDaylight ? "#a87c51" : "#7c5a3a";
  const roofMetalColor = isDaylight ? "#d8dad6" : "#475569";

  const cx = OUTER_WALL_X - FACADE_CORNER_R; // 25.5
  const cz = OUTER_WALL_Z - FACADE_CORNER_R; // 35.5

  // Orientasi CylinderGeometry thetaStart=0 berada di +Z, berputar berlawanan jarum jam menuju +X (theta=PI/2)
  const cornerPlacements: Array<{ x: number; z: number; rotY: number }> = [
    { x: cx, z: cz, rotY: 0 }, // SE (+X, +Z)
    { x: cx, z: -cz, rotY: Math.PI / 2 }, // NE (+X, -Z)
    { x: -cx, z: -cz, rotY: Math.PI }, // NW (-X, -Z)
    { x: -cx, z: cz, rotY: -Math.PI / 2 }, // SW (-X, +Z)
  ];

  const ewMullionZs = [-33, -29.5, -26, -22.5, -19, -15.5, -12, -8.5, -5, 5, 8.5, 12, 15.5, 19, 22.5, 26, 29.5, 33];
  const nMullionXs = [-23, -19.5, -16, -12.5, -9, -5.5, -2, 2, 5.5, 9, 12.5, 16, 19.5, 23];
  const seamZs = useMemo(() => {
    const arr: number[] = [];
    for (let z = -41.8; z <= 41.81; z += 2.2) arr.push(Number(z.toFixed(2)));
    return arr;
  }, []);
  const archTrussZs = [-36, -27, -18, -9, 0, 9, 18, 27, 36];

  const finHeight = isCutawayOverview ? 1.85 : 6.8;
  const finCenterY = isCutawayOverview ? 6.55 : 9.2;

  return (
    <group>
      {/* Plinth dasar eksterior & lantai hall mengikuti kurva R=8.5m */}
      <mesh geometry={baseDeckGeom} receiveShadow>
        <meshStandardMaterial color={isDaylight ? "#cfc9be" : "#27272a"} roughness={0.86} />
      </mesh>
      <mesh geometry={hallFloorGeom} position={[0, -0.02, 0]} receiveShadow>
        <meshStandardMaterial color={isDaylight ? "#d6d1c7" : "#334155"} roughness={0.84} />
      </mesh>

      {/* ==================== LANTAI DASAR: 5.8m CURTAIN-WALL KACA ARSITEKTURAL & MULLION TIPIS ==================== */}
      {/* 4 Sudut Kaca Lengkung (R = 8.38m, tinggi 5.8m) */}
      {cornerPlacements.map((cp, ci) => (
        <group key={`cglass-${ci}`} position={[cp.x, 0, cp.z]} rotation={[0, cp.rotY, 0]}>
          <mesh geometry={cornerGlassGeom} position={[0, 2.9, 0]}>
            <meshStandardMaterial
              color={isDaylight ? "#dbeafe" : "#1e293b"}
              transparent
              opacity={0.24}
              roughness={0.06}
              metalness={0.24}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={cornerCurveGeom} position={[0, 5.75, 0]}>
            <meshStandardMaterial color={travertineLight} roughness={0.78} />
          </mesh>
          {/* 3 Mullion vertikal di setiap sudut lengkung */}
          {[0.38, 0.785, 1.19].map((ang, mi) => (
            <mesh
              key={`cmul-${mi}`}
              position={[
                Math.sin(ang) * (FACADE_CORNER_R - 0.12),
                2.9,
                Math.cos(ang) * (FACADE_CORNER_R - 0.12),
              ]}
              rotation={[0, ang, 0]}
            >
              <boxGeometry args={[0.09, 5.8, 0.14]} />
              <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Curtain-Wall Timur (Utuh z = -35.5 .. +35.5, y = 0 .. 5.80m) */}
      <mesh position={[OUTER_WALL_X - 0.12, 2.9, 0]}>
        <boxGeometry args={[0.06, 5.72, 71.0]} />
        <meshStandardMaterial
          color={isDaylight ? "#dbeafe" : "#1e293b"}
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      {/* Curtain-Wall Barat (Terbuka bersih di z = -3.4..+3.4 untuk West Player Arrival Portal!) */}
      {[-19.45, 19.45].map((zc, wi) => (
        <mesh key={`wgl-${wi}`} position={[-(OUTER_WALL_X - 0.12), 2.9, zc]}>
          <boxGeometry args={[0.06, 5.72, 32.1]} />
          <meshStandardMaterial
            color={isDaylight ? "#dbeafe" : "#1e293b"}
            transparent
            opacity={0.22}
            roughness={0.06}
            metalness={0.24}
            depthWrite={false}
          />
        </mesh>
      ))}
      {/* Ambang Portal Atas West Player Arrival (y = 4.50..5.80m di atas z = -3.4..+3.4) */}
      <mesh position={[-(OUTER_WALL_X - 0.08), 5.15, 0]} castShadow>
        <boxGeometry args={[0.48, 1.3, 7.0]} />
        <meshStandardMaterial color={travertineColor} roughness={0.78} />
      </mesh>
      {[-3.52, 3.52].map((zp, pi) => (
        <mesh key={`wppier-${pi}`} position={[-(OUTER_WALL_X - 0.08), 2.9, zp]} castShadow>
          <boxGeometry args={[0.52, 5.8, 0.36]} />
          <meshStandardMaterial color={charcoalFrame} roughness={0.55} />
        </mesh>
      ))}

      {/* Curtain-Wall Utara (Utuh x = -25.5 .. +25.5, y = 0 .. 5.80m); Selatan |X| <= 26.0m TERBUKA PENUH untuk Atrium! */}
      <mesh position={[0, 2.9, -(OUTER_WALL_Z - 0.12)]}>
        <boxGeometry args={[51.0, 5.72, 0.06]} />
        <meshStandardMaterial
          color={isDaylight ? "#dbeafe" : "#1e293b"}
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>

      {/* Mullion & Transom Tipis Timur, Barat & Utara */}
      {ewMullionZs.map((zm, i) => (
        <React.Fragment key={`ewm-${i}`}>
          <mesh position={[OUTER_WALL_X - 0.06, 2.9, zm]}>
            <boxGeometry args={[0.14, 5.8, 0.09]} />
            <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[-(OUTER_WALL_X - 0.06), 2.9, zm]}>
            <boxGeometry args={[0.14, 5.8, 0.09]} />
            <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
          </mesh>
        </React.Fragment>
      ))}
      {nMullionXs.map((xm, i) => (
        <mesh key={`nm-${i}`} position={[xm, 2.9, -(OUTER_WALL_Z - 0.06)]}>
          <boxGeometry args={[0.09, 5.8, 0.14]} />
          <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
        </mesh>
      ))}
      {/* Horizontal Transom Bar + 3000K Warm Interior Glow Strip di Kaki Balok Atas Kaca */}
      <mesh position={[OUTER_WALL_X - 0.1, 3.0, 0]}>
        <boxGeometry args={[0.1, 0.08, 71.0]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.1), 3.0, -19.45]}>
        <boxGeometry args={[0.1, 0.08, 32.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.1), 3.0, 19.45]}>
        <boxGeometry args={[0.1, 0.08, 32.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.0, -(OUTER_WALL_Z - 0.1)]}>
        <boxGeometry args={[51.0, 0.08, 0.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>

      {/* Subtle 3000K Warm Interior Glow di Plafon Concourse Lantai Dasar */}
      <mesh position={[OUTER_WALL_X - 0.45, 5.62, 0]}>
        <boxGeometry args={[0.12, 0.04, 68.0]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.45), 5.62, -19.45]}>
        <boxGeometry args={[0.12, 0.04, 30.0]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.45), 5.62, 19.45]}>
        <boxGeometry args={[0.12, 0.04, 30.0]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* ==================== SABUK FASAD ATAS: CUTAWAY PARAPET vs FULL SCULPTED ENVELOPE & ROOF ==================== */}
      {isCutawayOverview ? (
        <mesh geometry={cutawayRimGeom} castShadow receiveShadow>
          <meshStandardMaterial color={travertineColor} roughness={0.78} />
        </mesh>
      ) : (
        <group>
          {/* Dinding Sabuk Atas Lengkung Travertine (y = 5.80 .. 12.60m) */}
          <mesh geometry={upperShellGeom} castShadow receiveShadow>
            <meshStandardMaterial color={travertineColor} roughness={0.78} />
          </mesh>

          {/* Panel Kisi Kayu Oak Hangat di Tengah ke-4 Sisi + Bingkai Portal Batu-Charcoal Melengkung (1:1 Mockup Eksterior!) */}
          {[1, -1].map((zSign) => (
            <group key={`ns-wood-${zSign}`} position={[0, 9.2, zSign * (OUTER_WALL_Z + 0.18)]}>
              <mesh castShadow>
                <boxGeometry args={[30.8, 6.2, 0.16]} />
                <meshStandardMaterial map={oakTex || undefined} color={oakColor} roughness={0.54} />
              </mesh>
              <mesh position={[0, 3.2, 0.08]}>
                <boxGeometry args={[32.2, 0.45, 0.36]} />
                <meshStandardMaterial color={travertineLight} roughness={0.72} />
              </mesh>
              {[-15.6, 15.6].map((xp, pi) => (
                <mesh key={`nsar-${pi}`} position={[xp, -1.6, 0.14]} castShadow>
                  <boxGeometry args={[0.92, 9.4, 0.48]} />
                  <meshStandardMaterial color={charcoalFrame} roughness={0.55} />
                </mesh>
              ))}
            </group>
          ))}
          {[1, -1].map((xSign) => (
            <group key={`ew-wood-${xSign}`} position={[xSign * (OUTER_WALL_X + 0.18), 9.2, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.16, 6.2, 39.2]} />
                <meshStandardMaterial map={oakTex || undefined} color={oakColor} roughness={0.54} />
              </mesh>
              <mesh position={[xSign * 0.08, 3.2, 0]}>
                <boxGeometry args={[0.36, 0.45, 40.6]} />
                <meshStandardMaterial color={travertineLight} roughness={0.72} />
              </mesh>
              {[-19.8, 19.8].map((zp, pi) => (
                <mesh key={`ewar-${pi}`} position={[xSign * 0.14, -1.6, zp]} castShadow>
                  <boxGeometry args={[0.48, 9.4, 0.92]} />
                  <meshStandardMaterial color={charcoalFrame} roughness={0.55} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Overhang Plafon Kayu Oak Miring Selebar 2.6m Mengelilingi Gedung (y = 12.60 .. 13.75m) */}
          <mesh geometry={overhangGeom} castShadow receiveShadow>
            <meshStandardMaterial map={oakTex || undefined} color={oakColor} roughness={0.52} />
          </mesh>

          {/* Sabuk Jendela Clerestory Atas (y = 13.75 .. 15.10m) di Sisi Timur & Barat */}
          {[1, -1].map((xSign) => (
            <group key={`cler-ew-${xSign}`} position={[xSign * 31.8, 14.42, 0]}>
              <mesh>
                <boxGeometry args={[0.08, 1.35, 81.0]} />
                <meshStandardMaterial
                  color={isDaylight ? "#e0f2fe" : "#1e293b"}
                  transparent
                  opacity={0.34}
                  roughness={0.08}
                  metalness={0.25}
                  depthWrite={false}
                />
              </mesh>
              {Array.from({ length: 28 }).map((_, mi) => (
                <mesh key={`cm-${mi}`} position={[0, 0, -39.0 + mi * 2.88]}>
                  <boxGeometry args={[0.16, 1.4, 0.12]} />
                  <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Dinding Gable Lengkung Utara & Selatan (y = 15.05 .. 19.55m) Beraksen Kayu Oak */}
          <mesh geometry={gableWallGeom} position={[0, 0, -40.5]} castShadow>
            <meshStandardMaterial map={oakTex || undefined} color={oakColor} roughness={0.58} />
          </mesh>
          <mesh geometry={gableWallGeom} position={[0, 0, 40.5]} castShadow>
            <meshStandardMaterial map={oakTex || undefined} color={oakColor} roughness={0.58} />
          </mesh>

          {/* Kubah Atap Lengkung Standing-Seam (67m x 86m) + Underside Plafon Akustik + Rib Standing-Seam */}
          <mesh geometry={roofShellGeom} castShadow receiveShadow>
            <meshStandardMaterial color={roofMetalColor} metalness={0.38} roughness={0.42} />
          </mesh>
          <mesh geometry={roofUndersideGeom}>
            <meshStandardMaterial
              color={isDaylight ? "#94a3b8" : "#1e293b"}
              roughness={0.85}
              metalness={0.12}
              side={THREE.BackSide}
            />
          </mesh>
          {seamZs.map((zs) => (
            <mesh key={`seam-${zs}`} geometry={standingSeamGeom} position={[0, 0, zs]}>
              <meshStandardMaterial color={isDaylight ? "#cbd5e1" : "#64748b"} metalness={0.45} roughness={0.38} />
            </mesh>
          ))}
          {archTrussZs.map((za) => (
            <mesh key={`archt-${za}`} geometry={archRibGeom} position={[0, 0, za]}>
              <meshStandardMaterial color={isDaylight ? "#64748b" : "#334155"} metalness={0.55} roughness={0.35} />
            </mesh>
          ))}

          {/* Lampu High-Bay Linear 3000K-5000K Terpasang di Rangka Atap Dalam */}
          {[-16, -5.5, 5.5, 16].map((lx, xi) =>
            [-24, -12, 0, 12, 24].map((lz, zi) => (
              <group key={`hb-${xi}-${zi}`} position={[lx, roofArchY(lx, 14.1, 4.5, 33.0), lz]}>
                <mesh>
                  <boxGeometry args={[1.8, 0.14, 0.96]} />
                  <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
                </mesh>
                <mesh position={[0, -0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[1.6, 0.78]} />
                  <meshBasicMaterial color="#fffbeb" side={THREE.DoubleSide} />
                </mesh>
              </group>
            )),
          )}
        </group>
      )}

      {/* Sirip Vertikal Batu Travertine 0.35m x 0.85m Mengelilingi Sudut Lengkung R=8.5m & Sayap Samping */}
      {finPlacements.map((f, fi) => (
        <mesh
          key={`tfin-${fi}`}
          position={[f.x, finCenterY, f.z]}
          rotation={[0, f.rotY, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.35, finHeight, 0.85]} />
          <meshStandardMaterial color={fi % 2 === 0 ? travertineColor : travertineLight} roughness={0.76} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Sudut Terbuka 360° Concourse V12:
 * - Dek sudut 5.6m x 5.2m (|X|=16.10..21.70, |Z|=21.15..26.35) dengan pelat atas di +1.70m
 *   ditopang 4 kolom ramping (NOL beton masif di bawah) -> 4 ruang operasional bawah (0.00m) muat 100% bebas!
 * - Lubang tangga gate recessed di |X|=16.50..20.50, |Z|=27.60..34.80 sinkron dengan Upper Concourse +6.20m
 */
function OpenCornerConcourseSection({
  xSign,
  zSign,
  wallMatProps,
  stepMatProps,
}: {
  xSign: -1 | 1;
  zSign: -1 | 1;
  wallMatProps: any;
  stepMatProps: any;
}) {
  const colPositions: Array<[number, number]> = [
    [16.26, 21.31],
    [21.54, 21.31],
    [16.26, 26.19],
    [21.54, 26.19],
  ];

  return (
    <group>
      {/* 1. Pelat Dek Sudut Elevated 5.6m x 5.2m (|X|=16.10..21.70, |Z|=21.15..26.35, top +1.70m) + 4 Kolom Tepi */}
      <mesh position={[xSign * 18.9, BASE_STEP_H - 0.11, zSign * 23.75]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 0.22, 5.2]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {colPositions.map(([cx, cz], ci) => (
        <mesh key={`ccol-${ci}`} position={[xSign * cx, (BASE_STEP_H - 0.22) / 2, zSign * cz]} castShadow receiveShadow>
          <boxGeometry args={[0.32, BASE_STEP_H - 0.22, 0.32]} />
          <meshStandardMaterial {...wallMatProps} />
        </mesh>
      ))}

      {/* Bordes Akses Baris 1 ke Tangga Servis Staff (+1.70m, pelat elevated bebas bawah) */}
      <mesh position={[xSign * 15.45, BASE_STEP_H - 0.11, zSign * 21.65]} receiveShadow>
        <boxGeometry args={[1.3, 0.22, 1.1]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[xSign * 15.05, (BASE_STEP_H - 0.22) / 2, zSign * 21.3]} receiveShadow>
        <boxGeometry args={[0.28, BASE_STEP_H - 0.22, 0.28]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Dinding Penahan Tepi Pit Utara/Selatan di Sudut (|X|=14.80..15.16, |Z|=25.20..26.35) */}
      <mesh position={[xSign * 14.98, BASE_STEP_H / 2, zSign * 25.775]} receiveShadow>
        <boxGeometry args={[0.36, BASE_STEP_H, 1.15]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Cheek Wall Pengapit Tribun Timur/Barat & Utara/Selatan (+1.70m .. +6.20m) */}
      <mesh position={[xSign * 19.725, 3.95, zSign * 21.02]} receiveShadow>
        <boxGeometry args={[9.85, 4.5, 0.26]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>
      <mesh position={[xSign * 14.92, 3.95, zSign * 30.7]} receiveShadow>
        <boxGeometry args={[0.26, 4.5, 8.7]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* Balustrade Pengaman Pendek Tepi Bordes Tangga Servis (+1.70m) */}
      <GlassBalustradeRun
        position={[xSign * 15.45, BASE_STEP_H, zSign * 22.2]}
        length={1.26}
        rotationY={0}
        height={0.88}
      />

      {/* BALUSTRADE KACA 90° DI TEPI DEK CONCOURSE ATAS (+6.20m) MENGELILINGI SUDUT & STAIRWELL */}
      <GlassBalustradeRun
        position={[xSign * 19.91, TOP_CONCOURSE_H, zSign * 26.38]}
        length={10.18}
        rotationY={0}
        height={0.92}
      />
      <GlassBalustradeRun
        position={[xSign * 14.84, TOP_CONCOURSE_H, zSign * 30.9]}
        length={9.04}
        rotationY={Math.PI / 2}
        height={0.92}
      />
      <GlassBalustradeRun
        position={[xSign * 25.02, TOP_CONCOURSE_H, zSign * 23.69]}
        length={5.38}
        rotationY={Math.PI / 2}
        height={0.92}
      />
    </group>
  );
}

export function IndoorArenaMesh({
  isDaylight,
  scoreboard,
  isCutawayOverview = false,
}: {
  isDaylight: boolean;
  scoreboard: ScoreboardInfo;
  isCutawayOverview?: boolean;
}) {
  const stepConcrete = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(isDaylight, 8, 2, "step") : null),
    [isDaylight],
  );
  const wallConcrete = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(isDaylight, 6, 3, "wall") : null),
    [isDaylight],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 4, 2) : null),
    [],
  );
  const scoreboardTex = useMemo(
    () => (typeof document !== "undefined" ? createFutsalWallScoreboardTexture(scoreboard) : null),
    [scoreboard],
  );
  const stairAoTex = useMemo(
    () => (typeof document !== "undefined" ? createStairAoTexture() : null),
    [],
  );

  // Pelat Upper Concourse Ring (+6.20m) mengikuti kurva R=8.5m dengan bukaan arena & 4 stairwell gate
  const upperConcourseSlabGeom = useMemo(() => {
    const outer = makeRoundedRectShape(OUTER_WALL_X - 0.3, OUTER_WALL_Z - 0.3, FACADE_CORNER_R - 0.3);

    const bowlHole = new THREE.Path();
    bowlHole.moveTo(-14.8, -35.05);
    bowlHole.lineTo(14.8, -35.05);
    bowlHole.lineTo(14.8, -26.35);
    bowlHole.lineTo(24.65, -26.35);
    bowlHole.lineTo(24.65, 26.35);
    bowlHole.lineTo(14.8, 26.35);
    bowlHole.lineTo(14.8, 35.05);
    bowlHole.lineTo(-14.8, 35.05);
    bowlHole.lineTo(-14.8, 26.35);
    bowlHole.lineTo(-24.65, 26.35);
    bowlHole.lineTo(-24.65, -26.35);
    bowlHole.lineTo(-14.8, -26.35);
    bowlHole.closePath();
    outer.holes.push(bowlHole);

    // 4 Lubang Tangga Gate Recessed (|X|=16.50..20.50, |Z|=27.60..34.80)
    const stairSigns: Array<[-1 | 1, -1 | 1]> = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ];
    for (const [sx, sz] of stairSigns) {
      const x1 = sx > 0 ? 16.5 : -20.5;
      const x2 = sx > 0 ? 20.5 : -16.5;
      const z1 = sz > 0 ? 27.6 : -34.8;
      const z2 = sz > 0 ? 34.8 : -27.6;
      const sh = new THREE.Path();
      sh.moveTo(x1, z1);
      sh.lineTo(x2, z1);
      sh.lineTo(x2, z2);
      sh.lineTo(x1, z2);
      sh.closePath();
      outer.holes.push(sh);
    }

    const geom = new THREE.ExtrudeGeometry(outer, {
      depth: 0.45,
      bevelEnabled: false,
      curveSegments: 16,
    });
    geom.rotateX(Math.PI / 2);
    geom.translate(0, TOP_CONCOURSE_H, 0);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      stepConcrete?.dispose();
      wallConcrete?.dispose();
      oakTex?.dispose();
      scoreboardTex?.dispose();
      stairAoTex?.dispose();
      upperConcourseSlabGeom.dispose();
    };
  }, [stepConcrete, wallConcrete, oakTex, scoreboardTex, stairAoTex, upperConcourseSlabGeom]);

  const stepMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: stepConcrete?.map,
      roughnessMap: stepConcrete?.roughnessMap,
      roughness: 0.88,
      metalness: 0.04,
    }),
    [stepConcrete],
  );

  const wallMatProps = useMemo(
    () => ({
      color: "#ffffff",
      map: wallConcrete?.map,
      roughnessMap: wallConcrete?.roughnessMap,
      roughness: 0.9,
      metalness: 0.04,
    }),
    [wallConcrete],
  );

  const pillarColor = isDaylight ? "#d6d1c7" : "#475569";
  const aisleColor = isDaylight ? "#d4dce6" : "#8b97a6";
  const wallSignColor = isDaylight ? "#1e293b" : "#cbd5e1";

  const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const rakerBeamZs = [-21, -14, -7, 0, 7, 14, 21];
  const rakerBeamXs = [-14.8, -7.4, 0, 7.4, 14.8];

  return (
    <group>
      {/* Fasad Arsitektural Lengkung V12 (R=8.5m, Sirip Travertine, Kisi Oak, Curtain-Wall 5.8m, Atap Vaulted) */}
      <SculptedCurvedArenaFacade
        isDaylight={isDaylight}
        oakTex={oakTex}
        isCutawayOverview={isCutawayOverview}
      />

      {/* Lantai Beton Dasar Hall GOR (68.4m x 88.4m base bounds -> tertutup presisi oleh hallFloorGeom kurva di atas) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.028, 0]} receiveShadow>
        <planeGeometry args={[68.4, 88.4]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* Lapangan FIFA 40m x 20m, Apron 29.6m x 50.4m & Dugout */}
      <ArenaCourtAndDugout
        isDaylight={isDaylight}
        pitWallX={PIT_WALL_X}
        pitWallZ={PIT_WALL_Z}
      />

      {/* ==================== 9 TINGKAT BETON TRIBUN (+1.70m .. +5.70m) ==================== */}
      {rows.map((r) => {
        const treadDepth = r === 0 ? FRONT_TREAD : ROW_DEPTH;
        const innerEW = r === 0 ? PIT_WALL_X : PIT_WALL_X + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const innerNS = r === 0 ? PIT_WALL_Z : PIT_WALL_Z + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const centerEW = innerEW + treadDepth / 2;
        const centerNS = innerNS + treadDepth / 2;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const isHollowRaker = r >= 2;
        const ewSlabH = isHollowRaker ? 0.56 : stepH;
        const ewSlabY = isHollowRaker ? stepH - 0.28 : stepH / 2;

        return (
          <group key={`tier-${r}`}>
            {/* TIMUR (z: -21.0 .. +21.0) */}
            <mesh position={[centerEW, ewSlabY, 0]} receiveShadow>
              <boxGeometry args={[treadDepth, ewSlabH, 42.0]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            {[-6.6, 6.6].map((za, ai) => (
              <React.Fragment key={`ae-${ai}`}>
                <mesh position={[centerEW - 0.02, ewSlabY + 0.014, za]} receiveShadow>
                  <boxGeometry args={[treadDepth + 0.02, ewSlabH + 0.014, 2.2]} />
                  <meshStandardMaterial color={aisleColor} roughness={0.82} />
                </mesh>
                <mesh position={[innerEW - 0.025, stepH - 0.032, za]}>
                  <boxGeometry args={[0.024, 0.026, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
                <mesh position={[innerEW + treadDepth * 0.48, stepH + 0.22, za]}>
                  <boxGeometry args={[0.022, 0.024, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              </React.Fragment>
            ))}
            {stairAoTex && (
              <mesh
                position={[innerEW + 0.16, stepH + 0.004, 0]}
                rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
              >
                <planeGeometry args={[41.8, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}

            {/* BARAT (r < 4 terbelah mengapit |z| <= 2.35m untuk terowongan & ramp pemain!) */}
            {r < 4 ? (
              <>
                <mesh position={[-centerEW, ewSlabY, -11.675]} receiveShadow>
                  <boxGeometry args={[treadDepth, ewSlabH, 18.65]} />
                  <meshStandardMaterial {...stepMatProps} />
                </mesh>
                <mesh position={[-centerEW, ewSlabY, 11.675]} receiveShadow>
                  <boxGeometry args={[treadDepth, ewSlabH, 18.65]} />
                  <meshStandardMaterial {...stepMatProps} />
                </mesh>
              </>
            ) : (
              <mesh position={[-centerEW, ewSlabY, 0]} receiveShadow>
                <boxGeometry args={[treadDepth, ewSlabH, 42.0]} />
                <meshStandardMaterial {...stepMatProps} />
              </mesh>
            )}
            {[-6.6, 6.6].map((za, ai) => (
              <React.Fragment key={`aw-${ai}`}>
                <mesh position={[-centerEW + 0.02, ewSlabY + 0.014, za]} receiveShadow>
                  <boxGeometry args={[treadDepth + 0.02, ewSlabH + 0.014, 2.2]} />
                  <meshStandardMaterial color={aisleColor} roughness={0.82} />
                </mesh>
                <mesh position={[-innerEW + 0.025, stepH - 0.032, za]}>
                  <boxGeometry args={[0.024, 0.026, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
                <mesh position={[-innerEW - treadDepth * 0.48, stepH + 0.22, za]}>
                  <boxGeometry args={[0.022, 0.024, 2.02]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              </React.Fragment>
            ))}

            {/* UTARA */}
            <mesh position={[0, ewSlabY, -centerNS]} receiveShadow>
              <boxGeometry args={[29.6, ewSlabH, treadDepth]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, ewSlabY + 0.014, -centerNS + 0.02]} receiveShadow>
              <boxGeometry args={[2.8, ewSlabH + 0.014, treadDepth + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, stepH - 0.032, -innerNS + 0.025]}>
              <boxGeometry args={[2.58, 0.026, 0.024]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>

            {/* SELATAN */}
            <mesh position={[0, ewSlabY, centerNS]} receiveShadow>
              <boxGeometry args={[29.6, ewSlabH, treadDepth]} />
              <meshStandardMaterial {...stepMatProps} />
            </mesh>
            <mesh position={[0, ewSlabY + 0.014, centerNS - 0.02]} receiveShadow>
              <boxGeometry args={[2.8, ewSlabH + 0.014, treadDepth + 0.02]} />
              <meshStandardMaterial color={aisleColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, stepH - 0.032, innerNS - 0.025]}>
              <boxGeometry args={[2.58, 0.026, 0.024]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            {stairAoTex && (
              <mesh
                position={[0, stepH + 0.004, innerNS + 0.16]}
                rotation={[-Math.PI / 2, 0, Math.PI]}
              >
                <planeGeometry args={[29.4, 0.34]} />
                <meshBasicMaterial map={stairAoTex} transparent depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* ==================== BALOK RAKER BETON TEREKSPOS & KOLOM GRAND CONCOURSE 7.8m (y=0..5.75m) ==================== */}
      {rakerBeamZs.map((zr) => (
        <React.Fragment key={`rkr-ew-${zr}`}>
          {/* Timur: kolom di x = +25.4m + balok raker miring + balok soffit concourse 7.8m */}
          <mesh position={[25.4, 2.875, zr]} castShadow receiveShadow>
            <cylinderGeometry args={[0.34, 0.34, 5.75, 14]} />
            <meshStandardMaterial color={pillarColor} roughness={0.82} />
          </mesh>
          <mesh position={[21.35, 3.8, zr]} rotation={[0, 0, 0.44]} castShadow receiveShadow>
            <boxGeometry args={[8.8, 0.46, 0.38]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>
          <mesh position={[29.5, 5.56, zr]} castShadow receiveShadow>
            <boxGeometry args={[8.2, 0.4, 0.38]} />
            <meshStandardMaterial {...wallMatProps} />
          </mesh>

          {/* Barat: lewati kolom & balok tengah (zr === 0) agar jalur bus-ke-lapangan |z|<=3.4 bebas kolom! */}
          {zr !== 0 && (
            <>
              <mesh position={[-25.4, 2.875, zr]} castShadow receiveShadow>
                <cylinderGeometry args={[0.34, 0.34, 5.75, 14]} />
                <meshStandardMaterial color={pillarColor} roughness={0.82} />
              </mesh>
              <mesh position={[-21.35, 3.8, zr]} rotation={[0, 0, -0.44]} castShadow receiveShadow>
                <boxGeometry args={[8.8, 0.46, 0.38]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
              <mesh position={[-29.5, 5.56, zr]} castShadow receiveShadow>
                <boxGeometry args={[8.2, 0.4, 0.38]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
            </>
          )}
        </React.Fragment>
      ))}
      {rakerBeamXs.map((xr) => (
        <React.Fragment key={`rkr-ns-${xr}`}>
          {[1, -1].map((zSign) => (
            <React.Fragment key={`rkr-ns-${xr}-${zSign}`}>
              <mesh position={[xr, 2.875, zSign * 35.4]} castShadow receiveShadow>
                <cylinderGeometry args={[0.34, 0.34, 5.75, 14]} />
                <meshStandardMaterial color={pillarColor} roughness={0.82} />
              </mesh>
              <mesh
                position={[xr, 3.8, zSign * 31.75]}
                rotation={[zSign * -0.44, 0, 0]}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[0.38, 0.46, 8.8]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
              <mesh position={[xr, 5.56, zSign * 39.5]} castShadow receiveShadow>
                <boxGeometry args={[0.38, 0.4, 8.2]} />
                <meshStandardMaterial {...wallMatProps} />
              </mesh>
            </React.Fragment>
          ))}
        </React.Fragment>
      ))}

      {/* ==================== 360° UPPER PERIMETER CONCOURSE RING (y = +6.20m) & TRANSISI +5.70m -> +6.20m ==================== */}
      <mesh geometry={upperConcourseSlabGeom} receiveShadow>
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      {/* Anak tangga transisi 0.50m (y = +5.95m) di belakang Baris 9 (+5.70m -> +6.20m) */}
      <mesh position={[24.825, 5.69, 0]} receiveShadow>
        <boxGeometry args={[0.35, 0.52, 42.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[-24.825, 5.69, 0]} receiveShadow>
        <boxGeometry args={[0.35, 0.52, 42.0]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[0, 5.69, -35.225]} receiveShadow>
        <boxGeometry args={[29.6, 0.52, 0.35]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[0, 5.69, 35.225]} receiveShadow>
        <boxGeometry args={[29.6, 0.52, 0.35]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>

      {/* ==================== BALUSTRADE KACA TEMPERED DEPAN (+1.70m) & REAR PARAPET (+6.20m) ==================== */}
      <GlassBalustradeRun position={[PIT_WALL_X + 0.06, BASE_STEP_H, 0]} length={41.8} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-PIT_WALL_X - 0.06, BASE_STEP_H, -11.65]} length={18.4} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[-PIT_WALL_X - 0.06, BASE_STEP_H, 11.65]} length={18.4} rotationY={Math.PI / 2} />
      <GlassBalustradeRun position={[0, BASE_STEP_H, -PIT_WALL_Z - 0.06]} length={29.4} />
      <GlassBalustradeRun position={[0, BASE_STEP_H, PIT_WALL_Z + 0.06]} length={29.4} />

      {/* Rear Safety Glass Parapet di Belakang Baris 9 (+6.20m) */}
      {[
        { zc: -14.35, len: 13.3 },
        { zc: 0.0, len: 11.0 },
        { zc: 14.35, len: 13.3 },
      ].map((seg, i) => (
        <React.Fragment key={`rpar-ew-${i}`}>
          <GlassBalustradeRun
            position={[25.02, TOP_CONCOURSE_H, seg.zc]}
            length={seg.len}
            rotationY={Math.PI / 2}
            height={0.9}
          />
          <GlassBalustradeRun
            position={[-25.02, TOP_CONCOURSE_H, seg.zc]}
            length={seg.len}
            rotationY={Math.PI / 2}
            height={0.9}
          />
        </React.Fragment>
      ))}
      {[-8.1, 8.1].map((xc, i) => (
        <React.Fragment key={`rpar-ns-${i}`}>
          <GlassBalustradeRun position={[xc, TOP_CONCOURSE_H, 35.42]} length={13.4} height={0.9} />
          <GlassBalustradeRun position={[xc, TOP_CONCOURSE_H, -35.42]} length={13.4} height={0.9} />
        </React.Fragment>
      ))}

      {/* Stainless Steel Center Stair Handrails di Semua Tangga Blok (Baris 1 -> Baris 9) */}
      {[-6.6, 6.6].map((za, i) => (
        <React.Fragment key={`hr-ew-${i}`}>
          <InclinedStairHandrail start={[PIT_WALL_X + 0.4, BASE_STEP_H, za]} end={[24.55, 5.7, za]} />
          <InclinedStairHandrail start={[-PIT_WALL_X - 0.4, BASE_STEP_H, za]} end={[-24.55, 5.7, za]} />
        </React.Fragment>
      ))}
      <InclinedStairHandrail start={[0, BASE_STEP_H, PIT_WALL_Z + 0.4]} end={[0, 5.7, 34.95]} />
      <InclinedStairHandrail start={[0, BASE_STEP_H, -PIT_WALL_Z - 0.4]} end={[0, 5.7, -34.95]} />

      {/* 4 Sudut Ring Concourse & Dek Sudut Elevated (+1.70m base / +1.85m deck) */}
      <OpenCornerConcourseSection xSign={1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={-1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />
      <OpenCornerConcourseSection xSign={-1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} />

      {/* Stage 2B Upgrades: Commentator Suite, 4 Gate Stairwells, Service Stairs, 4 Corner Decks, Waste Bins */}
      <ArenaMainUpgradesMesh isCutawayOverview={isCutawayOverview} />

      {/* Plakat Nomor Baris Tangga (B1 - B9) */}
      {rows.map((r) => {
        const innerEW = r === 0 ? PIT_WALL_X : PIT_WALL_X + FRONT_TREAD + (r - 1) * ROW_DEPTH;
        const stepH = BASE_STEP_H + r * ROW_RISE;
        const label = `B${r + 1}`;
        return (
          <React.Fragment key={label}>
            {[-7.82, -5.38, 5.38, 7.82].map((zp, pi) => (
              <React.Fragment key={`plq-${label}-${pi}`}>
                <WallLabel
                  text={label}
                  position={[innerEW - 0.015, stepH - 0.14, zp]}
                  rotation={[0, -Math.PI / 2, 0]}
                  size={[0.34, 0.2]}
                  bg="#f8fafc"
                  fg="#0f172a"
                  border="#cbd5e1"
                  fontSize={64}
                />
                <WallLabel
                  text={label}
                  position={[-innerEW + 0.015, stepH - 0.14, zp]}
                  rotation={[0, Math.PI / 2, 0]}
                  size={[0.34, 0.2]}
                  bg="#f8fafc"
                  fg="#0f172a"
                  border="#cbd5e1"
                  fontSize={64}
                />
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      })}

      {/* ==================== SIGNAGE INTERIOR & LED WALL SCOREBOARDS (SAAT MASUK ARENA) ==================== */}
      {!isCutawayOverview && (
        <group>
          {/* Label 10 Blok */}
          {[-13.2, 0.0, 13.2].map((zCenter, idx) => (
            <React.Fragment key={`blk-ew-${idx}`}>
              <WallLabel
                text={`BLOK T-${idx + 1}`}
                position={[OUTER_WALL_X - 0.36, 7.55, zCenter]}
                rotation={[0, -Math.PI / 2, 0]}
                size={[3.8, 0.82]}
                fg={wallSignColor}
                fontSize={82}
              />
              <WallLabel
                text={`BLOK B-${idx + 1}`}
                position={[-OUTER_WALL_X + 0.36, 7.55, zCenter]}
                rotation={[0, Math.PI / 2, 0]}
                size={[3.8, 0.82]}
                fg={wallSignColor}
                fontSize={82}
              />
            </React.Fragment>
          ))}
          {[-7.1, 7.1].map((xCenter, idx) => (
            <WallLabel
              key={`blk-u-${idx}`}
              text={`BLOK U-${idx + 1}`}
              position={[xCenter, 7.55, -OUTER_WALL_Z + 0.36]}
              rotation={[0, 0, 0]}
              size={[3.6, 0.8]}
              fg={wallSignColor}
              fontSize={82}
            />
          ))}
          {[-7.0, 7.0].map((xCenter, idx) => (
            <WallLabel
              key={`blk-s-${idx}`}
              text={`BLOK S-${idx + 1}`}
              position={[xCenter, 7.55, OUTER_WALL_Z - 0.36]}
              rotation={[0, Math.PI, 0]}
              size={[3.6, 0.8]}
              fg={wallSignColor}
              fontSize={82}
            />
          ))}

          {/* Label 4 Tribun — TIMUR & BARAT dinaikkan ke y = 12.40m (>= 12.2m di atas atap Sky-Lounge/Commentator +8.20m!) */}
          <WallLabel text="UTARA" position={[0, 12.4, -OUTER_WALL_Z + 0.36]} rotation={[0, 0, 0]} size={[6.6, 1.55]} fg={wallSignColor} fontSize={92} />
          <WallLabel text="SELATAN" position={[0, 12.4, OUTER_WALL_Z - 0.36]} rotation={[0, Math.PI, 0]} size={[7.8, 1.55]} fg={wallSignColor} fontSize={92} />
          <WallLabel text="TIMUR" position={[OUTER_WALL_X - 0.36, 12.4, 0]} rotation={[0, -Math.PI / 2, 0]} size={[7.2, 1.85]} fg={wallSignColor} fontSize={100} />
          <WallLabel text="BARAT" position={[-OUTER_WALL_X + 0.36, 12.4, 0]} rotation={[0, Math.PI / 2, 0]} size={[7.2, 1.85]} fg={wallSignColor} fontSize={100} />

          {/* 2 Papan Skor LED Wall-Mounted Utara & Selatan */}
          {[
            { pos: [0, 10.2, -OUTER_WALL_Z + 0.42] as [number, number, number], rotY: 0 },
            { pos: [0, 10.2, OUTER_WALL_Z - 0.42] as [number, number, number], rotY: Math.PI },
          ].map((sb, si) => (
            <group key={`wsb-${si}`} position={sb.pos} rotation={[0, sb.rotY, 0]}>
              <mesh>
                <boxGeometry args={[8.2, 1.85, 0.16]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
              </mesh>
              {scoreboardTex && (
                <mesh position={[0, 0, 0.088]}>
                  <planeGeometry args={[7.92, 1.7]} />
                  <meshBasicMaterial map={scoreboardTex} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
