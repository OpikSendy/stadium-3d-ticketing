"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createMosqueCarpetTexture,
  createPrayerScheduleTexture,
  createRestroomTileTexture,
  createSignTexture,
  createTerrazzoPbrSet,
  createWetStoneTileTexture,
} from "../ArenaTextures";
import { PottedMonsteraPlant } from "../OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "../shared/ArchitecturalDoors";

interface StandaloneMusholaPavilionProps {
  isDaylight: boolean;
  isCutawayOverview: boolean;
  oakTex: THREE.CanvasTexture | null;
  lightsActive?: boolean;
}

/**
 * Kabinet Rak Sepatu 3D Rapi (4 Tingkat x 5 Cubby = 20 Kotak Sepatu + Sepatu/Sandal Berpasangan)
 * + Top Kuarsa + Plinth Kaki Terangkat agar mudah dibersihkan.
 */
function NeatShoeRackCabinet({
  position,
  rotY = 0,
  oakTex,
}: {
  position: [number, number, number];
  rotY?: number;
  oakTex: THREE.CanvasTexture | null;
}) {
  const width = 2.4;
  const height = 1.18;
  const depth = 0.42;
  const cols = 5;
  const rows = 4;
  const cellW = (width - 0.12) / cols;
  const cellH = (height - 0.18) / rows;
  const shoeColors = ["#1e293b", "#f8fafc", "#475569", "#78350f", "#1e3a8a", "#0f172a", "#d6d3d1"];

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Plinth Kaki Gelap */}
      <mesh position={[0, 0.04, -0.02]} receiveShadow>
        <boxGeometry args={[width - 0.08, 0.08, depth - 0.06]} />
        <meshStandardMaterial color="#292524" roughness={0.7} />
      </mesh>
      {/* Panel Belakang & Samping Kabinet */}
      <mesh position={[0, height / 2 + 0.04, -(depth / 2 - 0.015)]} castShadow receiveShadow>
        <boxGeometry args={[width, height, 0.03]} />
        <meshStandardMaterial map={oakTex || undefined} color="#7c5333" roughness={0.54} />
      </mesh>
      {/* Top Kuarsa Terang untuk Menaruh Tas/Barang Sementara */}
      <mesh position={[0, height + 0.055, 0]} castShadow>
        <boxGeometry args={[width + 0.04, 0.04, depth + 0.03]} />
        <meshStandardMaterial color="#f5f2eb" roughness={0.24} />
      </mesh>

      {/* Sekat Vertikal Pembagi 5 Kolom Cubby */}
      {Array.from({ length: cols + 1 }, (_, i) => -width / 2 + 0.06 + i * cellW).map((vx, vi) => (
        <mesh key={`scv-${vi}`} position={[vx, height / 2 + 0.04, 0]} castShadow>
          <boxGeometry args={[0.028, height - 0.04, depth]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
        </mesh>
      ))}

      {/* 5 Papan Rak Horizontal (4 Tingkat Cubby Rapi) */}
      {Array.from({ length: rows + 1 }, (_, r) => 0.08 + r * cellH).map((hy, ri) => (
        <mesh key={`sch-${ri}`} position={[0, hy, 0]} receiveShadow>
          <boxGeometry args={[width - 0.08, 0.026, depth - 0.01]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.46} />
        </mesh>
      ))}

      {/* Pasangan Sepatu & Sandal 3D Tersusun Rapi di Dalam Cubby */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          // Sisakan ~25% cubby kosong agar terlihat natural dipakai jamaah
          if ((r * 5 + c) % 4 === 3) return null;
          const cx = -width / 2 + 0.06 + (c + 0.5) * cellW;
          const cy = 0.095 + r * cellH;
          const col = shoeColors[(r * 3 + c * 2) % shoeColors.length];
          const isSandal = (r + c) % 3 === 0;
          return (
            <group key={`spair-${r}-${c}`} position={[cx, cy, 0.03]}>
              {[-0.075, 0.075].map((sx, si) => (
                <group key={`sh-${si}`} position={[sx, 0, 0]}>
                  {/* Sol Sepatu Putih/Gelap */}
                  <mesh position={[0, 0.014, 0]}>
                    <boxGeometry args={[0.095, 0.024, 0.25]} />
                    <meshStandardMaterial color={isSandal ? "#334155" : "#e2e8f0"} roughness={0.65} />
                  </mesh>
                  {/* Upper Sepatu / Strap Sandal */}
                  {isSandal ? (
                    <mesh position={[0, 0.04, 0.02]}>
                      <boxGeometry args={[0.092, 0.028, 0.09]} />
                      <meshStandardMaterial color={col} roughness={0.6} />
                    </mesh>
                  ) : (
                    <>
                      <mesh position={[0, 0.048, -0.02]}>
                        <boxGeometry args={[0.092, 0.056, 0.21]} />
                        <meshStandardMaterial color={col} roughness={0.55} />
                      </mesh>
                      <mesh position={[0, 0.04, 0.09]}>
                        <boxGeometry args={[0.086, 0.036, 0.05]} />
                        <meshStandardMaterial color={col} roughness={0.55} />
                      </mesh>
                    </>
                  )}
                </group>
              ))}
            </group>
          );
        }),
      )}
    </group>
  );
}

