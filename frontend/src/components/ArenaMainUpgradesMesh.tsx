"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBroadcastMonitorTexture,
  createBrushedHeaderTexture,
  createLiveBroadcastTvTexture,
  createSignTexture,
  createWasteBinLabelTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import {
  CognacCurvedArmchair,
  DualStreamWasteBin,
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  SwivelOperatorChair,
} from "./OrganicFurnitureGeometry";

const TOP_CONCOURSE_H = 4.2;
const SKYBOX_ELEVATION_Y = 6.55; // 2.35m clear headroom di atas Ring Concourse +4.20m & 1.50m bersih di atas Baris 6!
const OUTER_WALL_Z = 34.6;

/**
 * 1. ELEVATED GLASS BROADCAST & COMMENTATOR SKYBOX (V8-2)
 * Melayang rapi pada elevasi y = +6.55m..+9.21m di atas Ring Concourse Barat (x = -22.65, z = -4.3..+4.3)
 * Ditopang 4 cantilever steel brackets pada dinding Barat + tangga akses kaca (+4.20m -> +6.55m)
 * Menghilangkan 100% tabrakan dengan kursi Baris 6 Blok B-2 sekaligus memberi sudut pandang siaran ideal!
 */
function BroadcastCommentatorBooth({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const fasciaTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("COMMENTATOR & BROADCAST SKYBOX", {
            width: 1024,
            height: 120,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 52,
          })
        : null,
    [],
  );
  const onAirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("ON AIR", {
            width: 256,
            height: 96,
            bg: "#b91c1c",
            fg: "#ffffff",
            fontSize: 54,
            border: "#fca5a5",
          })
        : null,
    [],
  );
  const accessSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BROADCAST ACCESS", {
            width: 384,
            height: 84,
            bg: "#0f172a",
            fg: "#38bdf8",
            fontSize: 34,
            border: "#38bdf8",
          })
        : null,
    [],
  );
  const monCourtTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("court") : null),
    [],
  );
  const monTactTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("tactical") : null),
    [],
  );
  const monStatsTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("stats") : null),
    [],
  );

  useEffect(() => {
    return () => {
      fasciaTex?.dispose();
      onAirTex?.dispose();
      accessSignTex?.dispose();
      monCourtTex?.dispose();
      monTactTex?.dispose();
      monStatsTex?.dispose();
    };
  }, [fasciaTex, onAirTex, accessSignTex, monCourtTex, monTactTex, monStatsTex]);

  const accessSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <group>
      {/* ==================== SKYBOX ELEVASI +6.55m (ZERO COLLISION DENGAN BARIS 6!) ==================== */}
      <group position={[-22.65, SKYBOX_ELEVATION_Y, 0]}>
        {/* Dek Lantai Raised Broadcast Skybox + Fascia Hitam Antrasit Melayang Elegan */}
        <mesh position={[0.05, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.48, 8.6]} />
          <meshStandardMaterial color="#181e28" metalness={0.42} roughness={0.44} />
        </mesh>
        {/* Strip LED Bawah Dek Skybox (Menerangi Ring Concourse Barat +4.20m di Bawahnya!) */}
        <mesh position={[0.12, -0.015, 0]}>
          <boxGeometry args={[0.14, 0.03, 7.8]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>

        {/* 4 Cantilever Structural Steel Brackets menopang Skybox ke Dinding Barat (Bebas Headroom Concourse!) */}
        {[-3.8, -1.3, 1.3, 3.8].map((zb, i) => (
          <group key={`sbrk-${i}`} position={[-1.18, -0.02, zb]}>
            {/* Balok Horizontal Bawah Dek */}
            <mesh position={[0.92, -0.08, 0]} castShadow>
              <boxGeometry args={[2.1, 0.16, 0.16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
            </mesh>
            {/* Strut Diagonal Baja dari Dinding Barat (y=-1.45) ke Bawah Dek (x=+1.55) */}
            <mesh position={[0.74, -0.78, 0]} rotation={[0, 0, 0.68]} castShadow>
              <boxGeometry args={[2.05, 0.14, 0.14]} />
              <meshStandardMaterial color="#334155" metalness={0.76} roughness={0.28} />
            </mesh>
            {/* Pelat Jangkar Dinding Barat */}
            <mesh position={[0, -0.72, 0]}>
              <boxGeometry args={[0.14, 1.68, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Plakat Fascia Depan "COMMENTATOR & BROADCAST SKYBOX" menghadap Lapangan (+X) */}
        {fasciaTex && (
          <mesh position={[1.37, 0.24, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[5.8, 0.34]} />
            <meshBasicMaterial map={fasciaTex} />
          </mesh>
        )}
        {/* Lampu Indikator ON AIR Merah di Fascia Atas Tengah */}
        {onAirTex && (
          <mesh position={[1.45, 2.58, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.92, 0.32]} />
            <meshBasicMaterial map={onAirTex} />
          </mesh>
        )}

        {/* Dinding Samping Utara (Full Window) & Selatan (Pintu Akses Tangga Broadcast) */}
        <group>
          <mesh position={[0.02, 0.85, -4.24]}>
            <boxGeometry args={[2.54, 0.85, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[0.02, 1.88, -4.24]}>
            <boxGeometry args={[2.46, 1.25, 0.04]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.18}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          {/* Sisi Selatan: Dinding + Pintu Kaca Akses Tangga Broadcast */}
          <mesh position={[0.56, 1.48, 4.24]}>
            <boxGeometry args={[1.46, 2.08, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[-0.64, 1.42, 4.24]}>
            <boxGeometry args={[0.88, 1.94, 0.04]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.26}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.28, 1.38, 4.29]}>
            <cylinderGeometry args={[0.014, 0.014, 0.44, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
          {accessSignTex && (
            <mesh position={[-0.64, 2.48, 4.32]}>
              <planeGeometry args={[1.05, 0.24]} />
              <meshBasicMaterial map={accessSignTex} />
            </mesh>
          )}
        </group>

        {/* Dinding Belakang Akustik Slat Kayu Oak Hangat (x = -1.20 relatif -> flush dinding Barat!) */}
        <mesh position={[-1.2, 1.56, 0]}>
          <boxGeometry args={[0.14, 2.28, 8.5]} />
          <meshStandardMaterial color="#2a241e" roughness={0.78} />
        </mesh>
        {[-3.6, -2.8, -2.0, -1.2, -0.4, 0.4, 1.2, 2.0, 2.8, 3.6].map((zs, i) => (
          <mesh key={`bslat-${i}`} position={[-1.1, 1.56, zs]}>
            <boxGeometry args={[0.06, 2.18, 0.42]} />
            <meshStandardMaterial color="#b38452" roughness={0.62} />
          </mesh>
        ))}

        {/* Dinding Kaca Depan Miring 8° Anti-Silau + Mullion Aluminium Tipis */}
        <mesh position={[1.28, 1.55, 0]} rotation={[0, Math.PI / 2, 0.12]}>
          <planeGeometry args={[8.4, 2.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.16}
            roughness={0.05}
            metalness={0.26}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {[-4.2, -2.1, 0.0, 2.1, 4.2].map((zm, i) => (
          <mesh key={`bmul-${i}`} position={[1.28, 1.55, zm]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.07, 2.12, 0.07]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}

        {/* Atap Kanopi Booth + Strip LED Interior Hangat (Terbuka saat Cutaway agar meja & kursi terlihat dari atas!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0.08, 2.66, 0]} castShadow>
              <boxGeometry args={[2.82, 0.18, 8.72]} />
              <meshStandardMaterial color="#181e28" metalness={0.48} roughness={0.38} />
            </mesh>
            <mesh position={[0.2, 2.55, 0]}>
              <boxGeometry args={[0.14, 0.04, 7.6]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {/* Meja Siaran Kayu Walnut Gelap (Menghadap Lapangan +X) */}
        <mesh position={[0.68, 1.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.07, 6.8]} />
          <meshStandardMaterial color="#4a3527" roughness={0.36} />
        </mesh>
        <mesh position={[0.8, 0.85, 0]}>
          <boxGeometry args={[0.42, 0.72, 6.4]} />
          <meshStandardMaterial color="#111827" roughness={0.58} />
        </mesh>

        {/* Audio Mixing Console Ber-Fader di Tengah Meja Siaran */}
        <group position={[0.64, 1.29, 0]}>
          <mesh rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.44, 0.08, 1.15]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((zf, i) => (
            <mesh key={`fdr-${i}`} position={[0.04, 0.055, zf]}>
              <boxGeometry args={[0.14, 0.025, 0.04]} />
              <meshBasicMaterial color={i === 2 ? "#ef4444" : "#34d399"} />
            </mesh>
          ))}
        </group>

        {/* 3 Monitor Preview Siaran Live (PGM Court, Tactical, Match Stats) */}
        {[
          { z: -1.85, tex: monCourtTex },
          { z: 0.0, tex: monStatsTex },
          { z: 1.85, tex: monTactTex },
        ].map((m, i) => (
          <group key={`bmon-${i}`} position={[0.88, 1.48, m.z]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.72, 0.42, 0.035]} />
              <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
            </mesh>
            {m.tex && (
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[0.66, 0.37]} />
                <meshBasicMaterial map={m.tex} />
              </mesh>
            )}
            <mesh position={[0, -0.22, -0.02]}>
              <boxGeometry args={[0.06, 0.14, 0.05]} />
              <meshStandardMaterial color="#334155" metalness={0.7} />
            </mesh>
          </group>
        ))}

        {/* 2 Boom Arm Microphones + Pop Filters & 2 Kursi Broadcast Ergonomis */}
        {[-1.35, 1.35].map((zc, i) => (
          <React.Fragment key={`comm-${i}`}>
            {/* Boom Mic Arm */}
            <group position={[0.66, 1.26, zc]}>
              <mesh position={[0.1, 0.18, 0]} rotation={[0, 0, 0.45]}>
                <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.04, 0.36, 0]} rotation={[0, 0, -0.7]}>
                <cylinderGeometry args={[0.012, 0.012, 0.32, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.16, 0.44, 0]}>
                <sphereGeometry args={[0.042, 10, 8]} />
                <meshStandardMaterial color="#18181b" roughness={0.85} />
              </mesh>
            </group>
            {/* Kursi Broadcast Beroda 5 menghadap Lapangan (+X) */}
            <SwivelOperatorChair position={[-0.18, 0.48, zc]} rotationY={-Math.PI / 2} accentColor="#1e293b" />
          </React.Fragment>
        ))}
      </group>

      {/* ==================== TANGGA AKSES KACA BROADCAST (+4.20m CONCOURSE -> +6.55m SKYBOX) ==================== */}
      <group position={[-23.28, TOP_CONCOURSE_H, 0]}>
        {/* Bordes Atas Pintu Masuk Skybox (z = +4.24 .. +5.45, y = +2.35 relatif -> +6.55m world) */}
        <mesh position={[0, 2.38, 4.86]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.14, 1.26]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.42} />
        </mesh>
        {/* 12 Anak Tangga Baja Anti-Slip + Under-Tread LED Hangat Naik dari Concourse Selatan (z = +8.45 -> +5.45) */}
        {accessSteps.map((stepIdx) => {
          const rise = 2.35 / accessSteps.length;
          const run = 3.0 / accessSteps.length;
          const sy = (stepIdx + 0.5) * rise;
          const sz = 8.45 - (stepIdx + 0.5) * run;
          return (
            <group key={`bst-${stepIdx}`}>
              <mesh position={[0, sy, sz]} receiveShadow>
                <boxGeometry args={[1.08, 0.08, run + 0.04]} />
                <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
              </mesh>
              <mesh position={[0, sy - 0.045, sz + run * 0.45]}>
                <boxGeometry args={[0.98, 0.016, 0.02]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          );
        })}
        {/* 2 Stringer Baja Miring Menopang Anak Tangga (panjang di sumbu Z -> rotX = +0.665 agar naik ke -Z!) */}
        {[-0.48, 0.48].map((xs, i) => (
          <mesh key={`bstr-${i}`} position={[xs, 1.12, 6.95]} rotation={[0.665, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.18, 3.88]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        {/* Handrail Stainless (silinder sumbu +Y -> rotX = -0.906) + Kaca Pengaman (box sumbu Z -> rotX = +0.665) */}
        <mesh position={[0.56, 2.1, 6.95]} rotation={[-0.906, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 3.92, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0.56, 1.65, 6.95]} rotation={[0.665, 0, 0]}>
          <boxGeometry args={[0.03, 0.88, 3.82]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            depthWrite={false}
          />
        </mesh>
        {/* Guardrail Kaca Bordes Atas */}
        <mesh position={[0.56, 2.88, 4.86]}>
          <boxGeometry args={[0.03, 0.92, 1.24]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 2. EMPAT LORONG & TANGGA MASUK PENONTON NYATA (REAL VOMITORY STAIRWELLS + WAYFINDING V8-3)
 * Menghubungkan lantai dasar (y=0.0m) naik 16 anak tangga beton berlampu LED menuju Ring Concourse (+4.20m),
 * dilengkapi Pintu Kaca Portal, Marka Panah Lantai, dan Papan Penunjuk Arah Blok yang jelas!
 */
function SpectatorVomitoryPortals({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const gateSpecs = useMemo(() => {
    if (typeof document === "undefined") return [];
    const specs = [
      {
        label: "GATE A · BARAT UTARA",
        dirText: "↑ BLOK B-1 · B-2 · B-3   |   BLOK U-1 →",
        xSign: -1 as const,
        zSign: -1 as const,
      },
      {
        label: "GATE B · TIMUR UTARA",
        dirText: "← BLOK U-2   |   BLOK T-1 · T-2 · T-3 ↑",
        xSign: 1 as const,
        zSign: -1 as const,
      },
      {
        label: "GATE C · TIMUR SELATAN",
        dirText: "↑ BLOK T-3 · T-2 · T-1   |   BLOK S-2 →",
        xSign: 1 as const,
        zSign: 1 as const,
      },
      {
        label: "GATE D · BARAT SELATAN",
        dirText: "← BLOK S-1   |   BLOK B-3 · B-2 · B-1 ↑",
        xSign: -1 as const,
        zSign: 1 as const,
      },
    ];
    return specs.map((s) => ({
      ...s,
      tex: createSignTexture(s.label, {
        width: 640,
        height: 112,
        bg: "#09111f",
        fg: "#f8fafc",
        fontSize: 48,
        border: "#10b981",
      }),
      dirTex: createSignTexture(s.dirText, {
        width: 820,
        height: 92,
        bg: "#0f172a",
        fg: "#6ee7b7",
        fontSize: 34,
        border: "#10b981",
      }),
    }));
  }, []);

  const arrowFloorTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.clearRect(0, 0, 256, 512);
    // Jalur marka hijau zamrud + 3 chevron panah penunjuk arah langkah penonton
    ctx.fillStyle = "rgba(16, 185, 129, 0.26)";
    ctx.fillRect(36, 0, 184, 512);
    ctx.fillStyle = "#10b981";
    ctx.fillRect(36, 0, 10, 512);
    ctx.fillRect(210, 0, 10, 512);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    [110, 260, 410].forEach((cy) => {
      ctx.beginPath();
      ctx.moveTo(76, cy + 44);
      ctx.lineTo(128, cy - 28);
      ctx.lineTo(180, cy + 44);
      ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      gateSpecs.forEach((g) => {
        g.tex.dispose();
        g.dirTex.dispose();
      });
      arrowFloorTex?.dispose();
    };
  }, [gateSpecs, arrowFloorTex]);

  const halfFlightSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <group>
      {gateSpecs.map((g, idx) => {
        const cx = g.xSign * 22.25;
        const portalZ = g.zSign * 30.2;
        const faceYaw = g.zSign > 0 ? Math.PI : 0;
        const dirSignZ = -g.zSign; // Arah keluar dari gate ke tengah lapangan

        return (
          <group key={`vomp-v9-${idx}`}>
            {/* ==================== DOUBLE-FLIGHT SWITCHBACK GATE STAIRCASE (y = 0.0m -> +2.10m -> +4.20m, ZERO WALL COLLISION!) ==================== */}
            <group position={[cx, 0, g.zSign * 32.2]}>
              {/* Lantai Dasar Kaki Tangga Terhubung Langsung ke Lorong Bawah Tribun (y = 0.02m) */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
                <planeGeometry args={[3.26, 4.0]} />
                <meshStandardMaterial color="#2e3746" roughness={0.55} />
              </mesh>
              {/* Dinding Samping Sumur Tangga */}
              <mesh position={[-g.xSign * 1.62, 2.1, 0]}>
                <boxGeometry args={[0.1, 4.2, 4.0]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
              </mesh>
              <mesh position={[g.xSign * 1.62, 2.1, 0]}>
                <boxGeometry args={[0.1, 4.2, 4.0]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
              </mesh>

              {/* FLIGHT 1 (Sisi Luar x = +xSign * 0.76, lebar 1.32m -> gap bersih 16cm dari dinding!): y = 0.0m -> +2.10m */}
              {halfFlightSteps.map((k) => {
                const rise = 2.1 / halfFlightSteps.length;
                const run = 2.7 / halfFlightSteps.length;
                const h = (k + 1) * rise;
                const localZ = -g.zSign * 1.9 + g.zSign * ((k + 0.5) * run);
                return (
                  <group key={`f1-${k}`}>
                    <mesh position={[g.xSign * 0.76, h - 0.1, localZ]} receiveShadow>
                      <boxGeometry args={[1.32, 0.2, run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#cbd5e1" : "#bfc9d6"} roughness={0.8} />
                    </mesh>
                    {/* Fancy Under-Tread Warm LED + Emerald Nosing */}
                    <mesh position={[g.xSign * 0.76, h - 0.03, localZ - g.zSign * (run * 0.52)]}>
                      <boxGeometry args={[1.22, 0.02, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* MID-LEVEL FLAT REST LANDING (+2.10m, kedalaman lega 1.18m x lebar 2.94m -> NOL TABRAKAN TEMBOK!) */}
              <mesh position={[0, 2.02, g.zSign * 1.38]} receiveShadow>
                <boxGeometry args={[2.94, 0.18, 1.16]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
              </mesh>
              <mesh position={[0, 2.38, g.zSign * 1.92]}>
                <boxGeometry args={[2.6, 0.05, 0.05]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>

              {/* FLIGHT 2 (Sisi Dalam x = -xSign * 0.76, lebar 1.32m): y = +2.10m -> +4.20m keluar mulus ke Gate Portal! */}
              {halfFlightSteps.map((k) => {
                const rise = 2.1 / halfFlightSteps.length;
                const run = 2.7 / halfFlightSteps.length;
                const h = 2.1 + (k + 1) * rise;
                const localZ = g.zSign * 0.8 - g.zSign * ((k + 0.5) * run);
                return (
                  <group key={`f2-${k}`}>
                    <mesh position={[-g.xSign * 0.76, h - 0.1, localZ]} receiveShadow>
                      <boxGeometry args={[1.32, 0.2, run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#cbd5e1" : "#bfc9d6"} roughness={0.8} />
                    </mesh>
                    <mesh position={[-g.xSign * 0.76, h - 0.03, localZ + g.zSign * (run * 0.52)]}>
                      <boxGeometry args={[1.22, 0.02, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* Kaca Pemisah Tengah antara Flight 1 (Naik) & Flight 2 (Atas) + Handrail Stainless */}
              <mesh position={[0, 2.4, -g.zSign * 0.55]}>
                <boxGeometry args={[0.04, 3.8, 2.74]} />
                <meshStandardMaterial
                  color="#bae6fd"
                  transparent
                  opacity={0.22}
                  roughness={0.06}
                  depthWrite={false}
                />
              </mesh>
              <mesh
                position={[g.xSign * 1.44, 1.92, -g.zSign * 0.55]}
                rotation={[g.zSign * 0.91, 0, 0]}
              >
                <cylinderGeometry args={[0.022, 0.022, 3.45, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>
              <mesh
                position={[-g.xSign * 1.44, 4.02, -g.zSign * 0.55]}
                rotation={[-g.zSign * 0.91, 0, 0]}
              >
                <cylinderGeometry args={[0.022, 0.022, 3.45, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>

              {/* Papan Penunjuk GATE Menyala di Lantai Dasar Lorong Bawah Tribun (y = 3.22m menghadap Lorong!) */}
              <mesh
                position={[0, 3.22, -g.zSign * 2.02]}
                rotation={[0, faceYaw, 0]}
              >
                <planeGeometry args={[2.85, 0.48]} />
                <meshBasicMaterial map={g.tex} />
              </mesh>

              {/* Balustrade Kaca Pengaman Tepi Dalam Sumur Tangga (+4.20m) agar Penonton Concourse Aman */}
              <mesh position={[-g.xSign * 1.62, TOP_CONCOURSE_H + 0.48, 0]}>
                <boxGeometry args={[0.04, 0.92, 3.92]} />
                <meshStandardMaterial
                  color="#e2e8f0"
                  transparent
                  opacity={0.24}
                  roughness={0.06}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[-g.xSign * 1.62, TOP_CONCOURSE_H + 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 3.96, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
              </mesh>
            </group>

            {/* ==================== PORTAL ARCHWAY GATE + PINTU KACA TERBUKA DI PUNCAK TANGGA (+4.20m) ==================== */}
            <group position={[cx, TOP_CONCOURSE_H, portalZ]} rotation={[0, faceYaw, 0]}>
              {/* Kusen Portal Baja Matte Charcoal */}
              <mesh position={[-1.6, 1.44, 0]}>
                <boxGeometry args={[0.2, 2.88, 0.28]} />
                <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
              </mesh>
              <mesh position={[1.6, 1.44, 0]}>
                <boxGeometry args={[0.2, 2.88, 0.28]} />
                <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
              </mesh>
              <mesh position={[0, 2.82, 0]}>
                <boxGeometry args={[3.4, 0.3, 0.34]} />
                <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
              </mesh>
              {/* Strip LED Emerald Lintel + Plafon Vestibule (Terbuka saat Cutaway!) */}
              <mesh position={[0, 2.64, 0.14]}>
                <boxGeometry args={[3.04, 0.05, 0.05]} />
                <meshBasicMaterial color="#10b981" />
              </mesh>
              {!isCutawayOverview && (
                <group>
                  <mesh position={[0, 2.94, -2.0]}>
                    <boxGeometry args={[3.4, 0.16, 4.0]} />
                    <meshStandardMaterial color="#d8dfe8" roughness={0.72} />
                  </mesh>
                  <mesh position={[0, 2.82, -1.8]}>
                    <boxGeometry args={[2.2, 0.04, 0.26]} />
                    <meshBasicMaterial color="#fef3c7" />
                  </mesh>
                </group>
              )}
              {/* 2 Daun Pintu Kaca Tempered Terbuka 82° ke Samping */}
              {[-1, 1].map((ds, di) => (
                <group key={`gdoor-${di}`} position={[ds * 1.44, 1.24, 0.02]} rotation={[0, ds * 1.38, 0]}>
                  <mesh position={[-ds * 0.5, 0, 0]}>
                    <boxGeometry args={[0.98, 2.44, 0.04]} />
                    <meshStandardMaterial
                      color="#bae6fd"
                      transparent
                      opacity={0.28}
                      roughness={0.06}
                      metalness={0.25}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh position={[-ds * 0.5, -0.04, 0.04]}>
                    <boxGeometry args={[0.78, 0.045, 0.04]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                  </mesh>
                </group>
              ))}
              {/* Plakat GATE Menyala Jelas */}
              <mesh position={[0, 3.24, 0.14]}>
                <planeGeometry args={[2.9, 0.5]} />
                <meshBasicMaterial map={g.tex} />
              </mesh>
            </group>

            {/* ==================== MARKA PANAH LANTAI CONCOURSE + PAPAN ARAH BLOK PENONTON ==================== */}
            {arrowFloorTex && (
              <group>
                {/* Panah Utama Lurus Sepanjang Concourse Timur/Barat menuju Tangga Blok (T1-T3 / B1-B3) */}
                <mesh
                  rotation={[-Math.PI / 2, 0, g.zSign > 0 ? 0 : Math.PI]}
                  position={[cx, TOP_CONCOURSE_H + 0.016, portalZ + dirSignZ * 3.1]}
                >
                  <planeGeometry args={[1.25, 4.4]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
                {/* Panah Cabang ke Plaza Sudut menuju Tribun Utara / Selatan (U1-U2 / S1-S2) */}
                <mesh
                  rotation={[-Math.PI / 2, 0, g.xSign > 0 ? Math.PI / 2 : -Math.PI / 2]}
                  position={[cx - g.xSign * 3.3, TOP_CONCOURSE_H + 0.016, portalZ + dirSignZ * 1.15]}
                >
                  <planeGeometry args={[1.05, 3.6]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
              </group>
            )}
            {/* Papan Penunjuk Arah Gantung di Depan Gate (+4.20m -> +6.95m) */}
            {!isCutawayOverview && (
              <group position={[cx, TOP_CONCOURSE_H + 2.88, portalZ + dirSignZ * 2.6]} rotation={[0, faceYaw, 0]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[2.92, 0.42, 0.08]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[2.82, 0.34]} />
                  <meshBasicMaterial map={g.dirTex} />
                </mesh>
                <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[2.82, 0.34]} />
                  <meshBasicMaterial map={g.dirTex} />
                </mesh>
                {[-1.15, 1.15].map((xr, ri) => (
                  <mesh key={`drod-${ri}`} position={[xr, 0.65, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 1.0, 6]} />
                    <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

/**
 * 2B. EMPAT TANGGA SERVIS TURUN TRIBUN KE ARENA (+1.70m -> 0.00m) BER-LANDING DATAR ATAS & BAWAH (V9-1)
 * - Flat Upper Landing Platform (1.26m x 1.00m datar di y=+1.70m tepat di luar pintu STAFF ONLY -> tidak langsung miring!)
 * - 8 Anak Tangga Beton Anti-Selip (z = ±22.15 .. ±24.31) + Nosing Kuning + Under-Tread Amber LED + Handrail Stainless Ber-Tiang
 * - Flat Rubber Ground Safety Pad (1.32m x 0.85m, y=0.015m) di kaki tangga lantai arena!
 */
function PitchsideServiceStaircases() {
  const staffSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("STAFF · OFFICIALS", {
            width: 384,
            height: 84,
            bg: "#0f172a",
            fg: "#fbbf24",
            fontSize: 36,
            border: "#f59e0b",
          })
        : null,
    [],
  );

  useEffect(() => () => staffSignTex?.dispose(), [staffSignTex]);

  const corners: Array<[-1 | 1, -1 | 1]> = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  const steps = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <group>
      {corners.map(([xSign, zSign], idx) => {
        const stairX = xSign * 14.16;
        const landingCenterZ = zSign * 21.65; // Pijakan datar atas: |z| = 21.15 .. 22.15 (panjang 1.00m di y = +1.70m!)
        const stairStartZ = zSign * 22.15; // Anak tangga mulai turun di |z| = 22.15 .. 24.31 (8 step x 0.27m = 2.16m!)
        const groundPadCenterZ = zSign * 24.73; // Pijakan karet datar bawah: |z| = 24.31 .. 25.15 (aman di dalam pit 25.20!)

        return (
          <group key={`pstaff-${idx}`}>
            {/* 1. FLAT UPPER LANDING PLATFORM (+1.70m datar tepat di luar pintu kaca STAFF ONLY!) */}
            <mesh position={[stairX, 0.85, landingCenterZ]} receiveShadow>
              <boxGeometry args={[1.26, 1.7, 1.0]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.82} />
            </mesh>
            <mesh position={[stairX, 1.708, stairStartZ - zSign * 0.04]}>
              <boxGeometry args={[1.18, 0.016, 0.05]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>

            {/* 2. 8 ANAK TANGGA BETON SERVIS LANDAI (+1.70m -> 0.00m) + UNDER-TREAD LED HANGAT */}
            {steps.map((k) => {
              const rise = 1.7 / steps.length;
              const tread = 2.16 / steps.length;
              const h = 1.7 - (k + 1) * rise;
              const sz = stairStartZ + zSign * ((k + 0.5) * tread);
              const boxH = Math.max(0.12, h + rise);
              return (
                <group key={`psst-${k}`}>
                  <mesh position={[stairX, boxH / 2, sz]} receiveShadow>
                    <boxGeometry args={[1.22, boxH, tread + 0.02]} />
                    <meshStandardMaterial color={k % 2 === 0 ? "#cbd5e1" : "#bcc6d4"} roughness={0.82} />
                  </mesh>
                  <mesh position={[stairX, boxH + 0.008, sz + zSign * (tread * 0.42)]}>
                    <boxGeometry args={[1.14, 0.016, 0.032]} />
                    <meshBasicMaterial color="#f59e0b" />
                  </mesh>
                  <mesh position={[stairX, boxH - 0.035, sz + zSign * (tread * 0.51)]}>
                    <boxGeometry args={[1.1, 0.018, 0.02]} />
                    <meshBasicMaterial color="#fef3c7" />
                  </mesh>
                </group>
              );
            })}

            {/* 3. FLAT RUBBER GROUND SAFETY PAD DI KAKI TANGGA LANTAI ARENA (y = 0.00m) */}
            <mesh position={[stairX, 0.015, groundPadCenterZ]} receiveShadow>
              <boxGeometry args={[1.32, 0.03, 0.84]} />
              <meshStandardMaterial color="#181c24" roughness={0.9} />
            </mesh>
            <mesh position={[stairX, 0.006, groundPadCenterZ]}>
              <boxGeometry args={[1.38, 0.012, 0.9]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>

            {/* Dinding Cheek Pengaman Beton Sisi Lapangan (x = ±13.52) */}
            <mesh position={[xSign * 13.52, 0.46, stairStartZ + zSign * 1.08]} receiveShadow>
              <boxGeometry args={[0.12, 0.92, 2.22]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.78} />
            </mesh>

            {/* Handrail Stainless Datar di Upper Landing + Miring Sepanjang 8 Anak Tangga + Tiang Penopang Kokoh! */}
            {[xSign * 13.52, xSign * 14.74].map((xh, hi) => (
              <group key={`shr-${hi}`}>
                {/* Handrail datar di atas Upper Landing */}
                <mesh position={[xh, 2.6, landingCenterZ]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 1.04, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
                {/* Handrail miring mengikuti tangga (2.16m run, 1.70m rise -> L=2.75m, rotX = -zSign * 0.904 rad) */}
                <mesh
                  position={[xh, 1.75, stairStartZ + zSign * 1.08]}
                  rotation={[-zSign * 0.904, 0, 0]}
                >
                  <cylinderGeometry args={[0.022, 0.022, 2.78, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
                {/* 3 Tiang Penopang Vertikal: Pangkal Landing, Sudut Turun, & Kaki Tangga */}
                <mesh position={[xh, 2.15, zSign * 21.18]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.9, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                </mesh>
                <mesh position={[xh, 2.15, stairStartZ]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.9, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                </mesh>
                <mesh position={[xh, 0.48, stairStartZ + zSign * 2.16]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.94, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                </mesh>
              </group>
            ))}

            {/* Pintu Kaca Pengaman Berengsel di Tepi Upper Landing (+1.70m, terbuka 18° + Plakat STAFF · OFFICIALS) */}
            <group
              position={[xSign * 14.86, 1.7, zSign * 22.15]}
              rotation={[0, xSign * zSign * 0.28, 0]}
            >
              <mesh position={[0, 0.48, -zSign * 0.5]}>
                <boxGeometry args={[0.04, 0.92, 0.96]} />
                <meshStandardMaterial
                  color="#bae6fd"
                  transparent
                  opacity={0.3}
                  roughness={0.06}
                  metalness={0.24}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 0.94, -zSign * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 0.98, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>
              {[0.2, 0.76].map((yh, hi) => (
                <mesh key={`sgh-${hi}`} position={[0, yh, -zSign * 0.04]}>
                  <boxGeometry args={[0.07, 0.08, 0.06]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.16} />
                </mesh>
              ))}
              {staffSignTex && (
                <mesh
                  position={[-xSign * 0.03, 0.54, -zSign * 0.5]}
                  rotation={[0, xSign > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                >
                  <planeGeometry args={[0.84, 0.2]} />
                  <meshBasicMaterial map={staffSignTex} />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 2C. EMPAT PRIVATE ROOFED CORNER PITCHSIDE VIP SKY-TERRACE BOXES (VIP BOX NW / NE / SE / SW — Elevasi +1.70m, V9-2)
 * Memanfaatkan 4 sudut kosong samping tribun menjadi ruang VIP privat beratap akustik lengkap:
 * - Atap Kanopi Privat (y = +4.16m) + Slat Kayu Oak Plafon + 4 Warm LED Downlights (Privasi 100% dari Concourse Atas!)
 * - Furnitur Ultra-Comfort Non-Boxy: OrganicIkeaSofa2Seater + CognacCurvedArmchair + OvalWalnutCoffeeTable
 * - Minibar Hospitality Lengkap: IlluminatedGlassFridge Berisi Minuman, Mesin Espresso, Gelas Kristal & Smart TV 43"!
 */
function CornerPitchsideVipBoxes() {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const tvTex = useMemo(
    () => (typeof document !== "undefined" ? createLiveBroadcastTvTexture() : null),
    [],
  );
  const boxPlaques = useMemo(() => {
    if (typeof document === "undefined") return [];
    const specs: Array<{ label: string; xSign: -1 | 1; zSign: -1 | 1 }> = [
      { label: "VIP BOX NW · PITCHSIDE", xSign: -1, zSign: -1 },
      { label: "VIP BOX NE · PITCHSIDE", xSign: 1, zSign: -1 },
      { label: "VIP BOX SE · PITCHSIDE", xSign: 1, zSign: 1 },
      { label: "VIP BOX SW · PITCHSIDE", xSign: -1, zSign: 1 },
    ];
    return specs.map((sp) => ({
      ...sp,
      tex: createSignTexture(sp.label, {
        width: 640,
        height: 112,
        bg: "#0f172a",
        fg: "#fde68a",
        fontSize: 44,
        border: "#f59e0b",
      }),
    }));
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      tvTex?.dispose();
      boxPlaques.forEach((b) => b.tex.dispose());
    };
  }, [oakTex, tvTex, boxPlaques]);

  return (
    <group>
      {boxPlaques.map((b, idx) => {
        const cx = b.xSign * 18.2;
        const cz = b.zSign * 23.3;
        // Arah diagonal menghadap titik tengah lapangan (0, 0)
        const faceCourtYaw = Math.atan2(-cx, -cz);

        return (
          <group key={`cvip-${idx}`} position={[cx, 1.7, cz]}>
            {/* 1. RAISED OAK DECKING (+0.08m) + WARM PERIMETER LED UNDER-GLOW */}
            <mesh position={[0, 0.04, 0]} receiveShadow>
              <boxGeometry args={[4.6, 0.08, 3.62]} />
              <meshStandardMaterial map={oakTex || undefined} color="#c89762" roughness={0.46} />
            </mesh>
            <mesh position={[-b.xSign * 2.28, 0.02, 0]}>
              <boxGeometry args={[0.04, 0.03, 3.55]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>
            <mesh position={[0, 0.02, -b.zSign * 1.79]}>
              <boxGeometry args={[4.52, 0.03, 0.04]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>

            {/* 2. ATAP KANOPI PRIVASI VIP (y = +2.44 relatif -> +4.14m world, rapat di bawah concourse +4.20m!) */}
            <mesh position={[0, 2.42, 0]} receiveShadow>
              <boxGeometry args={[4.74, 0.14, 3.74]} />
              <meshStandardMaterial color="#181e28" metalness={0.48} roughness={0.38} />
            </mesh>
            {/* Plafon Akustik Kayu Hangat + 4 Warm LED Downlights di Bawah Atap VIP */}
            <mesh position={[0, 2.33, 0]}>
              <boxGeometry args={[4.5, 0.04, 3.5]} />
              <meshStandardMaterial map={oakTex || undefined} color="#8f633b" roughness={0.62} />
            </mesh>
            {[-1.35, 1.35].map((dx, di) =>
              [-0.95, 0.95].map((dz, dj) => (
                <mesh key={`vdl-${di}-${dj}`} position={[dx, 2.3, dz]} rotation={[Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.1, 12]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              )),
            )}
            {/* 4 Tiang Sudut Matte-Black Menopang Atap Privasi VIP */}
            {[
              [-2.24, -1.74],
              [2.24, -1.74],
              [-2.24, 1.74],
              [2.24, 1.74],
            ].map(([px, pz], pi) => (
              <mesh key={`vcol-${pi}`} position={[px, 1.24, pz]}>
                <boxGeometry args={[0.1, 2.36, 0.1]} />
                <meshStandardMaterial color="#141820" metalness={0.72} roughness={0.3} />
              </mesh>
            ))}

            {/* 3. DINDING BACKDROP SLAT KAYU WALNUT AKUSTIK + PLAKAT VIP BOX + SMART TV 43" LIVE MATCH */}
            {[-1.8, -1.4, -1.0, -0.6, -0.2, 0.2, 0.6, 1.0, 1.4, 1.8].map((sx, si) => (
              <mesh key={`vsl-${si}`} position={[sx, 1.22, b.zSign * 1.72]}>
                <boxGeometry args={[0.16, 2.24, 0.06]} />
                <meshStandardMaterial color="#6e4729" roughness={0.58} />
              </mesh>
            ))}
            <mesh
              position={[-b.xSign * 0.65, 2.02, b.zSign * 1.66]}
              rotation={[0, b.zSign > 0 ? Math.PI : 0, 0]}
            >
              <planeGeometry args={[1.95, 0.34]} />
              <meshBasicMaterial map={b.tex} />
            </mesh>
            {/* Wall-Mounted 43" Live Match Broadcast Monitor */}
            <group
              position={[b.xSign * 1.15, 1.56, b.zSign * 1.66]}
              rotation={[0, b.zSign > 0 ? Math.PI : 0, 0]}
            >
              <mesh>
                <boxGeometry args={[1.28, 0.76, 0.06]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
              </mesh>
              {tvTex && (
                <mesh position={[0, 0, 0.036]}>
                  <planeGeometry args={[1.2, 0.68]} />
                  <meshBasicMaterial map={tvTex} />
                </mesh>
              )}
            </group>

            {/* 4. KACA VIEWING DEPAN RENDAH + WALNUT DRINK RAIL MENGHADAP LAPANGAN */}
            <mesh position={[-b.xSign * 2.26, 0.52, 0]}>
              <boxGeometry args={[0.035, 0.88, 3.5]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.06}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-b.xSign * 2.22, 0.98, 0]}>
              <boxGeometry args={[0.24, 0.055, 3.56]} />
              <meshStandardMaterial color="#5c3c24" roughness={0.36} />
            </mesh>
            <mesh position={[0, 0.52, -b.zSign * 1.76]}>
              <boxGeometry args={[4.48, 0.88, 0.035]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.06}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 0.98, -b.zSign * 1.72]}>
              <boxGeometry args={[4.54, 0.055, 0.24]} />
              <meshStandardMaterial color="#5c3c24" roughness={0.36} />
            </mesh>

            {/* 5. FURNITUR ULTRA-COMFORT: ORGANIC IKEA SOFA 2-SEATER + COGNAC CURVED ARMCHAIR + WALNUT COFFEE TABLE */}
            <OrganicIkeaSofa2Seater
              position={[b.xSign * 0.28, 0.08, b.zSign * 0.62]}
              rotationY={faceCourtYaw}
              fabricColor="#ded6ca"
              pillowColors={["#475569", "#738c7c"]}
            />
            <CognacCurvedArmchair
              position={[-b.xSign * 1.25, 0.08, b.zSign * 0.72]}
              rotationY={faceCourtYaw + b.xSign * b.zSign * 0.42}
            />
            <OvalWalnutCoffeeTable
              position={[-b.xSign * 0.55, 0.08, -b.zSign * 0.42]}
              rotationY={faceCourtYaw}
              rx={0.62}
              rz={0.38}
            />

            {/* 6. MINIBAR HOSPITALITY KOMPLEKS: KULKAS KACA MENYALA + MESIN ESPRESSO + GELAS KRISTAL */}
            <group
              position={[b.xSign * 1.82, 0.08, -b.zSign * 0.18]}
              rotation={[0, b.xSign > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
            >
              <IlluminatedGlassFridge position={[-0.75, 0, 0]} rotationY={0} height={1.06} />
              <mesh position={[0.45, 0.52, 0]}>
                <boxGeometry args={[1.45, 1.02, 0.64]} />
                <meshStandardMaterial color="#3b281c" roughness={0.48} />
              </mesh>
              <mesh position={[0.08, 1.06, 0.02]}>
                <boxGeometry args={[2.55, 0.06, 0.74]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.24} />
              </mesh>
              {/* Mesin Espresso Chrome */}
              <mesh position={[0.25, 1.27, -0.04]}>
                <boxGeometry args={[0.38, 0.36, 0.32]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
              </mesh>
              {/* 4 Gelas Kristal */}
              {[0.65, 0.8, 0.95, 1.1].map((xg, gi) => (
                <mesh key={`vgls-${gi}`} position={[xg, 1.16, 0.02]}>
                  <cylinderGeometry args={[0.032, 0.026, 0.14, 10]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.08} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </group>
  );
}
 * Memberikan pintu masuk pengunjung utama yang jelas terlihat di Cutaway Overview maupun eksterior selatan!
 */
function MainSpectatorEntranceSouth() {
  const entranceHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("MAIN ENTRANCE · GATE LOBBY")
        : null,
    [],
  );

  useEffect(() => () => entranceHeaderTex?.dispose(), [entranceHeaderTex]);

  return (
    <group position={[0, 0, OUTER_WALL_Z + 0.36]}>
      {/* Karpet / Plinth Lantai Masuk Granit Gelap Depan Lobby */}
      <mesh position={[0, 0.03, 1.35]} receiveShadow>
        <boxGeometry args={[10.4, 0.08, 3.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>
      {/* Ruang Vestibule Masuk Terbuka Berpenerangan Hangat */}
      <mesh position={[0, 1.72, -0.15]}>
        <boxGeometry args={[7.4, 3.35, 0.24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 3.22, 0.18]}>
        <boxGeometry args={[6.8, 0.06, 0.18]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Kanopi Arsitektural Cantilever + 2 Tiang Penyangga Baja */}
      <mesh position={[0, 3.68, 1.35]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 0.36, 2.95]} />
        <meshStandardMaterial color="#1e242e" metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.48, 2.75]}>
        <boxGeometry args={[9.8, 0.05, 0.05]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      {[-4.75, 4.75].map((xp, i) => (
        <mesh key={`canp-${i}`} position={[xp, 1.82, 2.58]} castShadow>
          <boxGeometry args={[0.24, 3.64, 0.24]} />
          <meshStandardMaterial color="#334155" metalness={0.68} roughness={0.32} />
        </mesh>
      ))}
      {entranceHeaderTex && (
        <mesh position={[0, 3.68, 2.84]}>
          <planeGeometry args={[6.4, 0.32]} />
          <meshStandardMaterial map={entranceHeaderTex} metalness={0.52} roughness={0.28} />
        </mesh>
      )}

      {/* 4 Unit Gerbang E-Ticket QR Turnstiles (Terhubung Visual dengan Gate Verifier!) */}
      {[-3.0, -1.0, 1.0, 3.0].map((xt, i) => (
        <group key={`turn-${i}`} position={[xt, 0.08, 1.1]}>
          {/* Bodi Stainless Turnstile */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.26, 0.96, 1.28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
          </mesh>
          {/* Kaca Pemindai QR Atas + Indikator LED Hijau */}
          <mesh position={[0, 0.99, 0.42]}>
            <boxGeometry args={[0.18, 0.025, 0.22]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          {/* Flap Kaca Akses Terbuka */}
          {i < 3 && (
            <mesh position={[0.42, 0.56, 0.05]}>
              <boxGeometry args={[0.56, 0.52, 0.03]} />
              <meshStandardMaterial
                color="#38bdf8"
                transparent
                opacity={0.32}
                roughness={0.08}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/**
 * 4. 12 UNIT TONG SAMPAH DUAL-STREAM STADION MODERN DI RING CONCOURSE ATAS (+4.20m)
 */
function StadiumConcourseWasteBins() {
  const labelTex = useMemo(
    () => (typeof document !== "undefined" ? createWasteBinLabelTexture() : null),
    [],
  );

  useEffect(() => () => labelTex?.dispose(), [labelTex]);

  const placements: Array<{ pos: [number, number, number]; rotY: number }> = [
    // Concourse Timur (x = +23.0, menghadap ke barat -X, dekat kepala tangga z = ±6.6 & sudut!)
    { pos: [23.0, TOP_CONCOURSE_H, -8.2], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, 8.2], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, -19.6], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, 19.6], rotY: -Math.PI / 2 },
    // Concourse Barat (x = -23.0, menghadap ke timur +X, bebas kaki Tangga Broadcast z = +8.45!)
    { pos: [-23.0, TOP_CONCOURSE_H, -9.4], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, 9.6], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, -19.6], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, 19.6], rotY: Math.PI / 2 },
    // Concourse Selatan (dekat kepala tangga tengah)
    { pos: [-2.4, TOP_CONCOURSE_H, 33.4], rotY: Math.PI },
    { pos: [2.4, TOP_CONCOURSE_H, 33.4], rotY: Math.PI },
    // Concourse Utara (dekat kepala tangga samping U-1 & U-2)
    { pos: [-4.6, TOP_CONCOURSE_H, -33.4], rotY: 0 },
    { pos: [4.6, TOP_CONCOURSE_H, -33.4], rotY: 0 },
  ];

  return (
    <group>
      {placements.map((p, idx) => (
        <DualStreamWasteBin
          key={`wbin-${idx}`}
          position={p.pos}
          rotationY={p.rotY}
          labelTex={labelTex}
        />
      ))}
    </group>
  );
}

/**
 * Orkestrator Upgrade Arena Utama v8:
 * Elevated Commentator Skybox (+6.55m) + 4 Real Corner Vomitory Stairwells & Wayfinding +
 * 4 Pitchside Staff/Officials Service Staircases (+1.70m -> 0.0m) + South Main Entrance Lobby + 12 Dual-Stream Waste Bins.
 */
export function ArenaMainUpgradesMesh({
  isCutawayOverview = false,
}: {
  isCutawayOverview?: boolean;
}) {
  return (
    <group>
      <BroadcastCommentatorBooth isCutawayOverview={isCutawayOverview} />
      <SpectatorVomitoryPortals isCutawayOverview={isCutawayOverview} />
      <PitchsideServiceStaircases />
      <CornerPitchsideVipBoxes />
      <StadiumConcourseWasteBins />
    </group>
  );
}
