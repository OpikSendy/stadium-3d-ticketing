"use client";

import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  createTubeFromPoints,
  getBeveledPadGeometry,
  getFurnitureTextures,
} from "../OrganicFurnitureGeometry";

export interface InstancedChairSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale?: number;
  woodTint?: string;
  cushionColor?: string;
}

export interface InstancedBarStoolSpec {
  x: number;
  y: number;
  z: number;
  rotY: number;
  seatHeight?: number;
  seatColor?: string;
  baseColor?: string;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const _pMat = new THREE.Matrix4();
const _lMat = new THREE.Matrix4();
const _fMat = new THREE.Matrix4();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _scl = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _col = new THREE.Color();

function setLocalPart(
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
  _vA.set(lx, ly, lz);
  _euler.set(rx, ry, rz);
  _quat.setFromEuler(_euler);
  _scl.set(sx, sy, sz);
  _lMat.compose(_vA, _quat, _scl);
  _fMat.multiplyMatrices(parentMat, _lMat);
  mesh.setMatrixAt(idx, _fMat);
}

function setStrutPart(
  mesh: THREE.InstancedMesh | null,
  idx: number,
  parentMat: THREE.Matrix4,
  from: [number, number, number],
  to: [number, number, number],
  sx: number,
  sz: number,
) {
  if (!mesh) return;
  _vA.set(from[0], from[1], from[2]);
  _vB.set(to[0], to[1], to[2]);
  _dir.subVectors(_vB, _vA);
  const len = _dir.length();
  _mid.addVectors(_vA, _vB).multiplyScalar(0.5);
  _quat.setFromUnitVectors(UP_AXIS, _dir.normalize());
  _scl.set(sx, len, sz);
  _lMat.compose(_mid, _quat, _scl);
  _fMat.multiplyMatrices(parentMat, _lMat);
  mesh.setMatrixAt(idx, _fMat);
}

// ==================== SHARED INSTANCED GEOMETRY CACHE ====================
/**
 * Sandaran bar stool lebar melengkung lembut rata di tepi belakang dudukan (tanpa g.center()!).
 * Pivot lokal tepat di pusat sandaran, sehingga saat dipasang di z = -0.175 permukaan belakangnya
 * rata presisi dengan tepi belakang bantal & ring walnut (0% celah belakang, 0% memakan ruang duduk).
 */
function makeBarStoolBackGeom(): THREE.BufferGeometry {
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
  return g;
}

const instGeomCache: {
  teakArmArc?: THREE.BufferGeometry;
  teakSideRattan?: THREE.BufferGeometry;
  teakBackRattan?: THREE.BufferGeometry;
  stoolBack?: THREE.BufferGeometry;
  brassArmL?: THREE.BufferGeometry;
  brassArmR?: THREE.BufferGeometry;
  taperedLeg?: THREE.BufferGeometry;
  unitCyl?: THREE.BufferGeometry;
  unitBox?: THREE.BufferGeometry;
} = {};

function getInstancedChairGeoms() {
  if (!instGeomCache.unitBox) {
    instGeomCache.unitBox = new THREE.BoxGeometry(1, 1, 1);
    instGeomCache.unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    instGeomCache.taperedLeg = new THREE.CylinderGeometry(0.027, 0.0175, 1, 12);
    instGeomCache.stoolBack = makeBarStoolBackGeom();

    instGeomCache.teakArmArc = createTubeFromPoints(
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
      30,
    );

    const s = new THREE.Shape();
    s.moveTo(-0.18, 0.39);
    s.lineTo(0.21, 0.39);
    s.lineTo(0.21, 0.615);
    s.lineTo(-0.19, 0.705);
    s.closePath();
    const sideG = new THREE.ShapeGeometry(s);
    sideG.rotateY(-Math.PI / 2);
    instGeomCache.teakSideRattan = sideG;

    instGeomCache.teakBackRattan = new THREE.CylinderGeometry(
      0.252,
      0.242,
      0.33,
      16,
      1,
      true,
      -Math.PI * 0.38,
      Math.PI * 0.76,
    );

    instGeomCache.brassArmL = createTubeFromPoints(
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
    );
    instGeomCache.brassArmR = createTubeFromPoints(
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
    );
  }
  return instGeomCache;
}

/**
 * V21 GPU-Instanced Teak & Rattan Chairs (6 Draw Calls untuk jumlah kursi berapa pun!).
 */
export function InstancedTeakRattanChairs({ chairs }: { chairs: InstancedChairSpec[] }) {
  const n = chairs.length;
  const tex = useMemo(() => getFurnitureTextures(), []);
  const g = useMemo(() => getInstancedChairGeoms(), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.47, 0.125, 0.47, 0.1, 0.05), []);
  const pillowGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.135, 0.38, 0.1, 0.056), []);

  const woodStrutRef = useRef<THREE.InstancedMesh>(null); // 8 struts per chair
  const armArcRef = useRef<THREE.InstancedMesh>(null);
  const sideRattanRef = useRef<THREE.InstancedMesh>(null); // 2 panels per chair
  const backRattanRef = useRef<THREE.InstancedMesh>(null);
  const seatRef = useRef<THREE.InstancedMesh>(null);
  const pillowRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (n === 0) return;

    chairs.forEach((c, i) => {
      const sc = c.scale ?? 1;
      _vA.set(c.x, c.y, c.z);
      _euler.set(0, c.rotY, 0);
      _quat.setFromEuler(_euler);
      _scl.set(sc, sc, sc);
      _pMat.compose(_vA, _quat, _scl);

      const woodCol = _col.set(c.woodTint ?? "#b5804f");
      const base = i * 8;
      // 2 Kaki Depan, 2 Kaki Belakang Miring, 2 Rail Samping, 2 Apron Depan/Belakang
      setStrutPart(woodStrutRef.current, base + 0, _pMat, [-0.255, 0.0, 0.22], [-0.255, 0.632, 0.22], 0.042, 0.044);
      setStrutPart(woodStrutRef.current, base + 1, _pMat, [0.255, 0.0, 0.22], [0.255, 0.632, 0.22], 0.042, 0.044);
      setStrutPart(woodStrutRef.current, base + 2, _pMat, [-0.255, 0.0, -0.32], [-0.255, 0.71, -0.18], 0.042, 0.048);
      setStrutPart(woodStrutRef.current, base + 3, _pMat, [0.255, 0.0, -0.32], [0.255, 0.71, -0.18], 0.042, 0.048);
      setStrutPart(woodStrutRef.current, base + 4, _pMat, [-0.255, 0.385, 0.21], [-0.255, 0.385, -0.22], 0.036, 0.048);
      setStrutPart(woodStrutRef.current, base + 5, _pMat, [0.255, 0.385, 0.21], [0.255, 0.385, -0.22], 0.036, 0.048);
      setStrutPart(woodStrutRef.current, base + 6, _pMat, [-0.255, 0.385, 0.21], [0.255, 0.385, 0.21], 0.044, 0.042);
      setStrutPart(woodStrutRef.current, base + 7, _pMat, [-0.255, 0.385, -0.21], [0.255, 0.385, -0.21], 0.044, 0.042);
      for (let k = 0; k < 8; k++) woodStrutRef.current?.setColorAt(base + k, woodCol);

      setLocalPart(armArcRef.current, i, _pMat, 0, 0, 0);
      armArcRef.current?.setColorAt(i, woodCol);

      setLocalPart(sideRattanRef.current, i * 2, _pMat, -0.255, 0, 0);
      setLocalPart(sideRattanRef.current, i * 2 + 1, _pMat, 0.255, 0, 0);
      setLocalPart(backRattanRef.current, i, _pMat, 0, 0.56, -0.02, 1, 1, 1, 0, Math.PI, 0);

      const cushCol = _col.set(c.cushionColor ?? "#f5f2eb");
      setLocalPart(seatRef.current, i, _pMat, 0, 0.455, 0.025);
      seatRef.current?.setColorAt(i, cushCol);

      setLocalPart(pillowRef.current, i, _pMat, 0, 0.69, -0.135, 1, 1, 1, Math.PI / 2 - 0.22, 0, 0);
      pillowRef.current?.setColorAt(i, cushCol);
    });

    [
      woodStrutRef.current,
      armArcRef.current,
      sideRattanRef.current,
      backRattanRef.current,
      seatRef.current,
      pillowRef.current,
    ].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [chairs, n]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={woodStrutRef} args={[g.unitBox, undefined, n * 8]} receiveShadow frustumCulled={false}>
        <meshStandardMaterial map={tex?.teakMap} color="#ffffff" roughness={0.44} metalness={0.04} />
      </instancedMesh>
      <instancedMesh ref={armArcRef} args={[g.teakArmArc, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial map={tex?.teakMap} color="#ffffff" roughness={0.44} metalness={0.04} />
      </instancedMesh>
      <instancedMesh ref={sideRattanRef} args={[g.teakSideRattan, undefined, n * 2]} frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.rattanMap}
          transparent
          alphaTest={0.22}
          roughness={0.72}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={backRattanRef} args={[g.teakBackRattan, undefined, n]} frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.rattanMap}
          transparent
          alphaTest={0.22}
          roughness={0.72}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={seatRef} args={[seatGeom, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.016}
          color="#ffffff"
          roughness={0.88}
        />
      </instancedMesh>
      <instancedMesh ref={pillowRef} args={[pillowGeom, undefined, n]} receiveShadow frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.016}
          color="#ffffff"
          roughness={0.9}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * V20.3 GPU-Instanced Walnut, Brass & Cream Boucle Bar Stools (Proporsi Akurat + 8 Draw Calls):
 */
