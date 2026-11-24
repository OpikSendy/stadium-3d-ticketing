"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBrushedHeaderTexture,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";

/**
 * V10-2 & V10-3:
 * 1. NATURAL EXTERIOR ARRIVAL PLAZA & PORTE-COCHÈRE DROP-OFF FORECOURT (z = +43.0 .. +52.0m)
 * 2. GRAND MALL / CAMPUS-SCALE MAIN ENTRANCE ATRIUM LOBBY (44.0m × 8.4m, y = 0.00 .. +5.15m)
 *    - Sayap Barat: PUSAT INFORMASI & TIKET + Self-Ticketing Kiosks
 *    - Tengah: Portal Utama 22.0m Terbuka + 8 Lajur QR Flap-Barrier Speed-Gates
 *    - Sayap Timur: GARUDA STORE & KOPI ARENA Flagship Storefront
 * 3. CONTINUOUS UNOBSTRUCTED 5.60m-WIDE U-SHAPE MALL PROMENADE (Selatan 48m, Barat 68.5m, Timur 68.5m)
 *    - 100% Dinding Dalam Lantai-ke-Plafon Solid Rapat (0% Tembus ke Arena & 100% Menutup Punggung 4 VIP Room!)
 *    - Pemanfaatan Ruang Bawah Tribun: Counter GARUDA SNACK & COFFEE, Ceruk TOILET & MUSHOLA,
 *      Bangku Tunggu Kayu Oak + Tanaman Indoor, Plafon Acoustic Oak Baffles & Totem Digital Gate A-D!
 */
