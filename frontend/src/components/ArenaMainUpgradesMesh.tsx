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
import {
  BASE_STEP_H,
  OUTER_WALL_X,
  OUTER_WALL_Z,
  TOP_CONCOURSE_H,
} from "./IndoorArenaMesh";

const SKYBOX_ELEVATION_Y = 8.2;

/**
 * 1. BROADCAST & COMMENTATOR SUITE BARAT (V12: 18.0m x 4.4m at y = +8.20m)
 * - Bentang x = -33.4 .. -29.0m, z = -9.0 .. +9.0m (3-segmen: Komentator Utama, Replay Director, Media Press)
 * - Dinding belakang di x = -33.35m (>= 0.35m inside -OUTER_WALL_X + 0.30 = -33.70m)
 * - Tangga akses kaca naik dari TOP_CONCOURSE_H (+6.20m) ke +8.20m
 */
function BroadcastCommentatorBooth({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const fasciaTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("COMMENTATOR & BROADCAST SUITE", {
            width: 1152,
            height: 120,
            bg: "#1e293b",
            fg: "#f8fafc",
            fontSize: 48,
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
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 34,
            border: "#a87c51",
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

  const accessSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const suiteLength = 18.0;
  const suiteDepth = 4.4;
  const suiteCenterX = -31.2; // x = -33.4 .. -29.0m
  const backWallLocalX = Math.max(-suiteDepth / 2 + 0.07, -OUTER_WALL_X + 0.3 + 0.08 - suiteCenterX); // -2.13m -> world -33.33m

  return (
    <group>
      <group position={[suiteCenterX, SKYBOX_ELEVATION_Y, 0]}>
        {/* Dek Lantai Raised Broadcast Suite 4.4m x 18.0m (Warm Slate & Walnut Acoustic Floor) */}
        <mesh position={[0, 0.235, 0]} castShadow receiveShadow>
          <boxGeometry args={[suiteDepth, 0.47, suiteLength]} />
          <meshStandardMaterial color="#3b4352" metalness={0.18} roughness={0.58} />
        </mesh>
        <mesh position={[0.04, 0.477, 0]} receiveShadow>
          <boxGeometry args={[suiteDepth - 0.28, 0.014, suiteLength - 0.28]} />
          <meshStandardMaterial color="#52463c" roughness={0.76} metalness={0.04} />
        </mesh>
        <mesh position={[0.4, -0.015, 0]}>
          <boxGeometry args={[0.16, 0.03, 16.8]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>

        {/* 6 Cantilever Steel Brackets di Atas Concourse Barat (+6.20m) */}
        {[-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map((zb, i) => (
          <group key={`sbrk-${i}`} position={[backWallLocalX + 0.08, -0.02, zb]}>
            <mesh position={[1.8, -0.09, 0]} castShadow>
              <boxGeometry args={[3.8, 0.18, 0.18]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
            </mesh>
            <mesh position={[0.9, -0.78, 0]} rotation={[0, 0, 0.66]} castShadow>
              <boxGeometry args={[2.1, 0.15, 0.16]} />
              <meshStandardMaterial color="#334155" metalness={0.76} roughness={0.28} />
            </mesh>
            <mesh position={[0, -0.72, 0]}>
              <boxGeometry args={[0.14, 1.68, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Plakat Fascia Depan menghadap Lapangan (+X) */}
        {fasciaTex && (
          <mesh position={[suiteDepth / 2 + 0.02, 0.24, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[7.4, 0.36]} />
            <meshBasicMaterial map={fasciaTex} />
          </mesh>
        )}
        {onAirTex && (
          <mesh position={[suiteDepth / 2 + 0.08, 2.72, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.05, 0.34]} />
            <meshBasicMaterial map={onAirTex} />
          </mesh>
        )}

        {/* Dinding Samping Utara & Selatan (Pintu Kaca Akses Tangga Broadcast di Selatan z = +9.0m) */}
        <group>
          <mesh position={[0, 0.85, -suiteLength / 2 + 0.07]}>
            <boxGeometry args={[suiteDepth - 0.12, 0.85, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.92, -suiteLength / 2 + 0.07]}>
            <boxGeometry args={[suiteDepth - 0.2, 1.32, 0.04]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.18}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.72, 1.54, suiteLength / 2 - 0.07]}>
            <boxGeometry args={[2.9, 2.2, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[-1.25, 1.48, suiteLength / 2 - 0.07]}>
            <boxGeometry args={[0.96, 2.04, 0.04]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.26}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.85, 1.44, suiteLength / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.44, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
          {accessSignTex && (
            <mesh position={[-1.25, 2.58, suiteLength / 2 + 0.02]}>
              <planeGeometry args={[1.18, 0.25]} />
              <meshBasicMaterial map={accessSignTex} />
            </mesh>
          )}
        </group>

        {/* Dinding Belakang Akustik Slat Kayu Oak Hangat (world x = -33.33m, >= 0.37m inside -OUTER_WALL_X + 0.30) */}
        <mesh position={[backWallLocalX, 1.62, 0]}>
          <boxGeometry args={[0.14, 2.38, suiteLength - 0.16]} />
          <meshStandardMaterial color="#2a241e" roughness={0.78} />
        </mesh>
        {[-7.8, -6.5, -5.2, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.2, 6.5, 7.8].map((zs, i) => (
          <mesh key={`bslat-${i}`} position={[backWallLocalX + 0.1, 1.62, zs]}>
            <boxGeometry args={[0.06, 2.26, 0.56]} />
            <meshStandardMaterial color="#b38452" roughness={0.62} />
          </mesh>
        ))}

        {/* Sekat Kaca Akustik Antar-Segmen (z = ±3.1m) dengan Bukaan Pintu Penghubung 1.1m */}
        {[-3.1, 3.1].map((zp, pi) => (
          <group key={`cdiv-${pi}`} position={[0.45, 1.54, zp]}>
            <mesh position={[0.55, 0, 0]}>
              <boxGeometry args={[2.1, 2.2, 0.06]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.18}
                roughness={0.06}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0.55, -0.7, 0]}>
              <boxGeometry args={[2.1, 0.8, 0.08]} />
              <meshStandardMaterial color="#27272a" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Dinding Kaca Depan Miring 8° Anti-Silau + Mullion Aluminium Tipis */}
        <mesh position={[suiteDepth / 2 - 0.1, 1.62, 0]} rotation={[0, Math.PI / 2, 0.1]}>
          <planeGeometry args={[suiteLength - 0.2, 2.18]} />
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
        {[-8.8, -6.2, -3.1, 0.0, 3.1, 6.2, 8.8].map((zm, i) => (
          <mesh key={`bmul-${i}`} position={[suiteDepth / 2 - 0.1, 1.62, zm]} rotation={[0, 0, -0.1]}>
            <boxGeometry args={[0.07, 2.22, 0.07]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}

        {/* Atap Kanopi Booth + Cove LED Hangat 3000K + Soft Interior PointLights (Terbuka saat Cutaway) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0.1, 2.78, 0]} castShadow>
              <boxGeometry args={[suiteDepth + 0.3, 0.18, suiteLength + 0.16]} />
              <meshStandardMaterial color="#434a56" metalness={0.16} roughness={0.56} />
            </mesh>
            <mesh position={[0.08, 2.685, 0]}>
              <boxGeometry args={[suiteDepth - 0.36, 0.02, suiteLength - 0.4]} />
              <meshStandardMaterial color="#6b5340" roughness={0.68} />
            </mesh>
            <mesh position={[0.4, 2.658, 0]}>
              <boxGeometry args={[0.16, 0.024, suiteLength - 1.2]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[backWallLocalX + 0.32, 2.658, 0]}>
              <boxGeometry args={[0.1, 0.024, suiteLength - 0.8]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
            {[-5.8, 0.0, 5.8].map((zp, pi) => (
              <pointLight
                key={`bpt-${pi}`}
                position={[-0.25, 2.42, zp]}
                intensity={12}
                distance={10}
                decay={1.8}
                color="#fff4db"
              />
            ))}
          </group>
        )}

        {/* SEGMEN 1 (TENGAH z=-2.8..+2.8): Meja Siaran Komentator Utama + Console + 3 Monitor + 2 Boom Mics */}
        <mesh position={[1.1, 1.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.07, 5.4]} />
          <meshStandardMaterial color="#4a3527" roughness={0.36} />
        </mesh>
        <mesh position={[1.22, 0.85, 0]}>
          <boxGeometry args={[0.48, 0.72, 5.0]} />
          <meshStandardMaterial color="#111827" roughness={0.58} />
        </mesh>
        <group position={[1.05, 1.29, 0]}>
          <mesh rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.44, 0.08, 1.25]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
          {[-0.4, -0.2, 0, 0.2, 0.4].map((zf, i) => (
            <mesh key={`fdr-${i}`} position={[0.04, 0.055, zf]}>
              <boxGeometry args={[0.14, 0.025, 0.04]} />
              <meshBasicMaterial color={i === 2 ? "#b91c1c" : "#d97706"} />
            </mesh>
          ))}
        </group>
        {[
          { z: -1.65, tex: monCourtTex },
          { z: 0.0, tex: monStatsTex },
          { z: 1.65, tex: monTactTex },
        ].map((m, i) => (
          <group key={`bmon-${i}`} position={[1.34, 1.48, m.z]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.74, 0.44, 0.035]} />
              <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
            </mesh>
            {m.tex && (
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[0.68, 0.39]} />
                <meshBasicMaterial map={m.tex} />
              </mesh>
            )}
          </group>
        ))}
        {[-1.25, 1.25].map((zc, i) => (
          <React.Fragment key={`comm-${i}`}>
            <group position={[1.08, 1.26, zc]}>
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
            <SwivelOperatorChair position={[0.12, 0.48, zc]} rotationY={-Math.PI / 2} accentColor="#1e293b" />
          </React.Fragment>
        ))}

        {/* SEGMEN 2 (UTARA z=-8.6..-3.4): Replay Director Bay + 4 Monitor Multi-Angle */}
        <group position={[1.08, 0, -6.0]}>
          <mesh position={[0, 1.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 0.07, 4.6]} />
            <meshStandardMaterial color="#334155" roughness={0.42} />
          </mesh>
          <mesh position={[0.12, 0.85, 0]}>
            <boxGeometry args={[0.46, 0.72, 4.2]} />
            <meshStandardMaterial color="#0f172a" roughness={0.58} />
          </mesh>
          {[-1.5, -0.5, 0.5, 1.5].map((mz, mi) => (
            <group key={`rmon-${mi}`} position={[0.24, 1.48, mz]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh>
                <boxGeometry args={[0.66, 0.4, 0.035]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} />
              </mesh>
              {monCourtTex && (
                <mesh position={[0, 0, 0.022]}>
                  <planeGeometry args={[0.6, 0.35]} />
                  <meshBasicMaterial map={mi % 2 === 0 ? monCourtTex : monTactTex || monCourtTex} />
                </mesh>
              )}
            </group>
          ))}
          <SwivelOperatorChair position={[-0.95, 0.48, -0.95]} rotationY={-Math.PI / 2} accentColor="#334155" />
          <SwivelOperatorChair position={[-0.95, 0.48, 0.95]} rotationY={-Math.PI / 2} accentColor="#334155" />
        </group>

        {/* SEGMEN 3 (SELATAN z=+3.4..+8.6): Media Press Desks + 4 Press Laptops */}
        <group position={[1.08, 0, 6.0]}>
          <mesh position={[0, 1.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.07, 4.6]} />
            <meshStandardMaterial color="#6b462b" roughness={0.42} />
          </mesh>
          <mesh position={[0.12, 0.85, 0]}>
            <boxGeometry args={[0.42, 0.72, 4.2]} />
            <meshStandardMaterial color="#1f2937" roughness={0.58} />
          </mesh>
          {[-1.55, -0.52, 0.52, 1.55].map((lz, li) => (
            <React.Fragment key={`prdesk-${li}`}>
              <group position={[0.04, 1.26, lz]} rotation={[0, -Math.PI / 2, 0]}>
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
                  <meshBasicMaterial color="#e2e8f0" />
                </mesh>
              </group>
              <SwivelOperatorChair position={[-0.95, 0.48, lz]} rotationY={-Math.PI / 2} accentColor="#475569" />
            </React.Fragment>
          ))}
        </group>
      </group>

      {/* ==================== TANGGA AKSES KACA BROADCAST (TOP_CONCOURSE_H +6.20m -> +8.20m) ==================== */}
      <group position={[-32.45, TOP_CONCOURSE_H, 0]}>
        <mesh position={[0, 2.02, 9.65]} castShadow receiveShadow>
          <boxGeometry args={[1.24, 0.14, 1.32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.42} />
        </mesh>
        {accessSteps.map((stepIdx) => {
          const rise = 2.0 / accessSteps.length;
          const run = 2.8 / accessSteps.length;
          const sy = (stepIdx + 0.5) * rise;
          const sz = 13.1 - (stepIdx + 0.5) * run;
          return (
            <group key={`bst-${stepIdx}`}>
              <mesh position={[0, sy, sz]} receiveShadow>
                <boxGeometry args={[1.14, 0.08, run + 0.04]} />
                <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
              </mesh>
              <mesh position={[0, sy - 0.045, sz + run * 0.45]}>
                <boxGeometry args={[1.04, 0.016, 0.02]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          );
        })}
        {[-0.5, 0.5].map((xs, i) => (
          <mesh key={`bstr-${i}`} position={[xs, 0.96, 11.7]} rotation={[0.62, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.18, 3.45]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0.58, 1.88, 11.7]} rotation={[-0.95, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 3.48, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0.58, 1.44, 11.7]} rotation={[0.62, 0, 0]}>
          <boxGeometry args={[0.03, 0.88, 3.42]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.58, 2.52, 9.65]}>
          <boxGeometry args={[0.03, 0.92, 1.3]} />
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

  const flightSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const halfConcH = TOP_CONCOURSE_H / 2; // 3.10m

  return (
    <group>
      {gateSpecs.map((g, idx) => {
        // V12: Sinkron 1:1 dengan bukaan stairwell Stage 1: |X| = 16.50..20.50m (cx = ±18.50m), |Z| = 27.60..34.80m (center ±31.20m)
        const cx = g.xSign * 18.5;
        const upperMouthZ = g.zSign * 27.6;
        const faceCorridorYaw = g.zSign > 0 ? 0 : Math.PI;
        const faceArenaYaw = g.zSign > 0 ? Math.PI : 0;
        const dirSignZ = -g.zSign;

        return (
          <group key={`vomp-v12-${idx}`}>
            {/* ==================== RECESSED 3.84m-WIDE BIDIRECTIONAL GATE STAIRCASE (0.00m -> +6.20m) ==================== */}
            <group position={[cx, 0, g.zSign * 31.2]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, g.zSign * 3.85]} receiveShadow>
                <planeGeometry args={[3.9, 1.4]} />
                <meshStandardMaterial color="#d8e0ea" roughness={0.36} />
              </mesh>
              {upLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[-0.95, 0.024, g.zSign * 4.1]}
                >
                  <planeGeometry args={[1.22, 0.26]} />
                  <meshBasicMaterial map={upLaneTex} />
                </mesh>
              )}
              {downLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[0.95, 0.024, g.zSign * 4.1]}
                >
                  <planeGeometry args={[1.22, 0.26]} />
                  <meshBasicMaterial map={downLaneTex} />
                </mesh>
              )}

              {/* FLIGHT BAWAH (12 Anak Tangga Lebar 3.84m: y = 0.00m -> +3.10m, localZ: +3.50 -> +0.50) */}
              {flightSteps.map((k) => {
                const rise = halfConcH / flightSteps.length;
                const run = 3.0 / flightSteps.length;
                const h = (k + 1) * rise;
                const localZ = g.zSign * (3.5 - (k + 0.5) * run);
                return (
                  <group key={`gf1-${k}`}>
                    <mesh position={[0, h / 2, localZ]} receiveShadow>
                      <boxGeometry args={[3.84, h, run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#e2e8f0" : "#d5dde8"} roughness={0.68} />
                    </mesh>
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.72, 0.022, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* BORDES ISTIRAHAT DATAR LEBAR PENUH (+3.10m, 3.86m x 1.00m) */}
              <mesh position={[0, halfConcH / 2, 0]} receiveShadow>
                <boxGeometry args={[3.86, halfConcH, 1.0]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
              </mesh>
              <mesh position={[0, halfConcH - 0.02, g.zSign * 0.505]}>
                <boxGeometry args={[3.74, 0.022, 0.03]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>

              {/* FLIGHT ATAS (12 Anak Tangga Lebar 3.84m: y = +3.10m -> +6.20m, localZ: -0.50 -> -3.50) */}
              {flightSteps.map((k) => {
                const rise = halfConcH / flightSteps.length;
                const run = 3.0 / flightSteps.length;
                const h = halfConcH + (k + 1) * rise;
                const localZ = -g.zSign * (0.5 + (k + 0.5) * run);
                return (
                  <group key={`gf2-${k}`}>
                    <mesh position={[0, (h + (halfConcH - 0.2)) / 2, localZ]} receiveShadow>
                      <boxGeometry args={[3.84, h - (halfConcH - 0.2), run + 0.02]} />
                      <meshStandardMaterial color={k % 2 === 0 ? "#e2e8f0" : "#d5dde8"} roughness={0.68} />
                    </mesh>
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.72, 0.022, 0.025]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* 3 JALUR BRUSHED STAINLESS-STEEL TUBULAR HANDRAIL */}
              {[-1.82, 0.0, 1.82].map((xh, hi) => (
                <group key={`ghr-${hi}`}>
                  <mesh
                    position={[xh, halfConcH / 2 + 0.9, g.zSign * 2.0]}
                    rotation={[-g.zSign * 0.77, 0, 0]}
                  >
                    <cylinderGeometry args={[0.024, 0.024, 4.35, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  <mesh position={[xh, halfConcH + 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 1.04, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  <mesh
                    position={[xh, halfConcH * 1.5 + 0.9, -g.zSign * 2.0]}
                    rotation={[-g.zSign * 0.77, 0, 0]}
                  >
                    <cylinderGeometry args={[0.024, 0.024, 4.35, 10]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.16} />
                  </mesh>
                  {hi === 1 &&
                    [
                      [0.48, g.zSign * 3.45, 0.94],
                      [halfConcH + 0.46, 0.0, 0.94],
                      [TOP_CONCOURSE_H + 0.46, -g.zSign * 3.45, 0.94],
                    ].map(([py, pz, ph], pi) => (
                      <mesh key={`csp-${pi}`} position={[0, py, pz]}>
                        <cylinderGeometry args={[0.02, 0.02, ph, 8]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                      </mesh>
                    ))}
                </group>
              ))}

              {/* PORTAL TANGGA GATE BAWAH BERKONSEP BATU ARENA & KAYU OAK (|Z| = 34.80m) */}
              <group position={[0, 0, g.zSign * 3.6]} rotation={[0, faceCorridorYaw, 0]}>
                {[-1.96, 1.96].map((xp, pi) => (
                  <mesh key={`gpil-${pi}`} position={[xp, 2.2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.28, 4.4, 0.36]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.78} />
                  </mesh>
                ))}
                <mesh position={[0, 4.12, 0]} castShadow receiveShadow>
                  <boxGeometry args={[4.2, 0.58, 0.38]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.78} />
                </mesh>
                {[-1.78, 1.78].map((xr, ri) => (
                  <mesh key={`grev-${ri}`} position={[xr, 1.9, -0.02]}>
                    <boxGeometry args={[0.08, 3.8, 0.32]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                  </mesh>
                ))}
                <mesh position={[0, 3.8, -0.02]}>
                  <boxGeometry args={[3.64, 0.06, 0.32]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
                <mesh position={[0, 4.12, 0.2]}>
                  <planeGeometry args={[3.2, 0.42]} />
                  <meshBasicMaterial map={g.tex} />
                </mesh>
              </group>

              {/* GUARDRAIL PIPA STAINLESS LUBANG TANGGA DI CONCOURSE ATAS (+6.20m) */}
              {[-1.98, 1.98].map((xr, ri) => (
                <group key={`top-srail-${ri}`} position={[xr, TOP_CONCOURSE_H, 0]}>
                  <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.024, 0.024, 7.16, 8]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 7.16, 8]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
                  </mesh>
                  {[-3.45, -1.15, 1.15, 3.45].map((zp, pi) => (
                    <mesh key={`sp-${pi}`} position={[0, 0.46, zp]}>
                      <cylinderGeometry args={[0.02, 0.02, 0.92, 8]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                    </mesh>
                  ))}
                </group>
              ))}
              <group position={[0, TOP_CONCOURSE_H, g.zSign * 3.56]}>
                <mesh position={[0, 0.92, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.024, 0.024, 4.0, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
                <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.016, 0.016, 4.0, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
                </mesh>
              </group>
            </group>

            {/* ==================== PORTAL TANGGA GATE ATAS (+6.20m) DI |Z| = 27.60m ==================== */}
            <group position={[cx, TOP_CONCOURSE_H, upperMouthZ]} rotation={[0, faceArenaYaw, 0]}>
              <mesh position={[-1.96, 1.48, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.28, 2.96, 0.36]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              <mesh position={[1.96, 1.48, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.28, 2.96, 0.36]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              <mesh position={[0, 2.86, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.2, 0.46, 0.38]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.78} />
              </mesh>
              {[-1.78, 1.78].map((xr, ri) => (
                <mesh key={`ugrev-${ri}`} position={[xr, 1.32, 0]}>
                  <boxGeometry args={[0.08, 2.64, 0.32]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[0, 2.61, 0]}>
                <boxGeometry args={[3.64, 0.06, 0.32]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
              </mesh>
              <mesh position={[0, 2.86, 0.2]}>
                <planeGeometry args={[3.1, 0.4]} />
                <meshBasicMaterial map={g.tex} />
              </mesh>
            </group>

            {/* ==================== MARKA PANAH LANTAI CONCOURSE + PAPAN ARAH BLOK KALEM ==================== */}
            {arrowFloorTex && (
              <group>
                <mesh
                  rotation={[-Math.PI / 2, 0, g.zSign > 0 ? 0 : Math.PI]}
                  position={[g.xSign * 22.8, TOP_CONCOURSE_H + 0.016, upperMouthZ + dirSignZ * 2.1]}
                >
                  <planeGeometry args={[1.15, 3.8]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
                <mesh
                  rotation={[-Math.PI / 2, 0, g.xSign > 0 ? -Math.PI / 2 : Math.PI / 2]}
                  position={[cx + g.xSign * 2.2, TOP_CONCOURSE_H + 0.016, upperMouthZ + dirSignZ * 0.72]}
                >
                  <planeGeometry args={[0.98, 2.6]} />
                  <meshBasicMaterial map={arrowFloorTex} transparent depthWrite={false} />
                </mesh>
              </group>
            )}
            {!isCutawayOverview && (
              <group
                position={[g.xSign * 22.6, TOP_CONCOURSE_H + 2.85, upperMouthZ + dirSignZ * 1.4]}
                rotation={[0, faceArenaYaw, 0]}
              >
                <mesh>
                  <boxGeometry args={[3.0, 0.44, 0.08]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.68} />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[2.9, 0.36]} />
                  <meshBasicMaterial map={g.dirTex} />
                </mesh>
                <mesh position={[0, 0, -0.045]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[2.9, 0.36]} />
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
      {/* ==================== 1. SUDUT SW & SE: DEK KURSOR RODA & DISABILITAS (5.6m x 5.2m, top +1.85m, |X|=16.10..21.70, |Z|=21.15..26.35) ==================== */}
      {([-1, 1] as Array<-1 | 1>).map((xSign, di) => {
        const cx = xSign * 18.9;
        const cz = 23.75;
        const faceYaw = xSign > 0 ? -Math.PI / 2 : Math.PI / 2;
        return (
          <group key={`difabel-${di}`} position={[cx, BASE_STEP_H, cz]}>
            {/* Pelat Dek Kayu Oak + Jalur Akses Batu Belakang (y = +1.70..+1.85m) */}
            <mesh position={[-xSign * 0.52, 0.075, 0]} receiveShadow>
              <boxGeometry args={[4.52, 0.15, 5.16]} />
              <meshStandardMaterial map={oakTex || undefined} color="#c89a68" roughness={0.48} />
            </mesh>
            <mesh position={[xSign * 2.26, 0.075, 0]} receiveShadow>
              <boxGeometry args={[1.04, 0.15, 5.16]} />
              <meshStandardMaterial color="#d6d3cd" roughness={0.72} />
            </mesh>
            <mesh position={[xSign * 2.7, 0.96, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 4.6, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Pagar Kaca Pengaman Depan (+1.85m, menyisakan celah akses servis 1.1m di |Z|=21.15..22.25) */}
            <mesh position={[-xSign * 2.74, 0.58, 0.56]}>
              <boxGeometry args={[0.035, 0.86, 4.0]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.05}
                metalness={0.2}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-xSign * 2.74, 1.02, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 4.02, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>

            {/* 3 Petak Marka Biru Kursi Roda + 3 Unit Kursi Roda 3D Detail + 2 Kursi Pendamping */}
            {[-1.55, 0.0, 1.55].map((bz, bi) => (
              <group key={`wcbay-${bi}`} position={[-xSign * 1.92, 0.155, bz]}>
                {wheelchairBayTex && (
                  <mesh rotation={[-Math.PI / 2, 0, faceYaw]}>
                    <planeGeometry args={[1.18, 0.96]} />
                    <meshBasicMaterial map={wheelchairBayTex} />
                  </mesh>
                )}
                <group position={[xSign * 0.08, 0, 0]} rotation={[0, faceYaw, 0]}>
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
                  {[-0.22, 0.22].map((fx, fi) => (
                    <mesh key={`fc-${fi}`} position={[fx, 0.09, 0.24]} rotation={[0, 0, Math.PI / 2]}>
                      <cylinderGeometry args={[0.08, 0.08, 0.025, 12]} />
                      <meshStandardMaterial color="#18181b" roughness={0.75} />
                    </mesh>
                  ))}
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
            {[-0.78, 0.78].map((czOff, ci) => (
              <group key={`comp-${ci}`} position={[-xSign * 1.84, 0.155, czOff]} rotation={[0, faceYaw, 0]}>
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

      {/* ==================== 2. SUDUT NW: DEK KAMERA SIARAN TV & MEDIA (5.6m x 5.2m, top +1.85m, 1:1 Mockup Item 4) ==================== */}
      <group position={[-18.9, BASE_STEP_H, -23.75]}>
        <mesh position={[0, 0.075, 0]} receiveShadow>
          <boxGeometry args={[5.56, 0.15, 5.16]} />
          <meshStandardMaterial map={oakTex || undefined} color="#bf9261" roughness={0.5} />
        </mesh>
        <mesh position={[2.74, 0.58, -0.56]}>
          <boxGeometry args={[0.035, 0.86, 4.0]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.2}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[2.74, 1.02, -0.56]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 4.02, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* 2 Kamera Siaran TV Lensa Putih Panjang + Kabel SDI Melingkar */}
        {[-1.18, 1.18].map((kz, ki) => (
          <group key={`tvcam-${ki}`} position={[1.45, 0.15, kz]} rotation={[0, Math.atan2(18.9, 23.75 + kz), 0]}>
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
            <mesh position={[0, 1.16, 0]}>
              <cylinderGeometry args={[0.09, 0.11, 0.14, 12]} />
              <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, 1.34, -0.06]} castShadow>
              <boxGeometry args={[0.26, 0.26, 0.44]} />
              <meshStandardMaterial color="#18181b" roughness={0.45} metalness={0.4} />
            </mesh>
            <mesh position={[0, 1.33, 0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.088, 0.078, 0.5, 14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.33, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.22, 0.08, 0.18]} />
              <meshStandardMaterial color="#0f172a" roughness={0.5} />
            </mesh>
            <mesh position={[-0.42, 0.02, -0.3]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.24, 0.026, 8, 18]} />
              <meshStandardMaterial color="#1e293b" roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Meja Kerja Hitam Media + 3 Laptop + 3 Bangku Bulat */}
        <group position={[-0.95, 0.15, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.88, 3.8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
          {[-1.25, 0.0, 1.25].map((lz, li) => (
            <React.Fragment key={`mpr-${li}`}>
              <group position={[0.08, 0.89, lz]} rotation={[0, Math.PI / 2, 0]}>
                <mesh>
                  <boxGeometry args={[0.38, 0.015, 0.26]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.25} />
                </mesh>
                <mesh position={[0, 0.12, -0.12]} rotation={[0.25, 0, 0]}>
                  <boxGeometry args={[0.38, 0.24, 0.014]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <mesh position={[0, 0.12, -0.112]} rotation={[0.25, 0, 0]}>
                  <planeGeometry args={[0.34, 0.21]} />
                  <meshBasicMaterial color="#e2e8f0" />
                </mesh>
              </group>
              <group position={[-0.75, 0, lz]}>
                <mesh position={[0, 0.56, 0]}>
                  <cylinderGeometry args={[0.19, 0.19, 0.05, 14]} />
                  <meshStandardMaterial color="#475569" roughness={0.55} />
                </mesh>
                <mesh position={[0, 0.28, 0]}>
                  <cylinderGeometry args={[0.026, 0.042, 0.56, 8]} />
                  <meshStandardMaterial color="#334155" metalness={0.7} />
                </mesh>
              </group>
            </React.Fragment>
          ))}
        </group>
      </group>

      {/* ==================== 3. SUDUT NE: POS MEDIS, PARAMEDIS & TANDU DARURAT (5.6m x 5.2m, top +1.85m, 1:1 Mockup Item 4) ==================== */}
      <group position={[18.9, BASE_STEP_H, -23.75]}>
        <mesh position={[0, 0.075, 0]} receiveShadow>
          <boxGeometry args={[5.56, 0.15, 5.16]} />
          <meshStandardMaterial color="#dce1e7" roughness={0.62} />
        </mesh>
        <mesh position={[-2.74, 0.58, -0.56]}>
          <boxGeometry args={[0.035, 0.86, 4.0]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.2}
            depthWrite={false}
          />
        </mesh>

        {/* Plakat Palang Hijau Medis + Kotak Lemari AED & P3K */}
        {firstAidSignTex && (
          <group position={[0.45, 1.65, -2.42]}>
            <mesh position={[0, 0.5, 0]}>
              <planeGeometry args={[0.44, 0.44]} />
              <meshBasicMaterial map={firstAidSignTex} />
            </mesh>
            <mesh position={[0, -0.05, 0.1]} castShadow>
              <boxGeometry args={[0.56, 0.56, 0.2]} />
              <meshStandardMaterial color="#16a34a" roughness={0.42} />
            </mesh>
            <mesh position={[0, -0.05, 0.205]}>
              <planeGeometry args={[0.34, 0.34]} />
              <meshBasicMaterial map={firstAidSignTex} />
            </mesh>
          </group>
        )}

        {/* Tandu Roda Oranye Berangka Chrome X-Scissor */}
        <group position={[-0.65, 0.15, -0.75]} rotation={[0, 0.32, 0]}>
          <mesh position={[-0.22, 0.68, 0]} castShadow>
            <boxGeometry args={[1.55, 0.1, 0.6]} />
            <meshStandardMaterial color="#f97316" roughness={0.48} />
          </mesh>
          <mesh position={[0.72, 0.78, 0]} rotation={[0, 0, 0.35]} castShadow>
            <boxGeometry args={[0.5, 0.09, 0.6]} />
            <meshStandardMaterial color="#f97316" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.62, 0]}>
            <boxGeometry args={[2.06, 0.04, 0.64]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.82} roughness={0.22} />
          </mesh>
          {[-0.68, 0.68].map((sx, si) =>
            [-0.27, 0.27].map((sz, szi) => (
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

        {/* Meja Putih Medis + Tas Medis Merah + Tangga Keselamatan Kuning */}
        <group position={[1.15, 0.15, 0.85]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.76, 0.04, 1.55]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.35} />
          </mesh>
          {[
            [-0.32, -0.68],
            [0.32, -0.68],
            [-0.32, 0.68],
            [0.32, 0.68],
          ].map(([lx, lz], li) => (
            <mesh key={`mtl-${li}`} position={[lx, 0.36, lz]}>
              <cylinderGeometry args={[0.018, 0.018, 0.72, 8]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.75} />
            </mesh>
          ))}
          <mesh position={[0, 0.88, -0.24]} castShadow>
            <boxGeometry args={[0.4, 0.28, 0.58]} />
            <meshStandardMaterial color="#dc2626" roughness={0.55} />
          </mesh>
          <mesh position={[-0.205, 0.88, -0.24]}>
            <boxGeometry args={[0.01, 0.06, 0.54]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[0, 0.83, 0.36]} castShadow>
            <boxGeometry args={[0.28, 0.18, 0.3]} />
            <meshStandardMaterial color="#b91c1c" roughness={0.5} />
          </mesh>
          {/* Tangga Keselamatan Kuning Petugas Medis */}
          <group position={[-0.85, 0, 1.15]}>
            <mesh position={[0, 0.11, 0.18]} castShadow>
              <boxGeometry args={[0.44, 0.22, 0.26]} />
              <meshStandardMaterial color="#eab308" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.22, -0.06]} castShadow>
              <boxGeometry args={[0.44, 0.44, 0.26]} />
              <meshStandardMaterial color="#eab308" roughness={0.45} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/**
 * 2D. 4 RUANG OPERASIONAL SUDUT BAWAH (0.00m — |X|=21.75..25.25m, |Z|=21.40..27.20m)
 * Menghadap langsung ke Grand Concourse 7.8m dengan pintu kaca-oak & interior terlihat:
 * - NW: RUANG WASIT & OFISIAL
 * - SW: RUANG KOMISIONER & VAR
 * - NE: KLINIK MEDIS & DOPING
 * - SE: GUDANG LOGISTIK ARENA
 */
function GroundCornerOperationalRooms() {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const signTextures = useMemo(() => {
    if (typeof document === "undefined") return null;
    const mk = (txt: string) =>
      createSignTexture(txt, {
        width: 768,
        height: 96,
        bg: "#dedad2",
        fg: "#292524",
        fontSize: 38,
        border: "#a87c51",
      });
    return {
      nw: mk("RUANG WASIT & OFISIAL"),
      sw: mk("RUANG KOMISIONER & VAR"),
      ne: mk("KLINIK MEDIS & DOPING"),
      se: mk("GUDANG LOGISTIK ARENA"),
    };
  }, []);
  const monTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("tactical") : null),
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      signTextures?.nw.dispose();
      signTextures?.sw.dispose();
      signTextures?.ne.dispose();
      signTextures?.se.dispose();
      monTex?.dispose();
    };
  }, [oakTex, signTextures, monTex]);

  const rooms: Array<{
    key: "nw" | "sw" | "ne" | "se";
    xSign: -1 | 1;
    zSign: -1 | 1;
    signTex: THREE.CanvasTexture | undefined;
  }> = [
    { key: "nw", xSign: -1, zSign: -1, signTex: signTextures?.nw },
    { key: "sw", xSign: -1, zSign: 1, signTex: signTextures?.sw },
    { key: "ne", xSign: 1, zSign: -1, signTex: signTextures?.ne },
    { key: "se", xSign: 1, zSign: 1, signTex: signTextures?.se },
  ];

  return (
    <group>
      {rooms.map((rm) => {
        // |X|=21.75..25.25m (3.50m dalam), |Z|=21.40..27.20m (5.80m lebar), tinggi 3.10m
        const cx = rm.xSign * 23.5;
        const cz = rm.zSign * 24.3;
        const frontX = rm.xSign * 1.72; // menghadap concourse |X| = 25.4..33.2
        const backX = -rm.xSign * 1.72;
        const faceConcourseYaw = rm.xSign > 0 ? Math.PI / 2 : -Math.PI / 2;

        return (
          <group key={`gcr-${rm.key}`} position={[cx, 0, cz]}>
            {/* Lantai Terrazzo Ruang Operasional (y = +0.020m) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
              <planeGeometry args={[3.44, 5.7]} />
              <meshStandardMaterial color="#e5e0d8" roughness={0.42} />
            </mesh>

            {/* Dinding Belakang & Samping Batu Travertine (h = 3.10m) */}
            <mesh position={[backX, 1.55, 0]} receiveShadow>
              <boxGeometry args={[0.2, 3.1, 5.8]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            {[-2.85, 2.85].map((zs, si) => (
              <mesh key={`gcrw-${si}`} position={[0, 1.55, zs]} receiveShadow>
                <boxGeometry args={[3.5, 3.1, 0.2]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.76} />
              </mesh>
            ))}

            {/* Plafon Ruang + Strip Lampu 3000K Hangat */}
            <mesh position={[0, 3.08, 0]} receiveShadow>
              <boxGeometry args={[3.56, 0.14, 5.86]} />
              <meshStandardMaterial color="#e7e2d8" roughness={0.72} />
            </mesh>
            <mesh position={[0, 2.98, 0]}>
              <boxGeometry args={[0.16, 0.03, 4.6]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>

            {/* Fasad Depan Menghadap Concourse: Bingkai Kayu Oak + Kaca Bening + Pintu Masuk + Plakat Nama */}
            <mesh position={[frontX, 0.45, -1.35]} receiveShadow>
              <boxGeometry args={[0.18, 0.9, 2.9]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.74} />
            </mesh>
            <mesh position={[frontX, 1.75, -1.35]}>
              <boxGeometry args={[0.05, 1.7, 2.75]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.06}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[frontX, 2.82, 0]} receiveShadow>
              <boxGeometry args={[0.22, 0.56, 5.8]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            {/* Daun Pintu Kayu-Kaca (SE = Pintu Servis Ganda Baja-Kayu) */}
            <mesh position={[frontX, 1.25, 1.45]} castShadow>
              <boxGeometry args={[0.08, 2.5, rm.key === "se" ? 1.8 : 1.15]} />
              <meshStandardMaterial
                map={oakTex || undefined}
                color={rm.key === "se" ? "#78716c" : "#a87c51"}
                roughness={0.5}
              />
            </mesh>
            <mesh position={[frontX, 1.55, 0.2]} castShadow>
              <boxGeometry args={[0.2, 2.6, 0.16]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
            </mesh>
            {rm.signTex && (
              <mesh
                position={[frontX + rm.xSign * 0.13, 2.82, 0]}
                rotation={[0, faceConcourseYaw, 0]}
              >
                <planeGeometry args={[3.4, 0.42]} />
                <meshBasicMaterial map={rm.signTex} />
              </mesh>
            )}

            {/* Interior Spesifik Masing-Masing Ruangan */}
            {rm.key === "nw" && (
              <group>
                {/* RUANG WASIT & OFISIAL: Meja Taktik Oak + 4 Kursi + Rak Jersey Ofisial */}
                <mesh position={[0, 0.75, -1.1]} castShadow>
                  <boxGeometry args={[1.05, 0.06, 2.0]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.45} />
                </mesh>
                <mesh position={[0, 0.37, -1.1]}>
                  <boxGeometry args={[0.9, 0.72, 1.8]} />
                  <meshStandardMaterial color="#475569" roughness={0.6} />
                </mesh>
                {[-0.4, 0.4].map((cz, ci) => (
                  <SwivelOperatorChair
                    key={`refch-${ci}`}
                    position={[-0.78, 0.02, -1.1 + cz]}
                    rotationY={Math.PI / 2}
                    accentColor="#1e293b"
                  />
                ))}
                <mesh position={[backX - 0.3, 1.45, 1.2]}>
                  <boxGeometry args={[0.35, 1.8, 1.4]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.55} />
                </mesh>
                {[-0.35, 0.0, 0.35].map((kz, ki) => (
                  <mesh key={`rk-${ki}`} position={[backX - 0.52, 1.55, 1.2 + kz]}>
                    <boxGeometry args={[0.06, 0.52, 0.24]} />
                    <meshStandardMaterial color={ki === 1 ? "#eab308" : "#18181b"} roughness={0.6} />
                  </mesh>
                ))}
              </group>
            )}

            {rm.key === "sw" && (
              <group>
                {/* RUANG KOMISIONER & VAR: Meja Multi-Monitor VAR + Rak Server */}
                <mesh position={[0.1, 0.75, -1.1]} castShadow>
                  <boxGeometry args={[0.88, 0.06, 2.4]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.45} />
                </mesh>
                <mesh position={[0.1, 0.37, -1.1]}>
                  <boxGeometry args={[0.74, 0.72, 2.2]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.6} />
                </mesh>
                {[-1.85, -1.35, -0.85, -0.35].map((mz, mi) => (
                  <group key={`vmon-${mi}`} position={[0.35, 1.04, mz]} rotation={[0, -Math.PI / 2, 0]}>
                    <mesh>
                      <boxGeometry args={[0.42, 0.3, 0.03]} />
                      <meshStandardMaterial color="#0f172a" />
                    </mesh>
                    {monTex && (
                      <mesh position={[0, 0, 0.02]}>
                        <planeGeometry args={[0.38, 0.26]} />
                        <meshBasicMaterial map={monTex} />
                      </mesh>
                    )}
                  </group>
                ))}
                {[-1.5, -0.7].map((cz, ci) => (
                  <SwivelOperatorChair
                    key={`varch-${ci}`}
                    position={[-0.65, 0.02, cz]}
                    rotationY={Math.PI / 2}
                    accentColor="#334155"
                  />
                ))}
                <mesh position={[backX - 0.38, 1.0, 1.5]}>
                  <boxGeometry args={[0.55, 1.96, 0.8]} />
                  <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.4} />
                </mesh>
              </group>
            )}

            {rm.key === "ne" && (
              <group>
                {/* KLINIK MEDIS & DOPING: Bed Periksa + Lemari Medis + Meja Sampel Doping */}
                <group position={[-0.35, 0.02, -1.35]}>
                  <mesh position={[0, 0.56, 0]} castShadow>
                    <boxGeometry args={[1.95, 0.14, 0.82]} />
                    <meshStandardMaterial color="#f8fafc" roughness={0.4} />
                  </mesh>
                  <mesh position={[-0.72, 0.66, 0]}>
                    <boxGeometry args={[0.34, 0.1, 0.62]} />
                    <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
                  </mesh>
                  <mesh position={[0, 0.28, 0]}>
                    <boxGeometry args={[1.75, 0.52, 0.68]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.55} />
                  </mesh>
                </group>
                <mesh position={[backX + 0.38, 0.95, 1.25]} castShadow>
                  <boxGeometry args={[0.52, 1.86, 1.2]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
                </mesh>
                <mesh position={[0.15, 0.74, 0.85]} castShadow>
                  <boxGeometry args={[0.8, 0.05, 1.3]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.45} />
                </mesh>
                <SwivelOperatorChair position={[-0.55, 0.02, 0.85]} rotationY={Math.PI / 2} accentColor="#16a34a" />
              </group>
            )}

            {rm.key === "se" && (
              <group>
                {/* GUDANG LOGISTIK ARENA: Rak Bola Futsal 3-Tingkat + Keranjang Cone + Troli Kebersihan */}
                <mesh position={[backX + 0.38, 0.95, -1.2]} castShadow>
                  <boxGeometry args={[0.55, 1.85, 2.2]} />
                  <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.45} />
                </mesh>
                {[0.45, 0.95, 1.45].map((by, bi) =>
                  [-1.9, -1.4, -0.9, -0.4].map((bz, bzi) => (
                    <mesh key={`fball-${bi}-${bzi}`} position={[backX + 0.38, by, bz]}>
                      <sphereGeometry args={[0.11, 10, 8]} />
                      <meshStandardMaterial color="#f8fafc" roughness={0.45} />
                    </mesh>
                  )),
                )}
                {/* Tumpukan Cone Latihan & Troli Logistik */}
                {[-0.2, 0.2, 0.6].map((cz, ci) => (
                  <mesh key={`cone-${ci}`} position={[0.2, 0.22, cz]}>
                    <coneGeometry args={[0.14, 0.42, 10]} />
                    <meshStandardMaterial color="#f97316" roughness={0.5} />
                  </mesh>
                ))}
                <mesh position={[0.15, 0.42, 1.65]} castShadow>
                  <boxGeometry args={[0.72, 0.76, 1.1]} />
                  <meshStandardMaterial color="#334155" roughness={0.55} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

/**
 * 4. 12 UNIT TONG SAMPAH DUAL-STREAM STADION MODERN DI RING CONCOURSE ATAS (y = TOP_CONCOURSE_H = +6.20m)
 */
function StadiumConcourseWasteBins() {
  const labelTex = useMemo(
    () => (typeof document !== "undefined" ? createWasteBinLabelTexture() : null),
    [],
  );

  useEffect(() => () => labelTex?.dispose(), [labelTex]);

  const nsBinZ = OUTER_WALL_Z - 4.8; // 39.2m di tengah concourse 7.8m (|Z|=35.4..43.2)
  const placements: Array<{ pos: [number, number, number]; rotY: number }> = [
    // Concourse Timur Atas (x = +30.2, bebas tangga VIP di z=+18..+22.2)
    { pos: [30.2, TOP_CONCOURSE_H, -8.5], rotY: -Math.PI / 2 },
    { pos: [30.2, TOP_CONCOURSE_H, 8.5], rotY: -Math.PI / 2 },
    { pos: [30.2, TOP_CONCOURSE_H, -21.0], rotY: -Math.PI / 2 },
    { pos: [30.2, TOP_CONCOURSE_H, 24.5], rotY: -Math.PI / 2 },
    // Concourse Barat Atas (x = -30.2, bebas tangga Broadcast di z=+9..+13.2)
    { pos: [-30.2, TOP_CONCOURSE_H, -9.5], rotY: Math.PI / 2 },
    { pos: [-30.2, TOP_CONCOURSE_H, 15.2], rotY: Math.PI / 2 },
    { pos: [-30.2, TOP_CONCOURSE_H, -21.0], rotY: Math.PI / 2 },
    { pos: [-30.2, TOP_CONCOURSE_H, 24.5], rotY: Math.PI / 2 },
    // Concourse Selatan & Utara Atas (|Z| = 39.2m)
    { pos: [-5.5, TOP_CONCOURSE_H, nsBinZ], rotY: Math.PI },
    { pos: [5.5, TOP_CONCOURSE_H, nsBinZ], rotY: Math.PI },
    { pos: [-5.5, TOP_CONCOURSE_H, -nsBinZ], rotY: 0 },
    { pos: [5.5, TOP_CONCOURSE_H, -nsBinZ], rotY: 0 },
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
 * Orkestrator Upgrade Arena Utama V12:
 * Broadcast & Commentator Suite (+8.20m) + 4 Recessed Vomitory Stairwells (0->+6.20m) +
 * 4 Pitchside Service Stairs (+1.70m->0.0m) + 4 Functional Corner Decks (+1.85m, 5.6x5.2m) +
 * 4 Ground-Level Operational Corner Rooms (0.00m) + 12 Dual-Stream Upper Concourse Waste Bins (+6.20m).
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
      <GroundCornerOperationalRooms />
      <StadiumConcourseWasteBins />
    </group>
  );
}
