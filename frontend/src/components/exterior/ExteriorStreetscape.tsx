"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  PbrTextureSet,
  createNightLightPoolTexture,
  createPlazaPavingPbrSet,
  createSignTexture,
  createWoodPlankTexture,
} from "../ArenaTextures";
import { DualStreamWasteBin } from "../OrganicFurnitureGeometry";

interface ExteriorStreetscapeProps {
  isDaylight: boolean;
  plazaPavingPbr: PbrTextureSet | null;
}

/**
 * Halte Shuttle Bus & Ojol Modern (Kanopi Kantilever Baja-Oak + Kaca + Peta Rute + Bangku + Waste Bin).
 */
function TransitShuttleShelter({
  position,
  rotY = 0,
  isDaylight,
  oakTex,
  headerTex,
  routeMapTex,
  binLabelTex,
  lightPoolTex,
}: {
  position: [number, number, number];
  rotY?: number;
  isDaylight: boolean;
  oakTex: THREE.CanvasTexture | null;
  headerTex: THREE.CanvasTexture | null;
  routeMapTex: THREE.CanvasTexture | null;
  binLabelTex: THREE.CanvasTexture | null;
  lightPoolTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Plinth Paving Halte */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.06, 2.05]} />
        <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
      </mesh>

      {/* 3 Kolom Rangka Baja Gelap Belakang */}
      {[-2.5, 0, 2.5].map((cx, ci) => (
        <mesh key={`shc-${ci}`} position={[cx, 1.48, -0.76]} castShadow>
          <boxGeometry args={[0.12, 2.9, 0.14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
        </mesh>
      ))}

      {/* Dinding Kaca Belakang & Samping Kiri Penahan Angin */}
      <mesh position={[0, 1.48, -0.76]}>
        <boxGeometry args={[4.88, 2.48, 0.04]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.26}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-2.5, 1.48, 0.02]}>
        <boxGeometry args={[0.04, 2.48, 1.48]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.26}
          roughness={0.05}
          metalness={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Kotak Peta Rute Shuttle / Ojol Backlit di Sisi Kanan Halte */}
      <group position={[2.5, 1.48, 0.08]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 2.48, 1.42]} />
          <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
        </mesh>
        {routeMapTex && (
          <>
            <mesh position={[-0.095, 0.08, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[1.18, 1.72]} />
              <meshBasicMaterial map={routeMapTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
            <mesh position={[0.095, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.18, 1.72]} />
              <meshBasicMaterial map={routeMapTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </>
        )}
      </group>

      {/* Atap Kanopi Kantilever Baja Gelap + Plafon Kayu Oak + LED Strip */}
      <group position={[0, 2.96, 0.12]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[5.9, 0.22, 2.38]} />
          <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.36} />
        </mesh>
        <mesh position={[0, -0.125, 0]}>
          <boxGeometry args={[5.62, 0.04, 2.12]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.15, 0.15]}>
          <boxGeometry args={[4.8, 0.025, 0.14]} />
          <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
        </mesh>
        {/* Fascia Header Halte */}
        {headerTex && (
          <mesh position={[0, 0.02, 1.22]}>
            <planeGeometry args={[4.6, 0.36]} />
            <meshBasicMaterial map={headerTex} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        )}
      </group>

      {/* Bangku Tunggu 4-Dudukan Kayu Oak & Rangka Baja */}
      <group position={[-0.25, 0.06, -0.24]}>
        {[-1.55, 0, 1.55].map((lx, li) => (
          <mesh key={`shbl-${li}`} position={[lx, 0.22, 0]}>
            <boxGeometry args={[0.08, 0.44, 0.48]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
          </mesh>
        ))}
        <mesh position={[0, 0.46, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 0.07, 0.48]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.78, -0.22]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[3.6, 0.36, 0.055]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
      </group>

      {/* Tong Sampah Dual-Stream di Samping Halte */}
      <DualStreamWasteBin position={[3.45, 0.02, -0.15]} rotationY={0} labelTex={binLabelTex} />

      {/* Ground Glow Malam Hari */}
      {!isDaylight && lightPoolTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0.4]}>
          <planeGeometry args={[7.4, 5.2]} />
          <meshBasicMaterial map={lightPoolTex} transparent opacity={0.52} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

/**
 * 1 Unit Sepeda Urban 3D Ringan (Roda Torus + Frame Diamond + Stang + Sadel).
 */
function ParkedUrbanBicycle({
  position,
  rotY = 0,
  frameColor = "#0284c7",
}: {
  position: [number, number, number];
  rotY?: number;
  frameColor?: string;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0.07]}>
      {/* Roda Depan & Belakang */}
      {[-0.5, 0.5].map((wz, wi) => (
        <group key={`bw-${wi}`} position={[0, 0.31, wz]} rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <torusGeometry args={[0.29, 0.026, 7, 16]} />
            <meshStandardMaterial color="#18181b" roughness={0.82} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.25, 0.012, 6, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.06, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Rangka Utama & Fork Depan */}
      <mesh position={[0, 0.62, -0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.58, 6]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.47, 0.12]} rotation={[0.82, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.56, 6]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.55, -0.26]} rotation={[-0.22, 0, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.54, 6]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.58, 0.4]} rotation={[-0.28, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.016, 0.62, 6]} />
        <meshStandardMaterial color={frameColor} roughness={0.35} metalness={0.35} />
      </mesh>
      {/* Sadel & Stang */}
      <mesh position={[0, 0.84, -0.32]}>
        <boxGeometry args={[0.11, 0.045, 0.22]} />
        <meshStandardMaterial color="#27272a" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.88, 0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.48, 6]} />
        <meshStandardMaterial color="#18181b" metalness={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Stasiun Parkir Sepeda Stainless (6 Inverted-U Hoops + 4 Sepeda 3D + Papan Ikon).
 */
function BicycleRackStation({
  position,
  rotY = 0,
  signTex,
}: {
  position: [number, number, number];
  rotY?: number;
  signTex: THREE.CanvasTexture | null;
}) {
  const hoopXs = [-2.0, -1.2, -0.4, 0.4, 1.2, 2.0];
  const bikes: Array<{ idx: number; color: string; flip: boolean }> = [
    { idx: 0, color: "#0284c7", flip: false },
    { idx: 2, color: "#059669", flip: true },
    { idx: 3, color: "#dc2626", flip: false },
    { idx: 5, color: "#f59e0b", flip: true },
  ];

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Alas Batu Slate Gelap Parkir Sepeda */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.05, 2.15]} />
        <meshStandardMaterial color="#475569" roughness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.054, 1.0]}>
        <planeGeometry args={[5.2, 0.06]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* 6 Stainless Inverted-U Hoops */}
      {hoopXs.map((hx, hi) => (
        <group key={`bhoop-${hi}`} position={[hx, 0.05, 0]}>
          {[-0.32, 0.32].map((hz, zi) => (
            <mesh key={`bhv-${zi}`} position={[0, 0.38, hz]} castShadow>
              <cylinderGeometry args={[0.024, 0.024, 0.76, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
            </mesh>
          ))}
          <mesh position={[0, 0.76, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.66, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* 4 Sepeda Terparkir Natural */}
      {bikes.map((b, bi) => (
        <ParkedUrbanBicycle
          key={`pbk-${bi}`}
          position={[hoopXs[b.idx] + 0.16, 0.05, b.flip ? 0.05 : -0.05]}
          rotY={b.flip ? Math.PI : 0}
          frameColor={b.color}
        />
      ))}

      {/* Tiang Signage Kecil PARKIR SEPEDA */}
      <group position={[-2.48, 0.05, -0.82]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.036, 1.7, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
        </mesh>
        {signTex && (
          <mesh position={[0, 1.54, 0.045]}>
            <planeGeometry args={[0.72, 0.42]} />
            <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * Outdoor Dual-Height Stainless Drinking Water Fountain (Dewasa + Ramah Kursi Roda).
 */
function OutdoorWaterFountain({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Pedestal Utama */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.16, 1.04, 14]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.17, 0.14, 0.07, 14]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
      </mesh>
      {/* Sayap Lengan Rendah Ramah Disabilitas / Anak */}
      <mesh position={[0.24, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 0.34, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh position={[0.36, 0.74, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.11, 0.08, 12]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
      </mesh>
      {/* Aksen Indikator Air Minum Biru */}
      <mesh position={[0, 0.86, 0.145]}>
        <boxGeometry args={[0.12, 0.04, 0.02]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
}

/**
 * Sidewalk Rest Pocket (Bangku Kayu-Baja + DualStreamWasteBin + Opsional Water Fountain + Planter).
 */
function SidewalkRestPocket({
  position,
  rotY = 0,
  oakTex,
  binLabelTex,
  withWaterFountain = false,
  isDaylight = true,
}: {
  position: [number, number, number];
  rotY?: number;
  oakTex: THREE.CanvasTexture | null;
  binLabelTex: THREE.CanvasTexture | null;
  withWaterFountain?: boolean;
  isDaylight?: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Bangku Arsitektural Kayu Oak + Rangka Baja */}
      <group position={[0, 0, 0]}>
        {[-0.95, 0.95].map((lx, li) => (
          <mesh key={`srbl-${li}`} position={[lx, 0.22, 0]} castShadow>
            <boxGeometry args={[0.08, 0.44, 0.52]} />
            <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
          </mesh>
        ))}
        <mesh position={[0, 0.45, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.07, 0.5]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.76, -0.22]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[2.3, 0.34, 0.055]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
      </group>

      {/* Dual-Stream Waste Bin di Sisi Kanan Bangku */}
      <DualStreamWasteBin position={[1.75, 0, 0.02]} rotationY={0} labelTex={binLabelTex} />

      {/* Outdoor Drinking Water Fountain di Sisi Kiri Bangku */}
      {withWaterFountain && <OutdoorWaterFountain position={[-1.65, 0, 0.02]} />}

      {/* Mini Lampu Bollard Hangat Samping Bangku */}
      <group position={[-1.25, 0, 0.35]}>
        <mesh position={[0, 0.34, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.68, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <cylinderGeometry args={[0.064, 0.064, 0.08, 8]} />
          <meshBasicMaterial color={isDaylight ? "#fef3c7" : "#fde047"} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Tiered Stone Planter Bed Berlapis (Batu Travertine + Semak Hijau + Tanaman Hias).
 */
function TieredStonePlanter({
  position,
  rotY = 0,
  length = 4.6,
  isDaylight = true,
}: {
  position: [number, number, number];
  rotY?: number;
  length?: number;
  isDaylight?: boolean;
}) {
  const shrubColA = isDaylight ? "#356e2d" : "#1c3d18";
  const shrubColB = isDaylight ? "#4a8b3b" : "#274f20";
  const accentCount = Math.max(2, Math.floor(length / 1.4));

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.48, 0.92]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.49, 0]}>
        <boxGeometry args={[length + 0.08, 0.06, 0.98]} />
        <meshStandardMaterial color="#ebe6dd" roughness={0.62} />
      </mesh>
      {/* Bed Semak Rapat */}
      <mesh position={[0, 0.68, 0]} castShadow>
        <boxGeometry args={[length - 0.26, 0.34, 0.68]} />
        <meshStandardMaterial color={shrubColA} roughness={0.88} />
      </mesh>
      {/* Rumpun Bulat Organik Berlapis */}
      {Array.from({ length: accentCount }, (_, i) => (i - (accentCount - 1) / 2) * (length / (accentCount + 0.3))).map(
        (ox, oi) => (
          <mesh
            key={`plorb-${oi}`}
            position={[ox, 0.88, oi % 2 === 0 ? 0.08 : -0.08]}
            scale={[1.15, 0.72, 0.95]}
            castShadow
          >
            <dodecahedronGeometry args={[0.3, 1]} />
            <meshStandardMaterial color={oi % 2 === 0 ? shrubColB : shrubColA} roughness={0.85} />
          </mesh>
        ),
      )}
    </group>
  );
}

/**
 * Pedestrian Wayfinding Fingerpost (Tiang Penunjuk Arah Multi-Bilah untuk Pejalan Kaki).
 */
function PedestrianFingerpost({
  position,
  rotY = 0,
  blades,
}: {
  position: [number, number, number];
  rotY?: number;
  blades: Array<{ y: number; yaw: number; tex: THREE.CanvasTexture | null }>;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[0.16, 0.2, 0.16, 10]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 2.8, 10]} />
        <meshStandardMaterial color="#0f172a" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.9, 0]}>
        <sphereGeometry args={[0.068, 10, 8]} />
        <meshStandardMaterial color="#10b981" metalness={0.5} roughness={0.3} />
      </mesh>
      {blades.map(
        (b, bi) =>
          b.tex && (
            <group key={`fpb-${bi}`} position={[0, b.y, 0]} rotation={[0, b.yaw, 0]}>
              <mesh position={[0.48, 0, 0]} castShadow>
                <boxGeometry args={[0.96, 0.24, 0.045]} />
                <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh position={[0.48, 0, 0.028]}>
                <planeGeometry args={[0.9, 0.2]} />
                <meshBasicMaterial map={b.tex} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
              <mesh position={[0.48, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.9, 0.2]} />
                <meshBasicMaterial map={b.tex} polygonOffset polygonOffsetFactor={-2} />
              </mesh>
            </group>
          ),
      )}
    </group>
  );
}

function createSpeedLimit20Texture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(128, 128, 120, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#dc2626";
    g.lineWidth = 24;
    g.beginPath();
    g.arc(128, 128, 108, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#0f172a";
    g.font = "900 104px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("20", 128, 124);
    g.font = "800 26px sans-serif";
    g.fillText("KM/H", 128, 184);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Cermin Cembung Jalan (Convex Traffic Mirror) Berhood Oranye di Tikungan Parkir P1, P2 & Bus Bay.
 */
function ConvexTrafficMirror({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.24, 10]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.48, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.048, 2.76, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.34} />
      </mesh>
      {/* Strip Reflektif Oranye-Putih Tiang */}
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.046, 0.046, 0.22, 10]} />
        <meshBasicMaterial color="#f97316" />
      </mesh>
      {/* Lengan Bracket + Rumah Cermin Cembung Oranye + Lensa Cermin Reflektif */}
      <group position={[0, 2.66, 0.12]} rotation={[0.14, 0, 0]}>
        <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.18, 8]} />
          <meshStandardMaterial color="#334155" metalness={0.72} />
        </mesh>
        {/* Hood Oranye Pelindung Hujan */}
        <mesh position={[0, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.4, 0.09, 20]} />
          <meshStandardMaterial color="#ea580c" roughness={0.36} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <torusGeometry args={[0.405, 0.032, 8, 22]} />
          <meshStandardMaterial color="#f97316" roughness={0.34} />
        </mesh>
        {/* Permukaan Cermin Cembung Mengilap */}
        <mesh position={[0, 0, 0.02]} scale={[1.0, 1.0, 0.28]}>
          <sphereGeometry args={[0.385, 18, 14]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.96} roughness={0.05} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Rambu Batas Kecepatan 20 KM/H Area Stadion.
 */
function SpeedLimit20Sign({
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
      <mesh position={[0, 1.28, 0]} castShadow>
        <cylinderGeometry args={[0.034, 0.04, 2.56, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 2.28, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.028, 20]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.35} />
      </mesh>
      {tex && (
        <mesh position={[0, 2.28, 0.058]}>
          <circleGeometry args={[0.33, 20]} />
          <meshBasicMaterial map={tex} transparent />
        </mesh>
      )}
    </group>
  );
}

function InstancedSidewalkTrees({
  trees,
  isDaylight,
}: {
  trees: Array<{ pos: [number, number, number]; s: number }>;
  isDaylight: boolean;
}) {
  const n = trees.length;
  const grateRef = useRef<THREE.InstancedMesh>(null);
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const tier1Ref = useRef<THREE.InstancedMesh>(null);
  const tier2Ref = useRef<THREE.InstancedMesh>(null);
  const tier3Ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    trees.forEach(({ pos: [x, y, z], s }, i) => {
      dummy.rotation.set(0, 0, 0);

      dummy.position.set(x, y + 0.022, z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      grateRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.75 * s, z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 2.75 * s, z);
      dummy.scale.set(s, 0.28 * s, s);
      dummy.updateMatrix();
      tier1Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 3.55 * s, z);
      dummy.scale.set(s, 0.3 * s, s);
      dummy.updateMatrix();
      tier2Ref.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 4.25 * s, z);
      dummy.scale.set(s, 0.32 * s, s);
      dummy.updateMatrix();
      tier3Ref.current?.setMatrixAt(i, dummy.matrix);
    });

    [grateRef.current, trunkRef.current, tier1Ref.current, tier2Ref.current, tier3Ref.current].forEach((m) => {
      if (m) m.instanceMatrix.needsUpdate = true;
    });
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={grateRef} args={[undefined, undefined, n]} receiveShadow frustumCulled={false}>
        <boxGeometry args={[1.42, 0.03, 1.42]} />
        <meshStandardMaterial color="#272e3a" metalness={0.58} roughness={0.62} />
      </instancedMesh>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, n]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.08, 0.14, 3.5, 8]} />
        <meshStandardMaterial color="#6b5344" roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={tier1Ref} args={[undefined, undefined, n]} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[1.75, 1.5, 1.1, 12]} />
        <meshStandardMaterial color={isDaylight ? "#2f6b32" : "#1b3d1d"} roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={tier2Ref} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[1.38, 1.18, 1.0, 12]} />
        <meshStandardMaterial color={isDaylight ? "#3f823f" : "#254f26"} roughness={0.84} />
      </instancedMesh>
      <instancedMesh ref={tier3Ref} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.9, 0.78, 0.9, 10]} />
        <meshStandardMaterial color={isDaylight ? "#4e9649" : "#2f5f2e"} roughness={0.82} />
      </instancedMesh>
    </group>
  );
}

