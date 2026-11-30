"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Pustaka Geometri & Furnitur Organik Aesthetic V20 (Shared Geometry & Micro-Texture Cache -> 60 FPS):
 * - Procedural Micro-Textures: Linen Boucle (+Bump), Woven Rattan Cane (Alpha), Teak/Walnut Grain, Leather Grain
 * - Teak & Rattan Cane Armchair (Food Hall & Sky-VIP)
 * - Walnut, Brass & Cream Boucle Bar Stool (Sky-VIP, Charging Bar & Locker Coach)
 * - Pastel Baby High Chair (Family Tables Food Hall)
 * - Deep-Lounge Boucle Sofas & Ergonomic Operator Chairs
 */

const padCache = new Map<string, THREE.BufferGeometry>();
const UP_AXIS = new THREE.Vector3(0, 1, 0);

// ==================== SHARED PROCEDURAL MICRO-TEXTURE CACHE (ALOKASI 1x PER SESI -> 60 FPS) ====================
interface FurnitureTextureBundle {
  linenMap: THREE.CanvasTexture;
  linenBump: THREE.CanvasTexture;
  rattanMap: THREE.CanvasTexture;
  teakMap: THREE.CanvasTexture;
  walnutMap: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
}

let cachedTextures: FurnitureTextureBundle | null = null;

function makeWoodGrainTexture(baseHex: string, darkHex: string, highlightHex: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 64; i++) {
      const y = (i / 64) * 256;
      g.strokeStyle = i % 3 === 0 ? darkHex : highlightHex;
      g.globalAlpha = i % 3 === 0 ? 0.24 : 0.14;
      g.lineWidth = 1.5 + (i % 4);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(85, y + Math.sin(i * 0.7) * 7, 170, y - Math.cos(i * 0.5) * 7, 256, y);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeLinenBoucleTextures(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const cMap = document.createElement("canvas");
  cMap.width = 256;
  cMap.height = 256;
  const gm = cMap.getContext("2d");

  const cBump = document.createElement("canvas");
  cBump.width = 256;
  cBump.height = 256;
  const gb = cBump.getContext("2d");

  if (gm && gb) {
    gm.fillStyle = "#f2ede4";
    gm.fillRect(0, 0, 256, 256);
    gb.fillStyle = "#808080";
    gb.fillRect(0, 0, 256, 256);

    // Anyaman benang halus linen-boucle (horizontal & vertikal + slub acak deterministik)
    for (let y = 0; y < 256; y += 4) {
      for (let x = 0; x < 256; x += 4) {
        const hash = ((x * 37 + y * 91) ^ (x * y)) & 255;
        const shade = (hash / 255 - 0.5) * 18;
        const v = Math.round(236 + shade);
        gm.fillStyle = `rgb(${v}, ${v - 5}, ${v - 13})`;
        gm.fillRect(x, y, 3, 3);

        const bv = Math.round(128 + shade * 3.2);
        gb.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
        gb.fillRect(x, y, 3, 3);
      }
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.5, 3.5);

  const bump = new THREE.CanvasTexture(cBump);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3.5, 3.5);

  return { map, bump };
}

function makeRattanCaneTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.clearRect(0, 0, 256, 256);
    const step = 32;

    // Helaian vertikal & horizontal rotan hangat
    g.lineWidth = 6.5;
    for (let i = 0; i <= 256; i += step) {
      g.strokeStyle = "#b88a55";
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 256);
      g.stroke();

      g.strokeStyle = "#c99b63";
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(256, i);
      g.stroke();
    }

    // Anyaman diagonal kanan-kiri membentuk lubang oktagonal khas rattan cane webbing
    g.lineWidth = 4.6;
    for (let i = -256; i <= 512; i += step) {
      g.strokeStyle = "#a37542";
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 256, 256);
      g.stroke();

      g.strokeStyle = "#d3a66f";
      g.beginPath();
      g.moveTo(i, 256);
      g.lineTo(i + 256, 0);
      g.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1.5);
  return tex;
}

function makeLeatherGrainBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      for (let x = 0; x < 128; x += 3) {
        const h = ((x * 53 + y * 97) ^ (x * 19)) & 255;
        const v = 104 + (h % 48);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function getFurnitureTextures(): FurnitureTextureBundle | null {
  if (typeof document === "undefined") return null;
  if (cachedTextures) return cachedTextures;
  const linen = makeLinenBoucleTextures();
  cachedTextures = {
    linenMap: linen.map,
    linenBump: linen.bump,
    rattanMap: makeRattanCaneTexture(),
    teakMap: makeWoodGrainTexture("#a97546", "#6f4725", "#c89664"),
    walnutMap: makeWoodGrainTexture("#664026", "#3d2212", "#875938"),
    leatherBump: makeLeatherGrainBumpTexture(),
  };
  return cachedTextures;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();

function getSharedMaterial(
  key: string,
  factory: () => THREE.MeshStandardMaterial,
): THREE.MeshStandardMaterial {
  let m = matCache.get(key);
  if (!m) {
    m = factory();
    matCache.set(key, m);
  }
  return m;
}

/**
 * Helper sambungan kayu/logam point-to-point persis (0% melayang, 0% sudut miring meleset!).
 */
function TaperedStrut({
  from,
  to,
  rTop,
  rBot,
  radialSegments = 10,
  material,
  castShadow = true,
}: {
  from: [number, number, number];
  to: [number, number, number];
  rTop: number;
  rBot: number;
  radialSegments?: number;
  material: THREE.Material | React.ReactNode;
  castShadow?: boolean;
}) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const length = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, dir.normalize());
    return { pos: [mid.x, mid.y, mid.z] as [number, number, number], quat: q, len: length };
  }, [from, to]);

  const isThreeMat = material instanceof THREE.Material;
  return (
    <mesh
      position={pos}
      quaternion={quat}
      castShadow={castShadow}
      receiveShadow
      material={isThreeMat ? material : undefined}
    >
      <cylinderGeometry args={[rTop, rBot, len, radialSegments]} />
      {!isThreeMat ? material : null}
    </mesh>
  );
}

function BoxStrut({
  from,
  to,
  w,
  d,
  material,
  castShadow = true,
}: {
  from: [number, number, number];
  to: [number, number, number];
  w: number;
  d: number;
  material: THREE.Material | React.ReactNode;
  castShadow?: boolean;
}) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const length = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(UP_AXIS, dir.normalize());
    return { pos: [mid.x, mid.y, mid.z] as [number, number, number], quat: q, len: length };
  }, [from, to]);

  const isThreeMat = material instanceof THREE.Material;
  return (
    <mesh
      position={pos}
      quaternion={quat}
      castShadow={castShadow}
      receiveShadow
      material={isThreeMat ? material : undefined}
    >
      <boxGeometry args={[w, len, d]} />
      {!isThreeMat ? material : null}
    </mesh>
  );
}

