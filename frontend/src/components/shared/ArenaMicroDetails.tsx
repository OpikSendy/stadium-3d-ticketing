"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

function createExitSignTexture(label = "EXIT"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#047857";
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = "#ecfdf5";
    g.lineWidth = 6;
    g.strokeRect(5, 5, 246, 86);
    g.fillStyle = "#ffffff";
    g.font = "900 46px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 128, 50);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAedBadgeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#059669";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 10;
    g.strokeRect(12, 12, 232, 232);

    // Ikon Hati Putih
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.moveTo(128, 166);
    g.bezierCurveTo(60, 122, 54, 62, 94, 54);
    g.bezierCurveTo(114, 50, 124, 66, 128, 76);
    g.bezierCurveTo(132, 66, 142, 50, 162, 54);
    g.bezierCurveTo(202, 62, 196, 122, 128, 166);
    g.fill();

    // Petir Hijau di Tengah Hati
    g.fillStyle = "#059669";
    g.beginPath();
    g.moveTo(134, 78);
    g.lineTo(106, 118);
    g.lineTo(125, 118);
    g.lineTo(118, 152);
    g.lineTo(150, 108);
    g.lineTo(130, 108);
    g.closePath();
    g.fill();

    g.fillStyle = "#ffffff";
    g.font = "900 46px sans-serif";
    g.textAlign = "center";
    g.fillText("AED", 128, 222);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Kabinet Fire Hydrant Merah Berkaca (Gulungan Selang + Nozzle Kuningan) + Tabung APAR 3D.
 */
function FireHydrantCabinet3D({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Bodi Kotak Hydrant Baja Merah */}
      <mesh position={[0, 1.05, 0.11]} castShadow receiveShadow>
        <boxGeometry args={[0.76, 1.18, 0.22]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.34} metalness={0.28} />
      </mesh>
      {/* Ceruk Dalam + Gulungan Selang Pemadam + Nozzle Kuningan */}
      <mesh position={[-0.12, 1.18, 0.222]}>
        <planeGeometry args={[0.42, 0.44]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      <mesh position={[-0.12, 1.18, 0.228]}>
        <torusGeometry args={[0.13, 0.032, 8, 18]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
      </mesh>
      <mesh position={[-0.12, 1.18, 0.232]}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.35} />
      </mesh>
      <mesh position={[0.21, 1.18, 0.228]}>
        <cylinderGeometry args={[0.022, 0.028, 0.26, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.22} />
      </mesh>
      {/* Panel Kaca Depan + Handle Chrome */}
      <mesh position={[0, 1.18, 0.236]}>
        <planeGeometry args={[0.64, 0.5]} />
        <meshStandardMaterial
          color="#e0f2fe"
          transparent
          opacity={0.22}
          roughness={0.08}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0.31, 0.96, 0.23]}>
        <boxGeometry args={[0.025, 0.12, 0.03]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
      </mesh>
      {/* Lampu Indikator Alarm Kebakaran Atas */}
      <mesh position={[0, 1.72, 0.09]}>
        <sphereGeometry args={[0.042, 10, 8]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* Tabung APAR 3D Berdiri di Samping Kanan Kabinet */}
      <group position={[0.52, 0, 0.12]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.075, 0.48, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.026, 0.075, 0.09, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.61, 0]}>
          <boxGeometry args={[0.045, 0.07, 0.12]} />
          <meshStandardMaterial color="#111827" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Lampu Penunjuk Darurat `EXIT` Hijau Menyala 2-Sisi / Wall-Mounted.
 */
function EmergencyExitSign3D({
  position,
  rotY = 0,
  tex,
}: {
  position: [number, number, number];
  rotY?: number;
  tex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh>
        <boxGeometry args={[0.68, 0.26, 0.075]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.5} />
      </mesh>
      {tex && (
        <>
          <mesh position={[0, 0, 0.042]}>
            <planeGeometry args={[0.62, 0.21]} />
            <meshBasicMaterial map={tex} />
          </mesh>
          <mesh position={[0, 0, -0.042]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.62, 0.21]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Kotak AED (Automated External Defibrillator) Dinding Berlogo Hati Hijau-Putih.
 */
function AedStation3D({
  position,
  rotY = 0,
  tex,
}: {
  position: [number, number, number];
  rotY?: number;
  tex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.09]} castShadow>
        <boxGeometry args={[0.42, 0.44, 0.18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.24, 0.09]}>
        <boxGeometry args={[0.44, 0.045, 0.2]} />
        <meshStandardMaterial color="#059669" roughness={0.35} />
      </mesh>
      {tex && (
        <mesh position={[0, -0.01, 0.184]}>
          <planeGeometry args={[0.34, 0.34]} />
          <meshBasicMaterial map={tex} />
        </mesh>
      )}
    </group>
  );
}

/**
 * Ceiling Wi-Fi 6E Access Point (Piringan Putih Tipis + Cincin LED Hijau).
 */
function WifiAccessPoint3D({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.13, 0.15, 0.036, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.32} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.045, 0.008, 6, 16]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
    </group>
  );
}

/**
 * Wall-Mounted PA Speaker / Audio Arena Ramping.
 */
function WallPaSpeaker3D({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.08]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[0.24, 0.42, 0.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.01, 0.182]} rotation={[0.24, 0, 0]}>
        <planeGeometry args={[0.19, 0.34]} />
        <meshStandardMaterial color="#0f172a" roughness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * V19 Fase 3 — Perintilan MEP & Keselamatan Stadion (Hydrant, APAR, Lampu EXIT, AED, Wi-Fi AP & PA Speakers).
 */
export function ArenaMicroDetails({
  isCutawayOverview = false,
}: {
  isCutawayOverview?: boolean;
}) {
  const exitTex = useMemo(
    () => (typeof document !== "undefined" ? createExitSignTexture("EXIT") : null),
    [],
  );
  const aedTex = useMemo(
    () => (typeof document !== "undefined" ? createAedBadgeTexture() : null),
    [],
  );

  useEffect(() => {
    return () => {
      exitTex?.dispose();
      aedTex?.dispose();
    };
  }, [exitTex, aedTex]);

  const hydrants: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-11.8, 0.015, 35.43], rotY: 0 },
    { pos: [11.8, 0.015, 35.43], rotY: 0 },
    { pos: [-11.8, 0.015, -35.43], rotY: Math.PI },
    { pos: [11.8, 0.015, -35.43], rotY: Math.PI },
    { pos: [27.64, 0.015, 18.2], rotY: Math.PI / 2 },
    { pos: [27.64, 0.015, -18.2], rotY: Math.PI / 2 },
    { pos: [-27.64, 0.015, -4.6], rotY: -Math.PI / 2 },
    { pos: [-27.64, 0.015, 24.5], rotY: -Math.PI / 2 },
    { pos: [-34.2, 0.865, -4.6], rotY: -Math.PI / 2 },
    { pos: [60.82, 0.042, 58.0], rotY: -Math.PI / 2 },
  ];

  const exitSigns: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [0, 4.95, 53.52], rotY: Math.PI }, // Main Atrium Exit Canopy
    { pos: [-18.5, 3.22, -35.46], rotY: Math.PI }, // Gate A Lower
    { pos: [18.5, 3.22, -35.46], rotY: Math.PI }, // Gate B Lower
    { pos: [18.5, 3.22, 35.46], rotY: 0 }, // Gate C Lower
    { pos: [-18.5, 3.22, 35.46], rotY: 0 }, // Gate D Lower
    { pos: [46.0, 3.12, 62.06], rotY: Math.PI }, // Food Hall Front Door
    { pos: [-40.9, 2.86, 43.82], rotY: Math.PI }, // Mushola South Door
    { pos: [-51.3, 3.85, 0.0], rotY: Math.PI / 2 }, // West Bus Arrival Door
  ];

  const aedStations: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-14.74, 1.32, 2.92], rotY: Math.PI / 2 }, // Pitchside Barat (bebas Foul Board z=3.85!)
    { pos: [-12.2, 1.4, 44.34], rotY: 0 }, // Main Lobby dekat Box Office
    { pos: [27.64, 1.4, 15.8], rotY: Math.PI / 2 }, // Concourse Timur
    { pos: [-27.64, 1.4, 5.2], rotY: -Math.PI / 2 }, // Concourse Barat
  ];

  const wifiPositions: Array<[number, number, number]> = [
    [-10.0, 5.26, 49.0],
    [10.0, 5.26, 49.0],
    [30.6, 5.22, 14.0],
    [30.6, 5.22, -14.0],
    [-30.6, 5.22, 16.0],
    [-30.6, 5.22, -16.0],
    [0.0, 5.22, 39.3],
    [0.0, 5.22, -39.3],
  ];

  const paSpeakers: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-14.0, 3.9, 35.44], rotY: 0 },
    { pos: [14.0, 3.9, 35.44], rotY: 0 },
    { pos: [-14.0, 3.9, -35.44], rotY: Math.PI },
    { pos: [14.0, 3.9, -35.44], rotY: Math.PI },
    { pos: [27.65, 3.85, 8.0], rotY: Math.PI / 2 },
    { pos: [27.65, 3.85, -8.0], rotY: Math.PI / 2 },
    { pos: [-27.65, 3.85, 12.0], rotY: -Math.PI / 2 },
    { pos: [-27.65, 3.85, -12.0], rotY: -Math.PI / 2 },
    { pos: [33.55, 8.2, 15.0], rotY: -Math.PI / 2 },
    { pos: [-33.55, 8.2, -15.0], rotY: Math.PI / 2 },
  ];

  return (
    <group>
      {hydrants.map((h, i) => (
        <FireHydrantCabinet3D key={`hyd-${i}`} position={h.pos} rotY={h.rotY} />
      ))}

      {exitSigns.map((e, i) => (
        <EmergencyExitSign3D key={`exit-${i}`} position={e.pos} rotY={e.rotY} tex={exitTex} />
      ))}

      {aedStations.map((a, i) => (
        <AedStation3D key={`aed-${i}`} position={a.pos} rotY={a.rotY} tex={aedTex} />
      ))}

      {!isCutawayOverview &&
        wifiPositions.map((p, i) => <WifiAccessPoint3D key={`wifi-${i}`} position={p} />)}

      {paSpeakers.map((s, i) => (
        <WallPaSpeaker3D key={`pas-${i}`} position={s.pos} rotY={s.rotY} />
      ))}
    </group>
  );
}