function InstancedCrosswalkBeacons({
  beacons,
  isDaylight,
}: {
  beacons: Array<{ pos: [number, number, number]; rotY: number }>;
  isDaylight: boolean;
}) {
  const n = beacons.length;
  const postRef = useRef<THREE.InstancedMesh>(null);
  const stripRef = useRef<THREE.InstancedMesh>(null);
  const signRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    beacons.forEach(({ pos: [x, y, z], rotY }, i) => {
      dummy.position.set(x, y + 1.25, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.updateMatrix();
      postRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 1.05, z);
      dummy.updateMatrix();
      stripRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x + Math.sin(rotY) * 0.045, y + 2.15, z + Math.cos(rotY) * 0.045);
      dummy.rotation.set(0, rotY, Math.PI / 4);
      dummy.updateMatrix();
      signRef.current?.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y + 2.56, z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bulbRef.current?.setMatrixAt(i, dummy.matrix);
    });
    [postRef.current, stripRef.current, signRef.current, bulbRef.current].forEach((m) => {
      if (m) m.instanceMatrix.needsUpdate = true;
    });
  }, [beacons]);

  return (
    <group>
      <instancedMesh ref={postRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.036, 0.044, 2.5, 8]} />
        <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.34} />
      </instancedMesh>
      <instancedMesh ref={stripRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <cylinderGeometry args={[0.042, 0.042, 0.26, 8]} />
        <meshBasicMaterial color="#facc15" />
      </instancedMesh>
      <instancedMesh ref={signRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <boxGeometry args={[0.36, 0.36, 0.03]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, n]} frustumCulled={false}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshBasicMaterial color={isDaylight ? "#f59e0b" : "#fde047"} />
      </instancedMesh>
    </group>
  );
}

