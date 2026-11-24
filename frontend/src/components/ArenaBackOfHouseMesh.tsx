"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createConcretePbrSet,
  createJerseyTexture,
  createSlateTileTexture,
  createTacticalBoardTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";

/**
 * 1 Unit Kubikel Loker Full-Height (Home: Warm Oak | Away: Dark Walnut + Matte Charcoal Cabinet).
 * Dilengkapi 3D Sculpted Jersey Hanger, warm recessed niche LED, bangku kulit arang & laci sepatu.
 */
function ProTeamLockerBay({
  position,
  rotationY = 0,
  woodTex,
  woodTint,
  cabinetColor,
  jerseyTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  woodTex: THREE.CanvasTexture | null;
  woodTint: string;
  cabinetColor: string;
  jerseyTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Panel Belakang & Dinding Pembatas Kayu Full-Height (y = 0..3.52m persis Mockup!) */}
      <mesh position={[0, 1.76, -0.34]}>
        <boxGeometry args={[0.96, 3.52, 0.05]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[-0.47, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
      <mesh position={[0.47, 1.76, 0]}>
        <boxGeometry args={[0.05, 3.52, 0.72]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>

      {/* Kabinet Pintu Atas Tertutup Rapi (y = 2.46..3.52m — Persis Mockup Split Suite!) */}
      <mesh position={[0, 2.98, 0.02]}>
        <boxGeometry args={[0.9, 1.04, 0.66]} />
        <meshStandardMaterial map={woodTex || undefined} color={cabinetColor} roughness={0.56} />
      </mesh>
      {/* Kompartemen Tas Terbuka (y = 2.04..2.44m) */}
      <mesh position={[0, 2.44, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>
      <mesh position={[0, 2.04, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.58} />
      </mesh>

      {/* Strip Warm Under-Cabinet Recessed LED */}
      <mesh position={[0, 2.0, 0.16]}>
        <boxGeometry args={[0.84, 0.026, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Batang Gantungan + 3D Hanger Bahu + Jersey Tim Bervolume */}
      <mesh position={[0, 1.88, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.88, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.26} />
      </mesh>
      {/* Gantungan Baju 3D */}
      <mesh position={[0, 1.81, -0.05]}>
        <boxGeometry args={[0.42, 0.022, 0.028]} />
        <meshStandardMaterial color="#1f2937" roughness={0.5} />
      </mesh>
      {jerseyTex && (
        <group position={[0, 1.44, -0.05]}>
          {/* Volume tipis kain jersey agar tidak tampak kertas 2D dari samping */}
          <mesh position={[0, 0, -0.014]}>
            <boxGeometry args={[0.52, 0.74, 0.024]} />
            <meshStandardMaterial color="#1e293b" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.004]}>
            <planeGeometry args={[0.66, 0.82]} />
            <meshStandardMaterial
              map={jerseyTex}
              transparent
              alphaTest={0.12}
              roughness={0.76}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Bantalan Dudukan Kulit Arang Jahit Tebal + Rak Sepatu Bawah */}
      <mesh position={[0, 0.48, 0.06]}>
        <boxGeometry args={[0.88, 0.11, 0.58]} />
        <meshStandardMaterial color="#232730" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.41, 0]}>
        <boxGeometry args={[0.92, 0.05, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.92, 0.06, 0.68]} />
        <meshStandardMaterial map={woodTex || undefined} color={woodTint} roughness={0.62} />
      </mesh>
    </group>
  );
}

/**
 * Kursi Briefing Taktik Melengkung Ergonomis (Persis Mockup Split Suite: slim tapered legs + curved backrest shell!).
 */
function CurvedBriefingChair({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Dudukan Berkontur Tipis */}
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[0.52, 0.06, 0.48]} />
        <meshStandardMaterial color="#1f232b" roughness={0.44} />
      </mesh>
      {/* Sandaran Punggung Melengkung Modern */}
      <mesh position={[0, 0.74, 0.21]} rotation={[-0.14, 0, 0]}>
        <boxGeometry args={[0.5, 0.36, 0.06]} />
        <meshStandardMaterial color="#181b22" roughness={0.42} />
      </mesh>
      {/* Sandaran Lengan Ramping */}
      {[-0.27, 0.27].map((xa, i) => (
        <group key={i}>
          <mesh position={[xa, 0.64, 0.03]}>
            <boxGeometry args={[0.045, 0.04, 0.42]} />
            <meshStandardMaterial color="#181b22" roughness={0.45} />
          </mesh>
          <mesh position={[xa, 0.54, 0.2]}>
            <cylinderGeometry args={[0.015, 0.015, 0.2, 6]} />
            <meshStandardMaterial color="#111827" metalness={0.65} roughness={0.32} />
          </mesh>
        </group>
      ))}
      {/* 4 Kaki Ramping Miring Baja Hitam Matte */}
      {[
        [-0.22, -0.19],
        [0.22, -0.19],
        [-0.22, 0.19],
        [0.22, 0.19],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.22, lz]}>
          <cylinderGeometry args={[0.014, 0.011, 0.44, 6]} />
          <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 1 Suite Tim Pro Lengkap & Tersambung Fisik (Home BTS di Barat x < 0 | Away BSP di Timur x > 0):
 * - Locker & Tactical Meeting Room (z: -52.20..-44.20) tersambung lewat Portal Terbuka ke Mix Zone (x = ±6.40)
 * - Pintu Kaca Geser Terbuka (2.50m x 2.68m di z = -52.20) langsung memperlihatkan & menghubungkan ke:
 * - Recovery Spa: Backlit Double Vanity, 2 Walk-In Slate Rain Showers, Cold Plunge Tub & Glowing Nordic Cedar Sauna!
 */
function ProTeamSuiteWing({
  side,
  concretePbr,
  slateTex,
  woodTex,
  cedarTex,
  tacticalTex,
  jerseyTextures,
  isCutawayOverview,
  lightsActive,
}: {
  side: "home" | "away";
  concretePbr: { map: THREE.CanvasTexture; roughnessMap?: THREE.CanvasTexture } | null;
  slateTex: THREE.CanvasTexture | null;
  woodTex: THREE.CanvasTexture | null;
  cedarTex: THREE.CanvasTexture | null;
  tacticalTex: THREE.CanvasTexture | null;
  jerseyTextures: THREE.CanvasTexture[];
  isCutawayOverview: boolean;
  lightsActive: boolean;
}) {
  const s = side === "home" ? -1 : 1; // -1 = Barat (Home BTS), +1 = Timur (Away BSP)
  const isHome = side === "home";

  // Rentang X: ±6.40 .. ±23.80 (lebar 17.40m, pusat X = s * 15.10)
  const cx = s * 15.1;
  const xOuter = s * 23.8;
  const xLockerWall = s * 23.38;

  // Warna identitas tim (Home: Warm Oak + Crimson | Away: Dark Walnut + Matte Charcoal + Cobalt)
  const woodTint = isHome ? "#d4aa78" : "#6b4c39";
  const cabinetColor = isHome ? "#c69964" : "#262b33";

  // Koordinat Pintu Kaca Geser Terbuka antara Locker (z: -52.2..-44.2) & Spa/Sauna (z: -60.2..-52.2)
  // Pintu lebar 2.50m berpusat di x = s * 19.25 (Home: -20.50..-18.00 | Away: +18.00..+20.50)
  // -> Tepat di sisi kiri-tengah dinding belakang Home & kanan-tengah dinding belakang Away (1:1 Mockup!)
  const doorCenterX = s * 19.25;
  const lockerWallRotY = isHome ? Math.PI / 2 : -Math.PI / 2;

  return (
    <group>
      {/* ==================== A. LOCKER & TACTICAL MEETING ROOM (z: -52.20 .. -44.20) ==================== */}
      <group>
        {/* Lantai Terang Batu Semen Halus / Slate Modern (Persis Mockup Split Suite!) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.014, -48.2]} receiveShadow>
          <planeGeometry args={[17.4, 8.0]} />
          <meshStandardMaterial
            color={isHome ? "#c9c4bc" : "#b8bcc2"}
            roughness={0.58}
            metalness={0.05}
          />
        </mesh>

        {/* Plafon Plaster Hangat + Cove LED Keliling (Terbuka otomatis saat Cutaway Overview!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[cx, 3.6, -48.2]}>
              <boxGeometry args={[17.6, 0.14, 8.2]} />
              <meshStandardMaterial color="#e8e2d9" roughness={0.78} />
            </mesh>
            <mesh position={[cx, 3.5, -52.04]}>
              <boxGeometry args={[16.8, 0.06, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <mesh position={[cx, 3.5, -44.36]}>
              <boxGeometry args={[16.8, 0.06, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {/* Dinding Luar Barat/Timur (x = ±23.80) & Dinding Selatan Locker (z = -44.20) */}
        <mesh position={[xOuter, 1.82, -48.2]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 8.2]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        <mesh position={[cx, 1.82, -44.2]} receiveShadow>
          <boxGeometry args={[17.4, 3.64, 0.28]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>

        {/* Dinding Beton Pemisah Utara (z = -52.20) dengan BUKAAN PINTU KACA GESER NYATA (x = ±18.00..±20.50!) */}
        {/* Segmen luar (antara ±23.80 dan ±20.50 -> lebar 3.30m, center ±22.15) */}
        <mesh position={[s * 22.15, 1.82, -52.2]} receiveShadow>
          <boxGeometry args={[3.3, 3.64, 0.26]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Segmen dalam lebar (antara ±18.00 dan ±6.40 -> lebar 11.60m, center ±12.20) -> Lokasi Layar Taktik 75"! */}
        <mesh position={[s * 12.2, 1.82, -52.2]} receiveShadow>
          <boxGeometry args={[11.6, 3.64, 0.26]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Header beton di atas bukaan pintu kaca (y = 2.68..3.64) */}
        <mesh position={[doorCenterX, 3.16, -52.2]}>
          <boxGeometry args={[2.5, 0.96, 0.26]} />
          <meshStandardMaterial color="#b7afa3" map={concretePbr?.map} roughness={0.86} />
        </mesh>
        {/* Kusen & Daun Pintu Kaca Geser Terbuka Setengah (Persis Mockup Split Suite!) */}
        <mesh position={[doorCenterX, 2.66, -52.2]}>
          <boxGeometry args={[2.54, 0.06, 0.14]} />
          <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Panel Kaca Geser di sisi dalam bukaan (1.25m kaca + 1.25m ruang jalan bebas terbuka!) */}
        <mesh position={[doorCenterX - s * 0.62, 1.33, -52.16]}>
          <boxGeometry args={[1.22, 2.64, 0.035]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.18}
            roughness={0.05}
            metalness={0.22}
            depthWrite={false}
          />
        </mesh>
        {/* Gagang Vertikal Hitam Matte Pintu Geser */}
        <mesh position={[doorCenterX - s * 0.12, 1.15, -52.1]}>
          <cylinderGeometry args={[0.016, 0.016, 0.56, 8]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* 7 Kubikel Loker Full-Height di Dinding Luar (z: -45.2 .. -51.2) */}
        {[-45.4, -46.38, -47.36, -48.34, -49.32, -50.3, -51.28].map((zl, idx) => (
          <ProTeamLockerBay
            key={`lkr-${side}-${idx}`}
            position={[xLockerWall, 0, zl]}
            rotationY={lockerWallRotY}
            woodTex={woodTex}
            woodTint={woodTint}
            cabinetColor={cabinetColor}
            jerseyTex={jerseyTextures[idx % jerseyTextures.length] || null}
          />
        ))}
        {/* 4 Kubikel Loker Tambahan di Dinding Selatan menghadap Utara (tampak indah dari Mix Zone!) */}
        {[s * 10.6, s * 11.58, s * 12.56, s * 13.54].map((xl, idx) => (
          <ProTeamLockerBay
            key={`lkr-s-${side}-${idx}`}
            position={[xl, 0, -44.62]}
            rotationY={Math.PI}
            woodTex={woodTex}
            woodTint={woodTint}
            cabinetColor={cabinetColor}
            jerseyTex={jerseyTextures[(idx + 3) % jerseyTextures.length] || null}
          />
        ))}

        {/* Layar Taktik Futsal 75" Kontras Tinggi (Menghadap +Z di Dinding Beton Belakang z = -52.04) */}
        <group position={[s * 14.5, 1.82, -52.04]}>
          <mesh>
            <boxGeometry args={[3.4, 1.92, 0.08]} />
            <meshStandardMaterial color="#0f172a" metalness={0.45} roughness={0.35} />
          </mesh>
          {tacticalTex && (
            <mesh position={[0, 0, 0.046]}>
              <planeGeometry args={[3.24, 1.78]} />
              <meshBasicMaterial map={tacticalTex} />
            </mesh>
          )}
        </group>

        {/* 6 Kursi Briefing Ergonomis Melengkung Menghadap Layar Taktik (2 Baris x 3 Kursi) */}
        <group position={[s * 14.5, 0, -48.4]}>
          {[-1.02, 0, 1.02].map((xc, i) => (
            <CurvedBriefingChair key={`r1-${i}`} position={[xc, 0, -0.75]} />
          ))}
          {[-1.02, 0, 1.02].map((xc, i) => (
            <CurvedBriefingChair key={`r2-${i}`} position={[xc, 0, 0.55]} />
          ))}
        </group>
      </group>

      {/* ==================== B. RECOVERY SPA, RAIN SHOWER, COLD PLUNGE & NORDIC CEDAR SAUNA (z: -60.20..-52.20) ==================== */}
      <group>
        {/* Lantai Ubin Batu Slate Gelap + Floor Drain Stainless */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.014, -56.2]} receiveShadow>
          <planeGeometry args={[17.4, 8.0]} />
          <meshStandardMaterial map={slateTex || undefined} color="#4d5561" roughness={0.56} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[doorCenterX, 0.02, -55.2]}>
          <planeGeometry args={[0.26, 0.26]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.25} />
        </mesh>

        {/* Plafon Spa (Terbuka otomatis saat Cutaway Overview!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[cx, 3.6, -56.2]}>
              <boxGeometry args={[17.6, 0.14, 8.2]} />
              <meshStandardMaterial color="#dcd6cd" roughness={0.78} />
            </mesh>
            {[s * 19.2, s * 14.0].map((dx, i) =>
              [-58.0, -54.5].map((dz, j) => (
                <mesh key={`spdl-${i}-${j}`} position={[dx, 3.51, dz]} rotation={[Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.09, 12]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
              )),
            )}
          </group>
        )}

        {/* 3 Dinding Ubin Batu Slate Pembungkus Recovery Spa */}
        <mesh position={[cx, 1.82, -60.2]} receiveShadow>
          <boxGeometry args={[17.6, 3.64, 0.28]} />
          <meshStandardMaterial map={slateTex || undefined} color="#58616e" roughness={0.62} />
        </mesh>
        <mesh position={[xOuter, 1.82, -56.2]} receiveShadow>
          <boxGeometry args={[0.28, 3.64, 8.2]} />
          <meshStandardMaterial map={slateTex || undefined} color="#58616e" roughness={0.62} />
        </mesh>
        <mesh position={[s * 6.4, 1.82, -56.2]} receiveShadow>
          <boxGeometry args={[0.26, 3.64, 8.2]} />
          <meshStandardMaterial map={slateTex || undefined} color="#58616e" roughness={0.62} />
        </mesh>

        {/* Double Floating Dark-Stone Vanity + 2 Cermin Backlit LED (Menempel di Dinding Luar, terlihat dari pintu!) */}
        <group position={[s * 23.2, 0, -55.8]}>
          <mesh position={[-s * 0.36, 0.88, 0]}>
            <boxGeometry args={[0.72, 0.26, 3.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#6b7685" roughness={0.48} />
          </mesh>
          {[-0.82, 0.82].map((zb, i) => (
            <group key={`van-${i}`} position={[-s * 0.36, 1.01, zb]}>
              <mesh>
                <boxGeometry args={[0.44, 0.04, 0.76]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.28} />
              </mesh>
              {/* Cermin Frameless + Strip Backlit LED Hangat */}
              <mesh position={[s * 0.34, 0.96, 0]} rotation={[0, isHome ? Math.PI / 2 : -Math.PI / 2, 0]}>
                <planeGeometry args={[0.96, 1.42]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.1} />
              </mesh>
              {[-0.51, 0.51].map((zled, li) => (
                <mesh key={li} position={[s * 0.35, 0.96, zled]}>
                  <boxGeometry args={[0.05, 1.44, 0.05]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* 2 Bilik Walk-In Slate Rain Shower (z = -59.9, x = s * 21.4 & s * 18.8) */}
        <group>
          <mesh position={[s * 20.1, 1.7, -58.9]}>
            <boxGeometry args={[0.2, 3.4, 2.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#47505c" roughness={0.64} />
          </mesh>
          {[s * 21.6, s * 18.7].map((xSh, i) => (
            <group key={`shw-${i}`}>
              <mesh position={[xSh, 1.32, -57.75]}>
                <boxGeometry args={[1.45, 2.6, 0.035]} />
                <meshStandardMaterial color="#cbd5e1" transparent opacity={0.2} roughness={0.05} metalness={0.2} depthWrite={false} />
              </mesh>
              <mesh position={[xSh, 2.52, -59.5]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.72, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[xSh, 2.46, -59.16]}>
                <cylinderGeometry args={[0.2, 0.22, 0.045, 16]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>

        {/* SAUNA KAYU CEDAR NORDIK BERLAPIS KACA (x: s * 10.8 .. s * 16.8, z: -59.9 .. -54.0 — Terlihat Bersinar Emas Dari Pintu Locker!) */}
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[s * 13.8, 0.03, -57.0]}>
            <planeGeometry args={[6.0, 5.8]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#d49354" roughness={0.58} />
          </mesh>
          {!isCutawayOverview && (
            <mesh position={[s * 13.8, 2.92, -57.0]}>
              <boxGeometry args={[6.1, 0.14, 5.9]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#c28042" roughness={0.62} />
            </mesh>
          )}
          {/* Dinding Belakang & Sisi Dalam Kayu Cedar */}
          <mesh position={[s * 13.8, 1.48, -59.95]}>
            <boxGeometry args={[6.0, 2.92, 0.14]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#db9b5a" roughness={0.56} />
          </mesh>
          <mesh position={[s * 10.8, 1.48, -57.0]}>
            <boxGeometry args={[0.14, 2.92, 5.9]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#db9b5a" roughness={0.56} />
          </mesh>
          {/* Bangku Kayu Cedar 2 Tingkat (Bentuk L) + Glow Amber Cove LED */}
          <mesh position={[s * 13.8, 0.94, -59.35]}>
            <boxGeometry args={[5.6, 0.1, 0.95]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e3a668" roughness={0.52} />
          </mesh>
          <mesh position={[s * 13.8, 0.48, -58.45]}>
            <boxGeometry args={[5.4, 0.1, 0.72]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#d19254" roughness={0.55} />
          </mesh>
          <mesh position={[s * 11.4, 0.94, -56.6]}>
            <boxGeometry args={[0.92, 0.1, 4.6]} />
            <meshStandardMaterial map={cedarTex || undefined} color="#e3a668" roughness={0.52} />
          </mesh>
          {/* Strip Amber Indirect LED di Belakang Sandaran Sauna (Membuat Sauna Bersinar Hangat Bahkan di Cutaway!) */}
          <mesh position={[s * 13.8, 1.44, -59.84]}>
            <boxGeometry args={[5.5, 0.08, 0.06]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>
          <mesh position={[s * 10.92, 1.44, -56.6]}>
            <boxGeometry args={[0.06, 0.08, 4.4]} />
            <meshBasicMaterial color="#fde68a" />
          </mesh>

          {/* Tungku Batu Sauna Vulkanik */}
          <group position={[s * 15.6, 0, -58.2]}>
            <mesh position={[0, 0.48, 0]}>
              <boxGeometry args={[0.68, 0.94, 0.56]} />
              <meshStandardMaterial color="#1f242c" roughness={0.72} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <boxGeometry args={[0.56, 0.14, 0.44]} />
              <meshStandardMaterial color="#374151" emissive="#ea580c" emissiveIntensity={0.45} roughness={0.9} />
            </mesh>
          </group>

          {/* Dinding Kaca Depan Frameless Sauna menghadap Selatan (+Z) & Sisi Bukaan Pintu */}
          <mesh position={[s * 13.8, 1.46, -54.1]}>
            <planeGeometry args={[5.8, 2.88]} />
            <meshStandardMaterial color="#fef3c7" transparent opacity={0.14} roughness={0.05} metalness={0.18} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[s * 16.8, 1.46, -57.0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[5.8, 2.88]} />
            <meshStandardMaterial color="#fef3c7" transparent opacity={0.14} roughness={0.05} metalness={0.18} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Bak Cold-Plunge Recovery Tub Berair Icy Turquoise (Tepat di Dekat Pintu Sauna — Terlihat di Mockup Away!) */}
        <group position={[s * 15.8, 0, -53.05]}>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[2.5, 0.88, 1.55]} />
            <meshStandardMaterial map={slateTex || undefined} color="#4e5866" roughness={0.52} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.89, 0]}>
            <planeGeometry args={[2.16, 1.24]} />
            <meshStandardMaterial
              color="#7dd3fc"
              emissive="#0284c7"
              emissiveIntensity={0.38}
              roughness={0.08}
              metalness={0.22}
            />
          </mesh>
        </group>
      </group>

      {/* Proximity Dynamic Light Pool (Hanya menyala di Suite yang sedang dikunjungi -> 60 FPS Lock!) */}
      {lightsActive && (
        <>
          <pointLight position={[s * 17.5, 3.05, -48.2]} intensity={42} distance={20} color="#fff6e6" />
          <pointLight position={[s * 19.6, 3.05, -56.2]} intensity={44} distance={18} color="#f8fafc" />
          <pointLight position={[s * 13.8, 2.35, -57.2]} intensity={32} distance={13} color="#fbbf24" />
        </>
      )}
    </group>
  );
}

/**
 * Zona D & E v6 — ALWAYS-CONNECTED TWIN PRO TEAM SUITES (100% Ter-Mount Bersama, Zero Ruangan Putus!)
 * - Barat (X < 0): HOME SUITE · Bintang Timur (BTS) — Warm Oak & Crimson
 * - Timur (X > 0): AWAY SUITE · Black Steel (BSP) — Dark Walnut & Cobalt
 * - Tengah Belakang (z: -60.2..-50.2): Ruang Wasit & Medis melengkapi kotak arsitektural 48.4m x 95.0m!
 */
export function ArenaBackOfHouseMesh({
  activeZone,
  isCutawayOverview = false,
}: {
  activeZone: ArenaZoneId;
  isCutawayOverview?: boolean;
}) {
  const concretePbr = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(true, 4, 2, "wall") : null),
    [],
  );
  const slateTex = useMemo(
    () => (typeof document !== "undefined" ? createSlateTileTexture(5, 5) : null),
    [],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const walnutTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("walnut", 2, 2) : null),
    [],
  );
  const cedarTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("cedar", 3, 2) : null),
    [],
  );
  const tacticalTex = useMemo(
    () => (typeof document !== "undefined" ? createTacticalBoardTexture() : null),
    [],
  );

  const homeJerseys = useMemo(() => {
    if (typeof document === "undefined") return [];
    return ["18", "10", "11", "13", "7", "4", "9"].map((n) => createJerseyTexture(n, "home"));
  }, []);

  const awayJerseys = useMemo(() => {
    if (typeof document === "undefined") return [];
    return ["7", "9", "14", "2", "5", "12", "17"].map((n) => createJerseyTexture(n, "away"));
  }, []);

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      slateTex?.dispose();
      oakTex?.dispose();
      walnutTex?.dispose();
      cedarTex?.dispose();
      tacticalTex?.dispose();
      homeJerseys.forEach((t) => t.dispose());
      awayJerseys.forEach((t) => t.dispose());
    };
  }, [concretePbr, slateTex, oakTex, walnutTex, cedarTex, tacticalTex, homeJerseys, awayJerseys]);

  const homeLightsActive =
    activeZone === "HOME_LOCKER" || activeZone === "HOME_SPA" || activeZone === "PLAYER_TUNNEL";
  const awayLightsActive =
    activeZone === "AWAY_LOCKER" || activeZone === "AWAY_SPA";

  return (
    <group>
      {/* Dinding Perimeter Belakang & Samping Eksterior Sayap Utara (Menyatukan Gedung Utuh 48.4m x 95.0m!) */}
      <mesh position={[0, 1.92, -60.38]} castShadow receiveShadow>
        <boxGeometry args={[48.2, 3.84, 0.34]} />
        <meshStandardMaterial color="#cfd5dd" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[-24.0, 1.92, -52.2]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 3.84, 16.6]} />
        <meshStandardMaterial color="#cfd5dd" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[24.0, 1.92, -52.2]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 3.84, 16.6]} />
        <meshStandardMaterial color="#cfd5dd" map={concretePbr?.map} roughness={0.86} />
      </mesh>

      {/* Ruang Wasit & Kontrol Medis Pusat (x: -6.4..+6.4, z: -60.2..-50.2) */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, -55.2]} receiveShadow>
          <planeGeometry args={[12.8, 10.0]} />
          <meshStandardMaterial map={slateTex || undefined} color="#3b424d" roughness={0.62} />
        </mesh>
        {!isCutawayOverview && (
          <mesh position={[0, 3.6, -55.2]}>
            <boxGeometry args={[12.8, 0.14, 10.0]} />
            <meshStandardMaterial color="#dfd9d0" roughness={0.78} />
          </mesh>
        )}
        {/* Meja Medis / Fisioterapi & Meja Evaluasi Wasit di Ruang Kontrol Pusat */}
        <mesh position={[-2.6, 0.42, -55.2]}>
          <boxGeometry args={[2.2, 0.84, 0.9]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[2.6, 0.42, -55.2]}>
          <boxGeometry args={[2.2, 0.84, 0.9]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      </group>

      {/* WEST WING: HOME TEAM SUITE (BINTANG TIMUR / BTS — Warm Oak & Crimson) */}
      <ProTeamSuiteWing
        side="home"
        concretePbr={concretePbr}
        slateTex={slateTex}
        woodTex={oakTex}
        cedarTex={cedarTex}
        tacticalTex={tacticalTex}
        jerseyTextures={homeJerseys}
        isCutawayOverview={isCutawayOverview}
        lightsActive={homeLightsActive}
      />

      {/* EAST WING: AWAY TEAM SUITE (BLACK STEEL / BSP — Dark Walnut & Cobalt) */}
      <ProTeamSuiteWing
        side="away"
        concretePbr={concretePbr}
        slateTex={slateTex}
        woodTex={walnutTex}
        cedarTex={cedarTex}
        tacticalTex={tacticalTex}
        jerseyTextures={awayJerseys}
        isCutawayOverview={isCutawayOverview}
        lightsActive={awayLightsActive}
      />
    </group>
  );
}
