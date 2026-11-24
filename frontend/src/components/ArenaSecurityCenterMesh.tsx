"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createCctvFeedTexture,
  createEvacMapTexture,
  createServerRackTexture,
  createShiftRosterTexture,
  createWovenRugTexture,
} from "./ArenaTextures";
import {
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
  SwivelOperatorChair,
  getCurvedConsoleArcGeometry,
} from "./OrganicFurnitureGeometry";

/**
 * STADIUM SECURITY & CCTV COMMAND CENTER + 24H STAFF BREAK LOUNGE & PANTRY (Item 6 v7.1)
 * Terletak di ruang strategis balik dinding utara Mix Zone (x: -6.4..+6.4, z: -60.20..-51.45, center z = -55.82)
 * Terhubung fisik melalui Pintu RFID Nyata di dinding selatan ruang (x = 0, z = -51.45)!
 */
export function ArenaSecurityCenterMesh({
  slateTex,
  isCutawayOverview,
  lightsActive,
}: {
  slateTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
  lightsActive: boolean;
}) {
  const camFeeds = useMemo(() => {
    if (typeof document === "undefined") return [];
    const specs: Array<{
      id: string;
      title: string;
      type: "court" | "tunnel" | "gates" | "stands" | "vip" | "telemetry";
      col: number;
      row: number;
    }> = [
      { id: "CAM-01", title: "MAIN COURT", type: "court", col: -1, row: 1 },
      { id: "CAM-02", title: "TUNNEL & MIX ZONE", type: "tunnel", col: 0, row: 1 },
      { id: "CAM-03", title: "GATE B TURNSTILES", type: "gates", col: 1, row: 1 },
      { id: "CAM-04", title: "EAST & WEST STANDS", type: "stands", col: -1, row: 0 },
      { id: "CAM-05", title: "VIP SUITE CORRIDOR", type: "vip", col: 0, row: 0 },
      { id: "CAM-06", title: "ACCESS TELEMETRY", type: "telemetry", col: 1, row: 0 },
    ];
    return specs.map((s) => ({
      ...s,
      tex: createCctvFeedTexture(s.id, s.title, s.type),
    }));
  }, []);

  const rackTex = useMemo(
    () => (typeof document !== "undefined" ? createServerRackTexture() : null),
    [],
  );
  const shiftTex = useMemo(
    () => (typeof document !== "undefined" ? createShiftRosterTexture() : null),
    [],
  );
  const evacTex = useMemo(
    () => (typeof document !== "undefined" ? createEvacMapTexture() : null),
    [],
  );
  const rugTex = useMemo(
    () => (typeof document !== "undefined" ? createWovenRugTexture("slate") : null),
    [],
  );

  // 2-Tier Curved Operator Console Geometries (cached via OrganicFurnitureGeometry)
  const consoleBase = useMemo(
    () => getCurvedConsoleArcGeometry(3.15, 3.85, Math.PI * 0.26, Math.PI * 0.74, 0.72),
    [],
  );
  const consoleTop = useMemo(
    () => getCurvedConsoleArcGeometry(2.94, 3.96, Math.PI * 0.25, Math.PI * 0.75, 0.06),
    [],
  );
  const consoleRiser = useMemo(
    () => getCurvedConsoleArcGeometry(3.66, 3.98, Math.PI * 0.26, Math.PI * 0.74, 0.22),
    [],
  );

  useEffect(() => {
    return () => {
      camFeeds.forEach((c) => c.tex.dispose());
      rackTex?.dispose();
      shiftTex?.dispose();
      evacTex?.dispose();
      rugTex?.dispose();
    };
  }, [camFeeds, rackTex, shiftTex, evacTex, rugTex]);

  const opAngles = [Math.PI * 0.33, Math.PI * 0.44, Math.PI * 0.56, Math.PI * 0.67];

  // Semua koordinat lokal di dalam group berpusat di [0, 0, -55.82] (rentang lokal z: -4.38..+4.37, x: -6.4..+6.4)
  return (
    <group position={[0, 0, -55.82]}>
      {/* Lantai Slate Gelap Antistatik Command Center */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]} receiveShadow>
        <planeGeometry args={[12.8, 8.8]} />
        <meshStandardMaterial map={slateTex || undefined} color="#2c3542" roughness={0.48} metalness={0.12} />
      </mesh>

      {/* Plafon Slate + Recessed Architectural LED Strips + Cyan Cove Trim (Terbuka saat Cutaway!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[12.8, 0.14, 8.8]} />
            <meshStandardMaterial color="#1f2633" roughness={0.84} />
          </mesh>
          {[-2.2, 0.5, 2.8].map((zs, i) => (
            <mesh key={`scl-${i}`} position={[0, 3.51, zs]}>
              <boxGeometry args={[10.4, 0.04, 0.14]} />
              <meshBasicMaterial color="#e0f2fe" />
            </mesh>
          ))}
        </group>
      )}
      <mesh position={[0, 3.4, -4.22]}>
        <boxGeometry args={[12.4, 0.05, 0.05]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Dinding Utara Command Center (z = -4.36 lokal -> -60.18 world) */}
      <mesh position={[0, 1.82, -4.32]} receiveShadow>
        <boxGeometry args={[12.8, 3.64, 0.16]} />
        <meshStandardMaterial map={slateTex || undefined} color="#343f4f" roughness={0.72} />
      </mesh>

      {/* Aksen Dinding Slat Kayu Oak Hangat di Zona Break & Pantry (Sisi Barat x = -6.20) */}
      {[-3.6, -3.2, -2.8, -2.4, -2.0, -1.6, -1.2, -0.8, -0.4, 0.0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map(
        (zs, i) => (
          <mesh key={`sslat-${i}`} position={[-6.2, 1.66, zs]}>
            <boxGeometry args={[0.05, 3.3, 0.12]} />
            <meshStandardMaterial color="#966c47" roughness={0.62} />
          </mesh>
        ),
      )}

      {/* ==================== ZONA A: 6-SCREEN CCTV VIDEO WALL + 2-TIER CURVED CONSOLE + 3 SERVER RACKS ==================== */}
      <mesh position={[1.18, 2.08, -4.16]}>
        <boxGeometry args={[6.7, 2.55, 0.14]} />
        <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.5} />
      </mesh>
      {camFeeds.map((cam, ci) => {
        const angle = -cam.col * 0.09;
        const x = 1.18 + cam.col * 2.06;
        const z = -4.02 + Math.abs(cam.col) * 0.12;
        const y = cam.row === 1 ? 2.64 : 1.5;
        return (
          <group key={`cam-${ci}`} position={[x, y, z]} rotation={[0, angle, 0]}>
            <mesh>
              <boxGeometry args={[1.96, 1.08, 0.06]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.036]}>
              <planeGeometry args={[1.88, 1.0]} />
              <meshBasicMaterial map={cam.tex} />
            </mesh>
          </group>
        );
      })}

      {/* 2-Tier Curved Operator Console Desk (Walnut + Matte Charcoal) */}
      <group position={[1.18, 0, 1.82]}>
        <mesh geometry={consoleBase} position={[0, 0.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e2532" roughness={0.55} metalness={0.22} />
        </mesh>
        <mesh geometry={consoleTop} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#42332a" roughness={0.36} />
        </mesh>
        <mesh geometry={consoleRiser} position={[0, 0.8, 0]}>
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
      </group>

      {/* 4 Operator Workstations (Dual Monitors + Keyboard + PTZ Joystick + HT) & 4 Kursi Swivel Mesh */}
      {opAngles.map((ang, idx) => {
        const wx = 1.18 + Math.cos(ang) * 3.44;
        const wz = 1.82 - Math.sin(ang) * 3.44;
        const cx = 1.18 + Math.cos(ang) * 2.62;
        const cz = 1.82 - Math.sin(ang) * 2.62;
        const rotY = ang - Math.PI / 2;
        return (
          <React.Fragment key={`opws-${idx}`}>
            <group position={[wx, 0.8, wz]} rotation={[0, rotY, 0]}>
              {[-0.25, 0.25].map((mx, mi) => (
                <group key={`dm-${mi}`} position={[mx, 0.26, -0.2]} rotation={[0, mi === 0 ? 0.14 : -0.14, 0]}>
                  <mesh>
                    <boxGeometry args={[0.45, 0.27, 0.024]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
                  </mesh>
                  {camFeeds.length > 0 && (
                    <mesh position={[0, 0, 0.015]}>
                      <planeGeometry args={[0.41, 0.23]} />
                      <meshBasicMaterial map={camFeeds[(idx + mi * 3) % camFeeds.length].tex} />
                    </mesh>
                  )}
                  <mesh position={[0, -0.16, -0.02]}>
                    <boxGeometry args={[0.045, 0.19, 0.04]} />
                    <meshStandardMaterial color="#334155" metalness={0.7} />
                  </mesh>
                </group>
              ))}
              {/* Keyboard + PTZ Joystick + Security HT Walkie-Talkie */}
              <mesh position={[-0.08, 0.02, 0.1]}>
                <boxGeometry args={[0.35, 0.02, 0.13]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              </mesh>
              <mesh position={[0.24, 0.03, 0.1]}>
                <boxGeometry args={[0.14, 0.04, 0.14]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} />
              </mesh>
              <mesh position={[0.24, 0.09, 0.1]}>
                <cylinderGeometry args={[0.014, 0.02, 0.1, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.6} />
              </mesh>
              <mesh position={[-0.33, 0.09, 0.07]}>
                <boxGeometry args={[0.05, 0.15, 0.038]} />
                <meshStandardMaterial color="#111827" roughness={0.5} />
              </mesh>
            </group>
            <SwivelOperatorChair position={[cx, 0, cz]} rotationY={rotY} accentColor="#1f2937" />
          </React.Fragment>
        );
      })}

      {/* 3 Lemari Server Rack 42U Berlampu LED + Peta Evakuasi + APAR Merah 3D (Dinding Timur x = +5.75) */}
      {[-2.6, -1.5, -0.4].map((zr, ri) => (
        <group key={`srk-${ri}`} position={[5.76, 1.15, zr]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 2.3, 0.9]} />
            <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
          </mesh>
          {rackTex && (
            <mesh position={[-0.47, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.8, 2.12]} />
              <meshBasicMaterial map={rackTex} />
            </mesh>
          )}
        </group>
      ))}
      {evacTex && (
        <mesh position={[6.22, 1.78, 1.55]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.75, 1.32]} />
          <meshBasicMaterial map={evacTex} />
        </mesh>
      )}
      {/* APAR Tabung Pemadam Kebakaran Merah 3D */}
      <group position={[5.92, 0, 2.75]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.52, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.59, 0]}>
          <cylinderGeometry args={[0.03, 0.085, 0.1, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[0.05, 0.08, 0.14]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>

      {/* ==================== ZONA B (SAYAP BARAT): 24H STAFF BREAK LOUNGE, GLASS FRIDGE, PANTRY & LOCKERS ==================== */}
      {/* Karpet Tenun Zona Break */}
      <mesh position={[-4.05, 0.02, 0.85]} receiveShadow>
        <boxGeometry args={[3.35, 0.02, 3.4]} />
        <meshStandardMaterial map={rugTex || undefined} color="#3a4351" roughness={0.92} />
      </mesh>

      {/* Sofa Organik IKEA-Style 2-Seater + Meja Break Oval Walnut + Tanaman Monstera */}
      <OrganicIkeaSofa2Seater
        position={[-5.25, 0.02, 0.9]}
        rotationY={Math.PI / 2}
        fabricColor="#d5ccc0"
        pillowColors={["#475569", "#6b7f72"]}
      />
      <OvalWalnutCoffeeTable position={[-3.82, 0.02, 0.9]} rotationY={Math.PI / 2} rx={0.78} rz={0.44} />
      <PottedMonsteraPlant position={[-5.62, 0.02, -0.58]} />

      {/* Staff Pantry Counter: Espresso Machine, Electric Kettle & Hot/Cold Water Dispenser */}
      <group position={[-5.65, 0, -1.85]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.75, 0.92, 0.68]} />
          <meshStandardMaterial color="#272f3d" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[1.8, 0.06, 0.72]} />
          <meshStandardMaterial color="#dcd8d0" roughness={0.32} />
        </mesh>
        {/* Espresso Machine Chrome */}
        <mesh position={[-0.42, 1.15, -0.04]} castShadow>
          <boxGeometry args={[0.38, 0.36, 0.34]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-0.42, 1.07, 0.13]}>
          <boxGeometry args={[0.32, 0.18, 0.03]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Kettle Listrik */}
        <mesh position={[0.02, 1.08, -0.04]}>
          <cylinderGeometry args={[0.075, 0.095, 0.22, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.25} />
        </mesh>
        {/* Water Dispenser + Galon Biru */}
        <mesh position={[0.45, 1.19, -0.04]}>
          <boxGeometry args={[0.34, 0.44, 0.34]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
        </mesh>
        <mesh position={[0.45, 1.58, -0.04]}>
          <cylinderGeometry args={[0.13, 0.13, 0.36, 14]} />
          <meshStandardMaterial color="#38bdf8" transparent opacity={0.55} roughness={0.1} />
        </mesh>
      </group>

      {/* Papan Jadwal Shift 24 Jam (Backlit) di Atas Pantry */}
      {shiftTex && (
        <mesh position={[-6.12, 2.02, -1.85]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.62, 1.08]} />
          <meshBasicMaterial map={shiftTex} />
        </mesh>
      )}

      {/* Kulkas Minuman & Snack Pintu Kaca Menyala di Sudut Utara-Barat */}
      <IlluminatedGlassFridge position={[-5.62, 0, -3.4]} rotationY={Math.PI / 2} height={1.88} />

      {/* 3 Loker Perlengkapan Sekuriti (Rompi, Senter, HT Cadangan) di Dinding Utara-Barat */}
      {[-4.15, -3.55, -2.95].map((xl, li) => (
        <group key={`seclkr-${li}`} position={[xl, 1.05, -3.96]}>
          <mesh castShadow>
            <boxGeometry args={[0.56, 2.1, 0.54]} />
            <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.85, 0.28]}>
            <boxGeometry args={[0.44, 0.04, 0.02]} />
            <meshBasicMaterial color={li === 1 ? "#38bdf8" : "#10b981"} />
          </mesh>
          <mesh position={[0.2, 0.08, 0.29]}>
            <boxGeometry args={[0.03, 0.18, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Proximity Dynamic Light Pool Khusus Security Command Center (3 lampu optimal -> 60 FPS!) */}
      {lightsActive && (
        <>
          <pointLight position={[1.2, 3.15, -0.5]} intensity={34} distance={18} color="#f8fafc" />
          <pointLight position={[-4.2, 3.05, 0.6]} intensity={28} distance={14} color="#fef3c7" />
          <pointLight position={[1.1, 2.1, -3.1]} intensity={14} distance={10} color="#38bdf8" />
        </>
      )}
    </group>
  );
}