function InstancedDrainGrates({ grates }: { grates: Array<[number, number, number]> }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    grates.forEach(([gx, gz, ry], i) => {
      dummy.position.set(gx, 0.01, gz);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      ref.current?.setMatrixAt(i, dummy.matrix);
    });
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [grates]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, grates.length]} frustumCulled={false}>
      <boxGeometry args={[0.92, 0.025, 0.34]} />
      <meshStandardMaterial color="#1f2937" metalness={0.65} roughness={0.55} />
    </instancedMesh>
  );
}

/**
 * V16 FASE 2 — LIVING SIDEWALK & NATURAL CAMPUS STREETSCAPE
 */
export function ExteriorStreetscape({
  isDaylight,
  plazaPavingPbr,
}: ExteriorStreetscapeProps) {
  const speed20Tex = useMemo(
    () => (typeof document !== "undefined" ? createSpeedLimit20Texture() : null),
    [],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const sidewalkLongPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 16, 1.2) : null),
    [isDaylight],
  );
  const lightPoolTex = useMemo(
    () => (typeof document !== "undefined" ? createNightLightPoolTexture() : null),
    [],
  );
  const binLabelTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("ORGANIK  |  DAUR ULANG", {
            width: 512,
            height: 224,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 40,
            border: "#10b981",
          })
        : null,
    [],
  );

  const signs = useMemo(() => {
    if (typeof document === "undefined") return null;
    const mkBlade = (txt: string, border: string) =>
      createSignTexture(txt, {
        width: 512,
        height: 112,
        bg: "#0f172a",
        fg: "#f8fafc",
        fontSize: 44,
        border,
      });
    return {
      shuttleSouth: createSignTexture("HALTE SHUTTLE & OJOL  ·  DROP-OFF BARAT", {
        width: 1024,
        height: 88,
        bg: "#0f172a",
        fg: "#fef3c7",
        fontSize: 40,
        border: "#10b981",
      }),
      shuttleArterial: createSignTexture("HALTE TRANSJAKARTA & SHUTTLE ARENA", {
        width: 1024,
        height: 88,
        bg: "#0f172a",
        fg: "#e0f2fe",
        fontSize: 40,
        border: "#0284c7",
      }),
      routeMap: createSignTexture("RUTE SHUTTLE  ·  STASIUN · ARENA · P1", {
        width: 512,
        height: 768,
        bg: "#111827",
        fg: "#34d399",
        fontSize: 34,
        border: "#10b981",
      }),
      bikeSign: createSignTexture("PARKIR SEPEDA", {
        width: 384,
        height: 224,
        bg: "#0f172a",
        fg: "#38bdf8",
        fontSize: 48,
        border: "#0284c7",
      }),
      bLobby: mkBlade("MAIN LOBBY →", "#10b981"),
      bFood: mkBlade("FOOD & COFFEE HALL →", "#d97706"),
      bMushola: mkBlade("PAVILIUN MUSHOLA →", "#059669"),
      bP1: mkBlade("PARKIR MOBIL P1 →", "#0284c7"),
      bP2: mkBlade("PARKIR MOTOR P2 →", "#f59e0b"),
    };
  }, []);

  useEffect(() => {
    return () => {
      speed20Tex?.dispose();
      oakTex?.dispose();
      sidewalkLongPbr?.dispose();
      lightPoolTex?.dispose();
      binLabelTex?.dispose();
      if (signs) {
        Object.values(signs).forEach((t) => t.dispose());
      }
    };
  }, [speed20Tex, oakTex, sidewalkLongPbr, lightPoolTex, binLabelTex, signs]);

  const walkTint = isDaylight ? "#ece7de" : "#949ca8";

  // Koordinat cast-iron stormwater drainage grates di tepi Ring Road & Boulevard
  const drainGrates = useMemo<Array<[number, number, number]>>(
    () => [
      [-28, 69.55, 0],
      [-10, 69.55, 0],
      [10, 69.55, 0],
      [28, 69.55, 0],
      [46, 69.55, 0],
      [58, 69.55, 0],
      [-20, -53.55, 0],
      [20, -53.55, 0],
      [-5.18, 86, Math.PI / 2],
      [5.18, 86, Math.PI / 2],
      [-5.18, 102, Math.PI / 2],
      [5.18, 102, Math.PI / 2],
    ],
    [],
  );

  const sidewalkTrees = useMemo<Array<{ pos: [number, number, number]; s: number }>>(
    () => [
      { pos: [-7.35, 0.085, 84.5], s: 0.92 },
      { pos: [7.35, 0.085, 84.5], s: 0.92 },
      { pos: [-7.35, 0.085, 103.5], s: 0.96 },
      { pos: [7.35, 0.085, 103.5], s: 0.96 },
      { pos: [-26.5, 0.042, -51.2], s: 0.9 },
      { pos: [26.5, 0.042, -51.2], s: 0.9 },
      { pos: [36.5, 0.01, -24.5], s: 0.88 },
      { pos: [36.5, 0.01, 24.5], s: 0.88 },
    ],
    [],
  );

  const crosswalkBeacons = useMemo<Array<{ pos: [number, number, number]; rotY: number }>>(
    () => [
      { pos: [-6.0, 0.085, 80.5], rotY: 0 },
      { pos: [6.0, 0.085, 80.5], rotY: Math.PI },
      { pos: [-14.5, 0.01, 69.8], rotY: 0 },
      { pos: [63.65, 0.042, 66.5], rotY: Math.PI / 2 },
      { pos: [-3.8, 0.042, -53.4], rotY: 0 },
      { pos: [3.8, 0.042, -53.4], rotY: 0 },
    ],
    [],
  );

  return (
    <group>
      {/* ==================== 1. CONTINUOUS PERIMETER SIDEWALKS & DRAINAGE GRATES ==================== */}
      <group>
        {/* A. South Food Hall Front Sidewalk (X = +31.0..+64.0, Z = +68.2..+69.65) -> menyambung Forecourt ke P1! */}
        <mesh position={[47.5, 0.012, 68.92]} receiveShadow>
          <boxGeometry args={[33.0, 0.06, 1.48]} />
          <meshStandardMaterial
            color={walkTint}
            map={sidewalkLongPbr?.map}
            bumpMap={sidewalkLongPbr?.bumpMap}
            bumpScale={0.018}
            roughness={0.76}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[47.5, 0.048, 68.92]}>
          <planeGeometry args={[32.2, 0.34]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {/* B. Mushola South Door <-> Parkir Motor P2 Pedestrian Connector (X = -51.0..-39.0, Z = +44.0..+48.8) */}
        <mesh position={[-45.0, 0.012, 46.4]} receiveShadow>
          <boxGeometry args={[12.8, 0.06, 3.8]} />
          <meshStandardMaterial
            color={walkTint}
            map={plazaPavingPbr?.map}
            roughness={0.76}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-45.8, 0.048, 46.4]}>
          <planeGeometry args={[10.4, 0.36]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {/* C. North Promenade Continuous Sidewalk (X = -34.0..+34.0, Z = -53.4..-49.6) */}
        <mesh position={[0, 0.012, -51.5]} receiveShadow>
          <boxGeometry args={[68.0, 0.06, 3.8]} />
          <meshStandardMaterial
            color={walkTint}
            map={sidewalkLongPbr?.map}
            bumpMap={sidewalkLongPbr?.bumpMap}
            bumpScale={0.018}
            roughness={0.76}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-19.5, 0.048, -51.5]}>
          <planeGeometry args={[32.0, 0.36]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[19.5, 0.048, -51.5]}>
          <planeGeometry args={[32.0, 0.36]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {/* D. Cast-Iron Stormwater Drainage Grates di Tepi Kanstin (V21 GPU Instanced: 12 -> 1 Draw Call) */}
        <InstancedDrainGrates grates={drainGrates} />
      </group>

      {/* ==================== 2. 2 HALTE SHUTTLE BUS & OJOL MODERN ==================== */}
      {signs && (
        <>
          {/* Halte 1: South Forecourt Barat (clear dari Pocket Park Z<=64.3 & Bollards Z=67.4!) */}
          <TransitShuttleShelter
            position={[-22.5, 0.01, 65.8]}
            rotY={0}
            isDaylight={isDaylight}
            oakTex={oakTex}
            headerTex={signs.shuttleSouth}
            routeMapTex={signs.routeMap}
            binLabelTex={binLabelTex}
            lightPoolTex={lightPoolTex}
          />

          {/* Halte 2: Trotoar Utara Jalan Raya Arteri Selatan */}
          <TransitShuttleShelter
            position={[-26.0, 0.075, 109.7]}
            rotY={0}
            isDaylight={isDaylight}
            oakTex={oakTex}
            headerTex={signs.shuttleArterial}
            routeMapTex={signs.routeMap}
            binLabelTex={binLabelTex}
            lightPoolTex={lightPoolTex}
          />
        </>
      )}

      {/* ==================== 3. 2 STASIUN PARKIR SEPEDA + SEPEDA 3D ==================== */}
      {signs && (
        <>
          <BicycleRackStation
            position={[-30.5, 0.01, 60.5]}
            rotY={Math.PI / 2}
            signTex={signs.bikeSign}
          />
          <BicycleRackStation
            position={[36.4, 0.01, 7.6]}
            rotY={Math.PI / 2}
            signTex={signs.bikeSign}
          />
        </>
      )}

      {/* ==================== 4. SHADED SIDEWALK REST POCKETS (BANGKU, WASTE BIN & WATER FOUNTAIN) ==================== */}
      {/* North Apron Promenade */}
      <SidewalkRestPocket
        position={[-16.0, 0.042, -50.6]}
        rotY={Math.PI}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        withWaterFountain
        isDaylight={isDaylight}
      />
      <SidewalkRestPocket
        position={[16.0, 0.042, -50.6]}
        rotY={Math.PI}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        withWaterFountain
        isDaylight={isDaylight}
      />
      {/* East Promenade */}
      <SidewalkRestPocket
        position={[36.4, 0.01, -15.5]}
        rotY={Math.PI / 2}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        withWaterFountain
        isDaylight={isDaylight}
      />
      <SidewalkRestPocket
        position={[36.4, 0.01, 16.5]}
        rotY={Math.PI / 2}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        withWaterFountain
        isDaylight={isDaylight}
      />
      {/* Main Boulevard Sidewalks Kiri & Kanan (bebas tiang lampu Z=94 & pohon Z=103.5) */}
      <SidewalkRestPocket
        position={[-7.48, 0.085, 98.8]}
        rotY={Math.PI / 2}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        isDaylight={isDaylight}
      />
      <SidewalkRestPocket
        position={[7.48, 0.085, 98.8]}
        rotY={-Math.PI / 2}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        isDaylight={isDaylight}
      />
      {/* South Forecourt Timur (area tunggu santai antara Lobby & Food Hall) */}
      <SidewalkRestPocket
        position={[23.5, 0.01, 65.8]}
        rotY={0}
        oakTex={oakTex}
        binLabelTex={binLabelTex}
        withWaterFountain
        isDaylight={isDaylight}
      />

      {/* ==================== 5. POHON KETAPANG KENCANA + CAST-IRON TREE GRATES & TIERED PLANTERS ==================== */}
      {/* Barisan Pohon Peneduh Trotoar Boulevard & Forecourt (V21 GPU Instanced: 8 Pohon -> 5 Draw Calls) */}
      <InstancedSidewalkTrees trees={sidewalkTrees} isDaylight={isDaylight} />

      {/* Tiered Stone Planter Beds di Titik Transisi Strategis */}
      <TieredStonePlanter position={[15.8, 0.01, 66.2]} length={4.8} isDaylight={isDaylight} />
      <TieredStonePlanter position={[-46.2, 0.01, 45.2]} length={5.2} isDaylight={isDaylight} />
      <TieredStonePlanter position={[-6.8, 0.042, -51.0]} length={4.6} isDaylight={isDaylight} />
      <TieredStonePlanter position={[6.8, 0.042, -51.0]} length={4.6} isDaylight={isDaylight} />

      {/* ==================== 6. PEDESTRIAN FINGERPOSTS & CROSSWALK WARNING BEACONS ==================== */}
      {signs && (
        <>
          <PedestrianFingerpost
            position={[27.2, 0.01, 67.2]}
            blades={[
              { y: 2.52, yaw: 0, tex: signs.bFood },
              { y: 2.22, yaw: Math.PI, tex: signs.bLobby },
              { y: 1.92, yaw: 0.25, tex: signs.bP1 },
            ]}
          />
          <PedestrianFingerpost
            position={[-12.2, 0.01, 67.0]}
            blades={[
              { y: 2.52, yaw: 0, tex: signs.bLobby },
              { y: 2.22, yaw: Math.PI, tex: signs.bP2 },
              { y: 1.92, yaw: -Math.PI * 0.72, tex: signs.bMushola },
            ]}
          />
          <PedestrianFingerpost
            position={[41.6, 0.042, 68.8]}
            blades={[
              { y: 2.52, yaw: -Math.PI / 2, tex: signs.bFood },
              { y: 2.22, yaw: 0, tex: signs.bP1 },
              { y: 1.92, yaw: Math.PI, tex: signs.bLobby },
            ]}
          />
          <PedestrianFingerpost
            position={[-38.6, 0.042, 46.8]}
            blades={[
              { y: 2.52, yaw: Math.PI * 0.75, tex: signs.bMushola },
              { y: 2.22, yaw: -Math.PI / 2, tex: signs.bP2 },
              { y: 1.92, yaw: -0.25, tex: signs.bLobby },
            ]}
          />
        </>
      )}

      {/* Crosswalk Warning Beacons di Persimpangan Utama (V21 GPU Instanced: 6 -> 4 Draw Calls) */}
      <InstancedCrosswalkBeacons beacons={crosswalkBeacons} isDaylight={isDaylight} />

      {/* ==================== 7. V19 CERMIN CEMBUNG JALAN & RAMBU BATAS KECEPATAN 20 KM/H ==================== */}
      {/* 4 Convex Traffic Mirrors menghadap langsung ke arah kendaraan KELUAR */}
      <ConvexTrafficMirror position={[63.65, 0.01, 68.05]} rotY={Math.PI * 0.84} />
      <ConvexTrafficMirror position={[64.9, 0.01, -53.2]} rotY={-Math.PI * 0.19} />
      <ConvexTrafficMirror position={[-45.6, 0.01, 68.8]} rotY={Math.PI * 0.84} />
      <ConvexTrafficMirror position={[-71.2, 0.01, 27.2]} rotY={Math.PI * 0.75} />

      {/* 4 Rambu Batas Kecepatan 20 KM/H di Gerbang Boulevard, Masuk P1 Selatan, P1 Utara & Motor P2 */}
      <SpeedLimit20Sign position={[5.8, 0.085, 106.5]} rotY={0} tex={speed20Tex} />
      <SpeedLimit20Sign position={[72.3, 0.01, 65.8]} rotY={0} tex={speed20Tex} />
      <SpeedLimit20Sign position={[55.4, 0.01, -52.4]} rotY={Math.PI} tex={speed20Tex} />
      <SpeedLimit20Sign position={[-37.3, 0.01, 68.6]} rotY={0} tex={speed20Tex} />
    </group>
  );
}