export function getBeveledPadGeometry(
  w: number,
  h: number,
  d: number,
  radius = 0.08,
  bevel = 0.045,
): THREE.BufferGeometry {
  const key = `pad_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${radius.toFixed(3)}_${bevel.toFixed(3)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const r = Math.min(radius, w * 0.42, d * 0.42);
  const b = Math.min(bevel, h * 0.42, r * 0.85);
  const hw = Math.max(0.01, w / 2 - r);
  const hd = Math.max(0.01, d / 2 - r);

  const s = new THREE.Shape();
  s.moveTo(-hw, -d / 2);
  s.lineTo(hw, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -hd);
  s.lineTo(w / 2, hd);
  s.quadraticCurveTo(w / 2, d / 2, hw, d / 2);
  s.lineTo(-hw, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, hd);
  s.lineTo(-w / 2, -hd);
  s.quadraticCurveTo(-w / 2, -d / 2, -hw, -d / 2);

  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.012, h - b * 2),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  padCache.set(key, g);
  return g;
}

export function getCurvedBackShellGeometry(
  radius = 0.34,
  thickness = 0.055,
  height = 0.48,
  arcSpan = Math.PI * 0.92,
): THREE.BufferGeometry {
  const key = `shell_v8_${radius.toFixed(3)}_${thickness.toFixed(3)}_${height.toFixed(3)}_${arcSpan.toFixed(2)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const start = Math.PI / 2 - arcSpan / 2;
  const end = Math.PI / 2 + arcSpan / 2;
  const s = new THREE.Shape();
  s.absarc(0, 0, radius, start, end, false);
  s.absarc(0, 0, Math.max(0.05, radius - thickness), end, start, true);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.016,
    bevelSegments: 3,
    curveSegments: 18,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  padCache.set(key, g);
  return g;
}

export function getHollowRoundedFrameGeometry(
  outerW: number,
  outerD: number,
  innerW: number,
  innerD: number,
  height: number,
  outerR = 0.14,
  innerR = 0.08,
  bevel = 0.028,
): THREE.BufferGeometry {
  const key = `hframe_${outerW.toFixed(2)}_${outerD.toFixed(2)}_${innerW.toFixed(2)}_${innerD.toFixed(2)}_${height.toFixed(2)}_${bevel.toFixed(3)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const makeRoundedRect = (w: number, d: number, r: number, isHole: boolean) => {
    const rr = Math.min(r, w * 0.42, d * 0.42);
    const hw = w / 2;
    const hd = d / 2;
    const p = isHole ? new THREE.Path() : new THREE.Shape();
    p.moveTo(-hw + rr, -hd);
    p.lineTo(hw - rr, -hd);
    p.quadraticCurveTo(hw, -hd, hw, -hd + rr);
    p.lineTo(hw, hd - rr);
    p.quadraticCurveTo(hw, hd, hw - rr, hd);
    p.lineTo(-hw + rr, hd);
    p.quadraticCurveTo(-hw, hd, -hw, hd - rr);
    p.lineTo(-hw, -hd + rr);
    p.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
    return p;
  };

  const outer = makeRoundedRect(outerW, outerD, outerR, false) as THREE.Shape;
  const hole = makeRoundedRect(innerW, innerD, innerR, true) as THREE.Path;
  outer.holes.push(hole);

  const g = new THREE.ExtrudeGeometry(outer, {
    depth: Math.max(0.02, height - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  padCache.set(key, g);
  return g;
}

export function getWaveLoungerGeometry(width = 0.68): THREE.BufferGeometry {
  const key = `wavelounger_${width.toFixed(2)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const s = new THREE.Shape();
  s.moveTo(-0.92, 0.86);
  s.bezierCurveTo(-0.74, 0.82, -0.52, 0.34, -0.18, 0.32);
  s.bezierCurveTo(0.14, 0.3, 0.34, 0.56, 0.62, 0.5);
  s.bezierCurveTo(0.8, 0.46, 0.92, 0.36, 0.96, 0.32);
  s.lineTo(0.96, 0.21);
  s.bezierCurveTo(0.86, 0.24, 0.72, 0.37, 0.58, 0.38);
  s.bezierCurveTo(0.32, 0.42, 0.14, 0.18, -0.18, 0.2);
  s.bezierCurveTo(-0.56, 0.22, -0.78, 0.68, -0.96, 0.74);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.024,
    bevelSegments: 3,
    curveSegments: 18,
  });
  g.translate(0, 0, -width / 2);
  padCache.set(key, g);
  return g;
}

export function getOvalTabletopGeometry(rx = 0.72, rz = 0.44, thickness = 0.048): THREE.BufferGeometry {
  const key = `oval_${rx.toFixed(3)}_${rz.toFixed(3)}_${thickness.toFixed(3)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const s = new THREE.Shape();
  s.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false, 0);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: Math.max(0.012, thickness - 0.016),
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 26,
  });
  g.rotateX(-Math.PI / 2);
  g.center();
  padCache.set(key, g);
  return g;
}

export function getCurvedConsoleArcGeometry(
  innerR: number,
  outerR: number,
  startAng: number,
  endAng: number,
  height: number,
): THREE.BufferGeometry {
  const key = `arc_${innerR.toFixed(2)}_${outerR.toFixed(2)}_${startAng.toFixed(2)}_${endAng.toFixed(2)}_${height.toFixed(2)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, startAng, endAng, false);
  s.absarc(0, 0, innerR, endAng, startAng, true);
  s.closePath();

  const g = new THREE.ExtrudeGeometry(s, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 24,
  });
  g.rotateX(-Math.PI / 2);
  padCache.set(key, g);
  return g;
}

export function createTubeFromPoints(
  points: Array<[number, number, number]>,
  radius = 0.016,
  tubularSegments = 20,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
}

function getCachedTube(
  key: string,
  points: Array<[number, number, number]>,
  radius: number,
  segments = 24,
): THREE.BufferGeometry {
  const cached = padCache.get(key);
  if (cached) return cached;
  const g = createTubeFromPoints(points, radius, segments);
  padCache.set(key, g);
  return g;
}

/**
 * 1 Unit Tong Sampah Stadion Modern Dual-Stream (Organik Hijau + Daur Ulang Biru).
 */
