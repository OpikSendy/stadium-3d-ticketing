"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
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

const ROOF_HALF_SPAN = 35.4;
const ROOF_HALF_LEN = 45.4;
const ROOF_CORNER_R = 9.9; // Konsentris +1.4m dari dinding 34x44 R=8.5
const ROOF_BASE_Y = 15.15;
const ROOF_RISE = 4.65;

function roofArchY(
  x: number,
  baseY = ROOF_BASE_Y,
  rise = ROOF_RISE,
  halfSpan = ROOF_HALF_SPAN,
): number {
  const t = Math.min(1, Math.abs(x) / halfSpan);
  return baseY + rise * (1 - t * t);
}

function roundedRectZMax(x: number, hw: number, hl: number, r: number): number {
  const ax = Math.abs(x);
  const cx = hw - r;
  if (ax <= cx) return hl;
  const dx = Math.min(r, ax - cx);
  return hl - r + Math.sqrt(Math.max(0, r * r - dx * dx));
}

function roundedRectXMax(z: number, hw: number, hl: number, r: number): number {
  const az = Math.abs(z);
  const cz = hl - r;
  if (az <= cz) return hw;
  const dz = Math.min(r, az - cz);
  return hw - r + Math.sqrt(Math.max(0, r * r - dz * dz));
}