export function ArenaLobbyAndUnderStandMesh({
  isCutawayOverview = false,
  lightsActive = false,
}: {
  isCutawayOverview?: boolean;
  lightsActive?: boolean;
}) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const canopyHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("INDONESIA FUTSAL ARENA  ·  MAIN ENTRANCE")
        : null,
    [],
  );
  const splitDirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture(
            "← LORONG BARAT: GATE D & GATE A   |   LORONG TIMUR: GATE C & GATE B →",
            {
              width: 1792,
              height: 168,
              bg: "#0f172a",
              fg: "#6ee7b7",
              fontSize: 44,
              border: "#10b981",
            },
          )
        : null,
    [],
  );
  const checkpointTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MAIN GATE CHECKPOINT  ·  SCAN E-TICKET QR CODE", {
            width: 1408,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 44,
            border: "#10b981",
          })
        : null,
    [],
  );
  const infoDeskTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("PUSAT INFORMASI & TIKET", {
            width: 896,
            height: 120,
            bg: "#0f172a",
            fg: "#fde68a",
            fontSize: 46,
            border: "#f59e0b",
          })
        : null,
    [],
  );
  const storeCafeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA STORE & KOPI ARENA", {
            width: 1024,
            height: 120,
            bg: "#181e28",
            fg: "#f8fafc",
            fontSize: 46,
            border: "#d97706",
          })
        : null,
    [],
  );
  const snackCoffeeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA SNACK & COFFEE", {
            width: 896,
            height: 120,
            bg: "#1e293b",
            fg: "#fef3c7",
            fontSize: 46,
            border: "#f59e0b",
          })
        : null,
    [],
  );
  const toiletMusholaTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET PRIA · WANITA  &  MUSHOLA", {
            width: 960,
            height: 116,
            bg: "#0f172a",
            fg: "#e2e8f0",
            fontSize: 40,
            border: "#38bdf8",
          })
        : null,
    [],
  );
  const matchBoardTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("FINAL PFL · BTS vs BSP · KICK-OFF 19:30 WIB", {
            width: 1024,
            height: 200,
            bg: "#09111f",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#10b981",
          })
        : null,
    [],
  );
  const totemTextures = useMemo(() => {
    if (typeof document === "undefined") return null;
    return {
      gateA: createSignTexture("↑ GATE A · BARAT UTARA (BLOK B1 · B2 · U1)", {
        width: 1024,
        height: 128,
        bg: "#09111f",
        fg: "#6ee7b7",
        fontSize: 38,
        border: "#10b981",
      }),
      gateB: createSignTexture("↑ GATE B · TIMUR UTARA (BLOK T1 · T2 · U2)", {
        width: 1024,
        height: 128,
        bg: "#09111f",
        fg: "#6ee7b7",
        fontSize: 38,
        border: "#10b981",
      }),
      gateC: createSignTexture("GATE C · TIMUR SELATAN (BLOK T3 · S2) →", {
        width: 1024,
        height: 128,
        bg: "#09111f",
        fg: "#fde68a",
        fontSize: 38,
        border: "#f59e0b",
      }),
      gateD: createSignTexture("← GATE D · BARAT SELATAN (BLOK B3 · S1)", {
        width: 1024,
        height: 128,
        bg: "#09111f",
        fg: "#fde68a",
        fontSize: 38,
        border: "#f59e0b",
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      canopyHeaderTex?.dispose();
      splitDirTex?.dispose();
      checkpointTex?.dispose();
      infoDeskTex?.dispose();
      storeCafeTex?.dispose();
      snackCoffeeTex?.dispose();
      toiletMusholaTex?.dispose();
      matchBoardTex?.dispose();
      totemTextures?.gateA.dispose();
      totemTextures?.gateB.dispose();
      totemTextures?.gateC.dispose();
      totemTextures?.gateD.dispose();
    };
  }, [
    oakTex,
    canopyHeaderTex,
    splitDirTex,
    checkpointTex,
    infoDeskTex,
    storeCafeTex,
    snackCoffeeTex,
    toiletMusholaTex,
    matchBoardTex,
    totemTextures,
  ]);

  const turnstilePedestalXs = [-8.0, -6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0, 8.0];
  const atriumBaffleXs = [
    -19.5, -17.2, -14.9, -12.6, -10.3, -8.0, -5.7, -3.4, -1.1, 1.1, 3.4, 5.7, 8.0, 10.3, 12.6,
    14.9, 17.2, 19.5,
  ];
  const outerColZs = [-30, -24, -18, -12, -6, 0, 6, 12, 18, 24, 30];
  const promenadeCeilingLightZs = [-28, -20, -12, -4, 4, 12, 20, 28];

  return (
    <group>
      {/* ==================== 1. NATURAL EXTERIOR DROP-OFF FORECOURT & LANDSCAPED PLAZA (z = +43.0 .. +52.4m) ==================== */}
      <group>
        {/* Plaza Pedestrian Batu Alam Halus di Depan Pintu Masuk Utama */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 45.8]} receiveShadow>
          <planeGeometry args={[48.0, 5.8]} />
          <meshStandardMaterial color="#cfd7e2" roughness={0.68} metalness={0.04} />
        </mesh>
        {/* Jalur Drop-Off Kendaraan Aspal Halus + Zebra Cross Pedestrian Natural */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 50.4]} receiveShadow>
          <planeGeometry args={[54.0, 3.6]} />
          <meshStandardMaterial color="#334155" roughness={0.86} />
        </mesh>
        {[-3.0, -1.8, -0.6, 0.6, 1.8, 3.0].map((zx, zi) => (
          <mesh key={`zbr-${zi}`} rotation={[-Math.PI / 2, 0, 0]} position={[zx, 0.012, 50.4]}>
            <planeGeometry args={[0.72, 2.6]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}
        {/* Kanstin Pembatas Plaza & Drop-Off */}
        <mesh position={[0, 0.05, 48.65]}>
          <boxGeometry args={[48.0, 0.1, 0.22]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.75} />
        </mesh>

        {/* Kanopi Porte-Cochère Baja Charcoal & Plafon Kayu Oak (x = -16.4..+16.4, z = +43.0..+47.2, y = +5.15m) */}
        <group position={[0, 0, 45.05]}>
          <mesh position={[0, 5.14, 0]} castShadow receiveShadow>
            <boxGeometry args={[32.8, 0.34, 4.2]} />
            <meshStandardMaterial color="#181e28" metalness={0.54} roughness={0.34} />
          </mesh>
          <mesh position={[0, 4.94, 0]}>
            <boxGeometry args={[32.2, 0.06, 3.9]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.54} />
          </mesh>
          {/* Strip LED Hangat di Bibir Kanopi Porte-Cochère */}
          <mesh position={[0, 4.93, 2.02]}>
            <boxGeometry args={[31.4, 0.04, 0.05]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {canopyHeaderTex && (
            <mesh position={[0, 5.14, 2.12]}>
              <planeGeometry args={[14.2, 0.42]} />
              <meshStandardMaterial map={canopyHeaderTex} metalness={0.5} roughness={0.28} />
            </mesh>
          )}
          {/* 4 Kolom Baja Penopang Porte-Cochère */}
          {[-14.6, -5.6, 5.6, 14.6].map((xc, ci) => (
            <mesh key={`pcc-${ci}`} position={[xc, 2.48, 1.65]} castShadow>
              <boxGeometry args={[0.28, 4.96, 0.28]} />
              <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.3} />
            </mesh>
          ))}
        </group>

        {/* 2 Taman Lanskap Hijau Natural Kiri & Kanan Plaza (x = ±19.4, z = +46.0) + Bollard Lights */}
        {[-19.4, 19.4].map((xp, pi) => (
          <group key={`plnt-ext-${pi}`} position={[xp, 0, 46.0]}>
            <mesh position={[0, 0.22, 0]} receiveShadow>
              <boxGeometry args={[6.4, 0.44, 3.6]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[5.9, 0.08, 3.1]} />
              <meshStandardMaterial color="#3b2f26" roughness={0.95} />
            </mesh>
            {/* Semak Perdu & 2 Pohon Peneduh Natural */}
            {[-1.8, 0.0, 1.8].map((sx, si) => (
              <mesh key={`shrb-${si}`} position={[sx, 0.68, 0.55]}>
                <sphereGeometry args={[0.58, 12, 10]} />
                <meshStandardMaterial color={si % 2 === 0 ? "#2f6f44" : "#3d8252"} roughness={0.86} />
              </mesh>
            ))}
            {[-1.5, 1.5].map((tx, ti) => (
              <group key={`tree-${ti}`} position={[tx, 0.44, -0.35]}>
                <mesh position={[0, 0.95, 0]} castShadow>
                  <cylinderGeometry args={[0.09, 0.13, 1.9, 8]} />
                  <meshStandardMaterial color="#5c4028" roughness={0.88} />
                </mesh>
                <mesh position={[0, 2.25, 0]} castShadow>
                  <sphereGeometry args={[1.05, 14, 12]} />
                  <meshStandardMaterial color="#27633b" roughness={0.84} />
                </mesh>
                <mesh position={[0.38, 2.68, 0.22]}>
                  <sphereGeometry args={[0.74, 12, 10]} />
                  <meshStandardMaterial color="#357a4b" roughness={0.84} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        {[-12.5, -7.5, 7.5, 12.5].map((xb, bi) => (
          <group key={`bol-${bi}`} position={[xb, 0, 48.25]}>
            <mesh position={[0, 0.42, 0]}>
              <cylinderGeometry args={[0.07, 0.08, 0.84, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.78, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.14, 10]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================== 2. GRAND MALL / CAMPUS MAIN ENTRANCE ATRIUM (44.0m × 8.4m, z = +34.6 .. +43.0m) ==================== */}
      <group>
        {/* Lantai Polished Terrazzo Hangat Menyatu dari Atrium sampai Promenade Selatan */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 38.8]} receiveShadow>
          <planeGeometry args={[44.4, 8.6]} />
          <meshStandardMaterial color="#e6ebf1" roughness={0.28} metalness={0.06} />
        </mesh>

        {/* Dinding Samping Kaca Curtain-Wall Atrium (x = ±22.0, z = +34.6..+43.0, y = 0..5.10m) */}
        {[-22.0, 22.0].map((xs, si) => (
          <group key={`atr-side-${si}`} position={[xs, 2.55, 38.8]}>
            <mesh>
              <boxGeometry args={[0.16, 5.1, 8.4]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.26}
                roughness={0.08}
                metalness={0.24}
                depthWrite={false}
              />
            </mesh>
            {[-4.1, -1.4, 1.4, 4.1].map((zm, mi) => (
              <mesh key={`atrm-${mi}`} position={[0, 0, zm]}>
                <boxGeometry args={[0.24, 5.12, 0.2]} />
                <meshStandardMaterial color="#334155" metalness={0.62} roughness={0.32} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Fasad Curtain-Wall Depan Selatan (z = +43.0) dengan 3 Portal Pintu Kaca Geser Otomatis Lebar!
            - Portal Barat: x = -16.2 .. -12.2 (lebar 4.0m terbuka)
            - Portal Utama Tengah: x = -4.6 .. +4.6 (lebar 9.2m terbuka!)
            - Portal Timur: x = +12.2 .. +16.2 (lebar 4.0m terbuka) */}
        {[
          { xc: -19.1, w: 5.8 },
          { xc: -8.4, w: 7.6 },
          { xc: 8.4, w: 7.6 },
          { xc: 19.1, w: 5.8 },
        ].map((seg, fi) => (
          <mesh key={`atr-fg-${fi}`} position={[seg.xc, 2.55, 43.0]}>
            <boxGeometry args={[seg.w, 5.1, 0.14]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.24}
              roughness={0.08}
              metalness={0.24}
              depthWrite={false}
            />
          </mesh>
        ))}
        {/* Kusen Kayu Oak & Baja pada 3 Portal Pintu Masuk Natural */}
        {[-16.2, -12.2, -4.6, 4.6, 12.2, 16.2].map((xp, pi) => (
          <mesh key={`pframe-${pi}`} position={[xp, 2.55, 43.0]}>
            <boxGeometry args={[0.24, 5.12, 0.26]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c5f39" roughness={0.48} />
          </mesh>
        ))}
        {/* Lintel Kaca Atas di Atas 3 Portal Masuk (y = 3.85..5.10m) */}
        {[
          { xc: -14.2, w: 4.0 },
          { xc: 0.0, w: 9.2 },
          { xc: 14.2, w: 4.0 },
        ].map((lt, li) => (
          <mesh key={`plint-${li}`} position={[lt.xc, 4.45, 43.0]}>
            <boxGeometry args={[lt.w, 1.25, 0.18]} />
            <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.34} />
          </mesh>
        ))}

        {/* Plafon Mall Acoustic Oak Wood Slat Baffles + Linear Skylight LED (Terbuka di Stage-1 Cutaway Overview!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 5.08, 38.8]}>
              <boxGeometry args={[44.4, 0.22, 8.6]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
            </mesh>
            {atriumBaffleXs.map((bx, bi) => (
              <mesh key={`abaf-${bi}`} position={[bx, 4.84, 38.8]}>
                <boxGeometry args={[0.14, 0.28, 8.1]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
              </mesh>
            ))}
            {[-15.0, -7.5, 0.0, 7.5, 15.0].map((lx, li) => (
              <mesh key={`aled-${li}`} position={[lx, 4.92, 38.8]}>
                <boxGeometry args={[0.16, 0.05, 7.8]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
          </group>
        )}

        {/* ==================== SAYAP BARAT ATRIUM: PUSAT INFORMASI & TIKET + SELF-KIOSKS ==================== */}
        <group position={[-16.4, 0, 38.4]}>
          {/* Backdrop Kayu Slat Akustik di Dinding Barat Daya */}
          <mesh position={[0, 2.2, -3.55]}>
            <boxGeometry args={[7.4, 4.4, 0.16]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c5f39" roughness={0.55} />
          </mesh>
          {matchBoardTex && (
            <mesh position={[0, 2.75, -3.44]}>
              <planeGeometry args={[5.2, 1.05]} />
              <meshBasicMaterial map={matchBoardTex} />
            </mesh>
          )}
          {/* Meja Konter Panjang PUSAT INFORMASI & TIKET */}
          <mesh position={[0, 0.54, -1.2]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 1.08, 0.92]} />
            <meshStandardMaterial color="#334155" roughness={0.44} metalness={0.18} />
          </mesh>
          <mesh position={[0, 1.11, -1.16]}>
            <boxGeometry args={[6.0, 0.08, 1.06]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.05, -0.72]}>
            <boxGeometry args={[5.6, 0.04, 0.04]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>
          {infoDeskTex && (
            <mesh position={[0, 0.62, -0.72]}>
              <planeGeometry args={[4.4, 0.58]} />
              <meshBasicMaterial map={infoDeskTex} />
            </mesh>
          )}
          {[-1.6, 0, 1.6].map((mx, mi) => (
            <mesh key={`imon-${mi}`} position={[mx, 1.36, -1.3]}>
              <boxGeometry args={[0.56, 0.34, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.36} />
            </mesh>
          ))}
          {/* 2 Bangku Tunggu Kayu Oak + Tanaman Indoor Ficus */}
          {[-1.8, 1.8].map((bx, bi) => (
            <mesh key={`wbnc-${bi}`} position={[bx, 0.26, 2.1]} castShadow receiveShadow>
              <boxGeometry args={[2.1, 0.52, 0.62]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.5} />
            </mesh>
          ))}
          <group position={[-4.2, 0, 1.8]}>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.42, 0.36, 0.76, 14]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <cylinderGeometry args={[0.05, 0.07, 1.1, 8]} />
              <meshStandardMaterial color="#5c4028" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <sphereGeometry args={[0.68, 12, 10]} />
              <meshStandardMaterial color="#2d6a4f" roughness={0.84} />
            </mesh>
          </group>
        </group>

        {/* ==================== SAYAP TIMUR ATRIUM: GARUDA STORE & KOPI ARENA ==================== */}
        <group position={[16.4, 0, 38.4]}>
          {/* Storefront Berbingkai Kayu Oak & Etalase Kaca */}
          <mesh position={[0, 2.2, -3.55]}>
            <boxGeometry args={[7.6, 4.4, 0.18]} />
            <meshStandardMaterial map={oakTex || undefined} color="#7c5230" roughness={0.54} />
          </mesh>
          {storeCafeTex && (
            <mesh position={[0, 3.45, -3.43]}>
              <planeGeometry args={[6.2, 0.72]} />
              <meshBasicMaterial map={storeCafeTex} />
            </mesh>
          )}
          {/* Bar Kopi Arena & Etalase Merchandise */}
          <mesh position={[-0.6, 0.54, -1.55]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 1.08, 0.88]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a47449" roughness={0.48} />
          </mesh>
          <mesh position={[-0.6, 1.11, -1.52]}>
            <boxGeometry args={[5.6, 0.08, 1.0]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
          {/* Mesin Espresso & Display Jersey */}
          <mesh position={[-1.8, 1.34, -1.62]}>
            <boxGeometry args={[0.48, 0.38, 0.36]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
          </mesh>
          {[-0.2, 0.8, 1.8].map((jx, ji) => (
            <mesh key={`jrs-${ji}`} position={[jx, 1.95, -3.3]}>
              <boxGeometry args={[0.62, 0.82, 0.08]} />
              <meshStandardMaterial
                color={ji === 0 ? "#dc2626" : ji === 1 ? "#2563eb" : "#f59e0b"}
                roughness={0.65}
              />
            </mesh>
          ))}
          {/* 2 Bangku Kayu Santai + Tanaman Indoor */}
          {[-1.8, 1.8].map((bx, bi) => (
            <mesh key={`ebnc-${bi}`} position={[bx, 0.26, 2.1]} castShadow receiveShadow>
              <boxGeometry args={[2.1, 0.52, 0.62]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.5} />
            </mesh>
          ))}
          <group position={[4.2, 0, 1.8]}>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.42, 0.36, 0.76, 14]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.25, 0]}>
              <cylinderGeometry args={[0.05, 0.07, 1.1, 8]} />
              <meshStandardMaterial color="#5c4028" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.98, 0]}>
              <sphereGeometry args={[0.68, 12, 10]} />
              <meshStandardMaterial color="#2d6a4f" roughness={0.84} />
            </mesh>
          </group>
        </group>

        {/* ==================== PORTAL MAIN GATE 22.0m + 8 LAJUR QR FLAP-BARRIER SPEED-GATES ==================== */}
        <group position={[0, 0, 35.75]}>
          {/* Bingkai Portal Mall Lebar 22.0m (x = ±10.85, nol penghalang di tengah!) */}
          {[-10.85, 10.85].map((xg, gi) => (
            <mesh key={`mgp-${gi}`} position={[xg, 1.92, -1.05]}>
              <boxGeometry args={[0.36, 3.84, 0.68]} />
              <meshStandardMaterial map={oakTex || undefined} color="#8c5f39" roughness={0.48} />
            </mesh>
          ))}
          <mesh position={[0, 3.72, -1.05]}>
            <boxGeometry args={[22.06, 0.28, 0.72]} />
            <meshStandardMaterial color="#0f172a" metalness={0.58} roughness={0.34} />
          </mesh>
          {checkpointTex && (
            <mesh position={[0, 3.72, -0.67]}>
              <planeGeometry args={[10.4, 0.44]} />
              <meshBasicMaterial map={checkpointTex} />
            </mesh>
          )}
          {/* Papan Arah Gantung Mall Besar: <- LORONG BARAT (GATE D & A) | LORONG TIMUR (GATE C & B) -> */}
          {splitDirTex && (
            <group position={[0, 3.15, 0.85]}>
              <mesh>
                <boxGeometry args={[11.8, 0.88, 0.1]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.34} />
              </mesh>
              <mesh position={[0, 0, 0.056]}>
                <planeGeometry args={[11.5, 0.78]} />
                <meshBasicMaterial map={splitDirTex} />
              </mesh>
              {[-4.6, 4.6].map((rx, ri) => (
                <mesh key={`srod-${ri}`} position={[rx, 0.95, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 1.5, 8]} />
                  <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
                </mesh>
              ))}
            </group>
          )}

          {/* 9 Pedestal Brushed Stainless Membentuk 8 Lajur Aktif QR Flap-Barrier Lebar 2.0m */}
          {turnstilePedestalXs.map((xt, ti) => (
            <group key={`qrf-${ti}`} position={[xt, 0, 0]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <boxGeometry args={[0.26, 1.0, 1.48]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.2} />
              </mesh>
              <mesh position={[0, 1.02, 0]}>
                <boxGeometry args={[0.28, 0.045, 1.52]} />
                <meshStandardMaterial color="#181e28" metalness={0.6} roughness={0.3} />
              </mesh>
              {/* Scanner QR Emerald & Indikator Lajur Terbuka */}
              <mesh position={[0, 1.05, 0.52]}>
                <boxGeometry args={[0.17, 0.022, 0.24]} />
                <meshBasicMaterial color="#10b981" />
              </mesh>
              <mesh position={[0, 0.78, 0.75]}>
                <boxGeometry args={[0.2, 0.055, 0.025]} />
                <meshBasicMaterial color="#34d399" />
              </mesh>
              {ti < 8 && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.0, 0.008, 0.2]}>
                  <planeGeometry args={[1.38, 4.6]} />
                  <meshBasicMaterial color="#10b981" transparent opacity={0.13} depthWrite={false} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      </group>

      {/* ==================== 3. CONTINUOUS UNOBSTRUCTED 5.60m MALL PROMENADE & 100% SEALED INNER WALLS ==================== */}
      <group>
        {/* 3A. Lantai Terrazzo Terang Promenade Selatan (x = -23.9..+23.9, z = +31.0..+34.6) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 32.8]} receiveShadow>
          <planeGeometry args={[47.8, 3.65]} />
          <meshStandardMaterial color="#dfe6ee" roughness={0.32} metalness={0.05} />
        </mesh>
        {/* Pita Pandu Lantai Emerald dari Main Gate Menuju Lorong Barat & Lorong Timur */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 32.65]}>
          <planeGeometry args={[44.0, 0.24]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>

        {/* DINDING DALAM SOLID PROMENADE SELATAN (x = -16.40..+16.40, z = +30.98, y = 0..3.85m -> 0% TEMBUS KE ARENA!) */}
        <mesh position={[0, 1.925, 30.98]} receiveShadow>
          <boxGeometry args={[32.8, 3.85, 0.24]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
        </mesh>
        {/* Aksen Kisi Kayu Oak & Papan Arah Besar di Dinding Dalam Selatan */}
        {[-12.0, -8.0, 8.0, 12.0].map((sx, si) => (
          <mesh key={`swsl-${si}`} position={[sx, 1.92, 31.12]}>
            <boxGeometry args={[1.6, 3.8, 0.06]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
          </mesh>
        ))}
        {splitDirTex && (
          <mesh position={[0, 2.32, 31.13]}>
            <planeGeometry args={[10.8, 1.02]} />
            <meshBasicMaterial map={splitDirTex} />
          </mesh>
        )}
        {/* Plafon Oak Baffle & Lampu Linier Promenade Selatan */}
        <mesh position={[0, 3.76, 32.75]}>
          <boxGeometry args={[46.8, 0.08, 3.4]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.58} />
        </mesh>
        <mesh position={[0, 3.7, 32.75]}>
          <boxGeometry args={[45.2, 0.04, 0.18]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>

        {/* ==================== 3B. PROMENADE BARAT & TIMUR (LEBAR 5.55m BEBAS HALANGAN + DINDING SOLID + FASILITAS MALL) ==================== */}
        {([-1, 1] as Array<-1 | 1>).map((xSign, si) => (
          <group key={`mall-prom-${si}`}>
            {/* Lantai Terrazzo Terang Sepanjang 68.6m (z = -34.25 .. +34.35, |x| = 18.35 .. 23.95 -> NOL KOTAK PENGHALANG!) */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[xSign * 21.15, 0.015, 0.05]}
              receiveShadow
            >
              <planeGeometry args={[5.6, 68.6]} />
              <meshStandardMaterial color="#dfe6ee" roughness={0.32} metalness={0.05} />
            </mesh>
            {/* Lantai Foyer Plaza Gate Utara (|x| = 16.35 .. 18.45, z = -34.25 .. -31.00) */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[xSign * 17.4, 0.015, -32.62]}
              receiveShadow
            >
              <planeGeometry args={[2.1, 3.25]} />
              <meshStandardMaterial color="#dfe6ee" roughness={0.32} metalness={0.05} />
            </mesh>

            {/* Garis Pandu Hijau Menerus 100% Lurus Sepanjang Jalur Jalan Utama (|x| = 21.95) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xSign * 21.95, 0.022, 0.0]}>
              <planeGeometry args={[0.24, 65.4]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>

            {/* Plafon Kayu Acoustic Baffles & Lampu Linier Terang Sepanjang 68m Promenade */}
            <mesh position={[xSign * 21.35, 3.76, 0]}>
              <boxGeometry args={[5.1, 0.07, 68.4]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.58} />
            </mesh>
            {promenadeCeilingLightZs.map((zl, li) => (
              <mesh key={`pcl-${si}-${li}`} position={[xSign * 21.4, 3.7, zl]}>
                <boxGeometry args={[3.6, 0.04, 0.18]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
            <mesh position={[xSign * 21.95, 3.71, 0]}>
              <boxGeometry args={[0.16, 0.04, 66.8]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>

            {/* Kolom Ritme Fasad Luar (|x| = 23.78) */}
            {outerColZs.map((zc, ci) => (
              <mesh key={`ocol-${si}-${ci}`} position={[xSign * 23.78, 1.9, zc]}>
                <boxGeometry args={[0.34, 3.8, 0.42]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
              </mesh>
            ))}

            {/* ==================== DINDING DALAM 100% SOLID LANTAI-KE-PLAFON (ZERO ARENA LEAK + TEMBOK BELAKANG VIP!) ==================== */}
            {/* 1. Dinding Ujung Utara Penutup Plaza Gate A/B (z = -34.28, |x| = 16.35..23.95, y = 0..3.85m) */}
            <mesh position={[xSign * 20.15, 1.925, -34.28]} receiveShadow>
              <boxGeometry args={[7.6, 3.85, 0.24]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
            </mesh>

            {/* 2. Dinding Samping & Belakang Kantong Tangga Gate Utara & Selatan (|z| = 26.85..31.00, y = 0..4.20m) */}
            {([-1, 1] as Array<-1 | 1>).map((zSign, zi) => (
              <group key={`stwall-${si}-${zi}`}>
                {/* Dinding Sisi Dalam Kantong Tangga (|x| = 16.32, |z| = 26.80..31.05) */}
                <mesh position={[xSign * 16.32, 2.1, zSign * 28.92]} receiveShadow>
                  <boxGeometry args={[0.22, 4.2, 4.25]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
                </mesh>
                {/* Dinding Sisi Koridor Pengapit Kantong Tangga (|x| = 19.88, |z| = 25.38..31.00 -> koridor luar tetap lebar 4.0m!) */}
                <mesh position={[xSign * 19.88, 2.1, zSign * 28.19]} receiveShadow>
                  <boxGeometry args={[0.22, 4.2, 5.62]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
                </mesh>
                {/* Dinding Belakang Bawah Tangga (|z| = 26.82, |x| = 16.32..19.88, y = 0..4.20m -> menutup 100% ke arah arena!) */}
                <mesh position={[xSign * 18.1, 2.1, zSign * 26.82]} receiveShadow>
                  <boxGeometry args={[3.56, 4.2, 0.22]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
                </mesh>
                {/* Return Wall dari |x|=19.88 ke Tembok Belakang VIP |x|=20.62 di |z|=25.38 */}
                <mesh position={[xSign * 20.25, 2.1, zSign * 25.38]} receiveShadow>
                  <boxGeometry args={[0.96, 4.2, 0.24]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
                </mesh>

                {/* 3. TEMBOK BELAKANG SOLID PENUH 4 CORNER VIP ROOM (|x| = 20.62, |z| = 21.00..25.50, y = 0.00..4.20m!) */}
                <mesh position={[xSign * 20.62, 2.1, zSign * 23.25]} receiveShadow>
                  <boxGeometry args={[0.2, 4.2, 4.5]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.72} />
                </mesh>
                {/* Aksen Kisi Kayu Oak di Sisi Koridor Tembok Belakang VIP */}
                {[-1.5, -0.75, 0, 0.75, 1.5].map((vz, vi) => (
                  <mesh
                    key={`vipbk-sl-${vi}`}
                    position={[xSign * 20.75, 1.92, zSign * 23.25 + vz]}
                  >
                    <boxGeometry args={[0.05, 3.7, 0.28]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
                  </mesh>
                ))}

                {/* Return Wall Pelebaran Promenade dari |x|=20.62 ke |x|=18.35 di |z|=21.00 */}
                <mesh position={[xSign * 19.48, 1.925, zSign * 21.0]} receiveShadow>
                  <boxGeometry args={[2.48, 3.85, 0.24]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
                </mesh>
              </group>
            ))}

            {/* 4. DINDING DALAM UTAMA BENTANG TENGAH 42m (|x| = 18.35, z = -21.00..+21.00, y = 0..3.85m)
                   Terbagi rapi mengelilingi Ceruk F&B (z = +7..+13) & Ceruk Toilet/Mushola (z = -12..-7) */}
            {[
              { zc: -16.5, len: 9.0 },
              { zc: 0.0, len: 14.0 },
              { zc: 17.0, len: 8.0 },
            ].map((wseg, wi) => (
              <mesh
                key={`mwall-${si}-${wi}`}
                position={[xSign * 18.35, 1.925, wseg.zc]}
                receiveShadow
              >
                <boxGeometry args={[0.24, 3.85, wseg.len]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.74} />
              </mesh>
            ))}
            {/* Header Dinding di Atas Ceruk F&B & Ceruk Toilet/Mushola (y = 2.55..3.85m) + Dinding Belakang Ceruk (|x| = 17.32) */}
            <mesh position={[xSign * 18.35, 3.2, 10.0]}>
              <boxGeometry args={[0.24, 1.3, 6.0]} />
              <meshStandardMaterial map={oakTex || undefined} color="#8c5f39" roughness={0.54} />
            </mesh>
            <mesh position={[xSign * 17.32, 1.4, 10.0]}>
              <boxGeometry args={[0.2, 2.8, 6.2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.65} />
            </mesh>
            <mesh position={[xSign * 17.85, 2.58, 10.0]}>
              <boxGeometry args={[1.1, 0.12, 6.0]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.5} />
            </mesh>
            {[7.0, 13.0].map((zw, zwi) => (
              <mesh key={`fnb-sw-${zwi}`} position={[xSign * 17.85, 1.35, zw]}>
                <boxGeometry args={[1.1, 2.7, 0.16]} />
                <meshStandardMaterial map={oakTex || undefined} color="#8c5f39" roughness={0.54} />
              </mesh>
            ))}

            {/* Counter F&B Recessed: GARUDA SNACK & COFFEE (z = +7.2..+12.8) */}
            <group position={[xSign * 18.22, 0, 10.0]}>
              <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.62, 1.04, 5.6]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a47449" roughness={0.5} />
              </mesh>
              <mesh position={[0, 1.07, 0]}>
                <boxGeometry args={[0.74, 0.07, 5.72]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} />
              </mesh>
              <mesh position={[-xSign * 0.22, 1.28, -1.4]}>
                <boxGeometry args={[0.38, 0.36, 0.48]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
              </mesh>
              {snackCoffeeTex && (
                <mesh
                  position={[xSign * 0.28, 3.05, 0]}
                  rotation={[0, xSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[4.8, 0.64]} />
                  <meshBasicMaterial map={snackCoffeeTex} />
                </mesh>
              )}
            </group>

            {/* Ceruk Recessed: TOILET PRIA · WANITA & MUSHOLA (z = -12.0..-7.0, tertutup Baffle Wall Privasi -> 0% tembus!) */}
            <group position={[xSign * 18.35, 0, -9.5]}>
              <mesh position={[0, 3.2, 0]}>
                <boxGeometry args={[0.24, 1.3, 5.0]} />
                <meshStandardMaterial color="#1e293b" roughness={0.48} />
              </mesh>
              <mesh position={[-xSign * 1.02, 1.4, 0]}>
                <boxGeometry args={[0.2, 2.8, 5.2]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
              </mesh>
              <mesh position={[-xSign * 0.52, 1.28, 0]}>
                <boxGeometry args={[0.16, 2.56, 2.6]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.68} />
              </mesh>
              <mesh position={[-xSign * 0.52, 2.58, 0]}>
                <boxGeometry args={[1.1, 0.12, 5.0]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
              </mesh>
              {[-2.45, 2.45].map((zp, pi) => (
                <mesh key={`tmp-${pi}`} position={[0, 1.28, zp]}>
                  <boxGeometry args={[0.28, 2.56, 0.22]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.45} />
                </mesh>
              ))}
              {toiletMusholaTex && (
                <mesh
                  position={[xSign * 0.15, 3.02, 0]}
                  rotation={[0, xSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[4.5, 0.56]} />
                  <meshBasicMaterial map={toiletMusholaTex} />
                </mesh>
              )}
            </group>

            {/* Panel Slat Kayu Oak, 3 Bangku Tunggu Kayu + Planter Hijau, & Totem Digital Gate di Promenade */}
            {[-18.0, -3.2, 3.2, 18.0].map((zs, sli) => (
              <mesh key={`pslat-${si}-${sli}`} position={[xSign * 18.5, 1.92, zs]}>
                <boxGeometry args={[0.06, 3.75, 1.8]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
              </mesh>
            ))}
            {[-3.2, 3.2].map((zb, bi) => (
              <group key={`pbnc-${si}-${bi}`} position={[xSign * 18.88, 0, zb]}>
                <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.68, 0.5, 2.4]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.5} />
                </mesh>
                <mesh position={[0, 0.34, bi === 0 ? -1.65 : 1.65]}>
                  <boxGeometry args={[0.66, 0.68, 0.66]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.86, bi === 0 ? -1.65 : 1.65]}>
                  <sphereGeometry args={[0.42, 10, 8]} />
                  <meshStandardMaterial color="#2d6a4f" roughness={0.85} />
                </mesh>
              </group>
            ))}

            {/* 2 Totem Arah Digital Bercahaya di Sepanjang Promenade */}
            {totemTextures && (
              <>
                <mesh
                  position={[xSign * 18.52, 2.15, -16.5]}
                  rotation={[0, xSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[3.8, 0.5]} />
                  <meshBasicMaterial map={xSign > 0 ? totemTextures.gateB : totemTextures.gateA} />
                </mesh>
                <mesh
                  position={[xSign * 18.52, 2.15, 17.0]}
                  rotation={[0, xSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[3.8, 0.5]} />
                  <meshBasicMaterial map={xSign > 0 ? totemTextures.gateC : totemTextures.gateD} />
                </mesh>
              </>
            )}
          </group>
        ))}

        {/* Proximity Dynamic Lights Khusus Atrium & Promenade (Maks 3 PointLight -> 60 FPS mulus!) */}
        {lightsActive && (
          <>
            <pointLight position={[0, 4.3, 39.0]} intensity={42} distance={28} color="#fffbeb" />
            <pointLight position={[-21.2, 3.3, 0.0]} intensity={32} distance={32} color="#fffbeb" />
            <pointLight position={[21.2, 3.3, 0.0]} intensity={32} distance={32} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