export function DualStreamWasteBin({
  position,
  rotationY = 0,
  labelTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  labelTex?: THREE.CanvasTexture | null;
}) {
  const bodyGeom = useMemo(() => getBeveledPadGeometry(0.84, 0.86, 0.44, 0.09, 0.025), []);
  const hoodGeom = useMemo(() => getBeveledPadGeometry(0.86, 0.16, 0.45, 0.09, 0.04), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} />
      </mesh>
      <mesh geometry={bodyGeom} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#94a3b8" metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh geometry={hoodGeom} position={[0, 0.96, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.38} />
      </mesh>
      <mesh position={[-0.2, 0.96, 0.215]}>
        <boxGeometry args={[0.28, 0.11, 0.04]} />
        <meshStandardMaterial color="#090d14" roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 0.96, 0.215]}>
        <boxGeometry args={[0.28, 0.11, 0.04]} />
        <meshStandardMaterial color="#090d14" roughness={0.9} />
      </mesh>
      <mesh position={[-0.2, 1.045, 0.12]}>
        <boxGeometry args={[0.3, 0.025, 0.14]} />
        <meshStandardMaterial color="#10b981" roughness={0.35} />
      </mesh>
      <mesh position={[0.2, 1.045, 0.12]}>
        <boxGeometry args={[0.3, 0.025, 0.14]} />
        <meshStandardMaterial color="#2563eb" roughness={0.35} />
      </mesh>
      {labelTex && (
        <mesh position={[0, 0.56, 0.226]}>
          <planeGeometry args={[0.72, 0.34]} />
          <meshBasicMaterial map={labelTex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * V20 — AESTHETIC DEEP-LOUNGE 2-SEATER SOFA (Textured Linen-Boucle + Walnut Frame + Brass Ferrules + Piping):
 * Menggunakan tekstur tenun linen + bump map agar tampak empuk & natural layaknya katalog interior.
 */
export function OrganicIkeaSofa2Seater({
  position,
  rotationY = 0,
  fabricColor = "#eae4da",
  pillowColors = ["#475569", "#788677"],
}: {
  position: [number, number, number];
  rotationY?: number;
  fabricColor?: string;
  pillowColors?: [string, string];
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);
  const plinthGeom = useMemo(() => getBeveledPadGeometry(2.14, 0.08, 0.96, 0.12, 0.026), []);
  const baseDeckGeom = useMemo(() => getBeveledPadGeometry(2.04, 0.07, 0.88, 0.1, 0.022), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.92, 0.22, 0.84, 0.14, 0.072), []);
  const backGeom = useMemo(() => getBeveledPadGeometry(0.89, 0.21, 0.5, 0.14, 0.068), []);
  const backShellGeom = useMemo(() => getBeveledPadGeometry(2.1, 0.62, 0.11, 0.08, 0.032), []);
  const armGeom = useMemo(() => getBeveledPadGeometry(0.22, 0.44, 0.88, 0.1, 0.062), []);
  const pillowGeom = useMemo(() => getBeveledPadGeometry(0.4, 0.13, 0.4, 0.11, 0.052), []);
  const blanketTopGeom = useMemo(() => getBeveledPadGeometry(0.26, 0.042, 0.44, 0.05, 0.018), []);
  const blanketDropGeom = useMemo(() => getBeveledPadGeometry(0.05, 0.36, 0.42, 0.04, 0.016), []);

  const woodMat = (
    <meshStandardMaterial map={tex?.walnutMap} color="#8a603e" roughness={0.44} metalness={0.04} />
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Frame Plinth Walnut Melengkung + 4 Kaki Meruncing Bersepatu Kuningan */}
      <mesh geometry={plinthGeom} position={[0, 0.2, 0]} castShadow receiveShadow>
        {woodMat}
      </mesh>
      <mesh geometry={baseDeckGeom} position={[0, 0.25, 0]}>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.012}
          color={fabricColor}
          roughness={0.92}
        />
      </mesh>
      {[
        [-0.86, -0.34, -0.94, -0.4],
        [0.86, -0.34, 0.94, -0.4],
        [-0.86, 0.34, -0.94, 0.4],
        [0.86, 0.34, 0.94, 0.4],
      ].map(([tx, tz, bx, bz], i) => (
        <React.Fragment key={`sleg-${i}`}>
          <TaperedStrut from={[bx, 0.02, bz]} to={[tx, 0.19, tz]} rTop={0.026} rBot={0.016} material={woodMat} />
          <mesh position={[bx, 0.018, bz]}>
            <cylinderGeometry args={[0.017, 0.015, 0.036, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.2} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Cangkang Belakang Ber-bevel Empuk */}
      <mesh geometry={backShellGeom} position={[0, 0.56, -0.42]} castShadow receiveShadow>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.014}
          color={fabricColor}
          roughness={0.92}
        />
      </mesh>

      {/* 2 Bantal Dudukan + 2 Bantal Punggung Empuk (Boucle Textured + Dimple Tufting) */}
      {[-0.47, 0.47].map((xc, i) => (
        <React.Fragment key={`cush-${i}`}>
          <mesh geometry={seatGeom} position={[xc, 0.36, 0.05]} castShadow receiveShadow>
            <meshStandardMaterial
              map={tex?.linenMap}
              bumpMap={tex?.linenBump}
              bumpScale={0.018}
              color={fabricColor}
              roughness={0.9}
            />
          </mesh>
          <mesh
            geometry={backGeom}
            position={[xc, 0.69, -0.27]}
            rotation={[Math.PI / 2 - 0.2, 0, 0]}
            castShadow
          >
            <meshStandardMaterial
              map={tex?.linenMap}
              bumpMap={tex?.linenBump}
              bumpScale={0.018}
              color={fabricColor}
              roughness={0.92}
            />
          </mesh>
          {/* 2 Kancing Tufting Halus per Bantal Punggung */}
          {[-0.18, 0.18].map((tx, ti) => (
            <mesh key={`tf-${ti}`} position={[xc + tx, 0.69, -0.17]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshStandardMaterial color="#b9b0a3" roughness={0.88} />
            </mesh>
          ))}
        </React.Fragment>
      ))}

      {/* 2 Sandaran Lengan Empuk Membulat */}
      {[-0.99, 0.99].map((xa, i) => (
        <mesh key={`arm-${i}`} geometry={armGeom} position={[xa, 0.47, 0.01]} castShadow receiveShadow>
          <meshStandardMaterial
            map={tex?.linenMap}
            bumpMap={tex?.linenBump}
            bumpScale={0.016}
            color={fabricColor}
            roughness={0.92}
          />
        </mesh>
      ))}

      {/* Selimut Rajut Lipat Drape di Armrest Kanan */}
      <group position={[1.0, 0.69, 0.08]}>
        <mesh geometry={blanketTopGeom} castShadow>
          <meshStandardMaterial
            map={tex?.linenMap}
            bumpMap={tex?.linenBump}
            bumpScale={0.02}
            color={pillowColors[1]}
            roughness={0.94}
          />
        </mesh>
        <mesh geometry={blanketDropGeom} position={[0.11, -0.18, 0]} castShadow>
          <meshStandardMaterial
            map={tex?.linenMap}
            bumpMap={tex?.linenBump}
            bumpScale={0.02}
            color={pillowColors[1]}
            roughness={0.94}
          />
        </mesh>
      </group>

      {/* 2 Bantal Lempar Natural Miring */}
      <mesh
        geometry={pillowGeom}
        position={[-0.67, 0.6, -0.11]}
        rotation={[Math.PI / 2 - 0.34, 0.26, 0.12]}
        castShadow
      >
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.018}
          color={pillowColors[0]}
          roughness={0.88}
        />
      </mesh>
      <mesh
        geometry={pillowGeom}
        position={[0.67, 0.6, -0.11]}
        rotation={[Math.PI / 2 - 0.3, -0.24, -0.1]}
        castShadow
      >
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.018}
          color={pillowColors[1]}
          roughness={0.88}
        />
      </mesh>
    </group>
  );
}

/**
 * V20 — Sofa Modular L-Shape Linen-Boucle + Walnut Base + Brass Ferrules.
 */
export function OrganicIkeaSofaLShape({
  position,
  rotationY = 0,
  mirrorChaise = false,
  fabricColor = "#eae4da",
}: {
  position: [number, number, number];
  rotationY?: number;
  mirrorChaise?: boolean;
  fabricColor?: string;
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);
  const s = mirrorChaise ? -1 : 1;
  const plinthMain = useMemo(() => getBeveledPadGeometry(2.85, 0.075, 0.96, 0.11, 0.024), []);
  const plinthChaise = useMemo(() => getBeveledPadGeometry(0.98, 0.075, 1.12, 0.12, 0.024), []);
  const seatMain = useMemo(() => getBeveledPadGeometry(0.9, 0.22, 0.84, 0.13, 0.068), []);
  const chaiseSeat = useMemo(() => getBeveledPadGeometry(0.92, 0.22, 1.72, 0.14, 0.068), []);
  const backMain = useMemo(() => getBeveledPadGeometry(0.88, 0.2, 0.48, 0.13, 0.062), []);
  const armGeom = useMemo(() => getBeveledPadGeometry(0.21, 0.44, 0.88, 0.09, 0.052), []);
  const pillowGeom = useMemo(() => getBeveledPadGeometry(0.38, 0.12, 0.38, 0.1, 0.048), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={plinthMain} position={[0, 0.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={tex?.walnutMap} color="#8a603e" roughness={0.44} />
      </mesh>
      <mesh geometry={plinthChaise} position={[s * -0.94, 0.2, 0.92]} castShadow receiveShadow>
        <meshStandardMaterial map={tex?.walnutMap} color="#8a603e" roughness={0.44} />
      </mesh>
      {[
        [-1.24, -0.35],
        [0.0, -0.35],
        [1.24, -0.35],
        [1.24, 0.35],
        [s * -1.26, 1.32],
        [s * -0.62, 1.32],
      ].map(([lx, lz], i) => (
        <group key={`lleg-${i}`} position={[lx, 0.1, lz]} rotation={[0, 0, lx > 0 ? 0.12 : -0.12]}>
          <mesh>
            <cylinderGeometry args={[0.026, 0.016, 0.21, 10]} />
            <meshStandardMaterial map={tex?.walnutMap} color="#8a603e" roughness={0.46} />
          </mesh>
          <mesh position={[0, -0.088, 0]}>
            <cylinderGeometry args={[0.018, 0.015, 0.04, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh geometry={chaiseSeat} position={[s * -0.94, 0.35, 0.46]} castShadow receiveShadow>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color={fabricColor} roughness={0.9} />
      </mesh>
      {[s * 0.02, s * 0.92].map((xc, i) => (
        <mesh key={`ms-${i}`} geometry={seatMain} position={[xc, 0.35, 0.04]} castShadow receiveShadow>
          <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color={fabricColor} roughness={0.9} />
        </mesh>
      ))}
      {[s * -0.94, s * 0.02, s * 0.92].map((xc, i) => (
        <mesh
          key={`mb-${i}`}
          geometry={backMain}
          position={[xc, 0.69, -0.32]}
          rotation={[Math.PI / 2 - 0.18, 0, 0]}
          castShadow
        >
          <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color={fabricColor} roughness={0.92} />
        </mesh>
      ))}
      <mesh geometry={armGeom} position={[s * 1.4, 0.47, 0]} castShadow>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.016} color={fabricColor} roughness={0.92} />
      </mesh>
      <mesh geometry={armGeom} position={[s * -1.42, 0.47, 0.16]} castShadow>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.016} color={fabricColor} roughness={0.92} />
      </mesh>
      <mesh geometry={pillowGeom} position={[s * -1.06, 0.6, -0.14]} rotation={[Math.PI / 2 - 0.3, s * 0.35, 0.1]}>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color="#475569" roughness={0.88} />
      </mesh>
      <mesh geometry={pillowGeom} position={[s * -0.58, 0.6, -0.16]} rotation={[Math.PI / 2 - 0.25, -s * 0.18, -0.08]}>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color="#738c7c" roughness={0.88} />
      </mesh>
      <mesh geometry={pillowGeom} position={[s * 1.06, 0.6, -0.14]} rotation={[Math.PI / 2 - 0.3, -s * 0.3, -0.1]}>
        <meshStandardMaterial map={tex?.linenMap} bumpMap={tex?.linenBump} bumpScale={0.018} color="#738c7c" roughness={0.88} />
      </mesh>
    </group>
  );
}

/**
 * Mesin Inti Kursi Kayu Teak & Anyaman Rotan Cane + Bantal Linen Empuk (1:1 Referensi Royal Living):
 * - Rangka kayu jati utuh: kaki depan tegak, sandaran tangan melengkung menerus ke belakang, kaki belakang miring A-frame
 * - Panel anyaman rotan (woven cane webbing transparan) di sisi kiri, kanan & punggung lengkung
 * - Bantal duduk tebal & bantal sandaran linen-boucle krem empuk
 * Orientasi native: depan menghadap +Z, sandaran di -Z.
 */
function TeakRattanAestheticChair({
  position,
  rotationY = 0,
  scale = 1,
  woodTint = "#b5804f",
  cushionColor = "#f5f2eb",
}: {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  woodTint?: string;
  cushionColor?: string;
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);

  // Lengkungan top rail + armrest menerus U-shape dari ujung kanan depan -> belakang -> ujung kiri depan
  const armArcGeom = useMemo(
    () =>
      getCachedTube(
        "teak_rattan_arm_arc_v20",
        [
          [-0.255, 0.625, 0.22],
          [-0.255, 0.675, 0.0],
          [-0.248, 0.725, -0.19],
          [-0.145, 0.745, -0.255],
          [0.0, 0.752, -0.27],
          [0.145, 0.745, -0.255],
          [0.248, 0.725, -0.19],
          [0.255, 0.675, 0.0],
          [0.255, 0.625, 0.22],
        ],
        0.023,
        34,
      ),
    [],
  );

  // Panel side webbing trapesium miring mengikuti kemiringan armrest
  const sideRattanGeom = useMemo(() => {
    const key = "teak_rattan_side_panel_v20";
    const cached = padCache.get(key);
    if (cached) return cached;
    const s = new THREE.Shape();
    s.moveTo(-0.18, 0.39);
    s.lineTo(0.21, 0.39);
    s.lineTo(0.21, 0.615);
    s.lineTo(-0.19, 0.705);
    s.closePath();
    const g = new THREE.ShapeGeometry(s);
    // Rotate ke bidang YZ (x=0, z mengikuti sumbu X 2D)
    g.rotateY(-Math.PI / 2);
    padCache.set(key, g);
    return g;
  }, []);

  const seatCushionGeom = useMemo(() => getBeveledPadGeometry(0.47, 0.125, 0.47, 0.1, 0.05), []);
  const backPillowGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.135, 0.38, 0.1, 0.056), []);

  const woodMat = useMemo(
    () =>
      getSharedMaterial(
        `teak_wood_${woodTint}`,
        () =>
          new THREE.MeshStandardMaterial({
            map: tex?.teakMap ?? null,
            color: woodTint,
            roughness: 0.44,
            metalness: 0.04,
          }),
      ),
    [tex, woodTint],
  );

  const rattanMat = useMemo(
    () =>
      getSharedMaterial(
        "rattan_cane_v20",
        () =>
          new THREE.MeshStandardMaterial({
            map: tex?.rattanMap ?? null,
            transparent: true,
            alphaTest: 0.22,
            roughness: 0.72,
            side: THREE.DoubleSide,
          }),
      ),
    [tex],
  );

  const cushionMat = useMemo(
    () =>
      getSharedMaterial(
        `linen_cushion_${cushionColor}`,
        () =>
          new THREE.MeshStandardMaterial({
            map: tex?.linenMap ?? null,
            bumpMap: tex?.linenBump ?? null,
            bumpScale: 0.016,
            color: cushionColor,
            roughness: 0.89,
          }),
      ),
    [tex, cushionColor],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* 2 Kaki Depan Vertikal Tegak menyatu langsung ke Ujung Armrest */}
      {[-0.255, 0.255].map((sx, i) => (
        <React.Fragment key={`trf-${i}`}>
          <BoxStrut from={[sx, 0.0, 0.22]} to={[sx, 0.632, 0.22]} w={0.042} d={0.044} material={woodMat} castShadow={false} />
          {/* Kaki Belakang Miring A-Angle Khas Kursi Jati Modern */}
          <BoxStrut from={[sx, 0.0, -0.32]} to={[sx, 0.71, -0.18]} w={0.042} d={0.048} material={woodMat} castShadow={false} />
          {/* Rail Samping Bawah Dudukan */}
          <BoxStrut from={[sx, 0.385, 0.21]} to={[sx, 0.385, -0.22]} w={0.036} d={0.048} material={woodMat} castShadow={false} />
          {/* Panel Anyaman Rotan Cane Webbing Kiri & Kanan */}
          <mesh geometry={sideRattanGeom} position={[sx, 0, 0]} material={rattanMat} />
        </React.Fragment>
      ))}

      {/* Rail Depan & Belakang Apron Dudukan */}
      <BoxStrut from={[-0.255, 0.385, 0.21]} to={[0.255, 0.385, 0.21]} w={0.044} d={0.042} material={woodMat} castShadow={false} />
      <BoxStrut from={[-0.255, 0.385, -0.21]} to={[0.255, 0.385, -0.21]} w={0.044} d={0.042} material={woodMat} castShadow={false} />

      {/* Top Armrest & Curved Backrest Rail Menerus (TubeGeometry Halus!) */}
      <mesh geometry={armArcGeom} material={woodMat} castShadow receiveShadow />

      {/* Panel Anyaman Rotan Belakang Melengkung */}
      <mesh position={[0, 0.56, -0.02]} rotation={[0, Math.PI, 0]} material={rattanMat}>
        <cylinderGeometry args={[0.252, 0.242, 0.33, 18, 1, true, -Math.PI * 0.38, Math.PI * 0.76]} />
      </mesh>

      {/* Bantal Dudukan Linen-Boucle Krem Tebal & Empuk */}
      <mesh geometry={seatCushionGeom} position={[0, 0.455, 0.025]} material={cushionMat} castShadow receiveShadow />

      {/* Bantal Sandaran Punggung Linen-Boucle Plump Miring Natural */}
      <mesh
        geometry={backPillowGeom}
        position={[0, 0.69, -0.135]}
        rotation={[Math.PI / 2 - 0.22, 0, 0]}
        material={cushionMat}
        receiveShadow
      />
    </group>
  );
}

/**
 * V20 — Teak & Woven Rattan Dining / Lounge Armchair (Sky-VIP Fine-Dining & Balcony):
 * Mempertahankan nama & props `CognacCurvedArmchair` agar 100% drop-in compatible.
 */
export function CognacCurvedArmchair({
  position,
  rotationY = 0,
  leatherColor = "#f5f2eb",
}: {
  position: [number, number, number];
  rotationY?: number;
  leatherColor?: string;
}) {
  // Jika pemanggil lama mengirim warna cokelat gelap, kita arahkan ke krem-linen hangat agar serasi dengan kayu jati & rotan
  const isWarmCream = leatherColor === "#cbbba8" || leatherColor === "#f5f2eb" || leatherColor === "#f3efe6";
  const cushionCol = isWarmCream ? "#f5f2eb" : "#efe8dc";

  return (
    <TeakRattanAestheticChair
      position={position}
      rotationY={rotationY}
      scale={1.0}
      woodTint="#b5804f"
      cushionColor={cushionCol}
    />
  );
}

/**
 * V20 — Compact Teak & Woven Rattan Cafe Dining Chair (Food Hall Indoor & Outdoor Patio):
 * Skala 0.94x sehingga 4 kursi duduk super rapi di meja 1.65m x 0.96m dengan ruang jalan lega.
 */
export function BentwoodBistroChair({
  position,
  rotationY = 0,
  seatColor = "#f4f0e8",
  woodColor = "#b5804f",
}: {
  position: [number, number, number];
  rotationY?: number;
  oakTex?: THREE.CanvasTexture | null;
  seatColor?: string;
  woodColor?: string;
  frameColor?: string;
}) {
  const isDarkLegacy = seatColor === "#334155" || seatColor === "#475569";
  const cushionCol = isDarkLegacy ? "#f4f0e8" : seatColor;

  return (
    <TeakRattanAestheticChair
      position={position}
      rotationY={rotationY}
      scale={0.94}
      woodTint={woodColor}
      cushionColor={cushionCol}
    />
  );
}

/**
 * V20 — LUXURY WALNUT, BRASS & CREAM BOUCLE BAR STOOL (1:1 Referensi Zavid Bar Stool):
 * - 4 kaki walnut meruncing miring + palang kayu berujung kuningan + sepasang batang footrest kuningan diagonal
 * - Ring dudukan walnut tebal + bantal duduk & sandaran lengkung kain boucle krem
 * - Sandaran tangan pipa kuningan melengkung dengan sleeve kayu walnut di bagian grip!
 * Orientasi native: depan menghadap +Z, sandaran di -Z.
 */
function getBarStoolBackGeom(): THREE.BufferGeometry {
  const key = "barstool_back_wide_v20_3";
  const cached = padCache.get(key);
  if (cached) return cached;

  const outerR = 0.48;
  const innerR = 0.415;
  const height = 0.31;
  const bevel = 0.022;
  const arcSpan = Math.PI * 0.275;
  const start = Math.PI / 2 - arcSpan / 2;
  const end = Math.PI / 2 + arcSpan / 2;

  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, start, end, false);
  s.absarc(0, 0, innerR, end, start, true);
  s.closePath();

  const extrudeDepth = Math.max(0.02, height - bevel * 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 22,
  });
  g.translate(0, 0, -extrudeDepth / 2);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, 0.448);
  padCache.set(key, g);
  return g;
}

