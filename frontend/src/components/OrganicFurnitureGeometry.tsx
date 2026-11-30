"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Pustaka Geometri & Komponen Furnitur Organik Non-Boxy v7 (Shared Geometry Cache -> 60 FPS):
 * Seluruh sofa bergaya IKEA, armchair kulit melengkung, meja oval, kursi taktik/broadcast/operator,
 * tong sampah arsitektural dual-stream, kulkas kaca menyala, & tanaman monstera dibangun dari
 * ExtrudeGeometry ber-bevel halus, TubeGeometry, dan kurva organik — NOL kotak kaku!
 */

const padCache = new Map<string, THREE.BufferGeometry>();

/**
 * Bantal / dudukan / sandaran organik membulat dengan bevel empuk (ExtrudeGeometry).
 */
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

/**
 * Cangkang sandaran punggung melengkung ergonomis (U-Curve Extrude) untuk Armchair & Kursi Taktik/Broadcast.
 * Orientasi native v8: sandaran punggung di `-Z` (belakang) dan bukaan duduk menghadap `+Z` (depan),
 * selaras dengan seluruh sofa & kursi lain agar tidak pernah terbalik!
 */
export function getCurvedBackShellGeometry(
  radius = 0.34,
  thickness = 0.055,
  height = 0.48,
  arcSpan = Math.PI * 0.92,
): THREE.BufferGeometry {
  const key = `shell_v8_${radius.toFixed(3)}_${thickness.toFixed(3)}_${height.toFixed(3)}_${arcSpan.toFixed(2)}`;
  const cached = padCache.get(key);
  if (cached) return cached;

  // Pusat busur di +PI/2 pada Shape 2D (y = +R) -> setelah rotateX(-PI/2) menjadi z = -R (belakang) & terbuka ke +Z (depan)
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

/**
 * Bingkai persegi membulat berongga (ExtrudeGeometry + Path hole) untuk bodi & bibir bullnose Bak Mandi Hydrotherapy.
 */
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

/**
 * Geometri kursi santai spa berkontur gelombang ergonomis (Bezier Wave Chaise Longue) untuk Zona Cool-Down.
 */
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

/**
 * Permukaan meja oval organik ber-bevel halus untuk Coffee Table VIP & Break Table Security.
 */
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

/**
 * Meja konsol lengkung arsitektural (untuk Broadcast Commentator Booth & Security CCTV Operator Console).
 */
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

/**
 * Pipa lengkung fleksibel (TubeGeometry) untuk selang handheld shower, arc lamp, & stainless U-rail Cold Plunge.
 */
export function createTubeFromPoints(
  points: Array<[number, number, number]>,
  radius = 0.016,
  tubularSegments = 20,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, 10, false);
}