function mergeNonIndexedGeometries(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = parts.map((p) => {
    const g = p.index ? p.toNonIndexed() : p;
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    return g;
  });
  let totalVerts = 0;
  for (const g of nonIndexed) totalVerts += g.getAttribute("position").count;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;

  for (const g of nonIndexed) {
    const pos = g.getAttribute("position");
    const norm = g.getAttribute("normal");
    for (let i = 0; i < pos.count; i++) {
      const idx = (offset + i) * 3;
      positions[idx] = pos.getX(i);
      positions[idx + 1] = pos.getY(i);
      positions[idx + 2] = pos.getZ(i);
      normals[idx] = norm.getX(i);
      normals[idx + 1] = norm.getY(i);
      normals[idx + 2] = norm.getZ(i);
    }
    offset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Membangun perimeter loop halus untuk bangunan rounded-chamfer (R = 8.5m).
 */
function sampleRoundedRectLoop(
  hw: number,
  hl: number,
  rad: number,
  cornerSegments = 10,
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

  for (let i = 0; i < n; i++) {
    const pIn = innerPts[i];
    const pOut = outerPts[i];
    const u = i / n;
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
    indices.push(b0 + 0, b0 + 1, b1 + 1, b0 + 0, b1 + 1, b1 + 0);
    indices.push(b0 + 1, b0 + 2, b1 + 2, b0 + 1, b1 + 2, b1 + 1);
    indices.push(b0 + 2, b0 + 3, b1 + 3, b0 + 2, b1 + 3, b1 + 2);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Kubah atap lengkung yang mengikuti kontur rounded-rectangle gedung secara eksak (nol sudut menonjol!).
 */
function buildRoundedVaultedRoofGeometry(
  hw: number,
  hl: number,
  r: number,
  baseY: number,
  rise: number,
  archHalfSpan: number,
  segX = 44,
  segZ = 22,
): THREE.BufferGeometry {
  const colsZ = segZ + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let ix = 0; ix <= segX; ix++) {
    // Cosine distribution memberi kepadatan titik lebih tinggi di ujung lengkung Timur/Barat
    const u = ix / segX;
    const x = -hw * Math.cos(u * Math.PI);
    const y = roofArchY(x, baseY, rise, archHalfSpan);
    const zMax = roundedRectZMax(x, hw, hl, r);
    for (let iz = 0; iz <= segZ; iz++) {
      const v = iz / segZ;
      const z = -zMax + v * (2 * zMax);
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let ix = 0; ix < segX; ix++) {
    for (let iz = 0; iz < segZ; iz++) {
      const a = ix * colsZ + iz;
      const b = (ix + 1) * colsZ + iz;
      const c = ix * colsZ + (iz + 1);
      const d = (ix + 1) * colsZ + (iz + 1);
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Lis Tepi / Fascia Atap 360° (ketebalan 0.40m menutup sandwich antara atap luar dan plafon akustik).
 */
function buildVaultedRoofRimGeometry(
  hw: number,
  hl: number,
  r: number,
  baseY: number,
  rise: number,
  archHalfSpan: number,
  thickness = 0.4,
): THREE.BufferGeometry {
  const pts = sampleRoundedRectLoop(hw, hl, r, 12);
  const n = pts.length;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const yTop = roofArchY(p.x, baseY, rise, archHalfSpan) + 0.03;
    const yBot = yTop - thickness;
    positions.push(p.x, yBot, p.z);
    positions.push(p.x, yTop, p.z);
  }

  for (let i = 0; i < n; i++) {
    const nxt = (i + 1) % n;
    const a0 = i * 2;
    const a1 = a0 + 1;
    const b0 = nxt * 2;
    const b1 = b0 + 1;
    indices.push(a0, a1, b0, a1, b1, b0);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * 360° Curtain-Wall Kaca Transparan menutup seluruh celah (Timur, Barat, Utara, Selatan & 4 Sudut Lengkung)
 * mulai dari puncak dinding atas (y=12.55m) menancap presisi ke dalam soffit atap lengkung!
 */
function build360CurtainWallGlassGeometry(
  hw: number,
  hl: number,
  r: number,
  yBottom: number,
  roofBaseY: number,
  roofRise: number,
  roofHalfSpan: number,
): THREE.BufferGeometry {
  const pts = sampleRoundedRectLoop(hw, hl, r, 14);
  const n = pts.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const yTop = roofArchY(p.x, roofBaseY, roofRise, roofHalfSpan) - 0.1;
    const u = i / n;
    positions.push(p.x, yBottom, p.z);
    positions.push(p.x, yTop, p.z);
    uvs.push(u * 24, 0, u * 24, 1);
  }

  for (let i = 0; i < n; i++) {
    const nxt = (i + 1) % n;
    const a0 = i * 2;
    const a1 = a0 + 1;
    const b0 = nxt * 2;
    const b1 = b0 + 1;
    indices.push(a0, a1, b0, a1, b1, b0);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Rangka Baja Curtain-Wall 360° (1 Merged BufferGeometry = 1 Draw Call!):
 * - Mullion vertikal rapat (~2.8m) di sekeliling straights + 4 sudut lengkung
 * - 3 tingkat transom horizontal yang otomatis berhenti mulus di lengkungan atap
 * - Header beam lengkung atas & sill beam bawah penutup sambungan 0mm.
 */
function build360CurtainWallSteelFrameGeometry(
  hw: number,
  hl: number,
  r: number,
  yBottom: number,
  roofBaseY: number,
  roofRise: number,
  roofHalfSpan: number,
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const upVec = new THREE.Vector3(0, 1, 0);

  const addBeam = (a: THREE.Vector3, b: THREE.Vector3, w: number, d: number) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.04) return;
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const geom = new THREE.BoxGeometry(w, len, d);
    const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir.clone().normalize());
    const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(mat);
    parts.push(geom);
  };

  // Sample perimeter padat untuk rangka kontinu
  const loop = sampleRoundedRectLoop(hw, hl, r, 10);
  const n = loop.length;
  const transomYs = [14.15, 15.85, 17.55];

  for (let i = 0; i < n; i++) {
    const p0 = loop[i];
    const p1 = loop[(i + 1) % n];
    const yTop0 = roofArchY(p0.x, roofBaseY, roofRise, roofHalfSpan) - 0.14;
    const yTop1 = roofArchY(p1.x, roofBaseY, roofRise, roofHalfSpan) - 0.14;

    // Header beam lengkung atas & sill beam bawah
    addBeam(
      new THREE.Vector3(p0.x, yTop0, p0.z),
      new THREE.Vector3(p1.x, yTop1, p1.z),
      0.24,
      0.24,
    );
    addBeam(
      new THREE.Vector3(p0.x, yBottom + 0.1, p0.z),
      new THREE.Vector3(p1.x, yBottom + 0.1, p1.z),
      0.22,
      0.22,
    );

    // Subdivisi segmen panjang (straights) untuk menempatkan mullion tiap ~2.85m
    const segLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const steps = Math.max(1, Math.round(segLen / 2.85));
    for (let s = 0; s < steps; s++) {
      const f = s / steps;
      const mx = p0.x + (p1.x - p0.x) * f;
      const mz = p0.z + (p1.z - p0.z) * f;
      const yTop = roofArchY(mx, roofBaseY, roofRise, roofHalfSpan) - 0.14;
      const h = yTop - yBottom;
      if (h > 0.2) {
        const mullion = new THREE.BoxGeometry(0.14, h, 0.22);
        const nx = p0.nx * (1 - f) + p1.nx * f;
        const nz = p0.nz * (1 - f) + p1.nz * f;
        mullion.rotateY(Math.atan2(nx, nz));
        mullion.translate(mx, yBottom + h / 2, mz);
        parts.push(mullion);
      }
    }

    // 3 Tingkat Transom Horizontal (otomatis terpotong presisi di lengkungan atap!)
    for (const ty of transomYs) {
      const ok0 = yTop0 > ty + 0.12;
      const ok1 = yTop1 > ty + 0.12;
      if (ok0 && ok1) {
        addBeam(
          new THREE.Vector3(p0.x, ty, p0.z),
          new THREE.Vector3(p1.x, ty, p1.z),
          0.12,
          0.16,
        );
      } else if (ok0 !== ok1) {
        // Interpolasi titik potong tepat di lengkungan atap agar transom tidak menggantung
        const denom = yTop1 - yTop0;
        const frac = Math.abs(denom) > 0.001 ? THREE.MathUtils.clamp((ty - yTop0) / denom, 0, 1) : 0.5;
        const ix = p0.x + (p1.x - p0.x) * frac;
        const iz = p0.z + (p1.z - p0.z) * frac;
        const startPt = ok0 ? new THREE.Vector3(p0.x, ty, p0.z) : new THREE.Vector3(ix, ty, iz);
        const endPt = ok0 ? new THREE.Vector3(ix, ty, iz) : new THREE.Vector3(p1.x, ty, p1.z);
        addBeam(startPt, endPt, 0.12, 0.16);
      }
    }
  }

  return mergeNonIndexedGeometries(parts);
}

/**
 * Standing-Seam Ribs Atap Lengkung terpotong presisi sesuai kontur rounded-rect (1 Draw Call).
 */
function buildMergedStandingSeamGeometry(
  hw: number,
  hl: number,
  r: number,
  baseY: number,
  rise: number,
  archHalfSpan: number,
): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const upVec = new THREE.Vector3(0, 1, 0);

  for (let z = -43.2; z <= 43.21; z += 2.4) {
    const xLim = roundedRectXMax(z, hw - 0.12, hl - 0.12, r - 0.12);
    if (xLim < 2.0) continue;
    const segs = 20;
    for (let i = 0; i < segs; i++) {
      const x0 = -xLim + (i / segs) * (2 * xLim);
      const x1 = -xLim + ((i + 1) / segs) * (2 * xLim);
      const a = new THREE.Vector3(x0, roofArchY(x0, baseY + 0.05, rise, archHalfSpan), z);
      const b = new THREE.Vector3(x1, roofArchY(x1, baseY + 0.05, rise, archHalfSpan), z);
      const dir = new THREE.Vector3().subVectors(b, a);
      const len = dir.length();
      if (len < 0.02) continue;
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const geom = new THREE.BoxGeometry(0.11, len + 0.02, 0.09);
      const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir.clone().normalize());
      geom.applyMatrix4(new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1)));
      parts.push(geom);
    }
  }

  return mergeNonIndexedGeometries(parts);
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
    pts.push(new THREE.Vector3(x, roofArchY(x, baseY, rise, ROOF_HALF_SPAN), 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const shape = new THREE.Shape();
  shape.moveTo(-widthZ / 2, -heightY / 2);
  shape.lineTo(widthZ / 2, -heightY / 2);
  shape.lineTo(widthZ / 2, heightY / 2);
  shape.lineTo(-widthZ / 2, heightY / 2);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    steps: segments,
    bevelEnabled: false,
    extrudePath: curve,
  });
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

const wallLabelTexCache = new Map<string, THREE.CanvasTexture>();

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
    const key = `${text}|${fg}|${bg}|${fontSize}|${border || ""}`;
    let cached = wallLabelTexCache.get(key);
    if (!cached) {
      cached = createSignTexture(text, { fg, bg, fontSize, border });
      wallLabelTexCache.set(key, cached);
    }
    return cached;
  }, [text, fg, bg, fontSize, border]);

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
    roofRimGeom,
    curtainWallGlassGeom,
    curtainWallFrameGeom,
    archRibGeom,
    standingSeamGeom,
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
    const roofShellGeom = buildRoundedVaultedRoofGeometry(
      ROOF_HALF_SPAN,
      ROOF_HALF_LEN,
      ROOF_CORNER_R,
      ROOF_BASE_Y,
      ROOF_RISE,
      ROOF_HALF_SPAN,
    );
    const roofUndersideGeom = buildRoundedVaultedRoofGeometry(
      ROOF_HALF_SPAN - 0.12,
      ROOF_HALF_LEN - 0.12,
      ROOF_CORNER_R - 0.12,
      ROOF_BASE_Y - 0.36,
      ROOF_RISE,
      ROOF_HALF_SPAN,
    );
    const roofRimGeom = buildVaultedRoofRimGeometry(
      ROOF_HALF_SPAN,
      ROOF_HALF_LEN,
      ROOF_CORNER_R,
      ROOF_BASE_Y,
      ROOF_RISE,
      ROOF_HALF_SPAN,
      0.4,
    );

    const curtainWallGlassGeom = build360CurtainWallGlassGeometry(
      hw - 0.1,
      hl - 0.1,
      r - 0.1,
      12.55,
      ROOF_BASE_Y,
      ROOF_RISE,
      ROOF_HALF_SPAN,
    );
    const curtainWallFrameGeom = build360CurtainWallSteelFrameGeometry(
      hw - 0.08,
      hl - 0.08,
      r - 0.08,
      12.55,
      ROOF_BASE_Y,
      ROOF_RISE,
      ROOF_HALF_SPAN,
    );

    const archRibGeom = buildVaultedArchBeamGeometry(33.3, ROOF_BASE_Y - 0.72, ROOF_RISE, 0.32, 0.54);
    const standingSeamGeom = buildMergedStandingSeamGeometry(
      ROOF_HALF_SPAN,
      ROOF_HALF_LEN,
      ROOF_CORNER_R,
      ROOF_BASE_Y,
      ROOF_RISE,
      ROOF_HALF_SPAN,
    );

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
      roofRimGeom,
      curtainWallGlassGeom,
      curtainWallFrameGeom,
      archRibGeom,
      standingSeamGeom,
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
      roofRimGeom.dispose();
      archRibGeom.dispose();
      standingSeamGeom.dispose();
      curtainWallFrameGeom.dispose();
      curtainWallGlassGeom.dispose();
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
    roofRimGeom,
    archRibGeom,
    standingSeamGeom,
    curtainWallFrameGeom,
    curtainWallGlassGeom,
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

  const ewMullionZs = useMemo(
    () => [-33, -29.5, -26, -22.5, -19, -15.5, -12, -8.5, -5, 5, 8.5, 12, 15.5, 19, 22.5, 26, 29.5, 33],
    [],
  );
  const nMullionXs = useMemo(
    () => [-23, -19.5, -16, -12.5, -9, -5.5, -2, 2, 5.5, 9, 12.5, 16, 19.5, 23],
    [],
  );
  const archTrussZs = [-36, -27, -18, -9, 0, 9, 18, 27, 36];

  const finHeight = isCutawayOverview ? 1.85 : 6.8;
  const finCenterY = isCutawayOverview ? 6.55 : 9.2;

  // V21 GPU Instancing: 84 Sirip Fasad + 49 Mullion Lantai Dasar + 20 Lampu High-Bay -> 4 Draw Calls!
  const finMeshRef = useRef<THREE.InstancedMesh>(null);
  const mullionMeshRef = useRef<THREE.InstancedMesh>(null);
  const highBayBodyRef = useRef<THREE.InstancedMesh>(null);
  const highBayLampRef = useRef<THREE.InstancedMesh>(null);

  const groundMullions = useMemo(() => {
    const list: Array<{ x: number; z: number; w: number; d: number }> = [];
    for (const zm of ewMullionZs) {
      list.push({ x: OUTER_WALL_X - 0.06, z: zm, w: 0.14, d: 0.09 });
      if (zm !== 33) {
        list.push({ x: -(OUTER_WALL_X - 0.06), z: zm, w: 0.14, d: 0.09 });
      }
    }
    for (const xm of nMullionXs) {
      list.push({ x: xm, z: -(OUTER_WALL_Z - 0.06), w: 0.09, d: 0.14 });
    }
    return list;
  }, [ewMullionZs, nMullionXs]);

  const highBayPositions = useMemo(() => {
    const out: Array<[number, number, number]> = [];
    for (const lx of [-16, -5.5, 5.5, 16]) {
      const ly = roofArchY(lx, 14.1, 4.5, 33.0);
      for (const lz of [-24, -12, 0, 12, 24]) {
        out.push([lx, ly, lz]);
      }
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const colA = new THREE.Color(travertineColor);
    const colB = new THREE.Color(travertineLight);

    if (finMeshRef.current) {
      finPlacements.forEach((f, fi) => {
        dummy.position.set(f.x, finCenterY, f.z);
        dummy.rotation.set(0, f.rotY, 0);
        dummy.scale.set(1, finHeight, 1);
        dummy.updateMatrix();
        finMeshRef.current!.setMatrixAt(fi, dummy.matrix);
        finMeshRef.current!.setColorAt(fi, fi % 2 === 0 ? colA : colB);
      });
      finMeshRef.current.instanceMatrix.needsUpdate = true;
      if (finMeshRef.current.instanceColor) finMeshRef.current.instanceColor.needsUpdate = true;
    }

    if (mullionMeshRef.current) {
      groundMullions.forEach((m, mi) => {
        dummy.position.set(m.x, 2.9, m.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(m.w, 5.8, m.d);
        dummy.updateMatrix();
        mullionMeshRef.current!.setMatrixAt(mi, dummy.matrix);
      });
      mullionMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (!isCutawayOverview && highBayBodyRef.current && highBayLampRef.current) {
      highBayPositions.forEach(([lx, ly, lz], i) => {
        dummy.position.set(lx, ly, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        highBayBodyRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, ly - 0.075, lz);
        dummy.rotation.set(Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        highBayLampRef.current!.setMatrixAt(i, dummy.matrix);
      });
      highBayBodyRef.current.instanceMatrix.needsUpdate = true;
      highBayLampRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [
    finPlacements,
    finCenterY,
    finHeight,
    travertineColor,
    travertineLight,
    groundMullions,
    highBayPositions,
    isCutawayOverview,
  ]);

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

      {/* Curtain-Wall Barat (Terbuka di West Player Portal z=-3.4..+3.4 & Portal Lorong Mushola z=+30.5..+34.5!) */}
      <mesh position={[-(OUTER_WALL_X - 0.12), 2.9, -19.45]}>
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
      <mesh position={[-(OUTER_WALL_X - 0.12), 2.9, 16.95]}>
        <boxGeometry args={[0.06, 5.72, 27.1]} />
        <meshStandardMaterial
          color={isDaylight ? "#dbeafe" : "#1e293b"}
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.12), 2.9, 35.0]}>
        <boxGeometry args={[0.06, 5.72, 1.0]} />
        <meshStandardMaterial
          color={isDaylight ? "#dbeafe" : "#1e293b"}
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      {/* Kaca Transom Atas di Atas Mulut Lorong Mushola (y = 3.65..5.76m, z = +30.5..+34.5) */}
      <mesh position={[-(OUTER_WALL_X - 0.12), 4.705, 32.5]}>
        <boxGeometry args={[0.06, 2.11, 4.0]} />
        <meshStandardMaterial
          color={isDaylight ? "#dbeafe" : "#1e293b"}
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>

      {/* Mullion & Transom Tipis Timur, Barat & Utara (V21 GPU Instanced: 49 -> 1 Draw Call) */}
      <instancedMesh ref={mullionMeshRef} args={[undefined, undefined, groundMullions.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </instancedMesh>
      {/* Horizontal Transom Bar + 3000K Warm Interior Glow Strip di Kaki Balok Atas Kaca */}
      <mesh position={[OUTER_WALL_X - 0.1, 3.0, 0]}>
        <boxGeometry args={[0.1, 0.08, 71.0]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.1), 3.0, -19.45]}>
        <boxGeometry args={[0.1, 0.08, 32.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.0, -(OUTER_WALL_Z - 0.1)]}>
        <boxGeometry args={[51.0, 0.08, 0.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.1), 3.0, 16.95]}>
        <boxGeometry args={[0.1, 0.08, 27.1]} />
        <meshStandardMaterial color={charcoalFrame} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[-(OUTER_WALL_X - 0.1), 3.0, 35.0]}>
        <boxGeometry args={[0.1, 0.08, 1.0]} />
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

          {/* 360° KACA CURTAIN-WALL TRANSPARAN BERMULLION BAJA (Menutup Rapat Gap Utara, Selatan, Timur, Barat & 4 Sudut!) */}
          <mesh geometry={curtainWallGlassGeom}>
            <meshStandardMaterial
              color={isDaylight ? "#dbeafe" : "#fde68a"}
              emissive={isDaylight ? "#000000" : "#f59e0b"}
              emissiveIntensity={isDaylight ? 0 : 0.28}
              transparent
              opacity={isDaylight ? 0.34 : 0.44}
              roughness={0.07}
              metalness={isDaylight ? 0.28 : 0.14}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={curtainWallFrameGeom} castShadow>
            <meshStandardMaterial color={charcoalFrame} metalness={0.68} roughness={0.32} />
          </mesh>

          {/* Kubah Atap Lengkung Rounded-Rectangle + Plafon Akustik + Fascia Rim + Standing-Seam (1 Draw Call) */}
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
          <mesh geometry={roofRimGeom} castShadow>
            <meshStandardMaterial color={charcoalFrame} metalness={0.58} roughness={0.38} />
          </mesh>
          <mesh geometry={standingSeamGeom}>
            <meshStandardMaterial
              color={isDaylight ? "#cbd5e1" : "#64748b"}
              metalness={0.45}
              roughness={0.38}
            />
          </mesh>
          {archTrussZs.map((za) => (
            <mesh key={`archt-${za}`} geometry={archRibGeom} position={[0, 0, za]}>
              <meshStandardMaterial
                color={isDaylight ? "#64748b" : "#334155"}
                metalness={0.55}
                roughness={0.35}
              />
            </mesh>
          ))}

          {/* Lampu High-Bay Linear 3000K-5000K Terpasang di Rangka Atap Dalam (V21 GPU Instanced: 40 -> 2 Draw Calls) */}
          <instancedMesh ref={highBayBodyRef} args={[undefined, undefined, highBayPositions.length]} frustumCulled={false}>
            <boxGeometry args={[1.8, 0.14, 0.96]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </instancedMesh>
          <instancedMesh ref={highBayLampRef} args={[undefined, undefined, highBayPositions.length]} frustumCulled={false}>
            <planeGeometry args={[1.6, 0.78]} />
            <meshBasicMaterial color="#fffbeb" side={THREE.DoubleSide} />
          </instancedMesh>
        </group>
      )}

      {/* Sirip Vertikal Batu Travertine 0.35m x 0.85m Mengelilingi Sudut Lengkung R=8.5m & Sayap Samping (V21 GPU Instanced: 84 -> 1 Draw Call) */}
      <instancedMesh
        ref={finMeshRef}
        args={[undefined, undefined, finPlacements.length]}
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[0.35, 1, 0.85]} />
        <meshStandardMaterial color="#ffffff" roughness={0.76} />
      </instancedMesh>
    </group>
  );
}