export function SculptedBarStool({
  position,
  rotationY = 0,
  seatColor,
  color,
  baseColor = "#d8b08c",
  seatHeight = 0.74,
}: {
  position: [number, number, number];
  rotationY?: number;
  seatColor?: string;
  color?: string;
  baseColor?: string;
  seatHeight?: number;
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);
  const sY = seatHeight / 0.74;
  const apronY = seatHeight - 0.048;
  const frontFootY = 0.24 * sY;
  const sideStretcherY = 0.29 * sY;
  const resolvedSeat = seatColor ?? color ?? "#f0ebe1";
  const isDarkTheme = resolvedSeat === "#1f2937" || resolvedSeat === "#1e293b";
  const actualCushionCol = isDarkTheme ? "#262c38" : "#f0ebe1";
  const actualWoodCol = isDarkTheme
    ? "#9c7250"
    : baseColor === "#7a4e2f" || baseColor === "#1e293b"
      ? "#d8b08c"
      : baseColor;

  const apronGeom = useMemo(() => getBeveledPadGeometry(0.45, 0.056, 0.44, 0.14, 0.024), []);
  const cushionGeom = useMemo(() => getBeveledPadGeometry(0.44, 0.095, 0.43, 0.14, 0.04), []);
  const backGeom = useMemo(() => getBarStoolBackGeom(), []);

  const leftBrassArm = useMemo(
    () =>
      getCachedTube(
        "barstool_brass_arm_L_v20_3",
        [
          [-0.205, -0.048, 0.085],
          [-0.228, 0.015, 0.118],
          [-0.232, 0.135, 0.105],
          [-0.232, 0.225, 0.055],
          [-0.224, 0.235, -0.055],
          [-0.185, 0.235, -0.165],
        ],
        0.01,
        24,
      ),
    [],
  );
  const rightBrassArm = useMemo(
    () =>
      getCachedTube(
        "barstool_brass_arm_R_v20_3",
        [
          [0.205, -0.048, 0.085],
          [0.228, 0.015, 0.118],
          [0.232, 0.135, 0.105],
          [0.232, 0.225, 0.055],
          [0.224, 0.235, -0.055],
          [0.185, 0.235, -0.165],
        ],
        0.01,
        24,
      ),
    [],
  );

  const woodMat = useMemo(
    () =>
      getSharedMaterial(
        `walnut_stool_v20_3_${actualWoodCol}`,
        () =>
          new THREE.MeshStandardMaterial({
            map: tex?.walnutMap ?? null,
            color: actualWoodCol,
            roughness: 0.36,
            metalness: 0.05,
          }),
      ),
    [tex, actualWoodCol],
  );
  const brassMat = useMemo(
    () =>
      getSharedMaterial(
        "brushed_brass_v20_3",
        () =>
          new THREE.MeshStandardMaterial({
            color: "#dfb866",
            metalness: 0.88,
            roughness: 0.2,
          }),
      ),
    [],
  );
  const cushionMat = useMemo(
    () =>
      getSharedMaterial(
        `stool_cushion_v20_3_${isDarkTheme ? "dark" : "light"}_${actualCushionCol}`,
        () =>
          new THREE.MeshStandardMaterial({
            map: isDarkTheme ? null : (tex?.linenMap ?? null),
            bumpMap: isDarkTheme ? (tex?.leatherBump ?? null) : (tex?.linenBump ?? null),
            bumpScale: 0.016,
            color: actualCushionCol,
            roughness: isDarkTheme ? 0.48 : 0.89,
          }),
      ),
    [tex, isDarkTheme, actualCushionCol],
  );

  const legs: Array<[[number, number, number], [number, number, number]]> = [
    [[-0.22, 0.0, 0.21], [-0.145, apronY, 0.145]],
    [[0.22, 0.0, 0.21], [0.145, apronY, 0.145]],
    [[-0.22, 0.0, -0.21], [-0.145, apronY, -0.145]],
    [[0.22, 0.0, -0.21], [0.145, apronY, -0.145]],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {legs.map(([bot, top], i) => (
        <TaperedStrut key={`bslg-${i}`} from={bot} to={top} rTop={0.027} rBot={0.0175} material={woodMat} castShadow={false} />
      ))}

      <TaperedStrut from={[-0.226, frontFootY, 0.188]} to={[0.226, frontFootY, 0.188]} rTop={0.019} rBot={0.019} material={woodMat} castShadow={false} />
      <TaperedStrut from={[-0.244, frontFootY, 0.188]} to={[-0.222, frontFootY, 0.188]} rTop={0.0195} rBot={0.0195} material={brassMat} castShadow={false} />
      <TaperedStrut from={[0.222, frontFootY, 0.188]} to={[0.244, frontFootY, 0.188]} rTop={0.0195} rBot={0.0195} material={brassMat} castShadow={false} />
      <TaperedStrut from={[-0.188, sideStretcherY, -0.183]} to={[0.188, sideStretcherY, -0.183]} rTop={0.016} rBot={0.016} material={woodMat} castShadow={false} />
      <TaperedStrut from={[-0.024, frontFootY, 0.184]} to={[-0.024, sideStretcherY, -0.18]} rTop={0.0095} rBot={0.0095} material={brassMat} castShadow={false} />
      <TaperedStrut from={[0.024, frontFootY, 0.184]} to={[0.024, sideStretcherY, -0.18]} rTop={0.0095} rBot={0.0095} material={brassMat} castShadow={false} />

      <mesh geometry={apronGeom} position={[0, apronY, 0]} material={woodMat} receiveShadow />

      <mesh geometry={cushionGeom} position={[0, seatHeight + 0.018, 0.005]} material={cushionMat} castShadow receiveShadow />

      <mesh
        geometry={backGeom}
        position={[0, seatHeight + 0.195, -0.175]}
        rotation={[-0.08, 0, 0]}
        material={cushionMat}
        castShadow
        receiveShadow
      />

      <group position={[0, seatHeight, 0]}>
        <mesh geometry={leftBrassArm} material={brassMat} />
        <mesh geometry={rightBrassArm} material={brassMat} />
        <TaperedStrut from={[-0.231, 0.233, 0.032]} to={[-0.213, 0.235, -0.138]} rTop={0.0165} rBot={0.0165} material={woodMat} castShadow={false} />
        <TaperedStrut from={[0.231, 0.233, 0.032]} to={[0.213, 0.235, -0.138]} rTop={0.0165} rBot={0.0165} material={woodMat} castShadow={false} />
      </group>
    </group>
  );
}

