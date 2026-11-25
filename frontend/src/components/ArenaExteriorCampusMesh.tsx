"use client";

import React, { useEffect, useMemo } from "react";
import { createSignTexture, createWoodPlankTexture } from "./ArenaTextures";

interface CarSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
  bodyType: "sedan" | "suv" | "mpv";
}

interface MotoSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
}

function DetailedParkedCar({ x, z, rotY, color, bodyType }: CarSpec) {
  const isSuv = bodyType === "suv";
  const isMpv = bodyType === "mpv";
  const length = isMpv ? 4.48 : isSuv ? 4.36 : 4.28;
  const width = isSuv ? 1.86 : 1.78;
  const lowerH = isSuv ? 0.66 : 0.56;
  const cabinL = isMpv ? 2.68 : isSuv ? 2.38 : 2.05;
  const cabinH = isMpv ? 0.62 : isSuv ? 0.58 : 0.5;
  const cabinZ = isMpv ? -0.14 : isSuv ? -0.16 : -0.12;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Bodi Bawah Mobil */}
      <mesh position={[0, 0.24 + lowerH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, lowerH, length]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.42} />
      </mesh>
      {/* Bumper Depan & Belakang Halus */}
      <mesh position={[0, 0.3, length / 2 + 0.03]}>
        <boxGeometry args={[width * 0.96, 0.24, 0.08]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.3, -length / 2 - 0.03]}>
        <boxGeometry args={[width * 0.96, 0.24, 0.08]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Kabin Atas + Kaca Gelap */}
      <mesh position={[0, 0.24 + lowerH + cabinH / 2 - 0.03, cabinZ]} castShadow>
        <boxGeometry args={[width * 0.86, cabinH, cabinL]} />
        <meshStandardMaterial color="#1e293b" roughness={0.14} metalness={0.55} />
      </mesh>
      {/* Panel Atap Mobil */}
      <mesh position={[0, 0.24 + lowerH + cabinH - 0.01, cabinZ]}>
        <boxGeometry args={[width * 0.82, 0.05, cabinL * 0.88]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.42} />
      </mesh>
      {/* Lampu Utama Depan & Lampu Rem Belakang */}
      {[-width * 0.35, width * 0.35].map((lx, li) => (
        <React.Fragment key={`cl-${li}`}>
          <mesh position={[lx, 0.48, length / 2 + 0.008]}>
            <boxGeometry args={[0.28, 0.1, 0.02]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[lx, 0.5, -length / 2 - 0.008]}>
            <boxGeometry args={[0.3, 0.09, 0.02]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </React.Fragment>
      ))}
      {/* 4 Roda + Velg Alloy */}
      {[
        [-width / 2 + 0.06, length * 0.31],
        [width / 2 - 0.06, length * 0.31],
        [-width / 2 + 0.06, -length * 0.31],
        [width / 2 - 0.06, -length * 0.31],
      ].map(([wx, wz], wi) => (
        <group key={`cw-${wi}`} position={[wx, 0.31, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.31, 0.31, 0.22, 14]} />
            <meshStandardMaterial color="#111827" roughness={0.85} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.19, 0.19, 0.23, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.28} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DetailedParkedMotorbike({ x, z, rotY, color }: MotoSpec) {
  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Roda Depan & Belakang */}
      {[0.58, -0.56].map((wz, wi) => (
        <mesh key={`mw-${wi}`} position={[0, 0.24, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.24, 0.24, 0.11, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>
      ))}
      {/* Bodi Skuter / Motor */}
      <mesh position={[0, 0.48, -0.12]} castShadow>
        <boxGeometry args={[0.38, 0.34, 1.18]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.35} />
      </mesh>
      {/* Jok Motor Hitam */}
      <mesh position={[0, 0.68, -0.22]}>
        <boxGeometry args={[0.34, 0.1, 0.72]} />
        <meshStandardMaterial color="#1f2937" roughness={0.78} />
      </mesh>
      {/* Tameng Depan & Setang */}
      <mesh position={[0, 0.68, 0.42]} rotation={[-0.24, 0, 0]} castShadow>
        <boxGeometry args={[0.36, 0.56, 0.16]} />
        <meshStandardMaterial color={color} roughness={0.32} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.96, 0.34]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 0.68, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Lampu Depan & Belakang */}
      <mesh position={[0, 0.74, 0.51]}>
        <boxGeometry args={[0.16, 0.09, 0.02]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.62, -0.72]}>
        <boxGeometry args={[0.14, 0.07, 0.02]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

function DetailedTeamBus({
  position,
  rotY,
  bodyColor,
  stripeColor,
  signTex,
}: {
  position: [number, number, number];
  rotY: number;
  bodyColor: string;
  stripeColor: string;
  signTex: ReturnType<typeof createSignTexture> | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Bodi Utama Coach Bus 11.8m */}
      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.56, 2.76, 11.8]} />
        <meshStandardMaterial color={bodyColor} roughness={0.26} metalness={0.32} />
      </mesh>
      {/* Livery Garis Klub Samping */}
      {[-1.288, 1.288].map((sx, si) => (
        <React.Fragment key={`bs-${si}`}>
          <mesh position={[sx, 1.22, 0]}>
            <boxGeometry args={[0.015, 0.34, 11.5]} />
            <meshStandardMaterial color={stripeColor} roughness={0.35} />
          </mesh>
          {/* Kaca Panorama Penumpang Gelap */}
          <mesh position={[sx, 2.26, -0.15]}>
            <boxGeometry args={[0.02, 0.96, 10.4]} />
            <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.62} />
          </mesh>
          {signTex && (
            <mesh
              position={[sx + (si === 0 ? -0.016 : 0.016), 1.66, 0]}
              rotation={[0, si === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
            >
              <planeGeometry args={[4.8, 0.42]} />
              <meshBasicMaterial map={signTex} />
            </mesh>
          )}
        </React.Fragment>
      ))}
      {/* Kaca Depan & Belakang */}
      <mesh position={[0, 2.15, 5.91]}>
        <boxGeometry args={[2.36, 1.28, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.65} />
      </mesh>
      <mesh position={[0, 2.22, -5.91]}>
        <boxGeometry args={[2.26, 0.92, 0.03]} />
        <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.6} />
      </mesh>
      {/* Unit AC Atap Bus */}
      {[-2.2, 1.8].map((az, ai) => (
        <mesh key={`bac-${ai}`} position={[0, 3.22, az]} castShadow>
          <boxGeometry args={[1.68, 0.24, 2.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
        </mesh>
      ))}
      {/* Lampu Utama & Rem Bus */}
      {[-0.92, 0.92].map((lx, li) => (
        <React.Fragment key={`bl-${li}`}>
          <mesh position={[lx, 0.78, 5.91]}>
            <boxGeometry args={[0.38, 0.16, 0.02]} />
            <meshBasicMaterial color="#fef9c3" />
          </mesh>
          <mesh position={[lx, 0.86, -5.91]}>
            <boxGeometry args={[0.34, 0.18, 0.02]} />
            <meshBasicMaterial color="#dc2626" />
          </mesh>
        </React.Fragment>
      ))}
      {/* 6 Roda Coach Bus Besar */}
      {[
        [-1.22, 3.65],
        [1.22, 3.65],
        [-1.22, -2.55],
        [1.22, -2.55],
        [-1.22, -3.85],
        [1.22, -3.85],
      ].map(([wx, wz], wi) => (
        <group key={`bw-${wi}`} position={[wx, 0.52, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.52, 0.52, 0.32, 16]} />
            <meshStandardMaterial color="#111827" roughness={0.86} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.34, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ShadeCampusTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Cincin Tanah & Batu Taman */}
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.72, 0.78, 0.08, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.085, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.03, 12]} />
        <meshStandardMaterial color="#5c4033" roughness={0.92} />
      </mesh>
      {/* Batang Pohon Bercabang Alami */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 2.6, 8]} />
        <meshStandardMaterial color="#6b4f3a" roughness={0.88} />
      </mesh>
      {/* Kanopi Daun Berlapis Organik */}
      <mesh position={[0, 3.15, 0]} castShadow>
        <dodecahedronGeometry args={[1.48, 1]} />
        <meshStandardMaterial color="#3f6e33" roughness={0.82} />
      </mesh>
      <mesh position={[0.78, 2.75, 0.45]} castShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#4d7f3e" roughness={0.8} />
      </mesh>
      <mesh position={[-0.75, 2.82, -0.42]} castShadow>
        <dodecahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#365e2b" roughness={0.84} />
      </mesh>
      <mesh position={[0.18, 3.92, -0.22]} castShadow>
        <dodecahedronGeometry args={[0.96, 1]} />
        <meshStandardMaterial color="#588e47" roughness={0.78} />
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
  oakTex: ReturnType<typeof createWoodPlankTexture> | null;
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

function BoomGateCheckpoint({
  position,
  rotY = 0,
  armLength = 3.4,
}: {
  position: [number, number, number];
  rotY?: number;
  armLength?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Pulau Median Beton Pos Parkir */}
      <mesh position={[0, 0.09, 0]} receiveShadow>
        <boxGeometry args={[1.65, 0.18, 4.4]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      {/* Pos Jaga Batu & Kaca Modern */}
      <mesh position={[0, 1.24, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[1.28, 2.12, 1.65]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.55} />
      </mesh>
      <mesh position={[0, 1.42, -0.5]}>
        <boxGeometry args={[1.32, 0.88, 1.42]} />
        <meshStandardMaterial color="#1e293b" roughness={0.18} metalness={0.55} />
      </mesh>
      <mesh position={[0, 2.36, -0.5]} castShadow>
        <boxGeometry args={[1.48, 0.14, 1.9]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} />
      </mesh>
      {/* Mesin Dispenser Tiket & Palang Parkir Otomatis Kiri-Kanan */}
      {[-1, 1].map((side, si) => (
        <group key={`bg-${si}`} position={[side * 0.62, 0.18, 1.15]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <boxGeometry args={[0.32, 1.08, 0.34]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[0.34, 0.22, 0.36]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          {/* Lengan Palang Putih-Merah */}
          <mesh position={[side * (armLength / 2 + 0.12), 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, armLength, 8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          {[-0.9, 0, 0.9].map((stOff, sti) => (
            <mesh
              key={`st-${sti}`}
              position={[side * (armLength / 2 + 0.12 + stOff), 0.92, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.043, 0.043, 0.34, 8]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function ZebraCrosswalk({
  position,
  rotY = 0,
  width = 6.6,
  stripeLen = 2.8,
}: {
  position: [number, number, number];
  rotY?: number;
  width?: number;
  stripeLen?: number;
}) {
  const count = Math.floor(width / 0.85);
  const xs = Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * 0.85);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {xs.map((sx, si) => (
        <mesh key={`zc-${si}`} rotation={[-Math.PI / 2, 0, 0]} position={[sx, -0.02, 0]}>
          <planeGeometry args={[0.44, stripeLen]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
      ))}
    </group>
  );
}

function RoadLaneArrow({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0.45]}>
        <planeGeometry args={[0.24, 1.8]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -0.65]}>
        <circleGeometry args={[0.58, 3]} />
        <meshBasicMaterial color="#f1f5f9" />
      </mesh>
    </group>
  );
}

function CampusStreetLamp({
  position,
  rotY = 0,
  isDaylight,
}: {
  position: [number, number, number];
  rotY?: number;
  isDaylight: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 6.4, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0.62, 6.32, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[1.35, 0.08, 0.12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[1.15, 6.18, 0]}>
        <boxGeometry args={[0.48, 0.06, 0.24]} />
        <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
      </mesh>
    </group>
  );
}

/**
 * V11-6: EXTERIOR STADIUM CAMPUS (1:1 Mockup Item 5 & Master Site Plan Final!)
 * - 2-Lane Asphalt Ring Road Network + Garis Putus-Putus + Panah Lajur + 5 Zebra Crossings + 3 Boom-Gate Pos Parkir + Lampu Jalan
 * - East & SE Car Parking Lot (32 Mobil 3D Realistis + 3 Pulau Pohon Rindang + Garis Parkir)
 * - SW Sheltered Motorcycle Parking (Kanopi Polikarbonat Baja + 38 Motor 3D Rapi)
 * - West Team Bus Drop-Off Court (2 Bus Tim Resmi Full-Size BTS & BSP + Tangga Naik ke Podium Barat +0.85m)
 * - Stone Pedestrian Plaza + Bollards Pengaman + 4 Taman Kecil (Pocket Parks dengan Rumput, Semak, Pohon & Bangku Kayu)!
 */
export function ArenaExteriorCampusMesh({ isDaylight = true }: { isDaylight?: boolean }) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const homeBusTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BINTANG TIMUR  ·  OFFICIAL TEAM COACH", {
            width: 896,
            height: 96,
            bg: "#991b1b",
            fg: "#ffffff",
            fontSize: 34,
          })
        : null,
    [],
  );
  const awayBusTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BLACK STEEL  ·  OFFICIAL TEAM COACH", {
            width: 896,
            height: 96,
            bg: "#1e3a8a",
            fg: "#f8fafc",
            fontSize: 34,
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      homeBusTex?.dispose();
      awayBusTex?.dispose();
    };
  }, [oakTex, homeBusTex, awayBusTex]);

  // 32 Mobil Realistis di Parkiran Mobil Sisi Timur (X: +30..+57, Z: -30..+46)
  const parkedCars = useMemo<CarSpec[]>(() => {
    const palette = [
      "#f8fafc",
      "#cbd5e1",
      "#475569",
      "#1e293b",
      "#94a3b8",
      "#1e3a8a",
      "#e2e8f0",
      "#334155",
    ];
    const types: Array<"sedan" | "suv" | "mpv"> = ["sedan", "suv", "mpv"];
    const zsNorth = [-27.0, -23.8, -20.6, -17.4, -14.2, -11.0, -7.8, -4.6];
    const zsSouth = [5.2, 8.4, 11.6, 14.8, 18.0, 21.2, 24.4, 27.6];
    const list: CarSpec[] = [];
    let idx = 0;

    for (const z of zsNorth) {
      list.push({
        x: 32.2,
        z,
        rotY: Math.PI / 2,
        color: palette[idx % palette.length],
        bodyType: types[idx % 3],
      });
      idx++;
      list.push({
        x: 42.6,
        z,
        rotY: -Math.PI / 2,
        color: palette[idx % palette.length],
        bodyType: types[idx % 3],
      });
      idx++;
    }
    for (const z of zsSouth) {
      list.push({
        x: 32.2,
        z,
        rotY: Math.PI / 2,
        color: palette[idx % palette.length],
        bodyType: types[idx % 3],
      });
      idx++;
      list.push({
        x: 48.2,
        z,
        rotY: Math.PI / 2,
        color: palette[idx % palette.length],
        bodyType: types[idx % 3],
      });
      idx++;
    }
    return list;
  }, []);

  // 38 Motor/Skuter Rapi di Parkiran Motor Beratap Barat Daya (X: -53.2..-29.8, Z: +45.6 & +51.2)
  const parkedMotos = useMemo<MotoSpec[]>(() => {
    const motoColors = ["#111827", "#f8fafc", "#334155", "#991b1b", "#1e3a8a", "#475569", "#d6d3d1"];
    const list: MotoSpec[] = [];
    let m = 0;
    for (let x = -52.4; x <= -30.2; x += 1.22) {
      list.push({
        x: Number(x.toFixed(2)),
        z: 46.15,
        rotY: 0,
        color: motoColors[m % motoColors.length],
      });
      m++;
      list.push({
        x: Number(x.toFixed(2)),
        z: 51.35,
        rotY: Math.PI,
        color: motoColors[m % motoColors.length],
      });
      m++;
    }
    return list;
  }, []);

  const southDashXs = useMemo(
    () => Array.from({ length: 22 }, (_, i) => -60 + i * 5.8),
    [],
  );
  const sideDashZs = useMemo(
    () => Array.from({ length: 18 }, (_, i) => -40 + i * 5.8),
    [],
  );
  const southPlazaBollardXs = [
    -23.5, -20.5, -17.5, -14.5, -11.5, -8.5, -6.4, -4.2, -2.1, 2.1, 4.2, 6.4, 8.5, 11.5, 14.5,
    17.5, 20.5, 23.5,
  ];

  const asphaltColor = isDaylight ? "#2c333e" : "#181f29";
  const lawnColor = isDaylight ? "#55833d" : "#243b1d";
  const outerTurfColor = isDaylight ? "#638f49" : "#1c2e17";
  const plazaStoneColor = isDaylight ? "#ded9d0" : "#8b929e";

  return (
    <group>
      {/* ==================== 1. BENTANG RUMPUT HIJAU KAMPUS STADION (y = -0.048m, bebas shadow-striping & Z-fight!) ==================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.048, 8]}>
        <planeGeometry args={[244, 210]} />
        <meshStandardMaterial color={outerTurfColor} roughness={0.94} metalness={0.02} />
      </mesh>

      {/* ==================== 2. JARINGAN JALAN RAYA ASPAL 2 LAJUR MENGELILINGI KOMPLEKS (y = -0.032m) ==================== */}
      <group>
        {/* Jalan Raya Utama Selatan (Z: +56.0 .. +63.6) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, -0.032, 59.8]} receiveShadow>
          <planeGeometry args={[136.0, 7.6]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        {/* Jalan Raya Utara (Z: -46.6 .. -39.2) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, -0.032, -42.9]} receiveShadow>
          <planeGeometry args={[136.0, 7.4]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        {/* Jalan Raya Timur (X: +59.2 .. +66.8) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[63.0, -0.031, 8.5]} receiveShadow>
          <planeGeometry args={[7.6, 110.2]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>
        {/* Jalan Raya Barat (X: -66.8 .. -59.2) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-63.0, -0.031, 8.5]} receiveShadow>
          <planeGeometry args={[7.6, 110.2]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Marka Garis Putus-Putus Putih Jalan Raya */}
        {southDashXs.map((dx, di) => (
          <React.Fragment key={`rdx-${di}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[dx, -0.021, 59.8]}>
              <planeGeometry args={[2.6, 0.16]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[dx, -0.021, -42.9]}>
              <planeGeometry args={[2.6, 0.16]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          </React.Fragment>
        ))}
        {sideDashZs.map((dz, dzi) => (
          <React.Fragment key={`rdz-${dzi}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[63.0, -0.02, dz]}>
              <planeGeometry args={[0.16, 2.6]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-63.0, -0.02, dz]}>
              <planeGeometry args={[0.16, 2.6]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
          </React.Fragment>
        ))}

        {/* Panah Arah Lajur Kendaraan & 5 Zebra Cross Pejalan Kaki */}
        <RoadLaneArrow position={[-18.0, 0, 58.0]} rotY={-Math.PI / 2} />
        <RoadLaneArrow position={[18.0, 0, 61.6]} rotY={Math.PI / 2} />
        <RoadLaneArrow position={[61.2, 0, 26.0]} rotY={0} />
        <RoadLaneArrow position={[64.8, 0, -12.0]} rotY={Math.PI} />
        <RoadLaneArrow position={[-61.2, 0, 22.0]} rotY={Math.PI} />

        <ZebraCrosswalk position={[0, 0, 59.8]} rotY={Math.PI / 2} width={6.8} stripeLen={3.2} />
        <ZebraCrosswalk position={[43.5, 0, 54.6]} rotY={0} width={7.2} stripeLen={2.6} />
        <ZebraCrosswalk position={[-25.5, 0, 54.6]} rotY={0} width={6.0} stripeLen={2.4} />
        <ZebraCrosswalk position={[-57.8, 0, 0]} rotY={Math.PI / 2} width={6.4} stripeLen={2.5} />
        <ZebraCrosswalk position={[43.5, 0, -38.2]} rotY={0} width={7.2} stripeLen={2.6} />
      </group>

      {/* ==================== 3. WALKING AREA / PLAZA BATU PEJALAN KAKI, BOLLARDS & 4 TAMAN KECIL ==================== */}
      <group>
        {/* Apron Walking Area Utama Mengelilingi Stadion & Podium Barat (y = -0.014m, aman di bawah lantai interior +0.016m!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.014, 8.2]} receiveShadow>
          <planeGeometry args={[56.4, 95.2]} />
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-35.8, -0.013, 0]} receiveShadow>
          <planeGeometry args={[16.2, 74.0]} />
          <meshStandardMaterial color={plazaStoneColor} roughness={0.74} />
        </mesh>

        {/* Anak Tangga Lebar Natural di Depan Kanopi Kayu Main Entrance Selatan (z = +45.2 .. +47.8) */}
        {[0, 1].map((st) => (
          <mesh key={`est-${st}`} position={[0, 0.03 + st * 0.04, 46.8 - st * 0.85]} receiveShadow>
            <boxGeometry args={[13.6, 0.06, 1.1]} />
            <meshStandardMaterial color="#e7e2d8" roughness={0.62} />
          </mesh>
        ))}

        {/* Deretan Bollards Pengaman Pejalan Kaki di Tepi Plaza Selatan */}
        {southPlazaBollardXs.map((bx, bi) => (
          <group key={`sbol-${bi}`} position={[bx, 0, 55.2]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.12, 0.84, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <cylinderGeometry args={[0.114, 0.114, 0.06, 10]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}

        {/* DUA TAMAN KECIL (POCKET PARKS) KIRI & KANAN MAIN ENTRANCE SELATAN (X = ±15.6, Z = +49.8) */}
        {[-15.6, 15.6].map((px, pi) => (
          <group key={`spark-${pi}`} position={[px, 0, 49.8]}>
            {/* Bingkai Curb Batu Taman */}
            <mesh position={[0, 0.09, 0]} receiveShadow>
              <boxGeometry args={[13.8, 0.18, 7.6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            {/* Hamparan Rumput Hijau Rapi */}
            <mesh position={[0, 0.19, 0]} receiveShadow>
              <boxGeometry args={[13.2, 0.04, 7.0]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            {/* Jalan Setapak Batu Tengah Taman */}
            <mesh position={[0, 0.215, 0]} receiveShadow>
              <boxGeometry args={[3.2, 0.02, 7.05]} />
              <meshStandardMaterial color="#e5e0d6" roughness={0.68} />
            </mesh>
            {/* Semak Perdu Rapi di Tepi Taman */}
            {[-4.2, 4.2].map((hx, hi) => (
              <mesh key={`shdg-${hi}`} position={[hx, 0.42, 3.1]} castShadow>
                <boxGeometry args={[3.8, 0.44, 0.55]} />
                <meshStandardMaterial color="#3f6e33" roughness={0.86} />
              </mesh>
            ))}
            {/* 2 Bangku Taman Kayu Oak Menghadap Jalan Setapak */}
            <OutdoorParkBench position={[-2.3, 0.2, 0]} rotY={Math.PI / 2} oakTex={oakTex} />
            <OutdoorParkBench position={[2.3, 0.2, 0]} rotY={-Math.PI / 2} oakTex={oakTex} />
            {/* 4 Pohon Rindang di Sudut Taman Kecil */}
            <ShadeCampusTree position={[-4.8, 0.18, -2.1]} scale={0.92} />
            <ShadeCampusTree position={[4.8, 0.18, -2.1]} scale={0.96} />
            <ShadeCampusTree position={[-4.8, 0.18, 2.0]} scale={0.88} />
            <ShadeCampusTree position={[4.8, 0.18, 2.0]} scale={0.94} />
          </group>
        ))}

        {/* DUA TAMAN KECIL PENDAMPING KOMPLEKS PEMAIN BARAT (NW z=-29.8 & SW z=+29.8) */}
        {[-29.8, 29.8].map((pz, pzi) => (
          <group key={`wpark-${pzi}`} position={[-34.2, 0, pz]}>
            <mesh position={[0, 0.09, 0]} receiveShadow>
              <boxGeometry args={[14.4, 0.18, 6.8]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.19, 0]} receiveShadow>
              <boxGeometry args={[13.8, 0.04, 6.2]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            <OutdoorParkBench
              position={[0, 0.2, pzi === 0 ? -2.2 : 2.2]}
              rotY={pzi === 0 ? 0 : Math.PI}
              oakTex={oakTex}
            />
            <ShadeCampusTree position={[-4.8, 0.18, 0]} scale={0.95} />
            <ShadeCampusTree position={[0.4, 0.18, pzi === 0 ? 1.4 : -1.4]} scale={0.86} />
            <ShadeCampusTree position={[4.8, 0.18, 0]} scale={0.92} />
          </group>
        ))}
      </group>

      {/* ==================== 4. PARKIRAN MOBIL TIMUR & TENGGARA + PULAU POHON + POS BOOM-GATE ==================== */}
      <group>
        {/* Pelataran Aspal Parkir Mobil (X: +28.4 .. +58.8, Z: -38.8 .. +55.8) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[43.6, -0.029, 8.5]} receiveShadow>
          <planeGeometry args={[30.6, 94.8]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Pos Boom-Gate Parkir Mobil Selatan & Utara */}
        <BoomGateCheckpoint position={[43.5, 0, 52.0]} rotY={0} armLength={3.2} />
        <BoomGateCheckpoint position={[43.5, 0, -35.2]} rotY={Math.PI} armLength={3.2} />

        {/* 3 Pulau Taman Pohon Peneduh di Tengah Parkiran Mobil */}
        {[
          [37.4, -16.0, 26.0],
          [37.4, 16.4, 26.0],
          [53.4, 16.4, 26.0],
        ].map(([ix, iz, ilen], ii) => (
          <group key={`pisl-${ii}`} position={[ix, 0, iz]}>
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <boxGeometry args={[2.2, 0.16, ilen]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[1.8, 0.03, ilen - 0.4]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            {[-9.5, -3.2, 3.2, 9.5].map((tz, ti) => (
              <ShadeCampusTree key={`pt-${ti}`} position={[0, 0.16, tz]} scale={0.88} />
            ))}
          </group>
        ))}

        {/* Garis Putih Petak Parkir Mobil */}
        {Array.from({ length: 9 }, (_, i) => -28.6 + i * 3.2).map((lz, li) => (
          <React.Fragment key={`pbln-${li}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[32.2, -0.02, lz]}>
              <planeGeometry args={[4.8, 0.1]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[42.6, -0.02, lz]}>
              <planeGeometry args={[4.8, 0.1]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          </React.Fragment>
        ))}
        {Array.from({ length: 9 }, (_, i) => 3.6 + i * 3.2).map((lz, li) => (
          <React.Fragment key={`pbls-${li}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[32.2, -0.02, lz]}>
              <planeGeometry args={[4.8, 0.1]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[48.2, -0.02, lz]}>
              <planeGeometry args={[4.8, 0.1]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          </React.Fragment>
        ))}

        {/* 32 Mobil Parkir Realistis */}
        {parkedCars.map((car, ci) => (
          <DetailedParkedCar key={`car-${ci}`} {...car} />
        ))}
      </group>

      {/* ==================== 5. PARKIRAN MOTOR BERATAP SISI BARAT DAYA (38 MOTOR + KANOPI POLIKARBONAT!) ==================== */}
      <group>
        {/* Pelataran Aspal Parkir Motor (X: -56.5 .. -24.0, Z: +43.2 .. +55.8) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-40.2, -0.029, 49.5]} receiveShadow>
          <planeGeometry args={[32.8, 12.6]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Pos Boom-Gate Khusus Motor */}
        <BoomGateCheckpoint position={[-25.6, 0, 52.6]} rotY={0} armLength={2.1} />

        {/* Struktur Kanopi Baja & Atap Polikarbonat Bening Teduh (Melindungi 2 Baris Motor!) */}
        <group position={[-41.3, 0, 48.75]}>
          {[-11.5, -5.75, 0, 5.75, 11.5].map((cx, ci) => (
            <React.Fragment key={`mcol-${ci}`}>
              <mesh position={[cx, 1.38, -3.2]} castShadow>
                <boxGeometry args={[0.14, 2.76, 0.14]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[cx, 1.38, 3.2]} castShadow>
                <boxGeometry args={[0.14, 2.76, 0.14]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[cx, 2.78, 0]}>
                <boxGeometry args={[0.12, 0.14, 6.8]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
              </mesh>
            </React.Fragment>
          ))}
          {/* Frame Balok Memanjang & Panel Atap Polikarbonat Frosted */}
          {[-3.2, 0, 3.2].map((rz, ri) => (
            <mesh key={`mbeam-${ri}`} position={[0, 2.82, rz]}>
              <boxGeometry args={[24.4, 0.12, 0.12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 2.89, 0]} castShadow>
            <boxGeometry args={[24.4, 0.05, 6.9]} />
            <meshStandardMaterial
              color="#e2e8f0"
              transparent
              opacity={0.58}
              roughness={0.22}
              metalness={0.18}
            />
          </mesh>
        </group>

        {/* Garis Putih Petak Motor */}
        {Array.from({ length: 20 }, (_, i) => -53.0 + i * 1.22).map((mx, mi) => (
          <React.Fragment key={`mline-${mi}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.02, 46.15]}>
              <planeGeometry args={[0.07, 1.9]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx, -0.02, 51.35]}>
              <planeGeometry args={[0.07, 1.9]} />
              <meshBasicMaterial color="#cbd5e1" />
            </mesh>
          </React.Fragment>
        ))}

        {/* 38 Motor/Skuter Terparkir Rapi */}
        {parkedMotos.map((m, mi) => (
          <DetailedParkedMotorbike key={`moto-${mi}`} {...m} />
        ))}
      </group>

      {/* ==================== 6. DROP-OFF KHUSUS BUS TIM PEMAIN SISI BARAT (2 BUS TIM FULL-SIZE!) ==================== */}
      <group>
        {/* Pelataran Aspal Drop-Off Bus Tim (X: -59.2 .. -43.2, Z: -34.0 .. +34.0) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-51.2, -0.029, 0]} receiveShadow>
          <planeGeometry args={[16.2, 68.0]} />
          <meshStandardMaterial color={asphaltColor} roughness={0.86} />
        </mesh>

        {/* Pulau Hijau Pemisah Jalan Barat & Area Steril Bus Tim */}
        {[-16.5, 16.5].map((iz, ii) => (
          <group key={`bisl-${ii}`} position={[-58.4, 0, iz]}>
            <mesh position={[0, 0.08, 0]} receiveShadow>
              <boxGeometry args={[2.1, 0.16, 18.0]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <boxGeometry args={[1.7, 0.03, 17.5]} />
              <meshStandardMaterial color={lawnColor} roughness={0.9} />
            </mesh>
            <ShadeCampusTree position={[0, 0.16, -5.5]} scale={0.9} />
            <ShadeCampusTree position={[0, 0.16, 5.5]} scale={0.9} />
          </group>
        ))}

        {/* Tangga & Selasar Batu Akses Pemain dari Bus ke Podium Kompleks Barat (+0.85m) */}
        {[0, 1, 2, 3].map((st) => (
          <mesh key={`wbst-${st}`} position={[-43.7 + st * 0.4, 0.11 + st * 0.2, 0]} receiveShadow>
            <boxGeometry args={[0.45, 0.22, 10.4]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.72} />
          </mesh>
        ))}

        {/* 2 Official Team Coach Buses: Home (Bintang Timur) & Away (Black Steel) */}
        <DetailedTeamBus
          position={[-47.2, 0, 11.8]}
          rotY={0}
          bodyColor="#f8fafc"
          stripeColor="#dc2626"
          signTex={homeBusTex}
        />
        <DetailedTeamBus
          position={[-47.2, 0, -11.8]}
          rotY={0}
          bodyColor="#334155"
          stripeColor="#0284c7"
          signTex={awayBusTex}
        />
      </group>

      {/* ==================== 7. DERETAN POHON PERIMETER & 14 LAMPU JALAN ARSITEKTURAL ==================== */}
      <group>
        {[
          [-32, 65.8],
          [-16, 65.8],
          [16, 65.8],
          [32, 65.8],
          [69.2, -26],
          [69.2, -6],
          [69.2, 16],
          [69.2, 38],
          [-69.2, -22],
          [-69.2, 18],
          [-18, -48.8],
          [18, -48.8],
        ].map(([tx, tz], ti) => (
          <ShadeCampusTree key={`ptree-${ti}`} position={[tx, 0, tz]} scale={1.04} />
        ))}

        {[
          [-24, 55.6, -Math.PI / 2],
          [24, 55.6, -Math.PI / 2],
          [-48, 55.6, -Math.PI / 2],
          [58.6, 36, Math.PI],
          [58.6, 8, Math.PI],
          [58.6, -20, Math.PI],
          [-58.6, 28, 0],
          [-58.6, -24, 0],
          [28.2, 22, 0],
          [28.2, -16, 0],
        ].map(([lx, lz, lrot], li) => (
          <CampusStreetLamp
            key={`slamp-${li}`}
            position={[lx, 0, lz]}
            rotY={lrot}
            isDaylight={isDaylight}
          />
        ))}
      </group>
    </group>
  );
}
