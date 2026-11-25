"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBroadcastMonitorTexture,
  createSignTexture,
  createWasteBinLabelTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import {
  DualStreamWasteBin,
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
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const gateSpecs = useMemo(() => {
    if (typeof document === "undefined") return [];
    const specs = [
      {
        label: "GATE A  ·  TRIBUN BARAT",
        dirText: "↑ BLOK B-1 · B-2 · B-3   |   BLOK U-1 →",
        xSign: -1 as const,
        zSign: -1 as const,
      },
      {
        label: "GATE B  ·  TRIBUN TIMUR",
        dirText: "← BLOK U-2   |   BLOK T-1 · T-2 · T-3 ↑",
        xSign: 1 as const,
        zSign: -1 as const,
      },
      {
        label: "GATE C  ·  TRIBUN TIMUR",
        dirText: "↑ BLOK T-3 · T-2 · T-1   |   BLOK S-2 →",
        xSign: 1 as const,
        zSign: 1 as const,
      },
      {
        label: "GATE D  ·  TRIBUN BARAT",
        dirText: "← BLOK S-1   |   BLOK B-3 · B-2 · B-1 ↑",
        xSign: -1 as const,
        zSign: 1 as const,
      },
    ];
    // V11-4: Estetika Batu Arena (#dedad2) & Huruf Abu-Arang Kalem (#292524) — Tidak Gelap/Terang Mencolok!
    return specs.map((s) => ({
      ...s,
      tex: createSignTexture(s.label, {
        width: 720,
        height: 112,
        bg: "#dedad2",
        fg: "#292524",
        fontSize: 44,
      }),
      dirTex: createSignTexture(s.dirText, {
        width: 820,
        height: 92,
        bg: "#e5e0d8",
        fg: "#334155",
        fontSize: 33,
        border: "#b8b0a4",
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
    // Marka arah batu-sage lembut (tidak mencolok!)
    ctx.fillStyle = "rgba(132, 148, 138, 0.24)";
    ctx.fillRect(36, 0, 184, 512);
    ctx.fillStyle = "#94a39b";
    ctx.fillRect(36, 0, 8, 512);
    ctx.fillRect(212, 0, 8, 512);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 16;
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

  const upLaneTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("NAIK ↑", {
            width: 320,
            height: 76,
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 32,
            border: "#b8b0a4",
          })
        : null,
    [],
  );
  const downLaneTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("↓ TURUN", {
            width: 320,
            height: 76,
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 32,
            border: "#b8b0a4",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      gateSpecs.forEach((g) => {
        g.tex.dispose();
        g.dirTex.dispose();
      });
      arrowFloorTex?.dispose();
      upLaneTex?.dispose();
      downLaneTex?.dispose();
    };
  }, [oakTex, gateSpecs, arrowFloorTex, upLaneTex, downLaneTex]);

  const flightSteps = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <group>
      {gateSpecs.map((g, idx) => {
        // V10-4: Kantong Tangga Recessed di Sisi Dalam (cx = ±18.10, |z| = 26.90..31.00) -> 0% Menghalangi Lorong Utama 5.6m!
        const cx = g.xSign * 18.1;
        const upperMouthZ = g.zSign * 26.9;
        const faceCorridorYaw = g.zSign > 0 ? 0 : Math.PI;
        const faceArenaYaw = g.zSign > 0 ? Math.PI : 0;
        const dirSignZ = -g.zSign; // Arah naik tangga dari Promenade (|z|=31.0) menuju Concourse Atas (|z|=26.9)

        return (
          <group key={`vomp-v10-${idx}`}>
            {/* ==================== RECESSED 3.24m-WIDE GLASS-FREE BIDIRECTIONAL GATE STAIRCASE (NAIK & TURUN) ==================== */}
            <group position={[cx, 0, g.zSign * 28.95]}>
              {/* Lantai Terrazzo Foyer Kaki Tangga (y = 0.018m) + Marka Lantai NAIK & TURUN */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, g.zSign * 2.1]} receiveShadow>
                <planeGeometry args={[3.32, 1.35]} />
                <meshStandardMaterial color="#d8e0ea" roughness={0.36} />
              </mesh>
              {upLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[-0.82, 0.024, g.zSign * 2.38]}
                >
                  <planeGeometry args={[1.18, 0.26]} />
                  <meshBasicMaterial map={upLaneTex} />
                </mesh>
              )}
              {downLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[0.82, 0.024, g.zSign * 2.38]}
                >
                  <planeGeometry args={[1.18, 0.26]} />
                  <meshBasicMaterial map={downLaneTex} />
                </mesh>
              )}

              {/* FLIGHT BAWAH (8 Anak Tangga Lebar 3.24m Terbuka Penuh Tanpa Kaca: y = 0.00m -> +2.10m, localZ: +2.05 -> +0.29) */}
              {flightSteps.map((k) => {
                const rise = 2.1 / flightSteps.length;
                const run = 1.76 / flightSteps.length;
                const h = (k + 1) * rise;
                const localZ = g.zSign * (2.05 - (k + 0.5) * run);
                return (
                  <group key={`gf1-${k}`}>
                    <mesh position={[0, h / 2, localZ]} receiveShadow>
                      <boxGeometry args={[3.24, h, run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#e2e8f0" : "#d5dde8"} roughness={0.68} />
                    </mesh>
                    {/* Fancy Under-Tread Warm LED Strip di Bawah Bibir Pijakan */}
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.14, 0.022, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* BORDES ISTIRAHAT DATAR LEBAR PENUH (+2.10m, lebar 3.26m x 0.58m -> NOL SEKAT KACA!) */}
              <mesh position={[0, 1.05, 0]} receiveShadow>
                <boxGeometry args={[3.26, 2.1, 0.58]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
              </mesh>
              <mesh position={[0, 2.08, g.zSign * 0.295]}>
                <boxGeometry args={[3.16, 0.022, 0.03]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>

              {/* FLIGHT ATAS (8 Anak Tangga Lebar 3.24m Terbuka Penuh Tanpa Kaca: y = +2.10m -> +4.20m, localZ: -0.29 -> -2.05) */}
              {flightSteps.map((k) => {
                const rise = 2.1 / flightSteps.length;
                const run = 1.76 / flightSteps.length;
                const h = 2.1 + (k + 1) * rise;
                const localZ = -g.zSign * (0.29 + (k + 0.5) * run);
                return (
                  <group key={`gf2-${k}`}>
                    <mesh position={[0, (h + 1.9) / 2, localZ]} receiveShadow>
                      <boxGeometry args={[3.24, h - 1.9, run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#e2e8f0" : "#d5dde8"} roughness={0.68} />
                    </mesh>
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.14, 0.022, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* 3 JALUR BRUSHED STAINLESS-STEEL TUBULAR HANDRAIL (Dinding Kiri, Center Dual-Flow Spine, Dinding Kanan — 0% KACA!) */}
              {[-1.54, 0.0, 1.54].map((xh, hi) => (
                <group key={`ghr-${hi}`}>
                  {/* Handrail miring Flight Bawah */}
                  <mesh
                    position={[xh, 1.98, g.zSign * 1.17]}
                    rotation={[-g.zSign * 0.87, 0, 0]}
                  >
                    <cylinderGeometry args={[0.024, 0.024, 2.76, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  {/* Handrail datar di Bordes Tengah */}
                  <mesh position={[xh, 3.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 0.62, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  {/* Handrail miring Flight Atas */}
                  <mesh
                    position={[xh, 4.08, -g.zSign * 1.17]}
                    rotation={[-g.zSign * 0.87, 0, 0]}
                  >
                    <cylinderGeometry args={[0.024, 0.024, 2.76, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  {/* Tiang Penopang Vertikal Khusus Center Dual-Flow Spine Handrail */}
                  {hi === 1 &&
                    [
                      [0.48, g.zSign * 1.98, 0.94],
                      [2.56, 0.0, 0.94],
                      [4.66, -g.zSign * 1.98, 0.94],
                    ].map(([py, pz, ph], pi) => (
                      <mesh key={`csp-${pi}`} position={[0, py, pz]}>
                        <cylinderGeometry args={[0.02, 0.02, ph, 8]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                      </mesh>
                    ))}
                </group>
              ))}

              {/* PORTAL TANGGA GATE BAWAH BERKONSEP BATU ARENA & KAYU OAK SEDERHANA (1:1 Mockup Item 2 Panel 2!) */}
              <group position={[0, 0, g.zSign * 2.08]} rotation={[0, faceCorridorYaw, 0]}>
                {[-1.72, 1.72].map((xp, pi) => (
                  <mesh key={`gpil-${pi}`} position={[xp, 1.92, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.26, 3.84, 0.34]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.78} />
                  </mesh>
                ))}
                <mesh position={[0, 3.52, 0]} castShadow receiveShadow>
                  <boxGeometry args={[3.7, 0.56, 0.36]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.78} />
                </mesh>
                {/* Inner Reveal & Plafon Kisi Kayu Oak Hangat */}
                {[-1.55, 1.55].map((xr, ri) => (
                  <mesh key={`grev-${ri}`} position={[xr, 1.62, -0.02]}>
                    <boxGeometry args={[0.08, 3.24, 0.3]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                  </mesh>
                ))}
                <mesh position={[0, 3.22, -0.02]}>
                  <boxGeometry args={[3.16, 0.06, 0.3]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
                <mesh position={[0, 3.52, 0.19]}>
                  <planeGeometry args={[2.9, 0.4]} />
                  <meshBasicMaterial map={g.tex} />
                </mesh>
              </group>

              {/* GUARDRAIL PIPA STAINLESS PENGAMAN TEPI SAMPING & BELAKANG LUBANG TANGGA DI CONCOURSE ATAS (+4.20m) */}
              {[-1.68, 1.68].map((xr, ri) => (
                <group key={`top-srail-${ri}`} position={[xr, TOP_CONCOURSE_H, 0]}>
                  <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 4.12, 8]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 4.12, 8]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
                  </mesh>
                  {[-1.98, 0.0, 1.98].map((zp, pi) => (
                    <mesh key={`sp-${pi}`} position={[0, 0.46, zp]}>
                      <cylinderGeometry args={[0.02, 0.02, 0.92, 8]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                    </mesh>
                  ))}
                </group>
              ))}
              <group position={[0, TOP_CONCOURSE_H, g.zSign * 2.04]}>
                <mesh position={[0, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.024, 0.024, 3.4, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
                <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.016, 0.016, 3.4, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
                </mesh>
              </group>
            </group>

            {/* ==================== PORTAL TANGGA GATE ATAS (+4.20m) BERKONSEP BATU ARENA & KAYU HANGAT ==================== */}
            <group position={[cx, TOP_CONCOURSE_H, upperMouthZ]} rotation={[0, faceArenaYaw, 0]}>
              <mesh position={[-1.72, 1.48, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.26, 2.96, 0.34]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              <mesh position={[1.72, 1.48, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.26, 2.96, 0.34]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              <mesh position={[0, 2.86, 0]} castShadow receiveShadow>
                <boxGeometry args={[3.7, 0.46, 0.36]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              {/* Reveal Kayu Oak Hangat di Dalam Portal Atas */}
              {[-1.55, 1.55].map((xr, ri) => (
                <mesh key={`ugrev-${ri}`} position={[xr, 1.32, 0]}>
                  <boxGeometry args={[0.08, 2.64, 0.3]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[0, 2.61, 0]}>
                <boxGeometry args={[3.16, 0.06, 0.3]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
              </mesh>
              <mesh position={[0, 2.86, 0.19]}>
                <planeGeometry args={[2.8, 0.38]} />
                <meshBasicMaterial map={g.tex} />
              </mesh>
            </group>

            {/* ==================== MARKA PANAH LANTAI CONCOURSE + PAPAN ARAH BLOK KALEM ==================== */}
            {arrowFloorTex && (
              <group>
                <mesh
                  rotation={[-Math.PI / 2, 0, g.zSign > 0 ? 0 : Math.PI]}
                  position={[g.xSign * 21.9, TOP_CONCOURSE_H + 0.016, upperMouthZ + dirSignZ * 2.2]}
                >
                  <planeGeometry args={[1.15, 4.0]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
                <mesh
                  rotation={[-Math.PI / 2, 0, g.xSign > 0 ? -Math.PI / 2 : Math.PI / 2]}
                  position={[cx + g.xSign * 2.1, TOP_CONCOURSE_H + 0.016, upperMouthZ + dirSignZ * 0.72]}
                >
                  <planeGeometry args={[0.98, 2.6]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
              </group>
            )}
            {!isCutawayOverview && (
              <group
                position={[g.xSign * 21.85, TOP_CONCOURSE_H + 2.85, upperMouthZ + dirSignZ * 1.4]}
                rotation={[0, faceArenaYaw, 0]}
              >
                <mesh>
                  <boxGeometry args={[2.92, 0.42, 0.08]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.68} />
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
                    <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.35} />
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

            {/* Marka Plakat Lantai Datar STAFF · OFFICIALS di Bordes Atas (+1.70m — TANPA PINTU KACA PENGHALANG TANGGA!) */}
            {staffSignTex && (
              <mesh
                rotation={[-Math.PI / 2, 0, xSign > 0 ? -Math.PI / 2 : Math.PI / 2]}
                position={[xSign * 15.05, 1.712, landingCenterZ]}
              >
                <planeGeometry args={[0.88, 0.22]} />
                <meshBasicMaterial map={staffSignTex} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/**
 * 2C. EMPAT FASILITAS FUNGSIONAL SUDUT PITCHSIDE (+1.70m — V11-4, Menggantikan Bekas Corner VIP 1:1 sesuai Mockup Item 4!)
 * - Sudut SW & SE: Tribun Ramah Disabilitas / Wheelchair Viewing Deck (3 Petak Biru + 3 Kursi Roda 3D + Kursi Pendamping + Ramp)
 * - Sudut NW: Dek Kamera Siaran TV & Fotografer Media (2 Kamera Broadcast Tripod Lensa Telefoto + Meja Liputan 3 Laptop)
 * - Sudut NE: Pos Medis, Paramedis & Tandu Darurat (Tandu Roda Oranye, Lemari AED/P3K Hijau, Meja Tas Trauma Medis & Kursi Siaga)
 */
function FunctionalCornerPlatforms() {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const wheelchairBayTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "#1d4ed8";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 12;
    g.strokeRect(14, 14, 228, 228);
    // Simbol Kursi Roda Internasional Putih Bersih
    g.beginPath();
    g.arc(116, 162, 42, 0.35, Math.PI * 1.65);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(124, 72, 16, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(122, 94);
    g.lineTo(122, 142);
    g.lineTo(166, 142);
    g.lineTo(182, 184);
    g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const firstAidSignTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    if (!g) return null;
    g.fillStyle = "#15803d";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 14;
    g.strokeRect(12, 12, 232, 232);
    g.fillStyle = "#ffffff";
    g.fillRect(102, 48, 52, 160);
    g.fillRect(48, 102, 160, 52);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      wheelchairBayTex?.dispose();
      firstAidSignTex?.dispose();
    };
  }, [oakTex, wheelchairBayTex, firstAidSignTex]);

  return (
    <group>
      {/* ==================== 1. SUDUT SW & SE: TRIBUN RAMAH DISABILITAS / WHEELCHAIR VIEWING DECK (+1.70m) ==================== */}
      {([-1, 1] as Array<-1 | 1>).map((xSign, di) => {
        const cx = xSign * 18.3;
        const cz = 23.35;
        const faceYaw = xSign > 0 ? -Math.PI / 2 : Math.PI / 2;
        return (
          <group key={`difabel-${di}`} position={[cx, 1.7, cz]}>
            {/* Lantai Parket Oak & Jalur Ramp Akses Belakang */}
            <mesh position={[-xSign * 0.45, 0.03, 0]} receiveShadow>
              <boxGeometry args={[3.58, 0.06, 4.04]} />
              <meshStandardMaterial map={oakTex || undefined} color="#c89a68" roughness={0.48} />
            </mesh>
            <mesh position={[xSign * 1.78, 0.03, 0]} receiveShadow>
              <boxGeometry args={[0.9, 0.06, 4.04]} />
              <meshStandardMaterial color="#d6d3cd" roughness={0.72} />
            </mesh>
            {/* Handrail Stainless Aksesibilitas di Dinding Belakang */}
            <mesh position={[xSign * 2.15, 0.88, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 3.6, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Pagar Kaca Bening Rendah Menghadap Lapangan */}
            <mesh position={[-xSign * 2.21, 0.46, 0]}>
              <boxGeometry args={[0.035, 0.86, 3.98]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.05}
                metalness={0.2}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-xSign * 2.21, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 4.0, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>

            {/* 3 Petak Marka Biru Kursi Roda + 3 Unit Kursi Roda 3D Detail + 2 Kursi Pendamping */}
            {[-1.28, 0.0, 1.28].map((bz, bi) => (
              <group key={`wcbay-${bi}`} position={[-xSign * 1.48, 0.065, bz]}>
                {wheelchairBayTex && (
                  <mesh rotation={[-Math.PI / 2, 0, faceYaw]}>
                    <planeGeometry args={[1.06, 0.88]} />
                    <meshBasicMaterial map={wheelchairBayTex} />
                  </mesh>
                )}
                {/* Unit 3D Kursi Roda Menghadap Lapangan */}
                <group position={[xSign * 0.06, 0, 0]} rotation={[0, faceYaw, 0]}>
                  {/* 2 Roda Besar Belakang + Hand-Rim */}
                  {[-0.28, 0.28].map((wx, wi) => (
                    <group key={`wh-${wi}`} position={[wx, 0.3, -0.08]} rotation={[0, Math.PI / 2, 0]}>
                      <mesh>
                        <torusGeometry args={[0.28, 0.022, 8, 20]} />
                        <meshStandardMaterial color="#18181b" roughness={0.75} />
                      </mesh>
                      <mesh>
                        <torusGeometry args={[0.23, 0.01, 6, 18]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                      </mesh>
                      <mesh rotation={[Math.PI / 2, 0, 0]}>
                        <cylinderGeometry args={[0.03, 0.03, 0.04, 8]} />
                        <meshStandardMaterial color="#94a3b8" metalness={0.8} />
                      </mesh>
                    </group>
                  ))}
                  {/* 2 Roda Kecil Caster Depan */}
                  {[-0.22, 0.22].map((fx, fi) => (
                    <mesh key={`fc-${fi}`} position={[fx, 0.09, 0.24]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.08, 0.08, 0.025, 12]} />
                      <meshStandardMaterial color="#18181b" roughness={0.75} />
                    </mesh>
                  ))}
                  {/* Dudukan, Sandaran, Armrest & Push Handles */}
                  <mesh position={[0, 0.46, 0.02]} castShadow>
                    <boxGeometry args={[0.46, 0.05, 0.44]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.65} />
                  </mesh>
                  <mesh position={[0, 0.72, -0.18]} castShadow>
                    <boxGeometry args={[0.46, 0.48, 0.05]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.65} />
                  </mesh>
                  {[-0.24, 0.24].map((ax, ai) => (
                    <mesh key={`wa-${ai}`} position={[ax, 0.62, 0.02]}>
                      <boxGeometry args={[0.04, 0.04, 0.38]} />
                      <meshStandardMaterial color="#334155" />
                    </mesh>
                  ))}
                </group>
              </group>
            ))}
            {/* 2 Kursi Pendamping di Antara Petak Kursi Roda */}
            {[-0.64, 0.64].map((czOff, ci) => (
              <group key={`comp-${ci}`} position={[-xSign * 1.42, 0.065, czOff]} rotation={[0, faceYaw, 0]}>
                <mesh position={[0, 0.42, 0]} castShadow>
                  <boxGeometry args={[0.42, 0.05, 0.4]} />
                  <meshStandardMaterial color="#334155" roughness={0.6} />
                </mesh>
                <mesh position={[0, 0.66, -0.18]} castShadow>
                  <boxGeometry args={[0.42, 0.44, 0.05]} />
                  <meshStandardMaterial color="#334155" roughness={0.6} />
                </mesh>
                {[
                  [-0.18, -0.16],
                  [0.18, -0.16],
                  [-0.18, 0.16],
                  [0.18, 0.16],
                ].map(([lx, lz], li) => (
                  <mesh key={`cl-${li}`} position={[lx, 0.21, lz]}>
                    <cylinderGeometry args={[0.014, 0.014, 0.42, 6]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.7} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      })}

      {/* ==================== 2. SUDUT NW: DEK KAMERA SIARAN TV & FOTOGRAFER MEDIA (+1.70m, 1:1 Mockup Item 4 Panel 2!) ==================== */}
      <group position={[-18.3, 1.7, -23.35]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[4.5, 0.06, 4.04]} />
          <meshStandardMaterial map={oakTex || undefined} color="#bf9261" roughness={0.5} />
        </mesh>
        {/* Pagar Kaca Pengaman Depan */}
        <mesh position={[2.21, 0.46, 0]}>
          <boxGeometry args={[0.035, 0.86, 3.98]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.2}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[2.21, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 4.0, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* 2 Kamera Siaran TV Profesional Ber-Tripod Berat & Lensa Telefoto + Gulungan Kabel SDI */}
        {[-0.95, 0.95].map((kz, ki) => (
          <group key={`tvcam-${ki}`} position={[1.15, 0.06, kz]} rotation={[0, Math.atan2(18.3, 23.35 + kz), 0]}>
            {/* 3 Kaki Tripod Berat */}
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, li) => (
              <mesh
                key={`tleg-${li}`}
                position={[Math.sin(ang) * 0.24, 0.56, Math.cos(ang) * 0.24]}
                rotation={[Math.cos(ang) * -0.28, 0, Math.sin(ang) * 0.28]}
              >
                <cylinderGeometry args={[0.022, 0.016, 1.18, 8]} />
                <meshStandardMaterial color="#18181b" metalness={0.72} roughness={0.3} />
              </mesh>
            ))}
            {/* Fluid Head + Bodi Kamera Broadcast + Lensa Telefoto Putih-Hitam */}
            <mesh position={[0, 1.16, 0]}>
              <cylinderGeometry args={[0.09, 0.11, 0.14, 12]} />
              <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.34, -0.06]} castShadow>
              <boxGeometry args={[0.26, 0.26, 0.44]} />
              <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.4} />
            </mesh>
            {/* Lensa Telefoto Panjang Menghadap Lapangan (+Z lokal) */}
            <mesh position={[0, 1.33, 0.34]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.085, 0.075, 0.46, 14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.33, 0.58]} rotation={[Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.21, 0.08, 0.18]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            {/* Gulungan Kabel SDI di Lantai */}
            <mesh position={[-0.38, 0.02, -0.28]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.22, 0.025, 8, 18]} />
              <meshStandardMaterial color="#1e293b" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Meja Kerja Liputan Media / Fotografer + 3 Laptop Menyala + 3 Stool */}
        <group position={[-0.65, 0.06, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.88, 3.1]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
          {[-1.0, 0.0, 1.0].map((lz, li) => (
            <React.Fragment key={`mpr-${li}`}>
              <group position={[0.06, 0.89, lz]} rotation={[0, Math.PI / 2, 0]}>
                <mesh>
                  <boxGeometry args={[0.36, 0.015, 0.25]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.12, -0.12]} rotation={[0.25, 0, 0]}>
                  <boxGeometry args={[0.36, 0.23, 0.014]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <mesh position={[0, 0.12, -0.112]} rotation={[0.25, 0, 0]}>
                  <planeGeometry args={[0.33, 0.2]} />
                  <meshBasicMaterial color="#38bdf8" />
                </mesh>
              </group>
              <group position={[-0.68, 0, lz]}>
                <mesh position={[0, 0.56, 0]}>
                  <cylinderGeometry args={[0.18, 0.18, 0.05, 14]} />
                  <meshStandardMaterial color="#475569" roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.025, 0.04, 0.56, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.7} />
                </mesh>
              </group>
            </React.Fragment>
          ))}
        </group>
      </group>

      {/* ==================== 3. SUDUT NE: POS MEDIS, PARAMEDIS & TANDU DARURAT (+1.70m, 1:1 Mockup Item 4 Panel 3!) ==================== */}
      <group position={[18.3, 1.7, -23.35]}>
        {/* Lantai Beton Medis Bersih */}
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[4.5, 0.06, 4.04]} />
          <meshStandardMaterial color="#dce1e7" roughness={0.62} />
        </mesh>
        {/* Pagar Kaca Pengaman Depan */}
        <mesh position={[-2.21, 0.46, 0]}>
          <boxGeometry args={[0.035, 0.86, 3.98]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.2}
            depthWrite={false}
          />
        </mesh>

        {/* Plakat Palang Hijau Medis + Kotak Lemari P3K & AED di Dinding Belakang/Samping */}
        {firstAidSignTex && (
          <group position={[0.45, 1.55, -1.92]}>
            <mesh position={[0, 0.48, 0]}>
              <planeGeometry args={[0.42, 0.42]} />
              <meshBasicMaterial map={firstAidSignTex} />
            </mesh>
            <mesh position={[0, -0.05, 0.09]} castShadow>
              <boxGeometry args={[0.52, 0.52, 0.18]} />
              <meshStandardMaterial color="#16a34a" roughness={0.42} />
            </mesh>
            <mesh position={[0, -0.05, 0.185]}>
              <planeGeometry args={[0.32, 0.32]} />
              <meshBasicMaterial map={firstAidSignTex} />
            </mesh>
          </group>
        )}

        {/* Unit 3D Tandu Roda Darurat (Wheeled Emergency Ambulance Stretcher Oranye-Putih!) */}
        <group position={[-0.45, 0.06, -0.65]} rotation={[0, 0.32, 0]}>
          {/* Matras Tandu Oranye Segmen Kepala Terangkat */}
          <mesh position={[-0.22, 0.68, 0]} castShadow>
            <boxGeometry args={[1.45, 0.1, 0.58]} />
            <meshStandardMaterial color="#f97316" roughness={0.48} />
          </mesh>
          <mesh position={[0.68, 0.78, 0]} rotation={[0, 0, 0.35]} castShadow>
            <boxGeometry args={[0.48, 0.09, 0.58]} />
            <meshStandardMaterial color="#f97316" roughness={0.48} />
          </mesh>
          {/* Rangka Pipa Aluminium X-Scissor + 4 Roda Medis */}
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[1.98, 0.04, 0.62]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
          </mesh>
          {[-0.65, 0.65].map((sx, si) =>
            [-0.26, 0.26].map((sz, szi) => (
              <React.Fragment key={`strw-${si}-${szi}`}>
                <mesh position={[sx, 0.34, sz]} rotation={[0, 0, si === 0 ? 0.45 : -0.45]}>
                  <cylinderGeometry args={[0.018, 0.018, 0.68, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
                </mesh>
                <mesh position={[sx, 0.06, sz]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.03, 10]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.7} />
                </mesh>
              </React.Fragment>
            )),
          )}
        </group>

        {/* Meja Lipat Putih Medis + Tas Trauma Paramedis Merah & Kotak P3K + Kursi Petugas Siaga */}
        <group position={[0.95, 0.06, 0.75]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.04, 1.45]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          {[
            [-0.3, -0.64],
            [0.3, -0.64],
            [-0.3, 0.64],
            [0.3, 0.64],
          ].map(([lx, lz], li) => (
            <mesh key={`mtl-${li}`} position={[lx, 0.36, lz]}>
              <cylinderGeometry args={[0.018, 0.018, 0.72, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} />
            </mesh>
          ))}
          {/* Tas Trauma Paramedis Merah + Strip Reflektif Kuning */}
          <mesh position={[0, 0.88, -0.22]} castShadow>
            <boxGeometry args={[0.38, 0.28, 0.56]} />
            <meshStandardMaterial color="#dc2626" roughness={0.55} />
          </mesh>
          <mesh position={[-0.195, 0.88, -0.22]}>
            <boxGeometry args={[0.01, 0.06, 0.52]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[0, 0.83, 0.34]} castShadow>
            <boxGeometry args={[0.28, 0.18, 0.3]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.5} />
          </mesh>
          {/* Kursi Petugas Medis Siaga */}
          <group position={[-0.08, 0, 1.05]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.44, 0.05, 0.42]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 0.66, -0.18]}>
              <boxGeometry args={[0.44, 0.44, 0.05]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
          </group>
        </group>
      </group>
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
      <FunctionalCornerPlatforms />
      <StadiumConcourseWasteBins />
    </group>
  );
}