/**
 * V20 NEW — PASTEL BABY HIGH CHAIR (1:1 Referensi IKEA ANTILOP untuk Meja Keluarga Food Hall):
 * - Cangkang kursi bayi biru pastel membulat + sandaran lengkung tinggi
 * - Baki makan depan berbibir antituang (raised rim)
 * - 4 kaki aluminium melebar berujung karet putih + tali pengaman abu-abu gelap
 * Orientasi native: depan (baki) menghadap +Z, sandaran di -Z.
 */
export function BabyHighChair3D({
  position,
  rotationY = 0,
  shellColor = "#bed6eb",
}: {
  position: [number, number, number];
  rotationY?: number;
  shellColor?: string;
}) {
  const seatBucketGeom = useMemo(() => getBeveledPadGeometry(0.35, 0.15, 0.32, 0.11, 0.045), []);
  const backShellGeom = useMemo(() => getCurvedBackShellGeometry(0.18, 0.032, 0.34, Math.PI * 0.94), []);
  const trayBaseGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.024, 0.26, 0.05, 0.01), []);
  const trayRimGeom = useMemo(() => getHollowRoundedFrameGeometry(0.43, 0.27, 0.39, 0.23, 0.038, 0.055, 0.04, 0.008), []);

  const legMat = <meshStandardMaterial color="#b4bcc8" metalness={0.78} roughness={0.26} />;
  const shellMat = <meshStandardMaterial color={shellColor} roughness={0.26} metalness={0.04} />;

  const legs: Array<[[number, number, number], [number, number, number]]> = [
    [[-0.27, 0.01, 0.26], [-0.15, 0.56, 0.13]],
    [[0.27, 0.01, 0.26], [0.15, 0.56, 0.13]],
    [[-0.27, 0.01, -0.25], [-0.15, 0.56, -0.13]],
    [[0.27, 0.01, -0.25], [0.15, 0.56, -0.13]],
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 4 Kaki Aluminium Melebar + Karet Kaki Putih */}
      {legs.map(([bot, top], i) => (
        <React.Fragment key={`bhl-${i}`}>
          <TaperedStrut from={bot} to={top} rTop={0.015} rBot={0.013} radialSegments={10} material={legMat} />
          <mesh position={[bot[0], 0.012, bot[2]]}>
            <cylinderGeometry args={[0.016, 0.017, 0.024, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.55} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Cangkang Dudukan Bucket + Sandaran Tinggi Lengkung */}
      <mesh geometry={seatBucketGeom} position={[0, 0.58, -0.01]} castShadow receiveShadow>
        {shellMat}
      </mesh>
      <mesh geometry={backShellGeom} position={[0, 0.77, -0.03]} rotation={[-0.08, 0, 0]} castShadow>
        {shellMat}
      </mesh>
      {/* Puncak Sandaran Membulat (Arch Crest) */}
      <mesh position={[0, 0.92, -0.195]} scale={[1.05, 0.85, 0.35]} castShadow>
        <sphereGeometry args={[0.145, 14, 10]} />
        {shellMat}
      </mesh>

      {/* Baki Makan Depan + Bibir Raised Spill Rim */}
      <group position={[0, 0.73, 0.21]}>
        <mesh geometry={trayBaseGeom} castShadow receiveShadow>
          {shellMat}
        </mesh>
        <mesh geometry={trayRimGeom} position={[0, 0.012, 0]} castShadow>
          {shellMat}
        </mesh>
      </group>

      {/* Tali Sabuk Pengaman Abu-Abu Gelap Menjuntai Ringan */}
      {[-0.075, 0.085].map((sx, si) => (
        <mesh
          key={`bhstr-${si}`}
          position={[sx, 0.43, si === 0 ? 0.08 : 0.02]}
          rotation={[si === 0 ? 0.08 : -0.06, 0, si === 0 ? 0.05 : -0.04]}
        >
          <boxGeometry args={[0.024, 0.24, 0.006]} />
          <meshStandardMaterial color="#475569" roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Tableware Micro-Props untuk Meja Kafe & Food Hall.
 */
export function CafeTablewareProps({
  position,
  seed = 0,
}: {
  position: [number, number, number];
  seed?: number;
}) {
  const mode = Math.abs(seed) % 3;
  const drinkCol = mode === 0 ? "#b45309" : mode === 1 ? "#15803d" : "#f59e0b";

  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.12, 0.12, 0.07]} />
        <meshStandardMaterial color="#7c5333" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.125, 0]}>
        <boxGeometry args={[0.09, 0.03, 0.03]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.85} />
      </mesh>
      <mesh position={[0.16, 0.045, -0.05]}>
        <cylinderGeometry args={[0.036, 0.03, 0.09, 10]} />
        <meshStandardMaterial color="#e5e0d8" roughness={0.45} />
      </mesh>
      <mesh position={[0.16, 0.11, -0.05]}>
        <dodecahedronGeometry args={[0.048, 0]} />
        <meshStandardMaterial color="#2f6b32" roughness={0.78} />
      </mesh>

      {mode !== 2 && (
        <group position={[-0.36, 0.012, 0.12]} rotation={[0, 0.12, 0]}>
          <mesh>
            <boxGeometry args={[0.4, 0.02, 0.28]} />
            <meshStandardMaterial color="#334155" roughness={0.55} />
          </mesh>
          <mesh position={[-0.08, 0.02, 0]}>
            <cylinderGeometry args={[0.095, 0.08, 0.018, 14]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
          <mesh position={[0.1, 0.065, -0.03]}>
            <cylinderGeometry args={[0.036, 0.03, 0.09, 10]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
        </group>
      )}
      {mode !== 0 && (
        <group position={[0.38, 0.012, -0.14]}>
          <mesh position={[0, 0.065, 0]}>
            <cylinderGeometry args={[0.036, 0.028, 0.13, 10]} />
            <meshStandardMaterial color={drinkCol} transparent opacity={0.76} roughness={0.14} />
          </mesh>
          <mesh position={[0.01, 0.14, 0]} rotation={[0, 0, -0.18]}>
            <cylinderGeometry args={[0.004, 0.004, 0.1, 6]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Fine-Dining Table Centerpiece & Place Settings untuk Sky-VIP Resto.
 */
export function FineDiningPlaceSetting({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  seed?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.16, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.78} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <sphereGeometry args={[0.068, 10, 8]} />
        <meshStandardMaterial color="#fef3c7" emissive="#f59e0b" emissiveIntensity={0.45} roughness={0.3} />
      </mesh>

      {[
        [-0.45, -0.24],
        [0.45, -0.24],
        [-0.45, 0.24],
        [0.45, 0.24],
      ].map(([px, pz], pi) => (
        <group key={`fdp-${pi}`} position={[px, 0, pz]}>
          <mesh position={[0, 0.008, 0]}>
            <cylinderGeometry args={[0.135, 0.125, 0.012, 16]} />
            <meshStandardMaterial color="#d6cfc4" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.019, 0]}>
            <cylinderGeometry args={[0.105, 0.09, 0.014, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.08, 0.014, 0.12]} />
            <meshStandardMaterial color="#78716c" roughness={0.85} />
          </mesh>
          {[-0.165, 0.165].map((cx, ci) => (
            <mesh key={`cut-${ci}`} position={[cx, 0.006, 0]}>
              <boxGeometry args={[0.014, 0.006, 0.17]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
            </mesh>
          ))}
          <group position={[px > 0 ? -0.18 : 0.18, 0, pz > 0 ? -0.11 : 0.11]}>
            <mesh position={[0, 0.005, 0]}>
              <cylinderGeometry args={[0.028, 0.03, 0.008, 10]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.58} roughness={0.08} />
            </mesh>
            <mesh position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.08, 8]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.58} roughness={0.08} />
            </mesh>
            <mesh position={[0, 0.11, 0]}>
              <cylinderGeometry args={[0.032, 0.022, 0.075, 12]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.08} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Meja Kopi Oval Kayu Walnut Organik + Serat Kayu Natural + Brass Ferrules.
 */
export function OvalWalnutCoffeeTable({
  position,
  rotationY = 0,
  rx = 0.72,
  rz = 0.44,
}: {
  position: [number, number, number];
  rotationY?: number;
  rx?: number;
  rz?: number;
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);
  const topGeom = useMemo(() => getOvalTabletopGeometry(rx, rz, 0.048), [rx, rz]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={topGeom} position={[0, 0.43, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={tex?.walnutMap} color="#7a5136" roughness={0.36} />
      </mesh>
      {[
        [-rx * 0.56, -rz * 0.52],
        [rx * 0.56, -rz * 0.52],
        [-rx * 0.56, rz * 0.52],
        [rx * 0.56, rz * 0.52],
      ].map(([lx, lz], i) => (
        <group key={`tl-${i}`} position={[lx, 0.21, lz]} rotation={[0, 0, lx > 0 ? 0.1 : -0.1]}>
          <mesh>
            <cylinderGeometry args={[0.022, 0.014, 0.43, 10]} />
            <meshStandardMaterial map={tex?.walnutMap} color="#633f28" roughness={0.42} />
          </mesh>
          <mesh position={[0, -0.195, 0]}>
            <cylinderGeometry args={[0.015, 0.014, 0.035, 8]} />
            <meshStandardMaterial color="#d4af37" metalness={0.86} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh position={[-rx * 0.24, 0.468, -0.03]}>
        <boxGeometry args={[0.38, 0.024, 0.28]} />
        <meshStandardMaterial color="#2c211a" roughness={0.48} />
      </mesh>
      {[-0.08, 0.08].map((mx, i) => (
        <mesh key={`cup-${i}`} position={[-rx * 0.24 + mx, 0.515, -0.03]}>
          <cylinderGeometry args={[0.038, 0.032, 0.075, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.22} />
        </mesh>
      ))}
      <mesh position={[rx * 0.28, 0.464, 0.04]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.24, 0.018, 0.31]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Kursi Operator / Broadcast Ergonomis Beroda 5 + Leather Grain Bump + Chrome Accent.
 */
const operatorChairCache: {
  outerBack?: THREE.BufferGeometry;
  innerBack?: THREE.BufferGeometry;
  headrest?: THREE.BufferGeometry;
  spineTube?: THREE.BufferGeometry;
  headStem?: THREE.BufferGeometry;
  leftArmTube?: THREE.BufferGeometry;
  rightArmTube?: THREE.BufferGeometry;
} = {};

function makeOperatorBackArcGeom(
  outerR: number,
  innerR: number,
  height: number,
  arcSpan: number,
  bevel: number,
  shiftZ: number,
): THREE.BufferGeometry {
  // Busur berpusat di -PI/2 -> setelah rotateX(-PI/2) punggung berada di +Z dan cekungan menghadap -Z (ke meja)
  const start = -Math.PI / 2 - arcSpan / 2;
  const end = -Math.PI / 2 + arcSpan / 2;
  const s = new THREE.Shape();
  s.absarc(0, 0, outerR, start, end, false);
  s.absarc(0, 0, innerR, end, start, true);
  s.closePath();

  const extrudeDepth = Math.max(0.02, height - bevel * 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 20,
  });
  g.translate(0, 0, -extrudeDepth / 2);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, shiftZ);
  return g;
}

function getOperatorChairGeoms() {
  if (!operatorChairCache.outerBack) {
    // Pusat lingkaran & shiftZ identik -> bantalan dalam 100% di dalam cangkang luar (0% tembus!)
    const backShiftZ = -0.4;
    operatorChairCache.outerBack = makeOperatorBackArcGeom(
      0.422,
      0.4,
      0.52,
      Math.PI * 0.36,
      0.008,
      backShiftZ,
    );
    operatorChairCache.innerBack = makeOperatorBackArcGeom(
      0.398,
      0.37,
      0.46,
      Math.PI * 0.32,
      0.01,
      backShiftZ,
    );
    operatorChairCache.headrest = makeOperatorBackArcGeom(
      0.31,
      0.265,
      0.135,
      Math.PI * 0.28,
      0.014,
      -0.295,
    );
    // L-Bracket penyambung mulus dari bawah dudukan ke tulang punggung sandaran
    operatorChairCache.spineTube = createTubeFromPoints(
      [
        [0, 0.41, 0.04],
        [0, 0.41, 0.19],
        [0, 0.46, 0.235],
        [0, 0.62, 0.255],
      ],
      0.02,
      16,
    );
    // Tangkai leher headrest menyatu langsung dari punggung atas ke headrest (0% melayang!)
    operatorChairCache.headStem = createTubeFromPoints(
      [
        [0, 0.18, 0.032],
        [0, 0.275, 0.034],
        [0, 0.34, 0.012],
      ],
      0.014,
      12,
    );
    operatorChairCache.leftArmTube = createTubeFromPoints(
      [
        [-0.17, 0.42, 0.0],
        [-0.255, 0.45, 0.0],
        [-0.26, 0.635, 0.0],
      ],
      0.015,
      14,
    );
    operatorChairCache.rightArmTube = createTubeFromPoints(
      [
        [0.17, 0.42, 0.0],
        [0.255, 0.45, 0.0],
        [0.26, 0.635, 0.0],
      ],
      0.015,
      14,
    );
  }
  return operatorChairCache;
}

/**
 * V20.2 — Kursi Operator / Broadcast Ergonomis (Zero-Clipping Concentric Backrest + Attached Headrest):
 * Orientasi native: menghadap -Z (meja konsol), sandaran rebah natural ke +Z.
 */
export function SwivelOperatorChair({
  position,
  rotationY = 0,
  accentColor = "#1f2937",
}: {
  position: [number, number, number];
  rotationY?: number;
  accentColor?: string;
}) {
  const tex = useMemo(() => getFurnitureTextures(), []);
  const g = useMemo(() => getOperatorChairGeoms(), []);
  const seatPanGeom = useMemo(() => getBeveledPadGeometry(0.48, 0.03, 0.46, 0.1, 0.01), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.47, 0.078, 0.45, 0.11, 0.028), []);
  const armPadGeom = useMemo(() => getBeveledPadGeometry(0.06, 0.026, 0.26, 0.022, 0.009), []);

  const metalMat = <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.24} />;
  const chromeMat = <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.18} />;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Hub Tengah + Silinder Gas Pneumatik */}
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.044, 0.048, 0.065, 12]} />
        {metalMat}
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.025, 0.03, 0.3, 12]} />
        {chromeMat}
      </mesh>

      {/* 5 Kaki Bintang Miring + 5 Roda Caster */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const a = (idx / 5) * Math.PI * 2;
        const rx = Math.sin(a) * 0.285;
        const rz = Math.cos(a) * 0.285;
        return (
          <React.Fragment key={`oleg-${idx}`}>
            <TaperedStrut
              from={[0, 0.105, 0]}
              to={[rx, 0.068, rz]}
              rTop={0.02}
              rBot={0.015}
              radialSegments={8}
              material={metalMat}
            />
            <mesh position={[rx, 0.048, rz]}>
              <cylinderGeometry args={[0.012, 0.012, 0.034, 8]} />
              {chromeMat}
            </mesh>
            <mesh position={[rx, 0.026, rz]} rotation={[0, a, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.034, 10]} />
              <meshStandardMaterial color="#0f172a" roughness={0.72} />
            </mesh>
          </React.Fragment>
        );
      })}

      {/* Mekanisme Tilt Bawah Dudukan + L-Bracket Spine & Armrests */}
      <mesh position={[0, 0.412, 0.0]}>
        <boxGeometry args={[0.24, 0.052, 0.25]} />
        <meshStandardMaterial color="#181d26" metalness={0.62} roughness={0.34} />
      </mesh>
      <mesh geometry={g.spineTube} castShadow>
        {metalMat}
      </mesh>
      <mesh geometry={g.leftArmTube} castShadow>
        {metalMat}
      </mesh>
      <mesh geometry={g.rightArmTube} castShadow>
        {metalMat}
      </mesh>
      {[-0.26, 0.26].map((xa, i) => (
        <mesh key={`oa-${i}`} geometry={armPadGeom} position={[xa, 0.648, -0.02]} castShadow>
          <meshStandardMaterial bumpMap={tex?.leatherBump} bumpScale={0.008} color="#151922" roughness={0.44} />
        </mesh>
      ))}

      {/* Cangkang Bawah + Bantalan Duduk Ergonomis */}
      <mesh geometry={seatPanGeom} position={[0, 0.442, -0.005]} castShadow>
        <meshStandardMaterial color="#141820" roughness={0.36} metalness={0.18} />
      </mesh>
      <mesh geometry={seatGeom} position={[0, 0.482, -0.01]} castShadow receiveShadow>
        <meshStandardMaterial bumpMap={tex?.leatherBump} bumpScale={0.009} color={accentColor} roughness={0.48} />
      </mesh>

      {/* Sandaran Konsentris di Belakang Dudukan (+Z) Rebah Natural (+0.13 rad) + Headrest Menyatu */}
      <group position={[0, 0.81, 0.22]} rotation={[0.13, 0, 0]}>
        <mesh geometry={g.outerBack} castShadow receiveShadow>
          <meshStandardMaterial color="#141820" roughness={0.34} metalness={0.18} />
        </mesh>
        <mesh geometry={g.innerBack} castShadow receiveShadow>
          <meshStandardMaterial bumpMap={tex?.leatherBump} bumpScale={0.01} color="#1e2532" roughness={0.54} />
        </mesh>
        {/* Spine Rib Belakang Flush */}
        <mesh position={[0, -0.04, 0.032]} castShadow>
          <boxGeometry args={[0.072, 0.42, 0.024]} />
          <meshStandardMaterial color="#273142" metalness={0.62} roughness={0.3} />
        </mesh>
        {/* Tangkai & Headrest Menyatu Langsung */}
        <mesh geometry={g.headStem} castShadow>
          {chromeMat}
        </mesh>
        <mesh geometry={g.headrest} position={[0, 0.345, -0.004]} castShadow>
          <meshStandardMaterial bumpMap={tex?.leatherBump} bumpScale={0.008} color={accentColor} roughness={0.46} />
        </mesh>
      </group>
    </group>
  );
}

export function PottedMonsteraPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.17, 0.44, 16]} />
        <meshStandardMaterial color="#8c8378" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.21, 0.21, 0.04, 14]} />
        <meshStandardMaterial color="#2b2119" roughness={0.95} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
        const ang = (i / 9) * Math.PI * 2;
        const tier = i % 3;
        const r = 0.14 + tier * 0.08;
        const h = 0.64 + tier * 0.22;
        return (
          <group key={`leaf-${i}`}>
            <mesh
              position={[Math.cos(ang) * (r * 0.45), h * 0.62, Math.sin(ang) * (r * 0.45)]}
              rotation={[Math.sin(ang) * 0.28, 0, -Math.cos(ang) * 0.28]}
            >
              <cylinderGeometry args={[0.01, 0.014, h * 0.68, 6]} />
              <meshStandardMaterial color="#244a34" roughness={0.7} />
            </mesh>
            <mesh
              position={[Math.cos(ang) * r, h, Math.sin(ang) * r]}
              rotation={[0.38, ang, 0.22]}
              scale={[1.25, 0.18, 0.92]}
              castShadow
            >
              <sphereGeometry args={[0.19, 10, 8]} />
              <meshStandardMaterial color={i % 2 === 0 ? "#2d5e41" : "#3a7552"} roughness={0.62} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function IlluminatedGlassFridge({
  position,
  rotationY = 0,
  height = 1.88,
}: {
  position: [number, number, number];
  rotationY?: number;
  height?: number;
}) {
  const scaleY = height / 1.88;
  const bottleColors = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#3b82f6"];

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[1, scaleY, 1]}>
      <mesh position={[0, 0.94, -0.17]} castShadow>
        <boxGeometry args={[0.86, 1.88, 0.38]} />
        <meshStandardMaterial color="#111827" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[-0.4, 0.94, 0]}>
        <boxGeometry args={[0.06, 1.88, 0.72]} />
        <meshStandardMaterial color="#111827" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0.4, 0.94, 0]}>
        <boxGeometry args={[0.06, 1.88, 0.72]} />
        <meshStandardMaterial color="#111827" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.81, 0]}>
        <boxGeometry args={[0.86, 0.14, 0.72]} />
        <meshStandardMaterial color="#111827" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.86, 0.28, 0.72]} />
        <meshStandardMaterial color="#111827" metalness={0.62} roughness={0.32} />
      </mesh>
      <mesh position={[0, 1.02, 0.03]}>
        <planeGeometry args={[0.74, 1.48]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>
      {[0.44, 0.8, 1.16, 1.5].map((sy, si) => (
        <group key={`fshelf-${si}`}>
          <mesh position={[0, sy, 0.18]}>
            <boxGeometry args={[0.74, 0.02, 0.32]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.3} />
          </mesh>
          {[-2, -1, 0, 1, 2].map((b) => (
            <mesh key={`fb-${si}-${b}`} position={[b * 0.13, sy + 0.12, 0.22]}>
              <cylinderGeometry args={[0.034, 0.036, 0.22, 8]} />
              <meshStandardMaterial
                color={bottleColors[(si + b + 5) % bottleColors.length]}
                roughness={0.24}
              />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 1.02, 0.355]}>
        <boxGeometry args={[0.76, 1.48, 0.025]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.22}
          roughness={0.06}
          metalness={0.25}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.35, 1.06, 0.39]}>
        <cylinderGeometry args={[0.012, 0.012, 0.55, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.18} />
      </mesh>
    </group>
  );
}