/**
 * 1 Unit Tong Sampah Stadion Modern Dual-Stream (Organik Hijau + Daur Ulang Biru)
 * Tubuh brushed stainless membulat + tutup hooded melengkung modern + lubang buang ganda.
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
      {/* Plinth dasar karet hitam anti-selip */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.8, 0.06, 0.4]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} />
      </mesh>
      {/* Bodi utama brushed stainless + panel samping matte charcoal */}
      <mesh geometry={bodyGeom} position={[0, 0.48, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#94a3b8" metalness={0.68} roughness={0.32} />
      </mesh>
      {/* Hood tutup melengkung atas */}
      <mesh geometry={hoodGeom} position={[0, 0.96, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.38} />
      </mesh>
      {/* 2 Lubang Slot Pembuangan (Kiri: Organik Hijau, Kanan: Daur Ulang Biru) */}
      <mesh position={[-0.2, 0.96, 0.215]}>
        <boxGeometry args={[0.28, 0.11, 0.04]} />
        <meshStandardMaterial color="#090d14" roughness={0.9} />
      </mesh>
      <mesh position={[0.2, 0.96, 0.215]}>
        <boxGeometry args={[0.28, 0.11, 0.04]} />
        <meshStandardMaterial color="#090d14" roughness={0.9} />
      </mesh>
      {/* Strip Aksen Kode Warna Atas */}
      <mesh position={[-0.2, 1.045, 0.12]}>
        <boxGeometry args={[0.3, 0.025, 0.14]} />
        <meshStandardMaterial color="#10b981" roughness={0.35} />
      </mesh>
      <mesh position={[0.2, 1.045, 0.12]}>
        <boxGeometry args={[0.3, 0.025, 0.14]} />
        <meshStandardMaterial color="#2563eb" roughness={0.35} />
      </mesh>
      {/* Panel Stiker Depan Organik & Daur Ulang */}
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
 * Sofa Organik 2-Seater bergaya IKEA SÖDERHAMN / STOCKHOLM (bantal bevel empuk, kaki kayu miring, throw pillows).
 */
export function OrganicIkeaSofa2Seater({
  position,
  rotationY = 0,
  fabricColor = "#d8d0c4",
  pillowColors = ["#475569", "#6b7f72"],
}: {
  position: [number, number, number];
  rotationY?: number;
  fabricColor?: string;
  pillowColors?: [string, string];
}) {
  const plinthGeom = useMemo(() => getBeveledPadGeometry(2.14, 0.075, 0.94, 0.11, 0.024), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.94, 0.21, 0.82, 0.12, 0.062), []);
  const backGeom = useMemo(() => getBeveledPadGeometry(0.9, 0.19, 0.48, 0.12, 0.058), []);
  const armGeom = useMemo(() => getBeveledPadGeometry(0.2, 0.42, 0.86, 0.08, 0.045), []);
  const pillowGeom = useMemo(() => getBeveledPadGeometry(0.36, 0.11, 0.36, 0.08, 0.04), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Plinth Kayu Oak Tipis + 4 Kaki Kerucut Miring */}
      <mesh geometry={plinthGeom} position={[0, 0.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b68b5d" roughness={0.54} />
      </mesh>
      {[
        [-0.86, -0.34],
        [0.86, -0.34],
        [-0.86, 0.34],
        [0.86, 0.34],
      ].map(([lx, lz], i) => (
        <mesh
          key={`leg-${i}`}
          position={[lx, 0.1, lz]}
          rotation={[lz > 0 ? 0.12 : -0.12, 0, lx > 0 ? 0.14 : -0.14]}
        >
          <cylinderGeometry args={[0.025, 0.015, 0.21, 10]} />
          <meshStandardMaterial color="#a07448" roughness={0.55} />
        </mesh>
      ))}
      {/* 2 Bantal Dudukan + 2 Sandaran Punggung Miring Empuk */}
      {[-0.48, 0.48].map((xc, i) => (
        <React.Fragment key={`cush-${i}`}>
          <mesh geometry={seatGeom} position={[xc, 0.34, 0.03]} castShadow receiveShadow>
            <meshStandardMaterial color={fabricColor} roughness={0.88} />
          </mesh>
          <mesh
            geometry={backGeom}
            position={[xc, 0.67, -0.32]}
            rotation={[Math.PI / 2 - 0.18, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color={fabricColor} roughness={0.9} />
          </mesh>
        </React.Fragment>
      ))}
      {/* 2 Sandaran Lengan Empuk */}
      {[-1.0, 1.0].map((xa, i) => (
        <mesh key={`arm-${i}`} geometry={armGeom} position={[xa, 0.45, 0]} castShadow>
          <meshStandardMaterial color={fabricColor} roughness={0.9} />
        </mesh>
      ))}
      {/* 2 Bantal Lempar Natural Miring */}
      <mesh
        geometry={pillowGeom}
        position={[-0.68, 0.58, -0.14]}
        rotation={[Math.PI / 2 - 0.32, 0.24, 0.12]}
      >
        <meshStandardMaterial color={pillowColors[0]} roughness={0.86} />
      </mesh>
      <mesh
        geometry={pillowGeom}
        position={[0.68, 0.58, -0.14]}
        rotation={[Math.PI / 2 - 0.28, -0.22, -0.1]}
      >
        <meshStandardMaterial color={pillowColors[1]} roughness={0.86} />
      </mesh>
    </group>
  );
}

/**
 * Sofa Modular L-Shape Organik IKEA-Style (Chaise Longue + 2-Seater) untuk VIP Hospitality Lounge.
 */
export function OrganicIkeaSofaLShape({
  position,
  rotationY = 0,
  mirrorChaise = false,
  fabricColor = "#d8d0c4",
}: {
  position: [number, number, number];
  rotationY?: number;
  mirrorChaise?: boolean;
  fabricColor?: string;
}) {
  const s = mirrorChaise ? -1 : 1;
  const plinthMain = useMemo(() => getBeveledPadGeometry(2.85, 0.075, 0.96, 0.11, 0.024), []);
  const plinthChaise = useMemo(() => getBeveledPadGeometry(0.98, 0.075, 1.12, 0.12, 0.024), []);
  const seatMain = useMemo(() => getBeveledPadGeometry(0.9, 0.22, 0.84, 0.12, 0.064), []);
  const chaiseSeat = useMemo(() => getBeveledPadGeometry(0.92, 0.22, 1.72, 0.14, 0.065), []);
  const backMain = useMemo(() => getBeveledPadGeometry(0.88, 0.19, 0.48, 0.12, 0.058), []);
  const armGeom = useMemo(() => getBeveledPadGeometry(0.2, 0.43, 0.88, 0.08, 0.045), []);
  const pillowGeom = useMemo(() => getBeveledPadGeometry(0.38, 0.11, 0.38, 0.08, 0.042), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Plinth Oak Utama & Chaise + Kaki Kayu Skandinavia */}
      <mesh geometry={plinthMain} position={[0, 0.2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b68b5d" roughness={0.54} />
      </mesh>
      <mesh geometry={plinthChaise} position={[s * -0.94, 0.2, 0.92]} castShadow receiveShadow>
        <meshStandardMaterial color="#b68b5d" roughness={0.54} />
      </mesh>
      {[
        [-1.24, -0.35],
        [0.0, -0.35],
        [1.24, -0.35],
        [1.24, 0.35],
        [s * -1.26, 1.32],
        [s * -0.62, 1.32],
      ].map(([lx, lz], i) => (
        <mesh key={`lleg-${i}`} position={[lx, 0.1, lz]} rotation={[0, 0, lx > 0 ? 0.12 : -0.12]}>
          <cylinderGeometry args={[0.026, 0.016, 0.21, 10]} />
          <meshStandardMaterial color="#a07448" roughness={0.55} />
        </mesh>
      ))}

      {/* Bantal Chaise Longue Panjang Empuk */}
      <mesh geometry={chaiseSeat} position={[s * -0.94, 0.34, 0.46]} castShadow receiveShadow>
        <meshStandardMaterial color={fabricColor} roughness={0.88} />
      </mesh>
      {/* 2 Bantal Dudukan Bagian Utama */}
      {[s * 0.02, s * 0.92].map((xc, i) => (
        <mesh key={`ms-${i}`} geometry={seatMain} position={[xc, 0.34, 0.04]} castShadow receiveShadow>
          <meshStandardMaterial color={fabricColor} roughness={0.88} />
        </mesh>
      ))}
      {/* 3 Sandaran Punggung Empuk */}
      {[s * -0.94, s * 0.02, s * 0.92].map((xc, i) => (
        <mesh
          key={`mb-${i}`}
          geometry={backMain}
          position={[xc, 0.68, -0.34]}
          rotation={[Math.PI / 2 - 0.18, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color={fabricColor} roughness={0.9} />
        </mesh>
      ))}
      {/* Sandaran Lengan Sisi Chaise & Sisi Ujung */}
      <mesh geometry={armGeom} position={[s * 1.4, 0.46, 0]} castShadow>
        <meshStandardMaterial color={fabricColor} roughness={0.9} />
      </mesh>
      <mesh geometry={armGeom} position={[s * -1.42, 0.46, 0.16]} castShadow>
        <meshStandardMaterial color={fabricColor} roughness={0.9} />
      </mesh>
      {/* 3 Bantal Lempar Natural (Charcoal + 2 Muted Sage) */}
      <mesh
        geometry={pillowGeom}
        position={[s * -1.06, 0.59, -0.14]}
        rotation={[Math.PI / 2 - 0.3, s * 0.35, 0.1]}
      >
        <meshStandardMaterial color="#475569" roughness={0.86} />
      </mesh>
      <mesh
        geometry={pillowGeom}
        position={[s * -0.58, 0.59, -0.16]}
        rotation={[Math.PI / 2 - 0.25, -s * 0.18, -0.08]}
      >
        <meshStandardMaterial color="#738c7c" roughness={0.86} />
      </mesh>
      <mesh
        geometry={pillowGeom}
        position={[s * 1.06, 0.59, -0.14]}
        rotation={[Math.PI / 2 - 0.3, -s * 0.3, -0.1]}
      >
        <meshStandardMaterial color="#738c7c" roughness={0.86} />
      </mesh>
    </group>
  );
}

/**
 * Accent Lounge Armchair Kulit Cognac Melengkung dengan kaki baja ramping matte black.
 */
export function CognacCurvedArmchair({
  position,
  rotationY = 0,
  leatherColor = "#9a5b32",
}: {
  position: [number, number, number];
  rotationY?: number;
  leatherColor?: string;
}) {
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.66, 0.15, 0.64, 0.18, 0.048), []);
  const shellGeom = useMemo(() => getCurvedBackShellGeometry(0.38, 0.075, 0.54, Math.PI * 1.08), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 4 Kaki Baja Matte Black Miring */}
      {[
        [-0.24, -0.22],
        [0.24, -0.22],
        [-0.24, 0.22],
        [0.24, 0.22],
      ].map(([lx, lz], i) => (
        <mesh
          key={`cl-${i}`}
          position={[lx, 0.19, lz]}
          rotation={[lz > 0 ? 0.18 : -0.18, 0, lx > 0 ? 0.18 : -0.18]}
        >
          <cylinderGeometry args={[0.014, 0.01, 0.4, 8]} />
          <meshStandardMaterial color="#181c24" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      {/* Dudukan Kulit Cognac Empuk */}
      <mesh geometry={seatGeom} position={[0, 0.41, 0.02]} castShadow receiveShadow>
        <meshStandardMaterial color={leatherColor} roughness={0.44} metalness={0.05} />
      </mesh>
      {/* Cangkang Sandaran & Lengan Melengkung Organik (sandaran di -Z, bukaan duduk menghadap +Z!) */}
      <mesh
        geometry={shellGeom}
        position={[0, 0.65, -0.1]}
        rotation={[-0.12, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color={leatherColor} roughness={0.46} metalness={0.05} />
      </mesh>
    </group>
  );
}

/**
 * Meja Kopi / Meja Break Oval Kayu Walnut Organik + Nampan + 2 Cangkir Espresso + Majalah.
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
  const topGeom = useMemo(() => getOvalTabletopGeometry(rx, rz, 0.048), [rx, rz]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={topGeom} position={[0, 0.43, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#5c4130" roughness={0.38} />
      </mesh>
      {[
        [-rx * 0.56, -rz * 0.52],
        [rx * 0.56, -rz * 0.52],
        [-rx * 0.56, rz * 0.52],
        [rx * 0.56, rz * 0.52],
      ].map(([lx, lz], i) => (
        <mesh key={`tl-${i}`} position={[lx, 0.21, lz]} rotation={[0, 0, lx > 0 ? 0.1 : -0.1]}>
          <cylinderGeometry args={[0.022, 0.014, 0.43, 10]} />
          <meshStandardMaterial color="#463022" roughness={0.45} />
        </mesh>
      ))}
      {/* Nampan Kayu Gelap + 2 Cangkir Espresso Keramik Putih */}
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
      {/* Majalah Matchday Programme */}
      <mesh position={[rx * 0.28, 0.464, 0.04]} rotation={[0, 0.18, 0]}>
        <boxGeometry args={[0.24, 0.018, 0.31]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * Kursi Operator / Broadcast Ergonomis Beroda 5 + Cangkang Sandaran Melengkung + Headrest.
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
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.5, 0.09, 0.48, 0.09, 0.026), []);
  const backGeom = useMemo(() => getBeveledPadGeometry(0.45, 0.06, 0.58, 0.09, 0.02), []);
  const headGeom = useMemo(() => getBeveledPadGeometry(0.28, 0.06, 0.15, 0.05, 0.02), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Batang Pneumatik + 5 Kaki Roda Bintang */}
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.028, 0.032, 0.42, 10]} />
        <meshStandardMaterial color="#475569" metalness={0.82} roughness={0.24} />
      </mesh>
      {[0, 1, 2, 3, 4].map((idx) => {
        const a = (idx / 5) * Math.PI * 2;
        return (
          <group key={`leg-${idx}`} rotation={[0, a, 0]}>
            <mesh position={[0, 0.065, 0.15]}>
              <boxGeometry args={[0.036, 0.028, 0.29]} />
              <meshStandardMaterial color="#334155" metalness={0.74} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.028, 0.28]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.026, 0.026, 0.028, 8]} />
              <meshStandardMaterial color="#0f172a" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
      {/* Dudukan Berkontur + Sandaran Melengkung + Headrest + Armrests */}
      <mesh geometry={seatGeom} position={[0, 0.47, 0]} castShadow>
        <meshStandardMaterial color={accentColor} roughness={0.58} />
      </mesh>
      <mesh geometry={backGeom} position={[0, 0.83, 0.21]} rotation={[Math.PI / 2 + 0.14, 0, 0]} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.72} />
      </mesh>
      <mesh geometry={headGeom} position={[0, 1.19, 0.24]} rotation={[Math.PI / 2 + 0.08, 0, 0]}>
        <meshStandardMaterial color={accentColor} roughness={0.52} />
      </mesh>
      {[-0.27, 0.27].map((xa, i) => (
        <group key={`oa-${i}`}>
          <mesh position={[xa, 0.65, 0.04]}>
            <boxGeometry args={[0.048, 0.036, 0.32]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
          <mesh position={[xa, 0.56, 0.14]}>
            <boxGeometry args={[0.032, 0.18, 0.04]} />
            <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Tanaman Hias Indoor Monstera / Fiddle-Leaf dalam Pot Keramik Matte (Melembutkan Sudut VIP & Break Room).
 */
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

/**
 * Kulkas Minuman & Snack Pintu Kaca Menyala (Hollow Carcass + 4 Rak Botol Warna-Warni + Pintu Kaca).
 */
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
      {/* Rangka Berongga Hitam Matte */}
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
      {/* Dinding Dalam Menyala Dingin */}
      <mesh position={[0, 1.02, 0.03]}>
        <planeGeometry args={[0.74, 1.48]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>
      {/* 4 Rak + Deretan Botol Minuman 3D */}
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
      {/* Pintu Kaca Depan + Gagang Chrome */}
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


// ═══════════════════════════════════════════════════════════════
// V18 — KOMPONEN BARU: BentwoodBistroChair, SculptedBarStool,
//        CafeTablewareProps, FineDiningPlaceSetting
// ═══════════════════════════════════════════════════════════════

/**
 * Kursi Kafe Bentwood Oak Lengkung — desain Thonet-inspired.
 * Rangka kayu oak melengkung + dudukan kulit cokelat hangat.
 */
export function BentwoodBistroChair({
  position,
  rotationY = 0,
  seatColor = "#7c5438",
}: {
  position: [number, number, number];
  rotationY?: number;
  seatColor?: string;
}) {
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.44, 0.052, 0.42, 0.058, 0.02), []);
  const backGeom = useMemo(() => getCurvedBackShellGeometry(0.26, 0.038, 0.52, Math.PI * 0.84), []);

  const OAK = { color: "#b08b5e", roughness: 0.52, metalness: 0.0 };
  const LEATHER = { color: seatColor, roughness: 0.62, metalness: 0.0 };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Sandaran Punggung Melengkung */}
      <mesh geometry={backGeom} position={[0, 0.98, -0.08]} castShadow>
        <meshStandardMaterial {...OAK} />
      </mesh>
      {/* Dudukan Kulit */}
      <mesh geometry={seatGeom} position={[0, 0.49, 0.0]} castShadow>
        <meshStandardMaterial {...LEATHER} />
      </mesh>
      {/* Pipa Sandaran Kulit Tipis */}
      <mesh position={[0, 0.49, 0.0]}>
        <boxGeometry args={[0.46, 0.012, 0.44]} />
        <meshStandardMaterial {...OAK} />
      </mesh>
      {/* 4 Kaki Kayu Oak Miring */}
      {([ [-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14] ] as [number, number][]).map(
        ([lx, lz], ki) => (
          <mesh
            key={`leg-${ki}`}
            position={[lx * 1.08, 0.24, lz * 1.08]}
            rotation={[lz * 0.1, 0, lx * -0.1]}
            castShadow
          >
            <cylinderGeometry args={[0.016, 0.019, 0.48, 7]} />
            <meshStandardMaterial {...OAK} />
          </mesh>
        ),
      )}
      {/* Cross Stretcher Bawah */}
      <mesh position={[0, 0.14, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.0, 0.0, 0.0]} />
      </mesh>
      {[0, Math.PI / 2].map((ry, si) => (
        <mesh key={`str-${si}`} position={[0, 0.14, 0]} rotation={[0, ry, 0]}>
          <cylinderGeometry args={[0.011, 0.011, 0.26, 7]} />
          <meshStandardMaterial {...OAK} />
        </mesh>
      ))}
      {/* Ferrule Kuningan (Brass Ferrules) */}
      {([ [-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14] ] as [number, number][]).map(
        ([lx, lz], ki) => (
          <mesh key={`fer-${ki}`} position={[lx * 1.08, 0.015, lz * 1.08]}>
            <cylinderGeometry args={[0.0205, 0.021, 0.025, 8]} />
            <meshStandardMaterial color="#b8963e" metalness={0.78} roughness={0.26} />
          </mesh>
        ),
      )}
    </group>
  );
}

/**
 * Kursi Bar Ergonomis Sculpted — dudukan cangkang organik + pijakan kaki melingkar.
 */
export function SculptedBarStool({
  position,
  rotationY = 0,
  seatHeight = 0.74,
  color = "#2c2c2c",
  seatColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  seatHeight?: number;
  color?: string;
  seatColor?: string;
}) {
  const shellGeom = useMemo(() => getCurvedBackShellGeometry(0.22, 0.045, 0.14, Math.PI * 1.28), []);
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.065, 0.4, 0.07, 0.025), []);

  const MAT_SEAT = { color: seatColor ?? color, roughness: 0.42, metalness: 0.0 };
  const MAT_CHROME = { color: "#c8ced8", metalness: 0.86, roughness: 0.16 };

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dudukan Organik */}
      <mesh geometry={seatGeom} position={[0, seatHeight, 0]} castShadow>
        <meshStandardMaterial {...MAT_SEAT} />
      </mesh>
      {/* Rim Shell Kontur */}
      <mesh geometry={shellGeom} position={[0, seatHeight - 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial {...MAT_SEAT} />
      </mesh>
      {/* Tiang Tengah Chrome */}
      <mesh position={[0, seatHeight * 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.034, seatHeight, 10]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
      {/* Footrest Ring Melingkar */}
      <mesh position={[0, seatHeight * 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.014, 8, 24]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
      {/* Base Spider 4 Kaki */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((ang, bi) => (
        <mesh
          key={`base-${bi}`}
          position={[Math.sin(ang) * 0.17, 0.028, Math.cos(ang) * 0.17]}
          rotation={[0, ang, Math.PI * 0.08]}
          castShadow
        >
          <cylinderGeometry args={[0.016, 0.022, 0.37, 7]} />
          <meshStandardMaterial {...MAT_CHROME} />
        </mesh>
      ))}
      {/* Rubber Foot */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((ang, bi) => (
        <mesh key={`foot-${bi}`} position={[Math.sin(ang) * 0.3, 0.012, Math.cos(ang) * 0.3]}>
          <cylinderGeometry args={[0.023, 0.023, 0.016, 8]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Micro-Props Meja Kafe: nampan, cangkir kopi es, tisu, vas mini — seed untuk variasi.
 */
export function CafeTablewareProps({
  position,
  seed = 0,
}: {
  position: [number, number, number];
  seed?: number;
}) {
  // Variasi berdasar seed agar tiap meja terasa beda
  const hasGlass = seed % 3 !== 2;
  const hasCup = seed % 2 === 0;
  const hasTissue = seed % 4 !== 1;

  const MAT_GLASS = { color: "#bae6fd", transparent: true as const, opacity: 0.44, roughness: 0.08, metalness: 0.14 };
  const MAT_CERAMIC = { color: "#f0ede8", roughness: 0.28, metalness: 0.0 };
  const MAT_CHROME = { color: "#dde3ec", metalness: 0.84, roughness: 0.18 };

  return (
    <group position={position}>
      {/* Nampan Stainless */}
      <mesh position={[0, 0.006, 0]}>
        <cylinderGeometry args={[0.21, 0.19, 0.012, 16]} />
        <meshStandardMaterial {...MAT_CHROME} />
      </mesh>
      {/* Gelas Es Kopi (iced coffee) */}
      {hasGlass && (
        <group position={[-0.06, 0, -0.04]}>
          <mesh>
            <cylinderGeometry args={[0.038, 0.032, 0.14, 12]} />
            <meshStandardMaterial {...MAT_GLASS} />
          </mesh>
          {/* Es batu kecil */}
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.025, 0.025, 0.025]} />
            <meshStandardMaterial color="#d0eeff" transparent opacity={0.6} roughness={0.1} />
          </mesh>
        </group>
      )}
      {/* Cangkir Kopi */}
      {hasCup && (
        <group position={[0.07, 0, 0.03]}>
          <mesh>
            <cylinderGeometry args={[0.034, 0.028, 0.072, 12]} />
            <meshStandardMaterial {...MAT_CERAMIC} />
          </mesh>
          <mesh position={[0, 0.038, 0]}>
            <cylinderGeometry args={[0.034, 0.034, 0.008, 12]} />
            <meshStandardMaterial {...MAT_CERAMIC} />
          </mesh>
          {/* Kopi di dalam */}
          <mesh position={[0, 0.034, 0]}>
            <cylinderGeometry args={[0.028, 0.028, 0.004, 10]} />
            <meshStandardMaterial color="#2c1a0e" roughness={0.6} />
          </mesh>
        </group>
      )}
      {/* Tempat Tisu */}
      {hasTissue && (
        <group position={[0.0, 0, -0.1]}>
          <mesh>
            <boxGeometry args={[0.09, 0.07, 0.07]} />
            <meshStandardMaterial color="#f5f1ec" roughness={0.3} />
          </mesh>
          {/* Tisu keluar */}
          <mesh position={[0, 0.038, 0]}>
            <boxGeometry args={[0.055, 0.016, 0.004]} />
            <meshStandardMaterial color="#f8f6f2" roughness={0.6} />
          </mesh>
        </group>
      )}
      {/* Vas Mini + Bunga */}
      <group position={[seed % 2 === 0 ? 0.0 : -0.08, 0, seed % 2 === 0 ? 0.1 : 0.06]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.016, 0.055, 10]} />
          <meshStandardMaterial color="#6b8fa0" roughness={0.44} />
        </mesh>
        {[0, 1, 2].map((fi) => (
          <mesh
            key={`fl-${fi}`}
            position={[
              Math.sin((fi / 3) * Math.PI * 2) * 0.018,
              0.065 + fi * 0.012,
              Math.cos((fi / 3) * Math.PI * 2) * 0.018,
            ]}
          >
            <sphereGeometry args={[0.016, 7, 6]} />
            <meshStandardMaterial
              color={["#f9a8d4", "#fdba74", "#86efac"][fi]}
              roughness={0.6}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Fine Dining Place Setting — piring charger + gelas goblet + serbet + alat makan + vas tengah.
 */
export function FineDiningPlaceSetting({
  position,
  rotationY = 0,
  seed = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
  seed?: number;
}) {
  const MAT_PORSELEN = { color: "#f7f4ee", roughness: 0.14, metalness: 0.0 };
  const MAT_SILVER = { color: "#d8dde6", metalness: 0.86, roughness: 0.18 };
  const MAT_GLASS = { color: "#c8e0f4", transparent: true as const, opacity: 0.38, roughness: 0.06, metalness: 0.1 };
  const napkinColor = ["#dbeafe", "#dcfce7", "#fce7f3", "#fef3c7"][seed % 4];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Charger Plate (piring alas besar) */}
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[0.165, 0.158, 0.014, 20]} />
        <meshStandardMaterial color="#c9bfad" metalness={0.52} roughness={0.3} />
      </mesh>
      {/* Piring Utama Porselen */}
      <mesh position={[0, 0.016, 0]}>
        <cylinderGeometry args={[0.13, 0.126, 0.018, 20]} />
        <meshStandardMaterial {...MAT_PORSELEN} />
      </mesh>
      {/* Rim porselen lingkar dekorasi */}
      <mesh position={[0, 0.025, 0]}>
        <torusGeometry args={[0.118, 0.006, 6, 20]} />
        <meshStandardMaterial color="#bfb5a2" roughness={0.3} />
      </mesh>
      {/* Gelas Goblet Anggur */}
      <group position={[0.19, 0, 0.04]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.044, 0.032, 0.12, 14]} />
          <meshStandardMaterial {...MAT_GLASS} />
        </mesh>
        {/* Stem */}
        <mesh position={[0, 0.016, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.032, 8]} />
          <meshStandardMaterial {...MAT_GLASS} />
        </mesh>
        {/* Base */}
        <mesh position={[0, 0.004, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.008, 12]} />
          <meshStandardMaterial {...MAT_GLASS} />
        </mesh>
      </group>
      {/* Serbet Lipat (folded napkin) */}
      <group position={[-0.12, 0.022, 0.0]}>
        <mesh rotation={[0, (seed % 3) * 0.42, 0]}>
          <boxGeometry args={[0.07, 0.038, 0.04]} />
          <meshStandardMaterial color={napkinColor} roughness={0.72} />
        </mesh>
        {/* Lipatan atas serbet */}
        <mesh position={[0, 0.024, 0]} rotation={[0.22, 0, 0]}>
          <boxGeometry args={[0.07, 0.006, 0.055]} />
          <meshStandardMaterial color={napkinColor} roughness={0.68} />
        </mesh>
      </group>
      {/* Fork (garpu) */}
      <mesh position={[-0.195, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.016, 0.001, 0.14]} />
        <meshStandardMaterial {...MAT_SILVER} />
      </mesh>
      {[0, 1, 2, 3].map((ti) => (
        <mesh key={`tine-${ti}`} position={[-0.204 + ti * 0.008, 0.004, -0.058]}>
          <boxGeometry args={[0.004, 0.001, 0.028]} />
          <meshStandardMaterial {...MAT_SILVER} />
        </mesh>
      ))}
      {/* Knife (pisau) */}
      <mesh position={[0.195, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.016, 0.001, 0.14]} />
        <meshStandardMaterial {...MAT_SILVER} />
      </mesh>
      {/* Spoon (sendok) */}
      <mesh position={[0.215, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.012, 0.001, 0.13]} />
        <meshStandardMaterial {...MAT_SILVER} />
      </mesh>
      <mesh position={[0.215, 0.012, -0.055]} scale={[1, 0.42, 1]}>
        <sphereGeometry args={[0.018, 10, 7]} />
        <meshStandardMaterial {...MAT_SILVER} />
      </mesh>
      {/* Lilin Tengah (candle centerpiece) */}
      <group position={[0, 0, 0.14]}>
        <mesh position={[0, 0.062, 0]}>
          <cylinderGeometry args={[0.016, 0.018, 0.12, 10]} />
          <meshStandardMaterial color="#f9f5ed" roughness={0.6} />
        </mesh>
        {/* Flame */}
        <mesh position={[0, 0.132, 0]} scale={[1, 1.4, 1]}>
          <coneGeometry args={[0.008, 0.028, 8]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
        {/* Candle holder */}
        <mesh position={[0, 0.016, 0]}>
          <cylinderGeometry args={[0.028, 0.026, 0.032, 10]} />
          <meshStandardMaterial color="#c8bfa8" metalness={0.44} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
