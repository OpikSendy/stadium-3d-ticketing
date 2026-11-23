"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

function archY(x: number, baseY: number, rise: number, halfSpan = 20.4): number {
  const t = x / halfSpan;
  return baseY + rise * (1 - t * t);
}

/**
 * Membangun 1 bentang Warren Steel Arch Truss (busur bawah, busur atas, dan diagonal web bracing)
 * menjadi satu BufferGeometry non-indexed agar 9 bentang atap dirender ultra-ringan di 60 FPS.
 */
function buildSingleArchTrussGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const halfSpan = 20.2;
  const segments = 16;
  const lowerBase = 13.35;
  const archRise = 3.55;
  const trussDepth = 1.05;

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
    // Busur bawah & busur atas
    addBeam(lowerPts[i], lowerPts[i + 1], 0.22);
    addBeam(upperPts[i], upperPts[i + 1], 0.24);
    // Tiang vertikal
    addBeam(lowerPts[i], upperPts[i], 0.13);
    // Diagonal Warren web bracing zig-zag
    if (i % 2 === 0) {
      addBeam(lowerPts[i], upperPts[i + 1], 0.11);
    } else {
      addBeam(upperPts[i], lowerPts[i + 1], 0.11);
    }
  }
  addBeam(lowerPts[segments], upperPts[segments], 0.16);

  // Gabungkan semua bagian truss ke satu BufferGeometry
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
 * Atap lengkung baja akustik (barrel vault ceiling) mengikuti busur truss.
 */
function buildVaultCeilingGeometry(): THREE.BufferGeometry {
  const halfSpan = 20.6;
  const lengthZ = 60.8;
  const segX = 24;
  const geom = new THREE.PlaneGeometry(halfSpan * 2, lengthZ, segX, 1);
  geom.rotateX(Math.PI / 2);

  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, archY(x, 14.55, 3.55, halfSpan));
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

  const zBays = [-24, -18, -12, -6, 0, 6, 12, 18, 24];
  const purlinX = [-16, -11, -5.5, 0, 5.5, 11, 16];
  const ledX = [-12.5, -5.2, 5.2, 12.5];
  const ledZ = [-19, -9.5, 0, 9.5, 19];

  const steelColor = isDaylight ? "#475569" : "#253042";
  const ceilingColor = isDaylight ? "#334155" : "#151c29";

  return (
    <group>
      {/* Plafon Lengkung Akustik GOR */}
      <mesh geometry={ceilingGeom}>
        <meshStandardMaterial
          color={ceilingColor}
          roughness={0.88}
          metalness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 9 Bentang Rangka Baja Lengkung Diagonal (Warren Arch Trusses) */}
      {zBays.map((zPos) => (
        <mesh key={`truss-${zPos}`} geometry={trussGeom} position={[0, 0, zPos]}>
          <meshStandardMaterial color={steelColor} metalness={0.68} roughness={0.36} />
        </mesh>
      ))}

      {/* Balok Purlin Memanjang Utara-Selatan mengikuti kontur lengkung atap */}
      {purlinX.map((xPos) => {
        const yPos = archY(xPos, 14.32, 3.55, 20.2);
        return (
          <mesh key={`purlin-${xPos}`} position={[xPos, yPos, 0]}>
            <boxGeometry args={[0.18, 0.22, 60.4]} />
            <meshStandardMaterial color={steelColor} metalness={0.65} roughness={0.38} />
          </mesh>
        );
      })}

      {/* 20 Unit Lampu Sorot Arena LED (4 Kolom x 5 Baris) dengan housing miring & panel terang */}
      {ledX.map((xPos, xi) => {
        const yPos = archY(xPos, 13.15, 3.55, 20.2);
        const tiltZ = xPos < 0 ? -0.18 : 0.18;
        return ledZ.map((zPos, zi) => (
          <group key={`led-${xi}-${zi}`} position={[xPos, yPos, zPos]} rotation={[0, 0, tiltZ]}>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[1.55, 0.14, 0.92]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.38, 0.74]} />
              <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
            </mesh>
          </group>
        ));
      })}
    </group>
  );
}
