"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBroadcastMonitorTexture,
  createSignTexture,
  createWasteBinLabelTexture,
  createWoodPlankTexture,
  createGateHeaderTexture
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
import {
  ArchitecturalDoor3D,
  RealisticElevatorPortal3D,
} from "./shared/ArchitecturalDoors";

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

        {/* Dinding Samping Utara & Selatan (Pintu Baja RFID Broadcast di Selatan z = +9.0m) */}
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
          {/* Dinding Selatan Kanan & Kiri Pintu + Pintu Baja RFID 3D (0% celah!) */}
          <mesh position={[0.72, 1.56, suiteLength / 2 - 0.07]}>
            <boxGeometry args={[2.9, 2.22, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[-1.98, 1.56, suiteLength / 2 - 0.07]}>
            <boxGeometry args={[0.42, 2.22, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <ArchitecturalDoor3D
            position={[-1.25, 0.47, suiteLength / 2 - 0.07]}
            rotY={0}
            width={1.04}
            height={2.18}
            variant="security_rfid_steel"
            frameDepth={0.18}
            triggerDistance={3.0}
          />
          {accessSignTex && (
            <mesh position={[-1.25, 2.58, suiteLength / 2 + 0.04]}>
              <planeGeometry args={[1.18, 0.25]} />
              <meshBasicMaterial map={accessSignTex} polygonOffset polygonOffsetFactor={-2} />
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

        {/* Sekat Kaca Akustik Antar-Segmen (z = ±3.1m) + Pintu Kaca Penghubung Auto-Open */}
        {[-3.1, 3.1].map((zp, pi) => (
          <group key={`cdiv-${pi}`} position={[0, 0, zp]}>
            <mesh position={[1.0, 1.58, 0]}>
              <boxGeometry args={[2.1, 2.2, 0.06]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.18}
                roughness={0.06}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[1.0, 0.88, 0]}>
              <boxGeometry args={[2.1, 0.8, 0.08]} />
              <meshStandardMaterial color="#27272a" roughness={0.5} />
            </mesh>
            <mesh position={[-1.82, 1.58, 0]}>
              <boxGeometry args={[0.56, 2.2, 0.08]} />
              <meshStandardMaterial color="#27272a" roughness={0.5} />
            </mesh>
            <ArchitecturalDoor3D
              position={[-0.8, 0.47, 0]}
              rotY={0}
              width={1.48}
              height={2.18}
              variant="double_glass"
              frameDepth={0.12}
              triggerDistance={2.8}
            />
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
 * 2. EMPAT GATE NAIK ARSITEKTURAL (V14B — Deep Oak-Travertine Surround, Illuminated Gate Badge A-D,
 *    Acoustic Stair Soffit, Glass Guardrail +6.20m & Sleek Dark-Steel Upper Portal)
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
        letter: "A",
        title: "GATE A  ·  TRIBUN BARAT",
        sub: "BLOK B-1 · B-2 · U-1   |   NAIK KE +6.20m",
        dirText: "↑ BLOK B-1 · B-2 · B-3   |   BLOK U-1 →",
        accent: "#059669",
        xSign: -1 as const,
        zSign: -1 as const,
      },
      {
        letter: "B",
        title: "GATE B  ·  TRIBUN TIMUR",
        sub: "BLOK T-1 · T-2 · U-2   |   NAIK KE +6.20m",
        dirText: "← BLOK U-2   |   BLOK T-1 · T-2 · T-3 ↑",
        accent: "#0284c7",
        xSign: 1 as const,
        zSign: -1 as const,
      },
      {
        letter: "C",
        title: "GATE C  ·  TRIBUN TIMUR",
        sub: "BLOK T-3 · S-2 · SKY VIP   |   NAIK KE +6.20m",
        dirText: "↑ BLOK T-3 · T-2 · T-1   |   BLOK S-2 →",
        accent: "#0284c7",
        xSign: 1 as const,
        zSign: 1 as const,
      },
      {
        letter: "D",
        title: "GATE D  ·  TRIBUN BARAT",
        sub: "BLOK B-3 · S-1 · MUSHOLA   |   NAIK KE +6.20m",
        dirText: "← BLOK S-1   |   BLOK B-3 · B-2 · B-1 ↑",
        accent: "#059669",
        xSign: -1 as const,
        zSign: 1 as const,
      },
    ];
    return specs.map((s) => ({
      ...s,
      headerTex: createGateHeaderTexture(s.letter, s.title, s.sub, s.accent),
      upperExitTex: createGateHeaderTexture(
        s.letter,
        `GATE ${s.letter}  ·  KELUAR KE LOBBY`,
        "TURUN KE CONCOURSE BAWAH (0.00m)",
        "#d97706",
      ),
      dirTex: createSignTexture(s.dirText, {
        width: 820,
        height: 92,
        bg: "#0f172a",
        fg: "#f8fafc",
        fontSize: 33,
        border: s.accent,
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
    ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
    ctx.fillRect(36, 0, 184, 512);
    ctx.fillStyle = "#10b981";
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
            bg: "#065f46",
            fg: "#ffffff",
            fontSize: 34,
            border: "#34d399",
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
            bg: "#1e293b",
            fg: "#f8fafc",
            fontSize: 34,
            border: "#94a3b8",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      gateSpecs.forEach((g) => {
        g.headerTex.dispose();
        g.upperExitTex.dispose();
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
        const cx = g.xSign * 18.5;
        const upperMouthZ = g.zSign * 27.6;
        const faceCorridorYaw = g.zSign > 0 ? 0 : Math.PI;
        const faceArenaYaw = g.zSign > 0 ? Math.PI : 0;
        const dirSignZ = -g.zSign;

        return (
          <group key={`vomp-v14b-${idx}`}>
            {/* ==================== RECESSED 3.84m-WIDE BIDIRECTIONAL GATE STAIRCASE ==================== */}
            <group position={[cx, 0, g.zSign * 31.2]}>
              {/* Karpet/Landing Masuk Anti-Selip + Marka Jalur Naik/Turun */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, g.zSign * 4.05]} receiveShadow>
                <planeGeometry args={[4.2, 1.75]} />
                <meshStandardMaterial color="#cfd7e2" roughness={0.45} />
              </mesh>
              {upLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[-0.98, 0.025, g.zSign * 4.35]}
                >
                  <planeGeometry args={[1.28, 0.28]} />
                  <meshBasicMaterial map={upLaneTex} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}
              {downLaneTex && (
                <mesh
                  rotation={[-Math.PI / 2, 0, faceCorridorYaw]}
                  position={[0.98, 0.025, g.zSign * 4.35]}
                >
                  <planeGeometry args={[1.28, 0.28]} />
                  <meshBasicMaterial map={downLaneTex} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              )}

              {/* Pembatas Tengah Kaca-Stainless di Mulut Tangga (memisah lajur Naik & Turun) */}
              <group position={[0, 0, g.zSign * 4.2]}>
                <mesh position={[0, 0.48, 0]} castShadow>
                  <cylinderGeometry args={[0.045, 0.055, 0.96, 10]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0, 0.56, -g.zSign * 0.35]}>
                  <boxGeometry args={[0.03, 0.72, 0.7]} />
                  <meshStandardMaterial color="#dbeafe" transparent opacity={0.28} roughness={0.06} depthWrite={false} />
                </mesh>
              </group>

              {/* FLIGHT BAWAH (12 Anak Tangga + Nosing Gelap Anti-Selip + Under-Tread LED) */}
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
                    {/* Nosing anti-selip charcoal di tepi depan pijakan */}
                    <mesh position={[0, h + 0.005, localZ + g.zSign * (run * 0.42)]}>
                      <boxGeometry args={[3.76, 0.012, 0.04]} />
                      <meshStandardMaterial color="#334155" roughness={0.8} />
                    </mesh>
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.72, 0.02, 0.024]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* BORDES ISTIRAHAT (+3.10m) */}
              <mesh position={[0, halfConcH / 2, 0]} receiveShadow>
                <boxGeometry args={[3.86, halfConcH, 1.0]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
              </mesh>
              <mesh position={[0, halfConcH - 0.02, g.zSign * 0.505]}>
                <boxGeometry args={[3.74, 0.022, 0.03]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>

              {/* FLIGHT ATAS (+3.10m -> +6.20m) */}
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
                    <mesh position={[0, h + 0.005, localZ + g.zSign * (run * 0.42)]}>
                      <boxGeometry args={[3.76, 0.012, 0.04]} />
                      <meshStandardMaterial color="#334155" roughness={0.8} />
                    </mesh>
                    <mesh position={[0, h - 0.028, localZ + g.zSign * (run * 0.51)]}>
                      <boxGeometry args={[3.72, 0.02, 0.024]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </group>
                );
              })}

              {/* 3 JALUR BRUSHED STAINLESS HANDRAIL */}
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

              {/* ==================== PORTAL BAWAH GATE ARSITEKTURAL (|Z| = 34.80m — Deep Surround + LED Halo + Bold Badge) ==================== */}
              <group position={[0, 0, g.zSign * 3.68]} rotation={[0, faceCorridorYaw, 0]}>
                {/* Pilar Samping Batu Travertine Tebal (0.72m dalam) */}
                {[-2.04, 2.04].map((xp, pi) => (
                  <group key={`gpil-${pi}`} position={[xp, 0, 0]}>
                    <mesh position={[0, 2.86, 0]} castShadow receiveShadow>
                      <boxGeometry args={[0.42, 5.72, 0.72]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                    {/* Aksen Kisi Kayu Oak Vertikal di Muka Pilar */}
                    <mesh position={[0, 2.0, 0.37]}>
                      <boxGeometry args={[0.24, 3.85, 0.05]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                    {/* Strip Baja Gelap Sisi Luar */}
                    <mesh position={[pi === 0 ? -0.22 : 0.22, 2.86, 0.16]}>
                      <boxGeometry args={[0.05, 5.72, 0.44]} />
                      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.38} />
                    </mesh>
                  </group>
                ))}

                {/* Dinding Penutup Atas Penuh Hingga Plafon Concourse (+3.65m .. +5.72m — 0% celah!) */}
                <mesh position={[0, 4.685, 0]} castShadow receiveShadow>
                  <boxGeometry args={[4.5, 2.07, 0.72]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>

                {/* Bingkai Dalam Kayu Oak Hangat (Recessed Deep Lining + Warm LED Halo) */}
                {[-1.81, 1.81].map((xr, ri) => (
                  <React.Fragment key={`grev-${ri}`}>
                    <mesh position={[xr, 1.82, 0]}>
                      <boxGeometry args={[0.08, 3.64, 0.68]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.48} />
                    </mesh>
                    <mesh position={[xr - Math.sign(xr) * 0.05, 1.82, 0.26]}>
                      <boxGeometry args={[0.025, 3.52, 0.03]} />
                      <meshBasicMaterial color="#fef3c7" />
                    </mesh>
                  </React.Fragment>
                ))}
                {/* Plafon Masuk Portal Kayu Oak + Linear Light Bar */}
                <mesh position={[0, 3.64, 0]}>
                  <boxGeometry args={[3.72, 0.08, 0.7]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.48} />
                </mesh>
                <mesh position={[0, 3.59, 0.18]}>
                  <boxGeometry args={[3.52, 0.025, 0.08]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>

                {/* Header Fascia Gelap Illuminated Ber-Badge Huruf Besar (GATE A/B/C/D) */}
                <mesh position={[0, 4.28, 0.36]} castShadow>
                  <boxGeometry args={[4.18, 0.86, 0.14]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
                </mesh>
                <mesh position={[0, 4.28, 0.45]}>
                  <planeGeometry args={[4.02, 0.74]} />
                  <meshBasicMaterial map={g.headerTex} polygonOffset polygonOffsetFactor={-4} />
                </mesh>
              </group>

              {/* ==================== GUARDRAIL KACA TEMPERED FRAMELESS LUBANG TANGGA DI +6.20m ==================== */}
              {[-1.98, 1.98].map((xr, ri) => (
                <group key={`top-srail-${ri}`} position={[xr, TOP_CONCOURSE_H, 0]}>
                  {/* Kanstin Beton Rendah 16cm */}
                  <mesh position={[0, 0.08, 0]} receiveShadow>
                    <boxGeometry args={[0.14, 0.16, 7.28]} />
                    <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
                  </mesh>
                  {/* Panel Kaca Tempered Bening */}
                  <mesh position={[0, 0.58, 0]}>
                    <boxGeometry args={[0.03, 0.88, 7.16]} />
                    <meshStandardMaterial
                      color="#dbeafe"
                      transparent
                      opacity={0.24}
                      roughness={0.05}
                      metalness={0.22}
                      depthWrite={false}
                    />
                  </mesh>
                  {/* Top Handrail Brushed Stainless */}
                  <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <cylinderGeometry args={[0.026, 0.026, 7.22, 8]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                  </mesh>
                  {[-3.48, -1.16, 1.16, 3.48].map((zp, pi) => (
                    <mesh key={`sp-${pi}`} position={[0, 0.56, zp]}>
                      <cylinderGeometry args={[0.022, 0.022, 0.96, 8]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
                    </mesh>
                  ))}
                </group>
              ))}
              {/* Guardrail Kaca Ujung Belakang Lubang Tangga */}
              <group position={[0, TOP_CONCOURSE_H, g.zSign * 3.58]}>
                <mesh position={[0, 0.08, 0]} receiveShadow>
                  <boxGeometry args={[4.1, 0.16, 0.14]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
                </mesh>
                <mesh position={[0, 0.58, 0]}>
                  <boxGeometry args={[3.94, 0.88, 0.03]} />
                  <meshStandardMaterial
                    color="#dbeafe"
                    transparent
                    opacity={0.24}
                    roughness={0.05}
                    metalness={0.22}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[0, 1.04, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.026, 0.026, 4.04, 8]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
                </mesh>
              </group>
            </group>

            {/* ==================== PORTAL ATAS GATE V16 (+6.20m — Kanopi Solid 1.55m + Plafon Oak + LED) ==================== */}
            <group position={[cx, TOP_CONCOURSE_H, upperMouthZ + g.zSign * 0.65]} rotation={[0, faceArenaYaw, 0]}>
              {/* 2 Pilar Samping Baja Gelap Menyambung Rapat ke Guardrail Lubang Tangga */}
              {[-2.02, 2.02].map((xp, pi) => (
                <group key={`ugp-${pi}`} position={[xp, 0, 0]}>
                  <mesh position={[0, 1.52, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.24, 3.04, 1.55]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.36} />
                  </mesh>
                  {/* Kaca Samping Terintegrasi di Sisi Luar Pilar Kanopi */}
                  <mesh position={[0, 1.48, 0]}>
                    <boxGeometry args={[0.26, 2.4, 1.05]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.5} />
                  </mesh>
                </group>
              ))}
              {/* Kanopi Atap Portal Atas Solid (4.30m x 1.65m) + Plafon Kayu Oak + Linear LED */}
              <mesh position={[0, 2.86, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.3, 0.56, 1.65]} />
                <meshStandardMaterial color="#1e293b" metalness={0.62} roughness={0.36} />
              </mesh>
              <mesh position={[0, 2.56, 0]}>
                <boxGeometry args={[3.86, 0.05, 1.5]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
              </mesh>
              <mesh position={[0, 2.52, 0]}>
                <boxGeometry args={[3.5, 0.025, 0.16]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
              {/* Strip Aksen Warna Gate di Puncak Kanopi */}
              <mesh position={[0, 3.16, 0]}>
                <boxGeometry args={[4.34, 0.06, 1.68]} />
                <meshStandardMaterial color={g.accent} roughness={0.35} />
              </mesh>
              {/* Signage 2-Sisi Menghadap Arena (KELUAR KE LOBBY) & Menghadap Tangga Naik (GATE A–D) */}
              <mesh position={[0, 2.86, 0.85]}>
                <planeGeometry args={[3.72, 0.46]} />
                <meshBasicMaterial map={g.upperExitTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              <mesh position={[0, 2.86, -0.85]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[3.72, 0.46]} />
                <meshBasicMaterial map={g.headerTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            </group>

            {/* ==================== SLIM FLOOR THRESHOLD INLAY & FREE-STANDING WAYFINDING TOTEM (0% Gantungan Melayang!) ==================== */}
            {/* Inlay Arah Tipis Rapi di Ambang Keluar Tangga Atas */}
            <group position={[cx, TOP_CONCOURSE_H + 0.012, upperMouthZ + dirSignZ * 0.55]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[3.6, 0.65]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, dirSignZ * 0.24]}>
                <planeGeometry args={[3.2, 0.07]} />
                <meshBasicMaterial color={g.accent} />
              </mesh>
            </group>

            {/* Free-Standing Wayfinding Totem (Tinggi 2.28m, Berdiri Kokoh di Samping Guardrail Tangga — Bebas Jalur Jalan!) */}
            <group
              position={[g.xSign * 21.42, TOP_CONCOURSE_H, g.zSign * 28.05]}
              rotation={[0, faceArenaYaw, 0]}
            >
              <mesh position={[0, 0.06, 0]} receiveShadow>
                <boxGeometry args={[1.55, 0.12, 0.48]} />
                <meshStandardMaterial color="#94a3b8" roughness={0.65} />
              </mesh>
              <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.42, 2.16, 0.22]} />
                <meshStandardMaterial color="#0f172a" metalness={0.58} roughness={0.36} />
              </mesh>
              {/* Strip Aksen Samping Totem */}
              {[-0.73, 0.73].map((sx, si) => (
                <mesh key={`wtst-${si}`} position={[sx, 1.18, 0]}>
                  <boxGeometry args={[0.04, 2.04, 0.14]} />
                  <meshBasicMaterial color={g.accent} />
                </mesh>
              ))}
              {/* Panel Arah Blok 2-Sisi (Terbaca dari Keluar Tangga & dari Concourse) */}
              <mesh position={[0, 1.72, 0.125]}>
                <planeGeometry args={[1.28, 0.34]} />
                <meshBasicMaterial map={g.dirTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              <mesh position={[0, 1.72, -0.125]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.28, 0.34]} />
                <meshBasicMaterial map={g.dirTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              {/* Header Badge Gate pada Badan Totem */}
              <mesh position={[0, 1.16, 0.125]}>
                <planeGeometry args={[1.28, 0.32]} />
                <meshBasicMaterial map={g.headerTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
              <mesh position={[0, 1.16, -0.125]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.28, 0.32]} />
                <meshBasicMaterial map={g.headerTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/**
 * V15 — 2 UNIT PANORAMIC GLASS LIFTS TERINTEGRASI DI CORE GATE C & GATE D
 * Menggunakan RealisticElevatorPortal3D (0 mm celah ke plafon + layar lantai digital + pintu geser proximity).
 */
function PanoramicArenaLifts({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const liftSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LIFT  ·  DIFABEL & VIP", {
            width: 512,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#10b981",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      liftSignTex?.dispose();
    };
  }, [oakTex, liftSignTex]);

  const lifts: Array<{ xSign: -1 | 1; x: number; z: number; carY: number }> = [
    { xSign: 1, x: 22.05, z: 33.4, carY: 0.04 },   // Core Gate C (SE)
    { xSign: -1, x: -22.05, z: 33.4, carY: 6.24 }, // Core Gate D (SW)
  ];
  const shaftH = isCutawayOverview ? 8.95 : 9.15;
  const upperPortalH = shaftH - TOP_CONCOURSE_H - 0.06;

  return (
    <group>
      {lifts.map((lf, idx) => (
        <group key={`plift-v15-${idx}`} position={[lf.x, 0, lf.z]}>
          {/* Landing Terrazzo Penyambung ke Concourse Selatan */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 1.55]} receiveShadow>
            <planeGeometry args={[2.7, 1.4]} />
            <meshStandardMaterial color="#d8d3c9" roughness={0.42} />
          </mesh>

          {/* Dinding Pengapit Travertine Lantai Dasar + Penutup Atas Penuh (y = 3.04..5.72m -> 0 mm celah hitam!) */}
          <mesh position={[-lf.xSign * 1.24, 2.86, 0.25]} receiveShadow>
            <boxGeometry args={[0.18, 5.72, 2.9]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>
          <mesh position={[lf.xSign * 1.26, 2.86, 0.25]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 5.72, 2.9]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>
          <mesh position={[0, 4.38, 1.16]} receiveShadow>
            <boxGeometry args={[2.56, 2.68, 0.22]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>

          {/* 4 Tiang Rangka Baja Gelap Shaft */}
          {[
            [-1.14, -1.14],
            [1.14, -1.14],
            [-1.14, 1.14],
            [1.14, 1.14],
          ].map(([cx, cz], ci) => (
            <mesh key={`lc-${ci}`} position={[cx, shaftH / 2, cz]} castShadow>
              <boxGeometry args={[0.12, shaftH, 0.12]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}

          {/* Ring Transom Shaft */}
          {[0.08, 3.05, TOP_CONCOURSE_H, shaftH - 0.08].map((ry, ri) => (
            <group key={`lr-${ri}`} position={[0, ry, 0]}>
              <mesh position={[0, 0, -1.14]}>
                <boxGeometry args={[2.38, 0.14, 0.12]} />
                <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
              </mesh>
              <mesh position={[-1.14, 0, 0]}>
                <boxGeometry args={[0.12, 0.14, 2.38]} />
                <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
              </mesh>
              <mesh position={[1.14, 0, 0]}>
                <boxGeometry args={[0.12, 0.14, 2.38]} />
                <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
              </mesh>
            </group>
          ))}

          {/* Dinding Kaca Panoramik 3 Sisi + Penutup Atap Shaft */}
          <mesh position={[0, shaftH / 2, -1.14]}>
            <boxGeometry args={[2.18, shaftH - 0.16, 0.04]} />
            <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.25} depthWrite={false} />
          </mesh>
          {[-1.14, 1.14].map((sx, si) => (
            <mesh key={`lsg-${si}`} position={[sx, shaftH / 2, 0]}>
              <boxGeometry args={[0.04, shaftH - 0.16, 2.18]} />
              <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.25} depthWrite={false} />
            </mesh>
          ))}
          <mesh position={[0, shaftH, 0]} castShadow>
            <boxGeometry args={[2.46, 0.14, 2.46]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>

          {/* Portal Lift Lantai Dasar (G) & Upper Concourse (L1) — 0% Celah Hitam + Pintu Geser Proximity! */}
          <RealisticElevatorPortal3D
            position={[0, 0.015, 1.16]}
            floorLabel="G"
            totalHeight={3.05}
            portalWidth={2.38}
            doorOpenWidth={1.24}
            doorHeight={2.24}
            signTex={liftSignTex}
          />
          <RealisticElevatorPortal3D
            position={[0, TOP_CONCOURSE_H, 1.16]}
            floorLabel="L1"
            totalHeight={upperPortalH}
            portalWidth={2.38}
            doorOpenWidth={1.24}
            doorHeight={2.16}
            signTex={liftSignTex}
          />

          {/* Kabin Lift 3D di Dalam Shaft (Interior Kayu Oak + Handrail + Plafon LED Hangat) */}
          <group position={[0, lf.carY, 0]}>
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[1.96, 0.12, 1.96]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            <mesh position={[0, 1.22, -0.94]}>
              <boxGeometry args={[1.92, 2.24, 0.06]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.96, -0.86]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 1.65, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.16} />
            </mesh>
            <mesh position={[0, 2.34, 0]}>
              <boxGeometry args={[1.96, 0.08, 1.96]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} />
            </mesh>
            <mesh position={[0, 2.29, 0]}>
              <boxGeometry args={[1.4, 0.02, 1.4]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * V16 — CENTER ELEVATED WHEELCHAIR / ACCESSIBLE TERRACES (+6.20m Upper Concourse):
 * - Jauh dari tangga Gate (> 5.7m) & tangga lorong tengah (> 1.8m), 0% double balustrade!
 * - Tengah Selatan: 2 Sayap (6 Slot Kursi Roda + 6 Kursi Pendamping), akses datar dari Lift Gate C & D
 * - Tengah Utara: 2 Sayap (4 Slot Kursi Roda + 4 Kursi Pendamping)
 */
function ElevatedWheelchairDecks() {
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

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      wheelchairBayTex?.dispose();
    };
  }, [oakTex, wheelchairBayTex]);

  const WheelchairUnit = ({ pos, rotY }: { pos: [number, number, number]; rotY: number }) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      {wheelchairBayTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
          <planeGeometry args={[1.04, 1.22]} />
          <meshBasicMaterial map={wheelchairBayTex} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
      {[-0.28, 0.28].map((wx, wi) => (
        <group key={`wh-${wi}`} position={[wx, 0.3, -0.08]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <torusGeometry args={[0.28, 0.022, 8, 18]} />
            <meshStandardMaterial color="#18181b" roughness={0.75} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.23, 0.01, 6, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.46, 0.02]} castShadow>
        <boxGeometry args={[0.46, 0.05, 0.44]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.72, -0.18]} castShadow>
        <boxGeometry args={[0.46, 0.48, 0.05]} />
        <meshStandardMaterial color="#1e293b" roughness={0.65} />
      </mesh>
    </group>
  );

  const CompanionSeat = ({ pos, rotY }: { pos: [number, number, number]; rotY: number }) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.44, 0.05, 0.42]} />
        <meshStandardMaterial color="#334155" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.68, -0.19]} castShadow>
        <boxGeometry args={[0.44, 0.46, 0.05]} />
        <meshStandardMaterial color="#334155" roughness={0.58} />
      </mesh>
      {[
        [-0.18, -0.16],
        [0.18, -0.16],
        [-0.18, 0.16],
        [0.18, 0.16],
      ].map(([lx, lz], li) => (
        <mesh key={`cs-${li}`} position={[lx, 0.21, lz]}>
          <cylinderGeometry args={[0.015, 0.015, 0.42, 6]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group>
      {/* 1. SOUTH CENTER ELEVATED ACCESSIBLE TERRACES (2 Sayap: x = ±7.0, z = +36.75 -> 5.7m dari Gate C/D & 1.8m dari Aisle!) */}
      {([-1, 1] as Array<-1 | 1>).map((xSign, si) => (
        <group key={`sacc-${si}`} position={[xSign * 7.0, TOP_CONCOURSE_H, 36.75]}>
          {/* Platform Kayu Oak Raised +0.16m (Single Rear Glass Parapet di z=+35.42 jadi pembatas depan tunggal!) */}
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.4, 0.16, 2.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b98b5a" roughness={0.48} />
          </mesh>
          {/* Ramp Landai 1:12 di Sisi Luar Menghadap Koridor Datar (arah Lift C & D) */}
          <mesh position={[xSign * 4.5, 0.075, 0]} rotation={[0, 0, xSign * -0.1]} receiveShadow>
            <boxGeometry args={[1.65, 0.055, 2.1]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.82} />
          </mesh>
          {/* Pembatas Rendah Sisi Dalam (mencegah roda menggelinding ke arah aisle tengah) */}
          <mesh position={[-xSign * 3.68, 0.19, 0]}>
            <boxGeometry args={[0.08, 0.08, 2.26]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          {/* 3 Slot Kursi Roda + 3 Kursi Pendamping (Menghadap -Z Lurus ke Lapangan!) */}
          {[-2.4, 0.0, 2.4].map((bx, bi) => (
            <React.Fragment key={`sw-${bi}`}>
              <WheelchairUnit pos={[bx - 0.36, 0.16, -0.25]} rotY={Math.PI} />
              <CompanionSeat pos={[bx + 0.56, 0.16, -0.2]} rotY={Math.PI} />
            </React.Fragment>
          ))}
        </group>
      ))}

      {/* 2. NORTH CENTER ELEVATED ACCESSIBLE TERRACES (2 Sayap: x = ±6.3, z = -36.75 -> Jauh dari Gate A/B!) */}
      {([-1, 1] as Array<-1 | 1>).map((xSign, ni) => (
        <group key={`nacc-${ni}`} position={[xSign * 6.3, TOP_CONCOURSE_H, -36.75]}>
          <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.6, 0.16, 2.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b98b5a" roughness={0.48} />
          </mesh>
          <mesh position={[xSign * 3.6, 0.075, 0]} rotation={[0, 0, xSign * -0.1]} receiveShadow>
            <boxGeometry args={[1.65, 0.055, 2.1]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.82} />
          </mesh>
          <mesh position={[-xSign * 2.78, 0.19, 0]}>
            <boxGeometry args={[0.08, 0.08, 2.26]} />
            <meshStandardMaterial color="#1e293b" roughness={0.6} />
          </mesh>
          {/* 2 Slot Kursi Roda + 2 Kursi Pendamping (Menghadap +Z Lurus ke Lapangan!) */}
          {[-1.35, 1.35].map((bx, bi) => (
            <React.Fragment key={`nw-${bi}`}>
              <WheelchairUnit pos={[bx - 0.36, 0.16, 0.25]} rotY={0} />
              <CompanionSeat pos={[bx + 0.56, 0.16, 0.2]} rotY={0} />
            </React.Fragment>
          ))}
        </group>
      ))}
    </group>
  );
}

/**
 * V16 — DUAL PITCHSIDE PHOTOGRAPHER & BROADCAST RAIL-DOLLY BAYS (BELAKANG GAWANG UTARA & SELATAN):
 * - Utara (z = -23.6, menghadap +Z) & Selatan (z = +23.6, menghadap -Z)
 * - Meja/tandu oranye sudut SE dihapus total agar apron sudut bersih!
 */
function DualPitchsideMediaBays() {
  const mediaFloorTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MEDIA  ·  OFFICIAL PHOTO & BROADCAST ZONE", {
            width: 1024,
            height: 96,
            bg: "#111827",
            fg: "#facc15",
            fontSize: 40,
            border: "#facc15",
          })
        : null,
    [],
  );

  useEffect(() => () => mediaFloorTex?.dispose(), [mediaFloorTex]);

  const photoSpots = [-5.4, -3.7, 3.7, 5.4];
  const ends: Array<{ key: string; z: number; rotY: number; dollyOffsetX: number }> = [
    { key: "north", z: -23.6, rotY: 0, dollyOffsetX: 0.55 },
    { key: "south", z: 23.6, rotY: Math.PI, dollyOffsetX: -0.55 },
  ];

  return (
    <group>
      {ends.map((end) => (
        <group key={`pmbay-${end.key}`} position={[0, 0.014, end.z]} rotation={[0, end.rotY, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[12.8, 2.3]} />
            <meshStandardMaterial color="#181d25" roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 1.12]}>
            <planeGeometry args={[12.8, 0.08]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>
          {mediaFloorTex && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.88]}>
              <planeGeometry args={[4.4, 0.36]} />
              <meshBasicMaterial map={mediaFloorTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}

          {/* Pagar Rendah Pengaman Pemain Berbantalan Busa */}
          {[-4.55, 4.55].map((bx, bi) => (
            <group key={`mbar-${bi}`} position={[bx, 0, 1.1]}>
              <mesh position={[0, 0.64, 0]} castShadow>
                <boxGeometry args={[3.5, 0.09, 0.1]} />
                <meshStandardMaterial color="#0f172a" roughness={0.65} />
              </mesh>
              <mesh position={[0, 0.34, 0]}>
                <boxGeometry args={[3.42, 0.56, 0.04]} />
                <meshStandardMaterial color="#1e293b" roughness={0.55} />
              </mesh>
              {[-1.6, 0, 1.6].map((px, pi) => (
                <mesh key={`mbp-${pi}`} position={[px, 0.34, 0]}>
                  <cylinderGeometry args={[0.025, 0.025, 0.66, 8]} />
                  <meshStandardMaterial color="#475569" metalness={0.7} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Rel Kamera Broadcast Dolly 4.8m */}
          <group position={[0, 0.02, 0.05]}>
            {[-0.28, 0.28].map((rz, ri) => (
              <mesh key={`drail-${ri}`} position={[0, 0.025, rz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.022, 0.022, 4.8, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
              </mesh>
            ))}
            {[-2.2, -1.32, -0.44, 0.44, 1.32, 2.2].map((tx, ti) => (
              <mesh key={`dtie-${ti}`} position={[tx, 0.012, 0]}>
                <boxGeometry args={[0.08, 0.024, 0.66]} />
                <meshStandardMaterial color="#334155" metalness={0.65} />
              </mesh>
            ))}

            <group position={[end.dollyOffsetX, 0.05, 0]}>
              <mesh position={[0, 0.08, 0]} castShadow>
                <boxGeometry args={[0.96, 0.09, 0.72]} />
                <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.56, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.11, 0.9, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.72} roughness={0.3} />
              </mesh>
              <mesh position={[0, 1.12, -0.04]} castShadow>
                <boxGeometry args={[0.28, 0.26, 0.46]} />
                <meshStandardMaterial color="#18181b" roughness={0.42} metalness={0.4} />
              </mesh>
              <mesh position={[0, 1.12, 0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.092, 0.08, 0.48, 14]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.28} metalness={0.35} />
              </mesh>
              <mesh position={[0, 1.12, 0.62]}>
                <boxGeometry args={[0.24, 0.18, 0.09]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 1.34, -0.26]}>
                <boxGeometry args={[0.26, 0.17, 0.03]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 1.34, -0.28]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.22, 0.13]} />
                <meshBasicMaterial color="#38bdf8" />
              </mesh>
            </group>
          </group>

          {/* 4 Stasiun Fotografer Olahraga */}
          {photoSpots.map((px, pi) => (
            <group key={`photo-${pi}`} position={[px, 0, -0.15]} rotation={[0, px < 0 ? 0.18 : -0.18, 0]}>
              <mesh position={[0, 0.34, -0.22]} castShadow>
                <boxGeometry args={[0.38, 0.05, 0.32]} />
                <meshStandardMaterial color="#1e293b" roughness={0.7} />
              </mesh>
              {[-0.14, 0.14].map((lx, li) => (
                <mesh key={`psl-${li}`} position={[lx, 0.17, -0.22]}>
                  <cylinderGeometry args={[0.015, 0.015, 0.34, 6]} />
                  <meshStandardMaterial color="#475569" metalness={0.7} />
                </mesh>
              ))}
              <mesh position={[0, 0.56, 0.34]}>
                <cylinderGeometry args={[0.016, 0.012, 1.12, 8]} />
                <meshStandardMaterial color="#18181b" metalness={0.75} />
              </mesh>
              <mesh position={[0, 1.14, 0.26]} castShadow>
                <boxGeometry args={[0.16, 0.14, 0.14]} />
                <meshStandardMaterial color="#18181b" roughness={0.45} />
              </mesh>
              <mesh position={[0, 1.14, 0.52]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.068, 0.054, 0.42, 12]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.28} />
              </mesh>
              <mesh position={[0.42, 0.16, -0.28]} castShadow>
                <boxGeometry args={[0.34, 0.32, 0.46]} />
                <meshStandardMaterial color="#0f172a" roughness={0.62} />
              </mesh>
              <mesh position={[-0.36, 0.025, -0.45]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.18, 0.02, 6, 14]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            </group>
          ))}

          {/* SDI Junction Box */}
          <mesh position={[-2.8, 0.32, -1.05]}>
            <boxGeometry args={[0.48, 0.38, 0.18]} />
            <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
          </mesh>
          <mesh position={[-2.8, 0.38, -0.95]}>
            <planeGeometry args={[0.18, 0.06]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * V16 FINAL — 4 COMPACT CORNER BROADCAST CAMERA PODS (+6.20m):
 * - Tergeser ke kantong tepi sudut (|x|=22.05, |z|=22.55) -> 100% di luar sumbu keluar tangga Gate A–D (|x|=16.5..20.5)!
 * - Plinth rendah 8cm (2.4m x 1.2m), 1 plakat identitas bersih (0% duplikasi), pandangan naik tangga ke lapangan plong!
 */
function UpperCornerBroadcastDecks() {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const monTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("court") : null),
    [],
  );
  const camSigns = useMemo(() => {
    if (typeof document === "undefined") return [];
    return [
      { id: "CAM 1 · NW BROADCAST", xSign: -1 as const, zSign: -1 as const, isJib: false },
      { id: "CAM 2 · NE JIB CRANE", xSign: 1 as const, zSign: -1 as const, isJib: true },
      { id: "CAM 3 · SW JIB CRANE", xSign: -1 as const, zSign: 1 as const, isJib: true },
      { id: "CAM 4 · SE BROADCAST", xSign: 1 as const, zSign: 1 as const, isJib: false },
    ].map((c) => ({
      ...c,
      tex: createSignTexture(c.id, {
        width: 512,
        height: 84,
        bg: "#0f172a",
        fg: "#facc15",
        fontSize: 34,
        border: "#f59e0b",
      }),
    }));
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      monTex?.dispose();
      camSigns.forEach((c) => c.tex.dispose());
    };
  }, [oakTex, monTex, camSigns]);

  return (
    <group>
      {camSigns.map((c, idx) => {
        const faceYaw = Math.atan2(-c.xSign * 22.05, -c.zSign * 22.55);
        return (
          <group
            key={`ucam-v16-${idx}`}
            position={[c.xSign * 22.05, TOP_CONCOURSE_H, c.zSign * 22.55]}
            rotation={[0, faceYaw, 0]}
          >
            {/* Plinth Media Rendah & Ringkas (2.40m x 1.20m x 0.08m) */}
            <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.4, 0.08, 1.2]} />
              <meshStandardMaterial color="#1f2735" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.084, 0]} receiveShadow>
              <boxGeometry args={[2.28, 0.012, 1.08]} />
              <meshStandardMaterial map={oakTex || undefined} color="#6b5039" roughness={0.62} />
            </mesh>
            {/* Garis Kuning Batas Zona Media */}
            <mesh position={[0, 0.088, -0.56]}>
              <boxGeometry args={[2.32, 0.01, 0.04]} />
              <meshBasicMaterial color="#facc15" />
            </mesh>

            {/* 1 Plakat Identitas Kamera Ramping Tunggal di Sisi Belakang Plinth */}
            <group position={[0.62, 0.22, -0.61]}>
              <mesh>
                <boxGeometry args={[1.16, 0.22, 0.04]} />
                <meshStandardMaterial color="#0f172a" />
              </mesh>
              <mesh position={[0, 0, -0.026]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[1.1, 0.18]} />
                <meshBasicMaterial map={c.tex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            </group>

            {c.isJib ? (
              /* COMPACT BROADCAST JIB / CRANE ARM (NE & SW) */
              <group position={[0, 0.09, -0.04]}>
                {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, li) => (
                  <mesh
                    key={`jleg-${li}`}
                    position={[Math.sin(ang) * 0.3, 0.56, Math.cos(ang) * 0.3]}
                    rotation={[Math.cos(ang) * -0.28, 0, Math.sin(ang) * 0.28]}
                  >
                    <cylinderGeometry args={[0.026, 0.02, 1.2, 8]} />
                    <meshStandardMaterial color="#18181b" metalness={0.75} roughness={0.28} />
                  </mesh>
                ))}
                <mesh position={[0, 1.18, 0]}>
                  <cylinderGeometry args={[0.1, 0.12, 0.24, 12]} />
                  <meshStandardMaterial color="#334155" metalness={0.72} />
                </mesh>
                <group position={[0, 1.34, 0]} rotation={[0.18, 0, 0]}>
                  <mesh position={[0, 0, 0.55]} castShadow>
                    <boxGeometry args={[0.1, 0.12, 2.85]} />
                    <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
                  </mesh>
                  <mesh position={[0, 0, -0.88]} rotation={[0, 0, Math.PI / 2]} castShadow>
                    <cylinderGeometry args={[0.14, 0.14, 0.34, 12]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
                  </mesh>
                  <group position={[0, -0.2, 1.92]} rotation={[-0.42, 0, 0]}>
                    <mesh>
                      <boxGeometry args={[0.22, 0.22, 0.36]} />
                      <meshStandardMaterial color="#18181b" metalness={0.45} />
                    </mesh>
                    <mesh position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
                      <cylinderGeometry args={[0.07, 0.06, 0.3, 12]} />
                      <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
                    </mesh>
                  </group>
                </group>
                {/* Slim Field Monitor Stand */}
                <group position={[-0.86, 0, 0.06]} rotation={[0, 0.3, 0]}>
                  <mesh position={[0, 0.48, 0]}>
                    <cylinderGeometry args={[0.018, 0.025, 0.96, 8]} />
                    <meshStandardMaterial color="#334155" metalness={0.75} />
                  </mesh>
                  <mesh position={[0, 0.98, 0]}>
                    <boxGeometry args={[0.52, 0.32, 0.035]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  {monTex && (
                    <mesh position={[0, 0.98, -0.022]} rotation={[0, Math.PI, 0]}>
                      <planeGeometry args={[0.46, 0.27]} />
                      <meshBasicMaterial map={monTex} />
                    </mesh>
                  )}
                </group>
              </group>
            ) : (
              /* SLEEK HEAVY BROADCAST TRIPOD CAMERA + SLIM MONITOR STAND (NW & SE) */
              <group position={[0, 0.09, 0]}>
                <group position={[-0.32, 0, 0.08]}>
                  {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, li) => (
                    <mesh
                      key={`tlg-${li}`}
                      position={[Math.sin(ang) * 0.26, 0.6, Math.cos(ang) * 0.26]}
                      rotation={[Math.cos(ang) * -0.26, 0, Math.sin(ang) * 0.26]}
                    >
                      <cylinderGeometry args={[0.022, 0.017, 1.28, 8]} />
                      <meshStandardMaterial color="#18181b" metalness={0.72} />
                    </mesh>
                  ))}
                  <group position={[0, 1.32, 0]} rotation={[0.24, 0, 0]}>
                    <mesh castShadow>
                      <boxGeometry args={[0.26, 0.26, 0.44]} />
                      <meshStandardMaterial color="#18181b" roughness={0.42} />
                    </mesh>
                    <mesh position={[0, 0, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                      <cylinderGeometry args={[0.088, 0.076, 0.5, 14]} />
                      <meshStandardMaterial color="#f1f5f9" roughness={0.28} />
                    </mesh>
                    <mesh position={[0, 0, 0.68]}>
                      <boxGeometry args={[0.22, 0.16, 0.09]} />
                      <meshStandardMaterial color="#0f172a" />
                    </mesh>
                  </group>
                </group>

                {/* Slim Tripod Field Monitor (Tanpa Meja Hitam Besar!) */}
                <group position={[0.72, 0, 0.04]} rotation={[0, -0.22, 0]}>
                  <mesh position={[0, 0.52, 0]}>
                    <cylinderGeometry args={[0.02, 0.028, 1.04, 8]} />
                    <meshStandardMaterial color="#334155" metalness={0.75} />
                  </mesh>
                  <mesh position={[0, 1.08, 0]}>
                    <boxGeometry args={[0.58, 0.36, 0.04]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                  {monTex && (
                    <mesh position={[0, 1.08, -0.024]} rotation={[0, Math.PI, 0]}>
                      <planeGeometry args={[0.52, 0.31]} />
                      <meshBasicMaterial map={monTex} />
                    </mesh>
                  )}
                </group>
              </group>
            )}
          </group>
        );
      })}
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

            {/* Fasad Depan V15 Menghadap Concourse: Jendela Kaca Bermullion Rapat + Pintu 3D Tertutup + Lintel */}
            {/* 1. Bay Jendela Kaca (localZ = -2.75 .. +0.35, lebar 3.10m) */}
            <mesh position={[frontX, 0.45, -1.2]} receiveShadow>
              <boxGeometry args={[0.2, 0.9, 3.12]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.74} />
            </mesh>
            <mesh position={[frontX, 0.92, -1.2]}>
              <boxGeometry args={[0.24, 0.05, 3.14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[frontX, 1.72, -1.2]}>
              <boxGeometry args={[0.05, 1.56, 3.06]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.24}
                roughness={0.05}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            {/* Mullion Kaca Vertikal Rapat */}
            {[-2.74, -1.7, -0.68, 0.35].map((zm, mi) => (
              <mesh key={`gcr-m-${mi}`} position={[frontX, 1.72, zm]}>
                <boxGeometry args={[0.14, 1.62, 0.08]} />
                <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.34} />
              </mesh>
            ))}

            {/* 2. Bay Pintu 3D Tertutup Rapat (localZ = +0.35 .. +2.75, center +1.55) */}
            {(() => {
              const isWide = rm.key === "se" || rm.key === "ne";
              const doorW = isWide ? 1.68 : 1.2;
              const pierW = (2.4 - doorW) / 2;
              const doorVariant =
                rm.key === "ne"
                  ? "double_glass"
                  : rm.key === "nw"
                    ? "double_frosted"
                    : "security_rfid_steel";
              return (
                <>
                  <mesh position={[frontX, 1.25, 0.35 + pierW / 2]} receiveShadow>
                    <boxGeometry args={[0.2, 2.5, pierW + 0.02]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                  <mesh position={[frontX, 1.25, 2.75 - pierW / 2]} receiveShadow>
                    <boxGeometry args={[0.2, 2.5, pierW + 0.02]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                  <ArchitecturalDoor3D
                    position={[frontX, 0.02, 1.55]}
                    rotY={faceConcourseYaw}
                    width={doorW}
                    height={2.46}
                    variant={doorVariant}
                    isDouble={isWide}
                    oakTex={oakTex}
                    frameDepth={0.22}
                    triggerDistance={3.2}
                  />
                </>
              );
            })()}

            {/* 3. Lintel Penutup Atas Menerus 5.80m (y = 2.48..3.10m -> 0 mm celah!) + Signage */}
            <mesh position={[frontX, 2.79, 0]} receiveShadow>
              <boxGeometry args={[0.24, 0.62, 5.8]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            {rm.signTex && (
              <mesh
                position={[frontX + rm.xSign * 0.145, 2.79, 0]}
                rotation={[0, faceConcourseYaw, 0]}
              >
                <planeGeometry args={[3.4, 0.42]} />
                <meshBasicMaterial map={rm.signTex} polygonOffset polygonOffsetFactor={-4} />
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

    { pos: [-2.2, TOP_CONCOURSE_H, nsBinZ + 0.4], rotY: Math.PI },
    { pos: [2.2, TOP_CONCOURSE_H, nsBinZ + 0.4], rotY: Math.PI },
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
      <PanoramicArenaLifts isCutawayOverview={isCutawayOverview} />
      <ElevatedWheelchairDecks />
      <DualPitchsideMediaBays />
      <UpperCornerBroadcastDecks />
      <GroundCornerOperationalRooms />
      <StadiumConcourseWasteBins />
    </group>
  );
}