export function InstancedWalnutBarStools({ stools }: { stools: InstancedBarStoolSpec[] }) {
  const n = stools.length;
  const tex = useMemo(() => getFurnitureTextures(), []);
  const g = useMemo(() => getInstancedChairGeoms(), []);
  const apronGeom = useMemo(() => getBeveledPadGeometry(0.45, 0.056, 0.44, 0.14, 0.024), []);
  const cushionGeom = useMemo(() => getBeveledPadGeometry(0.44, 0.095, 0.43, 0.14, 0.04), []);

  const legRef = useRef<THREE.InstancedMesh>(null);
  const woodCylRef = useRef<THREE.InstancedMesh>(null);
  const apronRef = useRef<THREE.InstancedMesh>(null);
  const brassCylRef = useRef<THREE.InstancedMesh>(null);
  const brassArmLRef = useRef<THREE.InstancedMesh>(null);
  const brassArmRRef = useRef<THREE.InstancedMesh>(null);
  const cushionRef = useRef<THREE.InstancedMesh>(null);
  const backRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (n === 0) return;

    stools.forEach((st, i) => {
      const seatH = st.seatHeight ?? 0.74;
      const sY = seatH / 0.74;
      const apronY = seatH - 0.048;
      const frontFootY = 0.24 * sY;
      const sideStretcherY = 0.29 * sY;

      _vA.set(st.x, st.y, st.z);
      _euler.set(0, st.rotY, 0);
      _quat.setFromEuler(_euler);
      _scl.set(1, 1, 1);
      _pMat.compose(_vA, _quat, _scl);

      // Tint terang di atas walnutMap agar serat kayu walnut hangat keluar natural (tidak menghitam)
      const isDefaultWalnut = !st.baseColor || st.baseColor === "#7a4e2f" || st.baseColor === "#1e293b";
      const woodCol = _col.set(isDefaultWalnut ? "#d8b08c" : st.baseColor!);

      const legs: Array<[[number, number, number], [number, number, number]]> = [
        [[-0.22, 0.0, 0.21], [-0.145, apronY, 0.145]],
        [[0.22, 0.0, 0.21], [0.145, apronY, 0.145]],
        [[-0.22, 0.0, -0.21], [-0.145, apronY, -0.145]],
        [[0.22, 0.0, -0.21], [0.145, apronY, -0.145]],
      ];
      legs.forEach(([bot, top], li) => {
        setStrutPart(legRef.current, i * 4 + li, _pMat, bot, top, 1, 1);
        legRef.current?.setColorAt(i * 4 + li, woodCol);
      });

      // Palang Footrest Depan, Stretcher Belakang & 2 Sleeve Kayu Armrest Koaksial
      setStrutPart(woodCylRef.current, i * 4 + 0, _pMat, [-0.226, frontFootY, 0.188], [0.226, frontFootY, 0.188], 0.019, 0.019);
      setStrutPart(woodCylRef.current, i * 4 + 1, _pMat, [-0.188, sideStretcherY, -0.183], [0.188, sideStretcherY, -0.183], 0.016, 0.016);
      setStrutPart(woodCylRef.current, i * 4 + 2, _pMat, [-0.231, seatH + 0.233, 0.032], [-0.213, seatH + 0.235, -0.138], 0.0165, 0.0165);
      setStrutPart(woodCylRef.current, i * 4 + 3, _pMat, [0.231, seatH + 0.233, 0.032], [0.213, seatH + 0.235, -0.138], 0.0165, 0.0165);
      for (let k = 0; k < 4; k++) woodCylRef.current?.setColorAt(i * 4 + k, woodCol);

      setLocalPart(apronRef.current, i, _pMat, 0, apronY, 0);
      apronRef.current?.setColorAt(i, woodCol);

      // Tutup Ujung Kuningan Footrest + 2 Batang Kuningan Sejajar Tengah
      setStrutPart(brassCylRef.current, i * 4 + 0, _pMat, [-0.244, frontFootY, 0.188], [-0.222, frontFootY, 0.188], 0.0195, 0.0195);
      setStrutPart(brassCylRef.current, i * 4 + 1, _pMat, [0.222, frontFootY, 0.188], [0.244, frontFootY, 0.188], 0.0195, 0.0195);
      setStrutPart(brassCylRef.current, i * 4 + 2, _pMat, [-0.024, frontFootY, 0.184], [-0.024, sideStretcherY, -0.18], 0.0095, 0.0095);
      setStrutPart(brassCylRef.current, i * 4 + 3, _pMat, [0.024, frontFootY, 0.184], [0.024, sideStretcherY, -0.18], 0.0095, 0.0095);

      setLocalPart(brassArmLRef.current, i, _pMat, 0, seatH, 0);
      setLocalPart(brassArmRRef.current, i, _pMat, 0, seatH, 0);

      // Bantal Duduk & Sandaran Lebar Rata Tepi Belakang (0% celah!)
      const cushCol = _col.set(st.seatColor ?? "#f0ebe1");
      setLocalPart(cushionRef.current, i, _pMat, 0, seatH + 0.018, 0.005);
      cushionRef.current?.setColorAt(i, cushCol);

      setLocalPart(backRef.current, i, _pMat, 0, seatH + 0.195, -0.175, 1, 1, 1, -0.08, 0, 0);
      backRef.current?.setColorAt(i, cushCol);
    });

    [
      legRef.current,
      woodCylRef.current,
      apronRef.current,
      brassCylRef.current,
      brassArmLRef.current,
      brassArmRRef.current,
      cushionRef.current,
      backRef.current,
    ].forEach((m) => {
      if (!m) return;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [stools, n]);

  if (n === 0) return null;

  return (
    <group>
      <instancedMesh ref={legRef} args={[g.taperedLeg, undefined, n * 4]} receiveShadow frustumCulled={false}>
        <meshStandardMaterial map={tex?.walnutMap} color="#ffffff" roughness={0.36} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={woodCylRef} args={[g.unitCyl, undefined, n * 4]} frustumCulled={false}>
        <meshStandardMaterial map={tex?.walnutMap} color="#ffffff" roughness={0.36} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={apronRef} args={[apronGeom, undefined, n]} receiveShadow frustumCulled={false}>
        <meshStandardMaterial map={tex?.walnutMap} color="#ffffff" roughness={0.36} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={brassCylRef} args={[g.unitCyl, undefined, n * 4]} frustumCulled={false}>
        <meshStandardMaterial color="#dfb866" metalness={0.88} roughness={0.2} />
      </instancedMesh>
      <instancedMesh ref={brassArmLRef} args={[g.brassArmL, undefined, n]} frustumCulled={false}>
        <meshStandardMaterial color="#dfb866" metalness={0.88} roughness={0.2} />
      </instancedMesh>
      <instancedMesh ref={brassArmRRef} args={[g.brassArmR, undefined, n]} frustumCulled={false}>
        <meshStandardMaterial color="#dfb866" metalness={0.88} roughness={0.2} />
      </instancedMesh>
      <instancedMesh ref={cushionRef} args={[cushionGeom, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.016}
          color="#ffffff"
          roughness={0.88}
        />
      </instancedMesh>
      <instancedMesh ref={backRef} args={[g.stoolBack, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial
          map={tex?.linenMap}
          bumpMap={tex?.linenBump}
          bumpScale={0.016}
          color="#ffffff"
          roughness={0.9}
        />
      </instancedMesh>
    </group>
  );
}
