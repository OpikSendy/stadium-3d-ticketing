"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { createBrushedHeaderTexture, createSignTexture } from "./ArenaTextures";

/**
 * V9-5: SOUTH MAIN ENTRANCE PAVILION, TICKETING LOBBY (6× E-TICKET QR SPEED-GATES)
 * & U-SHAPE UNDER-STAND PERIMETER CORRIDORS (y = 0.00m .. +3.75m)
 * Menghubungkan 100% fisik dari luar stadion -> Paviliun Lobby Selatan -> 6 QR Turnstiles ->
 * tembus Portal 12m (z = +34.6) -> Lorong Bawah Tribun Selatan, Barat & Timur -> 4 Kaki Tangga Gate 32°!
 */
export function ArenaLobbyAndUnderStandMesh({
  isCutawayOverview = false,
  lightsActive = false,
}: {
  isCutawayOverview?: boolean;
  lightsActive?: boolean;
}) {
  const entranceHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("GARUDA ARENA · MAIN ENTRANCE & TICKET LOBBY")
        : null,
    [],
  );
  const checkpointTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TICKET CHECKPOINT  ·  SCAN E-TICKET QR CODE", {
            width: 1280,
            height: 112,
            bg: "#09111f",
            fg: "#f8fafc",
            fontSize: 46,
            border: "#10b981",
          })
        : null,
    [],
  );
  const splitDirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("← GATE D & GATE A (BARAT)   |   GATE C & GATE B (TIMUR) →", {
            width: 1536,
            height: 160,
            bg: "#09111f",
            fg: "#6ee7b7",
            fontSize: 44,
            border: "#10b981",
          })
        : null,
    [],
  );
  const deskTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TICKETING & INFO DESK", {
            width: 768,
            height: 112,
            bg: "#0f172a",
            fg: "#fde68a",
            fontSize: 48,
            border: "#f59e0b",
          })
        : null,
    [],
  );
  const cafeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("ARENA CAFÉ & MERCH", {
            width: 768,
            height: 112,
            bg: "#0f172a",
            fg: "#38bdf8",
            fontSize: 48,
            border: "#0284c7",
          })
        : null,
    [],
  );
  const matchBoardTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("FINAL PFL · BTS vs BSP · KICK-OFF 19:30", {
            width: 1024,
            height: 220,
            bg: "#09111f",
            fg: "#f8fafc",
            fontSize: 44,
            border: "#10b981",
          })
        : null,
    [],
  );
  const sponsorTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDAFUTSAL · PRO LEAGUE", {
            width: 900,
            height: 280,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 48,
            border: "#38bdf8",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      entranceHeaderTex?.dispose();
      checkpointTex?.dispose();
      splitDirTex?.dispose();
      deskTex?.dispose();
      cafeTex?.dispose();
      matchBoardTex?.dispose();
      sponsorTex?.dispose();
    };
  }, [
    entranceHeaderTex,
    checkpointTex,
    splitDirTex,
    deskTex,
    cafeTex,
    matchBoardTex,
    sponsorTex,
  ]);

  const ewColZs = [-24, -18, -12, -6, 0, 6, 12, 18, 24];
  const southColXs = [-18, -12, -6, 6, 12, 18];

  return (
    <group>
      {/* ==================== 1. SOUTH MAIN ENTRANCE PAVILION & TICKETING LOBBY (z = +34.6 .. +40.8, y = 0..4.25m) ==================== */}
      <group>
        {/* Lantai Terrazzo Terang Lobby + Plaza Sambut Eksterior */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 37.8]} receiveShadow>
          <planeGeometry args={[28.4, 7.2]} />
          <meshStandardMaterial color="#d2d9e2" roughness={0.36} metalness={0.08} />
        </mesh>
        {/* 4 Jalur Pandu Hijau Zamrud Menembus 6 QR Turnstiles Langsung ke Lorong Bawah Tribun! */}
        {[-3.2, -1.6, 1.6, 3.2].map((xl, i) => (
          <mesh key={`llane-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[xl, 0.022, 36.2]}>
            <planeGeometry args={[0.92, 6.2]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.18} depthWrite={false} />
          </mesh>
        ))}

        {/* Dinding Samping Kaca Paviliun Lobby (x = ±14.0) & Fasad Depan Selatan (z = +40.6, Pintu Masuk 10m Terbuka!) */}
        {[-14.0, 14.0].map((xs, i) => (
          <group key={`lpav-s-${i}`} position={[xs, 2.08, 37.6]}>
            <mesh>
              <boxGeometry args={[0.14, 4.16, 6.0]} />
              <meshStandardMaterial
                color="#bae6fd"
                transparent
                opacity={0.22}
                roughness={0.08}
                metalness={0.25}
                depthWrite={false}
              />
            </mesh>
            {[-2.9, 0, 2.9].map((zm, mi) => (
              <mesh key={`lpm-${mi}`} position={[0, 0, zm]}>
                <boxGeometry args={[0.2, 4.2, 0.18]} />
                <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.3} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Fasad Kaca Depan Paviliun Kiri & Kanan (x = -14..-5 dan +5..+14, menyisakan Pintu Masuk Utama 10m TERBUKA!) */}
        {[-9.5, 9.5].map((xf, i) => (
          <mesh key={`lpav-f-${i}`} position={[xf, 2.08, 40.6]}>
            <boxGeometry args={[9.0, 4.16, 0.14]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.22}
              roughness={0.08}
              metalness={0.25}
              depthWrite={false}
            />
          </mesh>
        ))}
        {/* Pintu Kaca Otomatis Terbuka di Mulut Pintu Masuk Utama Selatan (x = ±5.0, z = +40.6) */}
        {[-5.0, 5.0].map((xp, i) => (
          <mesh key={`lfr-${i}`} position={[xp, 2.08, 40.6]}>
            <boxGeometry args={[0.24, 4.2, 0.24]} />
            <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.28} />
          </mesh>
        ))}

        {/* Kanopi Arsitektural & Plafon Paviliun Lobby (Plafon terbuka saat Cutaway Overview agar 6 QR Turnstiles terlihat!) */}
        <mesh position={[0, 4.22, 40.75]} castShadow>
          <boxGeometry args={[28.6, 0.36, 1.35]} />
          <meshStandardMaterial color="#181e28" metalness={0.55} roughness={0.34} />
        </mesh>
        <mesh position={[0, 4.02, 41.36]}>
          <boxGeometry args={[27.8, 0.05, 0.05]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        {entranceHeaderTex && (
          <mesh position={[0, 4.22, 41.45]}>
            <planeGeometry args={[11.2, 0.34]} />
            <meshStandardMaterial map={entranceHeaderTex} metalness={0.52} roughness={0.28} />
          </mesh>
        )}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 4.22, 37.6]}>
              <boxGeometry args={[28.4, 0.22, 6.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
            </mesh>
            {[35.6, 37.2, 38.8, 40.0].map((zl, li) => (
              <mesh key={`lcl-${li}`} position={[0, 4.08, zl]}>
                <boxGeometry args={[22.0, 0.04, 0.14]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
          </group>
        )}

        {/* ==================== 6× ILLUMINATED E-TICKET QR SPEED-GATE TURNSTILES + GANTRY CHECKPOINT ==================== */}
        <group position={[0, 0, 35.65]}>
          {/* Gantry Matte-Black "TICKET CHECKPOINT · SCAN E-TICKET QR CODE" */}
          {[-5.6, 5.6].map((xg, i) => (
            <mesh key={`gc-${i}`} position={[xg, 1.72, 0]}>
              <boxGeometry args={[0.24, 3.44, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.68} roughness={0.3} />
            </mesh>
          ))}
          <mesh position={[0, 3.26, 0]}>
            <boxGeometry args={[11.44, 0.54, 0.3]} />
            <meshStandardMaterial color="#0f172a" metalness={0.68} roughness={0.3} />
          </mesh>
          {checkpointTex && (
            <mesh position={[0, 3.26, 0.165]}>
              <planeGeometry args={[8.4, 0.44]} />
              <meshBasicMaterial map={checkpointTex} />
            </mesh>
          )}
          {/* 7 Pedestal Stainless membentuk 6 Lorong QR Speed-Gate Aktif */}
          {[-4.8, -3.2, -1.6, 0.0, 1.6, 3.2, 4.8].map((xt, ti) => (
            <group key={`qrg-${ti}`} position={[xt, 0, 0]}>
              <mesh position={[0, 0.51, 0]}>
                <boxGeometry args={[0.28, 1.02, 1.52]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
              </mesh>
              <mesh position={[0, 1.04, 0]}>
                <boxGeometry args={[0.3, 0.05, 1.56]} />
                <meshStandardMaterial color="#181c24" metalness={0.6} roughness={0.32} />
              </mesh>
              {/* Pemindai QR Emerald Menyala */}
              <mesh position={[0, 1.07, 0.54]}>
                <boxGeometry args={[0.18, 0.025, 0.24]} />
                <meshBasicMaterial color="#10b981" />
              </mesh>
              <mesh position={[0, 0.82, 0.77]}>
                <boxGeometry args={[0.22, 0.06, 0.03]} />
                <meshBasicMaterial color="#34d399" />
              </mesh>
              {ti < 6 && (
                <>
                  <mesh position={[0.42, 0.62, 0]}>
                    <boxGeometry args={[0.52, 0.7, 0.03]} />
                    <meshStandardMaterial
                      color="#38bdf8"
                      transparent
                      opacity={0.32}
                      roughness={0.06}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh position={[1.18, 0.62, 0]}>
                    <boxGeometry args={[0.52, 0.7, 0.03]} />
                    <meshStandardMaterial
                      color="#38bdf8"
                      transparent
                      opacity={0.32}
                      roughness={0.06}
                      depthWrite={false}
                    />
                  </mesh>
                </>
              )}
            </group>
          ))}
        </group>

        {/* Sayap Kiri Lobby: Ticketing & Info Reception Desk (Oak + White Marble + Dual Monitors) */}
        <group position={[-9.6, 0, 37.8]} rotation={[0, 0.28, 0]}>
          <mesh position={[0, 0.52, 0]}>
            <boxGeometry args={[3.8, 1.04, 0.85]} />
            <meshStandardMaterial color="#b48352" roughness={0.52} />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <boxGeometry args={[4.0, 0.08, 0.96]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.22} />
          </mesh>
          {deskTex && (
            <mesh position={[0, 0.62, 0.44]}>
              <planeGeometry args={[3.2, 0.46]} />
              <meshBasicMaterial map={deskTex} />
            </mesh>
          )}
          {[-0.85, 0.85].map((mx, mi) => (
            <mesh key={`dmon-${mi}`} position={[mx, 1.32, -0.1]}>
              <boxGeometry args={[0.52, 0.32, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.4} />
            </mesh>
          ))}
        </group>

        {/* Sayap Kanan Lobby: Arena Café & Official Merch Counter + Layar Jadwal Pertandingan */}
        <group position={[9.6, 0, 37.8]} rotation={[0, -0.28, 0]}>
          <mesh position={[0, 0.52, 0]}>
            <boxGeometry args={[3.8, 1.04, 0.85]} />
            <meshStandardMaterial color="#1e293b" roughness={0.48} />
          </mesh>
          <mesh position={[0, 1.08, 0]}>
            <boxGeometry args={[4.0, 0.08, 0.96]} />
            <meshStandardMaterial color="#d4a373" roughness={0.36} />
          </mesh>
          {cafeTex && (
            <mesh position={[0, 0.62, 0.44]}>
              <planeGeometry args={[3.2, 0.46]} />
              <meshBasicMaterial map={cafeTex} />
            </mesh>
          )}
        </group>
        {matchBoardTex && (
          <mesh position={[9.5, 2.45, 34.96]}>
            <planeGeometry args={[4.2, 1.25]} />
            <meshBasicMaterial map={matchBoardTex} />
          </mesh>
        )}
      </group>

      {/* ==================== 2. U-SHAPE UNDER-STAND PERIMETER CORRIDORS (y = 0.00m .. +3.75m!) ==================== */}
      <group>
        {/* Lantai Lorong Bawah Tribun Selatan (x: -23.8..+23.8, z: +30.85..+34.5) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 32.65]} receiveShadow>
          <planeGeometry args={[47.6, 3.7]} />
          <meshStandardMaterial color="#2e3746" roughness={0.5} />
        </mesh>
        {/* Garis Pandu Hijau Utama Selatan (Membagi Pengunjung ke GATE D Barat & GATE C Timur!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 32.55]}>
          <planeGeometry args={[42.4, 0.18]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        {/* Papan Arah Raksasa di Dinding Dalam Lorong Selatan (Tampak Langsung saat Melewati 6 QR Turnstiles!) */}
        {splitDirTex && (
          <mesh position={[0, 2.48, 30.92]}>
            <planeGeometry args={[9.2, 0.98]} />
            <meshBasicMaterial map={splitDirTex} />
          </mesh>
        )}
        {/* Lampu Linier Plafon & Kolom Struktur Lorong Selatan */}
        <mesh position={[0, 3.7, 32.6]}>
          <boxGeometry args={[44.0, 0.05, 0.16]} />
          <meshBasicMaterial color="#fffbeb" />
        </mesh>
        {southColXs.map((xc, ci) => (
          <mesh key={`scol-${ci}`} position={[xc, 1.88, 31.02]}>
            <boxGeometry args={[0.38, 3.74, 0.36]} />
            <meshStandardMaterial color="#64748b" roughness={0.82} />
          </mesh>
        ))}

        {/* Lorong Bawah Tribun BARAT (x = -22.2) & TIMUR (x = +22.2), z = -30.2 .. +30.8 */}
        {[-1, 1].map((xSign, si) => (
          <group key={`ewuc-${si}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xSign * 22.2, 0.015, 0.3]} receiveShadow>
              <planeGeometry args={[3.45, 61.2]} />
              <meshStandardMaterial color="#2e3746" roughness={0.5} />
            </mesh>
            {/* Garis Pandu Hijau Sepanjang Lorong Menuju Kaki Tangga GATE A/B & GATE C/D */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xSign * 22.2, 0.022, 0.3]}>
              <planeGeometry args={[0.18, 60.4]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            {/* Lampu Linier Plafon Bawah Plat Raker Tribun (+3.70m) */}
            <mesh position={[xSign * 22.2, 3.7, 0.3]}>
              <boxGeometry args={[0.16, 0.05, 59.5]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
            {/* Kolom Struktur Beton Sisi Dalam Lorong (|x| = 20.62) */}
            {ewColZs.map((zc, ci) => (
              <mesh key={`ewcol-${si}-${ci}`} position={[xSign * 20.62, 1.88, zc]}>
                <boxGeometry args={[0.36, 3.74, 0.38]} />
                <meshStandardMaterial color="#64748b" roughness={0.82} />
              </mesh>
            ))}
            {/* 4 Lightbox Sponsor Bercahaya Rapi di Antara Kolom Struktur (z = -15, -3, +9, +21 -> NOL TABRAKAN KOLOM!) */}
            {sponsorTex &&
              [-15, -3, 9, 21].map((zl, li) => (
                <mesh
                  key={`splb-${si}-${li}`}
                  position={[xSign * 20.52, 1.92, zl]}
                  rotation={[0, xSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
                >
                  <planeGeometry args={[3.2, 1.1]} />
                  <meshBasicMaterial map={sponsorTex} />
                </mesh>
              ))}
          </group>
        ))}

        {/* Proximity Dynamic Lights Khusus Main Lobby & Under-Stand Corridors (Maks 3 PointLight -> 60 FPS!) */}
        {lightsActive && (
          <>
            <pointLight position={[0, 3.4, 37.2]} intensity={36} distance={22} color="#fffbeb" />
            <pointLight position={[0, 3.2, 32.5]} intensity={32} distance={22} color="#d1fae5" />
            <pointLight position={[22.2, 3.2, 18.0]} intensity={30} distance={26} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