/**
 * Sudut Terbuka 360° Concourse V12:
 * - Dek sudut 5.6m x 5.2m (|X|=16.10..21.70, |Z|=21.15..26.35) dengan pelat atas di +1.70m
 *   ditopang 4 kolom ramping (NOL beton masif di bawah) -> 4 ruang operasional bawah (0.00m) muat 100% bebas!
 * - Lubang tangga gate recessed di |X|=16.50..20.50, |Z|=27.60..34.80 sinkron dengan Upper Concourse +6.20m
 */
/**
 * V14 Architectural Corner Core 45° Non-Seating:
 * - Menutup 4 sudut mati bowl dengan bidang miring 45° (|X|=14.80,|Z|=25.20 -> |X|=19.00,|Z|=21.00)
 * - Kisi kayu oak vertikal + mini LED corner clock + balustrade kaca 45° di +6.20m
 * - Menutup penuh celah visual (y=3.15..6.20m) di atas GroundCornerOperationalRooms (Gudang/Klinik/Wasit/VAR)
 */
function ArchitecturalCornerCore45({
  xSign,
  zSign,
  wallMatProps,
  stepMatProps,
  oakTex,
  cornerBadgeTex,
  isDaylight,
}: {
  xSign: -1 | 1;
  zSign: -1 | 1;
  wallMatProps: any;
  stepMatProps: any;
  oakTex: THREE.CanvasTexture | null;
  cornerBadgeTex: THREE.CanvasTexture | null;
  isDaylight: boolean;
}) {
  const { coreSolidGeom, apronTriangleGeom } = useMemo(() => {
    // Prism solid 45° dari y = 0.00 .. +6.20m (di depan ruang operasional & stairwell)
    const rawPts: Array<[number, number]> = [
      [xSign * 14.8, zSign * 25.2],
      [xSign * 19.0, zSign * 21.0],
      [xSign * 21.7, zSign * 21.0],
      [xSign * 21.7, zSign * 27.45],
      [xSign * 14.8, zSign * 27.45],
    ];
    // Pastikan urutan selalu CCW pada 2D agar normal menghadap keluar di ke-4 kuadran
    const ordered = xSign * zSign < 0 ? [...rawPts].reverse() : rawPts;
    const shape = new THREE.Shape();
    ordered.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, pz);
      else shape.lineTo(px, pz);
    });
    shape.closePath();

    const coreGeom = new THREE.ExtrudeGeometry(shape, {
      depth: TOP_CONCOURSE_H,
      bevelEnabled: false,
    });
    coreGeom.rotateX(Math.PI / 2);
    coreGeom.translate(0, TOP_CONCOURSE_H, 0);

    // Segitiga apron lantai matte slate di depan bidang 45° agar menyambung mulus ke lapangan
    const triPts: Array<[number, number]> = [
      [xSign * 14.8, zSign * 21.0],
      [xSign * 19.0, zSign * 21.0],
      [xSign * 14.8, zSign * 25.2],
    ];
    const triOrd = xSign * zSign < 0 ? [...triPts].reverse() : triPts;
    const triShape = new THREE.Shape();
    triOrd.forEach(([px, pz], idx) => {
      if (idx === 0) triShape.moveTo(px, pz);
      else triShape.lineTo(px, pz);
    });
    triShape.closePath();
    const triGeom = new THREE.ShapeGeometry(triShape);
    triGeom.rotateX(Math.PI / 2);

    return { coreSolidGeom: coreGeom, apronTriangleGeom: triGeom };
  }, [xSign, zSign]);

  useEffect(() => {
    return () => {
      coreSolidGeom.dispose();
      apronTriangleGeom.dispose();
    };
  }, [coreSolidGeom, apronTriangleGeom]);

  const nx = -xSign * Math.SQRT1_2;
  const nz = -zSign * Math.SQRT1_2;
  const faceYaw = Math.atan2(nx, nz);

  return (
    <group>
      {/* 1. Core Beton Arsitektural 45° Penuh (0.00m .. +6.20m) */}
      <mesh geometry={coreSolidGeom} castShadow receiveShadow>
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* 2. Pelat Apron Segitiga di Kaki Sudut 45° (menutup celah lantai) */}
      <mesh geometry={apronTriangleGeom} position={[0, 0.009, 0]} receiveShadow>
        <meshStandardMaterial
          color={isDaylight ? "#3b4352" : "#222938"}
          roughness={0.58}
          metalness={0.08}
        />
      </mesh>

      {/* 3. Penutup Atas Ruang Operasional Sudut (y = 3.15 .. 6.20m — 0% kebocoran visual dari Lorong Timur/Barat!) */}
      <mesh position={[xSign * 23.28, 4.675, zSign * 24.22]} castShadow receiveShadow>
        <boxGeometry args={[3.24, 3.05, 6.48]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* 4. Cheek Wall Penutup Tepi Samping Tribun (Baris 1-4 Timur/Barat & Baris 1-9 Utara/Selatan) */}
      <mesh position={[xSign * 16.9, 1.78, zSign * 21.02]} receiveShadow>
        <boxGeometry args={[4.26, 3.56, 0.24]} />
        <meshStandardMaterial {...stepMatProps} />
      </mesh>
      <mesh position={[xSign * 14.92, 3.1, zSign * 30.15]} receiveShadow>
        <boxGeometry args={[0.26, 6.2, 9.95]} />
        <meshStandardMaterial {...wallMatProps} />
      </mesh>

      {/* 5. Finishing Bidang Miring 45° Menghadap Tengah Lapangan (Kisi Kayu Oak + Mini LED Clock + Balustrade Atas) */}
      <group position={[xSign * 16.9, 0, zSign * 23.1]} rotation={[0, faceYaw, 0]}>
        {/* Plinth Batu Bawah + Strip LED Hangat */}
        <mesh position={[0, 0.85, 0.04]} receiveShadow>
          <boxGeometry args={[5.9, 1.7, 0.08]} />
          <meshStandardMaterial color="#d4cfc7" roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.72, 0.09]}>
          <boxGeometry args={[5.5, 0.04, 0.04]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        {/* 13 Bilah Kisi Kayu Oak Akustik Vertikal */}
        {[-2.4, -2.0, -1.6, -1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map((lx, li) => (
          <mesh key={`cslat-${li}`} position={[lx, 3.85, 0.06]} castShadow>
            <boxGeometry args={[0.14, 4.15, 0.08]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
        ))}
        {/* Panel Corner Digital Signage / Match Identity */}
        <mesh position={[0, 4.25, 0.14]} castShadow>
          <boxGeometry args={[3.15, 1.05, 0.12]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
        </mesh>
        {cornerBadgeTex && (
          <mesh position={[0, 4.25, 0.22]}>
            <planeGeometry args={[2.95, 0.88]} />
            <meshBasicMaterial map={cornerBadgeTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {/* Balustrade Kaca 45° di Tepi Upper Concourse (+6.20m) */}
        <GlassBalustradeRun position={[0, TOP_CONCOURSE_H, 0.06]} length={5.96} height={0.92} />
      </group>

      {/* 6. Balustrade Penghubung Tepi Upper Concourse (+6.20m) — Tepat di Bibir Jurang Bowl (0% Memotong Jalan!) */}
      <GlassBalustradeRun
        position={[xSign * 22.01, TOP_CONCOURSE_H, zSign * 21.02]}
        length={6.02}
        rotationY={0}
        height={0.9}
      />
      <GlassBalustradeRun
        position={[xSign * 14.84, TOP_CONCOURSE_H, zSign * 30.31]}
        length={10.22}
        rotationY={Math.PI / 2}
        height={0.9}
      />
    </group>
  );
}

export function IndoorArenaMesh({
  isDaylight,
  scoreboard,
  isCutawayOverview = false,
  simulationActive = true,
}: {
  isDaylight: boolean;
  scoreboard: ScoreboardInfo;
  isCutawayOverview?: boolean;
  simulationActive?: boolean;
}) {
  const cornerBadgeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture(`${scoreboard.homeCode} vs ${scoreboard.awayCode}  ·  GARUDA ARENA`, {
            width: 768,
            height: 224,
            bg: "#090d16",
            fg: "#f8fafc",
            fontSize: 54,
            border: "#059669",
          })
        : null,
    [scoreboard.homeCode, scoreboard.awayCode],
  );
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

  // Pelat Upper Concourse Ring (+6.20m) V14: Chamfer 45° 4 Sudut + 4 Stairwell Gate + 2 Shaft Lift Kaca!
  const upperConcourseSlabGeom = useMemo(() => {
    const outer = makeRoundedRectShape(OUTER_WALL_X - 0.3, OUTER_WALL_Z - 0.3, FACADE_CORNER_R - 0.3);

    // Bukaan Bowl 45° Chamfer (merapat presisi ke 4 Architectural Corner Cores)
    const bowlHole = new THREE.Path();
    bowlHole.moveTo(-14.8, -35.05);
    bowlHole.lineTo(14.8, -35.05);
    bowlHole.lineTo(14.8, -25.2);
    bowlHole.lineTo(19.0, -21.0);
    bowlHole.lineTo(24.65, -21.0);
    bowlHole.lineTo(24.65, 21.0);
    bowlHole.lineTo(19.0, 21.0);
    bowlHole.lineTo(14.8, 25.2);
    bowlHole.lineTo(14.8, 35.05);
    bowlHole.lineTo(-14.8, 35.05);
    bowlHole.lineTo(-14.8, 25.2);
    bowlHole.lineTo(-19.0, 21.0);
    bowlHole.lineTo(-24.65, 21.0);
    bowlHole.lineTo(-24.65, -21.0);
    bowlHole.lineTo(-19.0, -21.0);
    bowlHole.lineTo(-14.8, -25.2);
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

    // 2 Lubang Shaft Panoramic Glass Lift V14 (Terintegrasi di Core Gate C & Gate D — 0% ganggu lorong!)
    const liftHoles: Array<[number, number, number, number]> = [
      [20.85, 23.25, 32.2, 34.6],
      [-23.25, -20.85, 32.2, 34.6],
    ];
    for (const [lx1, lx2, lz1, lz2] of liftHoles) {
      const lh = new THREE.Path();
      lh.moveTo(lx1, lz1);
      lh.lineTo(lx2, lz1);
      lh.lineTo(lx2, lz2);
      lh.lineTo(lx1, lz2);
      lh.closePath();
      outer.holes.push(lh);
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
      cornerBadgeTex?.dispose();
      upperConcourseSlabGeom.dispose();
    };
  }, [stepConcrete, wallConcrete, oakTex, scoreboardTex, stairAoTex, cornerBadgeTex, upperConcourseSlabGeom]);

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
        simulationActive={simulationActive}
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
          <GlassBalustradeRun position={[xc, TOP_CONCOURSE_H, 35.42]} length={13.4} height={0.86} />
          <GlassBalustradeRun position={[xc, TOP_CONCOURSE_H, -35.42]} length={13.4} height={0.86} />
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

      {/* 4 Architectural Corner Cores 45° Non-Seating */}
      <ArchitecturalCornerCore45 xSign={1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} oakTex={oakTex} cornerBadgeTex={cornerBadgeTex} isDaylight={isDaylight} />
      <ArchitecturalCornerCore45 xSign={-1} zSign={-1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} oakTex={oakTex} cornerBadgeTex={cornerBadgeTex} isDaylight={isDaylight} />
      <ArchitecturalCornerCore45 xSign={1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} oakTex={oakTex} cornerBadgeTex={cornerBadgeTex} isDaylight={isDaylight} />
      <ArchitecturalCornerCore45 xSign={-1} zSign={1} wallMatProps={wallMatProps} stepMatProps={stepMatProps} oakTex={oakTex} cornerBadgeTex={cornerBadgeTex} isDaylight={isDaylight} />

      {/* V14B Continuous Architectural Bulkhead (Maju ke |X|=27.52m, y=3.50..5.46m sejajar fasad ruangan 6.0m!) */}
      <mesh position={[27.52, 4.48, 0]} receiveShadow>
        <boxGeometry args={[0.24, 1.96, 42.0]} />
        <meshStandardMaterial color="#e0dbd2" roughness={0.78} />
      </mesh>
      <mesh position={[-27.52, 4.48, -11.75]} receiveShadow>
        <boxGeometry args={[0.24, 1.96, 18.5]} />
        <meshStandardMaterial color="#e0dbd2" roughness={0.78} />
      </mesh>
      <mesh position={[-27.52, 4.48, 11.75]} receiveShadow>
        <boxGeometry args={[0.24, 1.96, 18.5]} />
        <meshStandardMaterial color="#e0dbd2" roughness={0.78} />
      </mesh>
      {/* Penutup Samping Utara & Selatan Bulkhead (z = ±21.0, |X| = 24.85..27.64 -> 0% rongga terbuka di pojok!) */}
      {([-1, 1] as Array<-1 | 1>).map((xSign) =>
        ([-1, 1] as Array<-1 | 1>).map((zSign) => (
          <mesh
            key={`bkcap-${xSign}-${zSign}`}
            position={[xSign * 26.24, 2.73, zSign * 21.0]}
            receiveShadow
          >
            <boxGeometry args={[2.8, 5.46, 0.24]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>
        )),
      )}
      {/* Trim Kayu Oak Horizontal di Bibir Bawah Bulkhead (y = 3.52m) */}
      <mesh position={[27.66, 3.52, 0]}>
        <boxGeometry args={[0.08, 0.14, 42.0]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
      </mesh>
      <mesh position={[-27.66, 3.52, -11.75]}>
        <boxGeometry args={[0.08, 0.14, 18.5]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
      </mesh>
      <mesh position={[-27.66, 3.52, 11.75]}>
        <boxGeometry args={[0.08, 0.14, 18.5]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
      </mesh>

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
