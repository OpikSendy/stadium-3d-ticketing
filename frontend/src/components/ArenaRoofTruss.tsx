"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

function archY(x: number, baseY: number, rise: number, halfSpan = 23.1): number {
  const t = x / halfSpan;
  return baseY + rise * (1 - t * t);
}

/**
 * Membangun 1 bentang Warren Steel Arch Truss (bentang diperlebar v5: 46m)
 * menjadi satu BufferGeometry non-indexed agar 10 bentang atap tetap 60 FPS.
 */
function buildSingleArchTrussGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const halfSpan = 22.95;
  const segments = 18;
  const lowerBase = 14.55;
  const archRise = 3.95;
  const trussDepth = 1.1;

  const lowerPts: THREE.Vector3[] = [];
  const upperPts: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const x = -halfSpan + (i / segments) * (halfSpan * 2);
    lowerPts.push(new THREE.Vector3(x, archY(x, lowerBase, archRise, halfSpan), 0));
    upperPts.push(new THREE.Vector3(x, archY(x, lowerBase + trussDepth, archRise, halfSpan), 0));
  }

  const addBeam = (a: THREE.Vector3, b: THREE.Vector3, thickness: number) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.01) return;
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const geom = new THREE.BoxGeometry(thickness, len, thickness);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize(),
    );
    const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
    geom.applyMatrix4(mat);
    parts.push(geom);
  };

  for (let i = 0; i < segments; i++) {
    addBeam(lowerPts[i], lowerPts[i + 1], 0.23);
    addBeam(upperPts[i], upperPts[i + 1], 0.25);
    addBeam(lowerPts[i], upperPts[i], 0.14);
    if (i % 2 === 0) {
      addBeam(lowerPts[i], upperPts[i + 1], 0.12);
    } else {
      addBeam(upperPts[i], lowerPts[i + 1], 0.12);
    }
  }
  addBeam(lowerPts[segments], upperPts[segments], 0.16);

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
 * Atap lengkung baja akustik (barrel vault ceiling) mengikuti bentang gedung 46.6m x 67.4m.
 */
function buildVaultCeilingGeometry(): THREE.BufferGeometry {
  const halfSpan = 23.3;
  const lengthZ = 67.4;
  const segX = 26;
  const geom = new THREE.PlaneGeometry(halfSpan * 2, lengthZ, segX, 1);
  geom.rotateX(Math.PI / 2);

  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, archY(x, 15.85, 3.95, halfSpan));
  }
  geom.computeVertexNormals();
  return geom;
}

export function ArenaRoofTruss({ isDaylight }: { isDaylight: boolean }) {
  const trussGeom = useMemo(() => buildSingleArchTrussGeometry(), []);
  const ceilingGeom = useMemo(() => buildVaultCeilingGeometry(), []);

  useEffect(() => {
    return () => {
      trussGeom.dispose();
      ceilingGeom.dispose();
    };
  }, [trussGeom, ceilingGeom]);

  const zBays = [-27, -21, -15, -9, -3, 3, 9, 15, 21, 27];
  const purlinX = [-18.5, -13.0, -7.2, 0, 7.2, 13.0, 18.5];
  const skylightX = [-14.2, 0, 14.2];
  const skylightZ = [-24, -12, 0, 12, 24];
  const ledX = [-13.5, -5.8, 5.8, 13.5];
  const ledZ = [-21, -10.5, 0, 10.5, 21];

  const steelColor = isDaylight ? "#cbd5e1" : "#2b374a";
  const ceilingColor = isDaylight ? "#94a3b8" : "#151c29";

  return (
    <group>
      {/* Plafon Lengkung Akustik GOR */}
      <mesh geometry={ceilingGeom}>
        <meshStandardMaterial
          color={ceilingColor}
          roughness={0.86}
          metalness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Skylight Arsitektural Terang di Sela Rangka Atap (Persis Concept Render 1!) */}
      {isDaylight &&
        skylightX.map((sx, xi) => {
          const sy = archY(sx, 15.72, 3.95, 23.3);
          const tilt = (sx / 23.3) * 0.34;
          return skylightZ.map((sz, zi) => (
            <mesh
              key={`sky-${xi}-${zi}`}
              position={[sx, sy, sz]}
              rotation={[Math.PI / 2, tilt, 0]}
            >
              <planeGeometry args={[4.4, 3.2]} />
              <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          ));
        })}

      {/* 10 Bentang Rangka Baja Lengkung Diagonal (Warren Arch Trusses) */}
      {zBays.map((zPos) => (
        <mesh key={`truss-${zPos}`} geometry={trussGeom} position={[0, 0, zPos]}>
          <meshStandardMaterial color={steelColor} metalness={0.55} roughness={0.34} />
        </mesh>
      ))}

      {/* Balok Purlin Memanjang Utara-Selatan */}
      {purlinX.map((xPos) => {
        const yPos = archY(xPos, 15.58, 3.95, 22.95);
        return (
          <mesh key={`purlin-${xPos}`} position={[xPos, yPos, 0]}>
            <boxGeometry args={[0.18, 0.22, 67.0]} />
            <meshStandardMaterial color={steelColor} metalness={0.55} roughness={0.38} />
          </mesh>
        );
      })}

      {/* 20 Unit Lampu Sorot Arena LED */}
      {ledX.map((xPos, xi) => {
        const yPos = archY(xPos, 14.32, 3.95, 22.95);
        const tiltZ = xPos < 0 ? -0.18 : 0.18;
        return ledZ.map((zPos, zi) => (
          <group key={`led-${xi}-${zi}`} position={[xPos, yPos, zPos]} rotation={[0, 0, tiltZ]}>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[1.6, 0.14, 0.94]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.42, 0.76]} />
              <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ));
      })}
    </group>
  );
}