/**
 * Kloset Duduk Porselen 3D Natural untuk Toilet Mushola.
 */
function MusholaToilet3D({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.56, -0.22]} castShadow>
        <boxGeometry args={[0.38, 0.42, 0.18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.78, -0.22]}>
        <cylinderGeometry args={[0.03, 0.03, 0.02, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.14} />
      </mesh>
      <mesh position={[0, 0.2, 0.04]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.4, 14]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.39, 0.08]} scale={[1.0, 0.42, 1.24]} castShadow>
        <sphereGeometry args={[0.19, 14, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.16} />
      </mesh>
    </group>
  );
}

function MusholaUrinal3D({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.88, 0.14]} castShadow>
        <boxGeometry args={[0.34, 0.6, 0.26]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.16} />
      </mesh>
      <mesh position={[0, 0.78, 0.22]}>
        <boxGeometry args={[0.24, 0.38, 0.14]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.28, 0.05]}>
        <boxGeometry args={[0.12, 0.12, 0.04]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
      </mesh>
    </group>
  );
}

function MusholaVanitySink({
  position,
  rotY = 0,
}: {
  position: [number, number, number];
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.12, 0.54]} />
        <meshStandardMaterial color="#ece7de" roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.4, -0.06]}>
        <boxGeometry args={[1.82, 0.68, 0.36]} />
        <meshStandardMaterial color="#57534e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.56, -0.25]}>
        <planeGeometry args={[1.88, 0.98]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      <mesh position={[0, 1.56, -0.235]}>
        <planeGeometry args={[1.74, 0.86]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.08} />
      </mesh>
      {[-0.48, 0.48].map((sx, si) => (
        <group key={`msnk-${si}`} position={[sx, 0.89, 0.02]}>
          <mesh>
            <boxGeometry args={[0.48, 0.02, 0.34]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.24} />
          </mesh>
          <mesh position={[0, 0.1, -0.18]}>
            <cylinderGeometry args={[0.015, 0.018, 0.2, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.18, -0.12]} rotation={[Math.PI / 2.4, 0, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.14, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WudhuStationRow({
  position,
  faucetCount = 4,
}: {
  position: [number, number, number];
  faucetCount?: number;
}) {
  const length = faucetCount * 0.96 + 0.36;
  const xs = Array.from({ length: faucetCount }, (_, i) => (i - (faucetCount - 1) / 2) * 0.96);

  return (
    <group position={position}>
      <mesh position={[0, 0.32, -0.12]} receiveShadow>
        <boxGeometry args={[length, 0.64, 0.36]} />
        <meshStandardMaterial color="#64748b" roughness={0.68} />
      </mesh>
      <mesh position={[0, 0.035, 0.26]} receiveShadow>
        <boxGeometry args={[length, 0.04, 0.38]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.09, 0.66]} receiveShadow>
        <boxGeometry args={[length - 0.1, 0.14, 0.38]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.38, -0.05]}>
        <boxGeometry args={[length - 0.2, 0.03, 0.04]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
      {xs.map((fx, fi) => (
        <group key={`wf-${fi}`} position={[fx, 0, 0]}>
          <mesh position={[0, 0.92, -0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.24, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
          <mesh position={[0, 0.86, 0.1]}>
            <cylinderGeometry args={[0.016, 0.016, 0.12, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
          </mesh>
          <mesh position={[0.06, 0.96, 0.02]}>
            <boxGeometry args={[0.08, 0.022, 0.028]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.24, 1.18]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.44, 0.38]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * V14B OVERHAUL — PAVILIUN MUSHOLA MANDIRI (13m x 15m: X=-52.5..-39.5, Z=+29.0..+44.0)
 * - Seluruh pintu tertutup 3D realistis (kusen + daun pintu + handle + louver, 0% celah kosong!)
 * - Kabinet rak sepatu cubby 20-kotak tersusun rapi + sepatu/sandal berpasangan
 */
export function StandaloneMusholaPavilion({
  isDaylight,
  isCutawayOverview,
  oakTex,
  lightsActive = false,
}: StandaloneMusholaPavilionProps) {
  const foyerTerrazzo = useMemo(
    () => (typeof document !== "undefined" ? createTerrazzoPbrSet(isDaylight, 4, 8) : null),
    [isDaylight],
  );
  const carpetTex = useMemo(
    () => (typeof document !== "undefined" ? createMosqueCarpetTexture(4, 5) : null),
    [],
  );
  const wetStoneTex = useMemo(
    () => (typeof document !== "undefined" ? createWetStoneTileTexture(5, 3) : null),
    [],
  );
  const restroomTileTex = useMemo(
    () => (typeof document !== "undefined" ? createRestroomTileTexture(4, 3) : null),
    [],
  );
  const prayerClockTex = useMemo(
    () => (typeof document !== "undefined" ? createPrayerScheduleTexture() : null),
    [],
  );
  const musholaBrandTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MUSHOLA GARUDA ARENA  ·  WUDHU & TOILET", {
            width: 1280,
            height: 128,
            bg: "#064e3b",
            fg: "#fef3c7",
            fontSize: 52,
            border: "#d97706",
          })
        : null,
    [],
  );
  const connectorSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("← PAVILIUN MUSHOLA  ·  WUDHU & TOILET", {
            width: 896,
            height: 96,
            bg: "#064e3b",
            fg: "#fef3c7",
            fontSize: 40,
            border: "#34d399",
          })
        : null,
    [],
  );
  const menWetSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("WUDHU & TOILET PRIA", {
            width: 512,
            height: 88,
            bg: "#0f172a",
            fg: "#38bdf8",
            fontSize: 36,
            border: "#0284c7",
          })
        : null,
    [],
  );
  const womenWetSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("WUDHU & TOILET WANITA · DIFABEL", {
            width: 640,
            height: 88,
            bg: "#0f172a",
            fg: "#f472b6",
            fontSize: 34,
            border: "#ec4899",
          })
        : null,
    [],
  );
  const prayerHallSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("RUANG SHOLAT UTAMA  ·  BATAS SUCI", {
            width: 768,
            height: 88,
            bg: "#064e3b",
            fg: "#fef3c7",
            fontSize: 36,
            border: "#b59663",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      foyerTerrazzo?.dispose();
      carpetTex?.dispose();
      wetStoneTex?.dispose();
      restroomTileTex?.dispose();
      prayerClockTex?.dispose();
      musholaBrandTex?.dispose();
      connectorSignTex?.dispose();
      menWetSignTex?.dispose();
      womenWetSignTex?.dispose();
      prayerHallSignTex?.dispose();
    };
  }, [
    foyerTerrazzo,
    carpetTex,
    wetStoneTex,
    restroomTileTex,
    prayerClockTex,
    musholaBrandTex,
    connectorSignTex,
    menWetSignTex,
    womenWetSignTex,
    prayerHallSignTex,
  ]);

  const wallCol = isDaylight ? "#ded9d0" : "#5a5752";
  const frameCol = "#1e293b";

  return (
    <group>
      {/* ==================== 1. LORONG KACA–OAK BERATAP (X: -39.5..-33.88, Z: +30.5..+34.5) ==================== */}
      <group position={[-36.7, 0, 32.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
          <planeGeometry args={[5.76, 4.0]} />
          <meshStandardMaterial
            color="#ffffff"
            map={foyerTerrazzo?.map}
            roughnessMap={foyerTerrazzo?.roughnessMap}
            roughness={0.38}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]}>
          <planeGeometry args={[5.5, 0.42]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {[-1.96, 1.96].map((zs, si) => (
          <group key={`mcon-w-${si}`} position={[0, 0, zs]}>
            <mesh position={[0, 1.82, 0]}>
              <boxGeometry args={[5.62, 3.56, 0.05]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.24}
                roughness={0.05}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            {[-2.75, -0.92, 0.92, 2.75].map((xm, mi) => (
              <mesh key={`mcon-m-${mi}`} position={[xm, 1.82, 0]} castShadow>
                <boxGeometry args={[0.1, 3.64, 0.12]} />
                <meshStandardMaterial color={frameCol} metalness={0.65} roughness={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.14, 0]} receiveShadow>
              <boxGeometry args={[5.66, 0.28, 0.16]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Pintu Kaca Ganda Tertutup di Ujung Timur Lorong (menyatu dengan Concourse Barat) */}
        <ArchitecturalDoor3D
          position={[2.72, 0.02, 0]}
          rotY={Math.PI / 2}
          width={3.8}
          height={2.85}
          variant="double_glass"
          oakTex={oakTex}
        />

        {!isCutawayOverview && (
          <group position={[0, 3.68, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[5.84, 0.22, 4.32]} />
              <meshStandardMaterial color={frameCol} metalness={0.55} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <boxGeometry args={[5.68, 0.04, 3.96]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.15, 0]}>
              <boxGeometry args={[5.1, 0.025, 0.16]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {connectorSignTex && (
          <group position={[2.76, 3.35, 0]}>
            <mesh>
              <boxGeometry args={[0.16, 0.56, 3.85]} />
              <meshStandardMaterial color="#064e3b" roughness={0.45} />
            </mesh>
            <mesh position={[0.11, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[3.65, 0.46]} />
              <meshBasicMaterial map={connectorSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== 2. BANGUNAN UTAMA PAVILIUN MUSHOLA (13m x 15m, Center [-46.0, 0, 36.5]) ==================== */}
      <group position={[-46.0, 0, 36.5]}>
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[13.24, 0.04, 15.24]} />
          <meshStandardMaterial color="#cfc9be" roughness={0.82} />
        </mesh>

        {/* --- A. EAST TRANSITION FOYER & NEAT SHOE CABINET WALL (localX: +3.6..+6.5, localZ: -7.5..+7.5) --- */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.05, 0.032, 0]} receiveShadow>
          <planeGeometry args={[2.9, 14.9]} />
          <meshStandardMaterial
            color="#ffffff"
            map={foyerTerrazzo?.map}
            roughnessMap={foyerTerrazzo?.roughnessMap}
            roughness={0.38}
          />
        </mesh>

        {/* 2 Kabinet Rak Sepatu Cubby 20-Kotak Rapi Menempel Rapat di Dinding Timur Foyer */}
        <NeatShoeRackCabinet position={[6.12, 0.032, -0.35]} rotY={-Math.PI / 2} oakTex={oakTex} />
        <NeatShoeRackCabinet position={[6.12, 0.032, 2.45]} rotY={-Math.PI / 2} oakTex={oakTex} />
        {/* Bangku Duduk Lepas Sepatu Kayu–Batu Rapi di Sisi Selatan-Timur Foyer */}
        <group position={[6.02, 0.032, 5.1]}>
          <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.4, 2.0]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.74} />
          </mesh>
          <mesh position={[0, 0.43, 0]} castShadow>
            <boxGeometry args={[0.56, 0.06, 2.06]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.46} />
          </mesh>
        </group>
        <PottedMonsteraPlant position={[5.9, 0.032, -6.75]} />

        {/* --- B. ZONA 1: RUANG SHOLAT UTAMA KERING (10.1m x 8.2m: localX -6.5..+3.55, localZ -7.5..+0.75) --- */}
        <group>
          <mesh position={[-1.45, 0.045, -3.4]} receiveShadow>
            <boxGeometry args={[10.06, 0.09, 8.16]} />
            <meshStandardMaterial color="#e7dfd3" roughness={0.48} />
          </mesh>
          <group position={[-1.45, 0.098, -3.4]} rotation={[0, Math.PI / 2, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[7.7, 9.5]} />
              <meshStandardMaterial map={carpetTex || undefined} color="#ffffff" roughness={0.92} />
            </mesh>
          </group>

          {/* MIHRAB KIBLAT BARAT (localX = -6.26, localZ = -4.2) */}
          <group position={[-6.26, 0.09, -4.2]}>
            <mesh position={[0, 1.95, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 3.9, 3.8]} />
              <meshStandardMaterial color="#e5e0d8" roughness={0.72} />
            </mesh>
            <mesh position={[0.14, 1.72, 0]}>
              <boxGeometry args={[0.16, 3.25, 2.4]} />
              <meshStandardMaterial map={oakTex || undefined} color="#7c5333" roughness={0.5} />
            </mesh>
            {[-1.12, 1.12].map((mz, mi) => (
              <mesh key={`mhled-${mi}`} position={[0.22, 1.72, mz]}>
                <boxGeometry args={[0.04, 3.15, 0.05]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            ))}
            {[-2.8, -2.4, 2.4, 2.8, 3.2, 3.6].map((sz, si) => (
              <mesh key={`qsl-${si}`} position={[0.08, 2.0, sz]}>
                <boxGeometry args={[0.08, 3.8, 0.14]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
              </mesh>
            ))}
            {prayerClockTex && (
              <group position={[0.24, 2.65, 0]} rotation={[0, Math.PI / 2, 0]}>
                <mesh>
                  <boxGeometry args={[2.1, 1.06, 0.06]} />
                  <meshStandardMaterial color="#091310" />
                </mesh>
                <mesh position={[0, 0, 0.045]}>
                  <planeGeometry args={[1.98, 0.96]} />
                  <meshBasicMaterial map={prayerClockTex} polygonOffset polygonOffsetFactor={-2} />
                </mesh>
              </group>
            )}
            <mesh position={[0.68, 0.52, -1.25]} castShadow>
              <boxGeometry args={[0.65, 1.04, 0.72]} />
              <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.48} />
            </mesh>
          </group>

          {/* Rak Al-Qur'an & Mukena */}
          <group position={[-1.4, 0.09, -7.15]}>
            <mesh position={[0, 0.65, 0]} castShadow>
              <boxGeometry args={[2.8, 1.3, 0.36]} />
              <meshStandardMaterial map={oakTex || undefined} color="#96683d" roughness={0.5} />
            </mesh>
            {[0.45, 0.85, 1.15].map((by, bi) => (
              <mesh key={`qbk-${bi}`} position={[0, by, 0.04]}>
                <boxGeometry args={[2.4, 0.14, 0.22]} />
                <meshStandardMaterial color={bi === 1 ? "#065f46" : "#b45309"} roughness={0.6} />
              </mesh>
            ))}
          </group>

          {/* Partisi Pemisah Shaf Pria & Wanita */}
          <group position={[-1.2, 0.09, -1.6]}>
            <mesh position={[0, 0.92, 0]} castShadow>
              <boxGeometry args={[8.6, 1.84, 0.06]} />
              <meshStandardMaterial color="#e7e2d8" roughness={0.85} />
            </mesh>
            {[-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2].map((px, pi) => (
              <mesh key={`mprt-${pi}`} position={[px, 0.96, 0]}>
                <boxGeometry args={[0.08, 1.92, 0.1]} />
                <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.5} />
              </mesh>
            ))}
          </group>

          {/* DINDING PEMISAH FOYER <-> RUANG SHOLAT (localX = +3.55, 2 PINTU FROSTED GLASS TERTUTUP RAPAT!) */}
          <group position={[3.55, 0, 0]}>
            <mesh position={[0, 2.2, -6.25]} castShadow receiveShadow>
              <boxGeometry args={[0.22, 4.4, 2.5]} />
              <meshStandardMaterial color={wallCol} roughness={0.76} />
            </mesh>
            <mesh position={[0, 2.2, -2.15]} castShadow receiveShadow>
              <boxGeometry args={[0.22, 4.4, 1.7]} />
              <meshStandardMaterial color={wallCol} roughness={0.76} />
            </mesh>
            <mesh position={[0, 2.2, 0.425]} castShadow receiveShadow>
              <boxGeometry args={[0.22, 4.4, 0.65]} />
              <meshStandardMaterial color={wallCol} roughness={0.76} />
            </mesh>
            {/* Dinding Penutup Rapat di Atas Kedua Pintu (y = 2.50..4.40m) */}
            <mesh position={[0, 3.45, -4.0]} receiveShadow>
              <boxGeometry args={[0.22, 1.9, 2.02]} />
              <meshStandardMaterial color={wallCol} roughness={0.76} />
            </mesh>
            <mesh position={[0, 3.45, -0.6]} receiveShadow>
              <boxGeometry args={[0.22, 1.9, 1.42]} />
              <meshStandardMaterial color={wallCol} roughness={0.76} />
            </mesh>
            {/* 2 Pintu 3D Tertutup Rapat Ruang Sholat (Pria 2.0m & Wanita 1.4m) */}
            <ArchitecturalDoor3D
              position={[0, 0.03, -4.0]}
              rotY={Math.PI / 2}
              width={2.0}
              height={2.5}
              variant="double_frosted"
              oakTex={oakTex}
            />
            <ArchitecturalDoor3D
              position={[0, 0.03, -0.6]}
              rotY={Math.PI / 2}
              width={1.4}
              height={2.5}
              variant="double_frosted"
              oakTex={oakTex}
            />
            {prayerHallSignTex && (
              <mesh position={[0.14, 2.86, -4.0]} rotation={[0, Math.PI / 2, 0]}>
                <planeGeometry args={[2.35, 0.34]} />
                <meshBasicMaterial map={prayerHallSignTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            )}
          </group>
        </group>

        {/* TEMBOK BATU PENUH PEMISAH RUANG SHOLAT <-> ZONA BASAH & PRIA <-> WANITA */}
        <mesh position={[-1.45, 2.2, 0.75]} castShadow receiveShadow>
          <boxGeometry args={[10.2, 4.4, 0.24]} />
          <meshStandardMaterial color={wallCol} roughness={0.76} />
        </mesh>
        <mesh position={[-1.45, 2.2, 4.1]} castShadow receiveShadow>
          <boxGeometry args={[10.2, 4.4, 0.24]} />
          <meshStandardMaterial color={wallCol} roughness={0.76} />
        </mesh>

        {/* --- C. SAYAP PRIA (localZ: +0.87 .. +3.98): WUDHU PRIA + TOILET PRIA (PINTU SOLID TERTUTUP!) --- */}
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.25, 0.026, 2.42]} receiveShadow>
            <planeGeometry args={[4.5, 3.12]} />
            <meshStandardMaterial map={wetStoneTex || undefined} color="#cbd5e1" roughness={0.78} />
          </mesh>
          <WudhuStationRow position={[1.15, 0.026, 1.04]} faucetCount={4} />

          {/* Dinding Masuk Sayap Pria (localX = +3.55, 0% gap dengan Pintu Solid Oak 1.1m) */}
          <mesh position={[3.55, 2.2, 1.65]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 4.4, 1.8]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[3.55, 2.2, 3.875]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 4.4, 0.45]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[3.55, 3.4, 3.1]}>
            <boxGeometry args={[0.22, 2.0, 1.12]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <ArchitecturalDoor3D
            position={[3.55, 0.03, 3.1]}
            rotY={Math.PI / 2}
            width={1.1}
            height={2.4}
            variant="single_oak_wet"
            oakTex={oakTex}
          />
          {menWetSignTex && (
            <mesh position={[3.69, 2.74, 3.1]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.65, 0.3]} />
              <meshBasicMaterial map={menWetSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          )}

          {/* Dinding & Pintu Solid Pemisah Wudhu Pria <-> Toilet Pria (localX = -1.0) */}
          <mesh position={[-1.0, 2.2, 1.75]} receiveShadow>
            <boxGeometry args={[0.2, 4.4, 2.0]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[-1.0, 2.2, 3.925]} receiveShadow>
            <boxGeometry args={[0.2, 4.4, 0.35]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[-1.0, 3.4, 3.25]}>
            <boxGeometry args={[0.2, 2.0, 1.02]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <ArchitecturalDoor3D
            position={[-1.0, 0.03, 3.25]}
            rotY={Math.PI / 2}
            width={1.0}
            height={2.4}
            variant="single_oak_wet"
            oakTex={oakTex}
          />

          {/* Toilet Pria Mushola */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.75, 0.026, 2.42]} receiveShadow>
            <planeGeometry args={[5.35, 3.12]} />
            <meshStandardMaterial map={restroomTileTex || undefined} color="#ece8e0" roughness={0.44} />
          </mesh>
          {[-5.65, -4.45].map((cx, ci) => (
            <group key={`mtm-${ci}`} position={[cx, 0, 1.65]}>
              <MusholaToilet3D position={[0, 0.026, -0.45]} />
              <mesh position={[0, 1.18, 0.68]} castShadow>
                <boxGeometry args={[1.08, 2.1, 0.05]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
              </mesh>
              <mesh position={[0.42, 1.05, 0.72]}>
                <boxGeometry args={[0.07, 0.14, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
              <mesh position={[0.56, 1.18, 0]}>
                <boxGeometry args={[0.05, 2.1, 1.4]} />
                <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
              </mesh>
            </group>
          ))}
          {[-2.85, -1.95].map((ux, ui) => (
            <React.Fragment key={`murm-${ui}`}>
              <MusholaUrinal3D position={[ux, 0, 0.94]} />
              {ui === 0 && (
                <mesh position={[-2.4, 1.05, 1.2]}>
                  <boxGeometry args={[0.04, 0.9, 0.44]} />
                  <meshStandardMaterial color="#d4cfc7" roughness={0.5} />
                </mesh>
              )}
            </React.Fragment>
          ))}
          <MusholaVanitySink position={[-3.4, 0.026, 3.68]} rotY={Math.PI} />
        </group>

        {/* --- D. SAYAP WANITA & DIFABEL (localZ: +4.22 .. +7.38): PINTU SOLID TERTUTUP! --- */}
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.25, 0.026, 5.8]} receiveShadow>
            <planeGeometry args={[4.5, 3.16]} />
            <meshStandardMaterial map={wetStoneTex || undefined} color="#cbd5e1" roughness={0.78} />
          </mesh>
          <WudhuStationRow position={[1.15, 0.026, 4.4]} faucetCount={4} />

          {/* Dinding Masuk Sayap Wanita (localX = +3.55, Pintu Solid Oak 1.1m) */}
          <mesh position={[3.55, 2.2, 4.975]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 4.4, 1.75]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[3.55, 2.2, 7.225]} castShadow receiveShadow>
            <boxGeometry args={[0.22, 4.4, 0.55]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[3.55, 3.4, 6.4]}>
            <boxGeometry args={[0.22, 2.0, 1.12]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <ArchitecturalDoor3D
            position={[3.55, 0.03, 6.4]}
            rotY={Math.PI / 2}
            width={1.1}
            height={2.4}
            variant="single_oak_wet"
            oakTex={oakTex}
          />
          {womenWetSignTex && (
            <mesh position={[3.69, 2.74, 6.4]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.95, 0.3]} />
              <meshBasicMaterial map={womenWetSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          )}

          {/* Dinding & Pintu Solid Pemisah Wudhu Wanita <-> Toilet Wanita (localX = -1.0) */}
          <mesh position={[-1.0, 2.2, 5.075]} receiveShadow>
            <boxGeometry args={[0.2, 4.4, 1.95]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[-1.0, 2.2, 7.275]} receiveShadow>
            <boxGeometry args={[0.2, 4.4, 0.45]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <mesh position={[-1.0, 3.4, 6.55]}>
            <boxGeometry args={[0.2, 2.0, 1.02]} />
            <meshStandardMaterial color={wallCol} roughness={0.76} />
          </mesh>
          <ArchitecturalDoor3D
            position={[-1.0, 0.03, 6.55]}
            rotY={Math.PI / 2}
            width={1.0}
            height={2.4}
            variant="single_oak_wet"
            oakTex={oakTex}
          />

          {/* Toilet Wanita & Difabel */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.75, 0.026, 5.8]} receiveShadow>
            <planeGeometry args={[5.35, 3.16]} />
            <meshStandardMaterial map={restroomTileTex || undefined} color="#ece8e0" roughness={0.44} />
          </mesh>
          {[-5.65, -4.45].map((cx, ci) => (
            <group key={`mtw-${ci}`} position={[cx, 0, 5.02]}>
              <MusholaToilet3D position={[0, 0.026, -0.45]} />
              <mesh position={[0, 1.18, 0.68]} castShadow>
                <boxGeometry args={[1.08, 2.1, 0.05]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
              </mesh>
              <mesh position={[0.42, 1.05, 0.72]}>
                <boxGeometry args={[0.07, 0.14, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
              <mesh position={[0.56, 1.18, 0]}>
                <boxGeometry args={[0.05, 2.1, 1.4]} />
                <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
              </mesh>
            </group>
          ))}
          <group position={[-2.65, 0, 5.02]}>
            <MusholaToilet3D position={[0.15, 0.026, -0.45]} />
            <mesh position={[-0.3, 0.72, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.62, 8]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            <mesh position={[0, 1.18, 0.68]} castShadow>
              <boxGeometry args={[1.55, 2.1, 0.05]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.42} />
            </mesh>
            <mesh position={[0.82, 1.18, 0]}>
              <boxGeometry args={[0.05, 2.1, 1.4]} />
              <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
            </mesh>
          </group>
          <MusholaVanitySink position={[-3.6, 0.026, 7.06]} rotY={Math.PI} />
        </group>

        {/* --- E. SELUBUNG EKSTERIOR PAVILIUN + PINTU UTAMA TERTUTUP RAPAT --- */}
        <mesh position={[-6.5, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 4.4, 15.0]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        {[-6.2, -5.0, -3.8, -2.6, -1.4, -0.2, 1.0, 2.2, 3.4, 4.6, 5.8].map((lz, li) => (
          <mesh key={`mwl-${li}`} position={[-6.66, 2.2, lz]} castShadow>
            <boxGeometry args={[0.12, 3.8, 0.28]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.52} />
          </mesh>
        ))}

        <mesh position={[0, 2.2, -7.5]} castShadow receiveShadow>
          <boxGeometry args={[13.26, 4.4, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>

        {/* Dinding Selatan (Pintu Kaca Ganda 2.0m Tertutup Rapat di Tenggara dari Parkir P2!) */}
        <mesh position={[-1.2, 2.2, 7.5]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 4.4, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <mesh position={[6.3, 2.2, 7.5]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 4.4, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <mesh position={[5.1, 3.5, 7.5]} receiveShadow>
          <boxGeometry args={[2.02, 1.8, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <ArchitecturalDoor3D
          position={[5.1, 0.03, 7.5]}
          rotY={0}
          width={2.0}
          height={2.6}
          variant="double_glass"
          oakTex={oakTex}
        />

        {/* Dinding Timur (Pintu Kaca Ganda 3.8m Tertutup Rapat di Mulut Lorong Kaca!) */}
        <mesh position={[6.5, 2.2, -6.7]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 4.4, 1.6]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <mesh position={[6.5, 2.2, 2.7]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 4.4, 9.6]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <mesh position={[6.5, 3.65, -4.0]} receiveShadow>
          <boxGeometry args={[0.26, 1.5, 3.82]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <ArchitecturalDoor3D
          position={[6.5, 0.03, -4.0]}
          rotY={Math.PI / 2}
          width={3.8}
          height={2.9}
          variant="double_glass"
          oakTex={oakTex}
        />

        {[-1.2, 0.0, 1.2, 2.4, 3.6, 4.8, 6.0].map((lz, li) => (
          <mesh key={`mel-${li}`} position={[6.66, 2.2, lz]} castShadow>
            <boxGeometry args={[0.12, 3.6, 0.24]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.52} />
          </mesh>
        ))}

        {musholaBrandTex && (
          <>
            <mesh position={[0, 4.08, 7.69]}>
              <planeGeometry args={[7.8, 0.78]} />
              <meshBasicMaterial map={musholaBrandTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[6.69, 4.08, 2.2]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[7.2, 0.72]} />
              <meshBasicMaterial map={musholaBrandTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}

        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 4.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[14.4, 0.28, 16.4]} />
              <meshStandardMaterial color={frameCol} metalness={0.52} roughness={0.42} />
            </mesh>
            <mesh position={[0, 4.35, 0]}>
              <boxGeometry args={[14.1, 0.04, 16.1]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
            <mesh position={[-1.4, 5.05, -2.6]}>
              <boxGeometry args={[7.6, 0.82, 7.6]} />
              <meshStandardMaterial
                color={isDaylight ? "#dbeafe" : "#fde68a"}
                emissive={isDaylight ? "#000000" : "#f59e0b"}
                emissiveIntensity={isDaylight ? 0 : 0.35}
                transparent
                opacity={0.42}
                roughness={0.08}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[-1.4, 5.92, -2.6]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[6.1, 1.05, 4]} />
              <meshStandardMaterial color={isDaylight ? "#d4d0c8" : "#334155"} roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[-1.4, 6.72, -2.6]}>
              <cylinderGeometry args={[0.04, 0.06, 0.72, 8]} />
              <meshStandardMaterial color="#d97706" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[-1.4, 7.12, -2.6]}>
              <sphereGeometry args={[0.14, 12, 10]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.84} roughness={0.2} />
            </mesh>
          </group>
        )}

        {lightsActive && (
          <>
            <pointLight position={[-1.5, 3.6, -3.4]} intensity={42} distance={22} color="#fff7ed" />
            <pointLight position={[5.0, 3.4, -1.0]} intensity={28} distance={18} color="#fffbeb" />
            <pointLight position={[-1.2, 3.2, 4.1]} intensity={32} distance={18} color="#f8fafc" />
          </>
        )}
      </group>
    </group>
  );
}