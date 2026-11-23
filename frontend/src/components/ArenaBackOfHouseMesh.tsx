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
 * 1 Unit Kubikel Loker Kayu Oak Standar Pro (Persis Concept Render 3):
 * - Kompartemen tas hitam matte di atas dengan handuk terlipat
 * - Lampu LED hangat tersembunyi di bawah lemari atas
 * - Jersey tim tergantung rapi di tengah
 * - Bangku & sandaran kulit arang gelap + laci sepatu terbuka di bawah
 */
function OakLockerBay({
  position,
  rotationY = 0,
  oakTex,
  jerseyTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  oakTex: THREE.CanvasTexture | null;
  jerseyTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Panel Belakang & Dinding Pembatas Kayu Oak */}
      <mesh position={[0, 1.22, -0.32]}>
        <boxGeometry args={[0.92, 2.44, 0.05]} />
        <meshStandardMaterial map={oakTex || undefined} color="#d4aa78" roughness={0.62} />
      </mesh>
      <mesh position={[-0.45, 1.22, 0]}>
        <boxGeometry args={[0.05, 2.44, 0.66]} />
        <meshStandardMaterial map={oakTex || undefined} color="#c59763" roughness={0.64} />
      </mesh>
      <mesh position={[0.45, 1.22, 0]}>
        <boxGeometry args={[0.05, 2.44, 0.66]} />
        <meshStandardMaterial map={oakTex || undefined} color="#c59763" roughness={0.64} />
      </mesh>

      {/* Kompartemen Atas Hitam Matte + Handuk Terlipat */}
      <mesh position={[0, 2.42, 0]}>
        <boxGeometry args={[0.94, 0.06, 0.68]} />
        <meshStandardMaterial color="#181c24" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.02, 0]}>
        <boxGeometry args={[0.9, 0.05, 0.64]} />
        <meshStandardMaterial color="#181c24" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.12, -0.06]}>
        <boxGeometry args={[0.52, 0.14, 0.36]} />
        <meshStandardMaterial color="#334155" roughness={0.88} />
      </mesh>

      {/* Strip Warm Under-Cabinet LED */}
      <mesh position={[0, 1.98, 0.14]}>
        <boxGeometry args={[0.8, 0.025, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Batang Gantungan & Jersey Tim */}
      <mesh position={[0, 1.88, -0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 0.86, 8]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
      </mesh>
      {jerseyTex && (
        <mesh position={[0, 1.46, -0.05]}>
          <planeGeometry args={[0.66, 0.82]} />
          <meshStandardMaterial
            map={jerseyTex}
            transparent
            alphaTest={0.12}
            roughness={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Sandaran & Dudukan Bangku Kulit Arang Gelap */}
      <mesh position={[0, 0.72, -0.22]}>
        <boxGeometry args={[0.84, 0.34, 0.12]} />
        <meshStandardMaterial color="#272b33" roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.48, 0.06]}>
        <boxGeometry args={[0.86, 0.1, 0.56]} />
        <meshStandardMaterial color="#1f232a" roughness={0.42} />
      </mesh>

      {/* Rak Sepatu Terbuka Bawah Kayu Oak */}
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[0.9, 0.04, 0.64]} />
        <meshStandardMaterial map={oakTex || undefined} color="#c59763" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.64]} />
        <meshStandardMaterial map={oakTex || undefined} color="#b88852" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Kursi Theater Briefing Taktik (Matte Black Leather + Sandaran Lengan).
 */
function BriefingTheaterChair({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Dudukan */}
      <mesh position={[0, 0.44, 0]}>
        <boxGeometry args={[0.62, 0.12, 0.54]} />
        <meshStandardMaterial color="#1f232b" roughness={0.48} />
      </mesh>
      {/* Sandaran Punggung */}
      <mesh position={[0, 0.84, 0.24]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.6, 0.74, 0.14]} />
        <meshStandardMaterial color="#181b22" roughness={0.46} />
      </mesh>
      {/* Panel Samping & Sandaran Lengan Kiri-Kanan */}
      {[-0.34, 0.34].map((xs, i) => (
        <mesh key={i} position={[xs, 0.36, 0.04]}>
          <boxGeometry args={[0.09, 0.68, 0.58]} />
          <meshStandardMaterial color="#15181e" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Zona D & E — Back-of-House Eksklusif (Sayap Barat, y = 0.0m):
 * - Zona D1: Ruang Ganti Home (BTS) + Ruang Meeting Taktik 75" (x: -36.5..-24.5, z: -15.5..-2.5)
 * - Zona E1: Recovery Spa — Double Vanity Backlit, 2 Walk-in Rain Showers, Cold Plunge,
 *            & Sauna Kayu Cedar Nordik Berlapis Kaca (x: -36.5..-24.5, z: -26.0..-16.0)
 */
export function ArenaBackOfHouseMesh({ activeZone }: { activeZone: ArenaZoneId }) {
  const showLocker = activeZone === "LOCKER_MEETING";
  const showSpa = activeZone === "SHOWER_SAUNA";
  const shouldRenderInterior = showLocker || showSpa;

  const concretePbr = useMemo(
    () => (shouldRenderInterior && typeof document !== "undefined" ? createConcretePbrSet(true, 4, 2, "wall") : null),
    [shouldRenderInterior],
  );
  const slateTex = useMemo(
    () => (shouldRenderInterior && typeof document !== "undefined" ? createSlateTileTexture(5, 5) : null),
    [shouldRenderInterior],
  );
  const oakTex = useMemo(
    () => (showLocker && typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [showLocker],
  );
  const cedarTex = useMemo(
    () => (showSpa && typeof document !== "undefined" ? createWoodPlankTexture("cedar", 3, 2) : null),
    [showSpa],
  );
  const tacticalTex = useMemo(
    () => (showLocker && typeof document !== "undefined" ? createTacticalBoardTexture() : null),
    [showLocker],
  );

  const jerseyTextures = useMemo(() => {
    if (!showLocker || typeof document === "undefined") return [];
    const nums = ["18", "13", "7", "10", "4", "9", "22", "16", "11"];
    return nums.map((n) => createJerseyTexture(n, "home"));
  }, [showLocker]);

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      slateTex?.dispose();
      oakTex?.dispose();
      cedarTex?.dispose();
      tacticalTex?.dispose();
      jerseyTextures.forEach((t) => t.dispose());
    };
  }, [concretePbr, slateTex, oakTex, cedarTex, tacticalTex, jerseyTextures]);

  // Hanya render interior detail saat user mengunjungi Locker/Meeting atau Shower/Sauna (0% beban FPS di Arena Utama!)
  if (!shouldRenderInterior) return null;

  return (
    <group>
      {/* ==================== ZONA D1: RUANG GANTI HOME (BTS) & MEETING TAKTIK ==================== */}
      {showLocker && (
        <group>
          {/* Lantai Ubin Batu Slate Gelap (x: -36.5..-24.5, z: -15.5..-2.5) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30.5, 0.01, -9.0]} receiveShadow>
            <planeGeometry args={[12.2, 13.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#3a404a" roughness={0.62} />
          </mesh>

          {/* Plafon Plaster Hangat + Recessed Ceiling Cove LED & Downlights */}
          <mesh position={[-30.5, 3.48, -9.0]}>
            <boxGeometry args={[12.2, 0.14, 13.2]} />
            <meshStandardMaterial color="#e5ded4" roughness={0.78} />
          </mesh>
          {/* Cove LED Keliling Plafon (Warm Golden Indirect Light — Persis Concept Render 3!) */}
          <mesh position={[-30.5, 3.38, -15.32]}>
            <boxGeometry args={[11.6, 0.06, 0.08]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[-36.28, 3.38, -9.0]}>
            <boxGeometry args={[0.08, 0.06, 12.6]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          <mesh position={[-24.72, 3.38, -9.0]}>
            <boxGeometry args={[0.08, 0.06, 12.6]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {[-32.5, -28.5].map((dx, i) =>
            [-12.2, -8.5, -5.2].map((dz, j) => (
              <mesh key={`dl-${i}-${j}`} position={[dx, 3.4, dz]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.09, 12]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            )),
          )}

          {/* 4 Dinding Beton Arsitektural Board-Formed */}
          <mesh position={[-30.5, 1.74, -15.55]}>
            <boxGeometry args={[12.4, 3.5, 0.24]} />
            <meshStandardMaterial color="#c4bcb0" map={concretePbr?.map} roughness={0.86} />
          </mesh>
          <mesh position={[-30.5, 1.74, -2.45]}>
            <boxGeometry args={[12.4, 3.5, 0.24]} />
            <meshStandardMaterial color="#c4bcb0" map={concretePbr?.map} roughness={0.86} />
          </mesh>
          <mesh position={[-36.55, 1.74, -9.0]}>
            <boxGeometry args={[0.24, 3.5, 13.2]} />
            <meshStandardMaterial color="#c4bcb0" map={concretePbr?.map} roughness={0.86} />
          </mesh>
          <mesh position={[-24.45, 1.74, -9.0]}>
            <boxGeometry args={[0.24, 3.5, 13.2]} />
            <meshStandardMaterial color="#c4bcb0" map={concretePbr?.map} roughness={0.86} />
          </mesh>

          {/* 8 Kubikel Loker Kayu Oak Rapat Sepanjang Dinding Kiri (x = -36.05, menghadap +X) */}
          {[-7.1, -8.06, -9.02, -9.98, -10.94, -11.9, -12.86, -13.82].map((zl, idx) => (
            <OakLockerBay
              key={`lk-w-${idx}`}
              position={[-36.05, 0, zl]}
              rotationY={Math.PI / 2}
              oakTex={oakTex}
              jerseyTex={jerseyTextures[idx % jerseyTextures.length] || null}
            />
          ))}

          {/* 2 Kubikel Loker Kayu Oak di Sudut Dinding Belakang (z = -15.05, menghadap +Z: #16 & #11) */}
          {[-34.6, -33.62].map((xl, idx) => (
            <OakLockerBay
              key={`lk-n-${idx}`}
              position={[xl, 0, -15.05]}
              rotationY={0}
              oakTex={oakTex}
              jerseyTex={jerseyTextures[7 + idx] || null}
            />
          ))}

          {/* Layar Taktik Futsal 75" di Dinding Belakang (Menghadap Kursi Meeting!) */}
          <group position={[-28.9, 1.92, -15.38]}>
            <mesh>
              <boxGeometry args={[3.4, 1.92, 0.08]} />
              <meshStandardMaterial color="#111827" metalness={0.45} roughness={0.35} />
            </mesh>
            {tacticalTex && (
              <mesh position={[0, 0, 0.046]}>
                <planeGeometry args={[3.24, 1.78]} />
                <meshBasicMaterial map={tacticalTex} />
              </mesh>
            )}
          </group>
          {/* Konsol Bench Kayu Oak di Bawah Layar Taktik */}
          <mesh position={[-28.9, 0.28, -15.02]}>
            <boxGeometry args={[4.4, 0.56, 0.62]} />
            <meshStandardMaterial map={oakTex || undefined} color="#c59763" roughness={0.62} />
          </mesh>

          {/* Panggung Berundak 2 Tingkat + 6 Kursi Theater Briefing Taktik (Sisi Kanan — tidak menghalangi Layar Taktik!) */}
          <group position={[-28.5, 0, -9.8]}>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[3.5, 0.16, 4.4]} />
              <meshStandardMaterial color="#272d37" roughness={0.72} />
            </mesh>
            <mesh position={[0, 0.22, 1.05]}>
              <boxGeometry args={[3.5, 0.14, 2.2]} />
              <meshStandardMaterial color="#222730" roughness={0.72} />
            </mesh>
            {[-1.08, 0, 1.08].map((xc, i) => (
              <BriefingTheaterChair key={`br1-${i}`} position={[xc, 0.16, -0.95]} />
            ))}
            {[-1.08, 0, 1.08].map((xc, i) => (
              <BriefingTheaterChair key={`br2-${i}`} position={[xc, 0.3, 0.85]} />
            ))}
          </group>

          {/* Pencahayaan Hangat Interior Locker & Meeting Room */}
          <pointLight position={[-32.5, 2.95, -10.8]} intensity={36} distance={18} color="#fff4e0" />
          <pointLight position={[-28.8, 2.9, -7.2]} intensity={26} distance={15} color="#fef3c7" />
        </group>
      )}

      {/* ==================== ZONA E1: KAMAR MANDI RAIN SHOWER, COLD PLUNGE & SAUNA CEDAR ==================== */}
      {showSpa && (
        <group>
          {/* Lantai Ubin Batu Slate Gelap + Floor Drain Stainless */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30.5, 0.01, -21.0]} receiveShadow>
            <planeGeometry args={[12.2, 10.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#454d58" roughness={0.56} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-31.2, 0.016, -20.6]}>
            <planeGeometry args={[0.24, 0.24]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Plafon Spa + Downlights Hangat */}
          <mesh position={[-30.5, 3.48, -21.0]}>
            <boxGeometry args={[12.2, 0.14, 10.2]} />
            <meshStandardMaterial color="#dfd8ce" roughness={0.78} />
          </mesh>
          {[-33.0, -30.5, -27.2].map((dx, i) =>
            [-23.5, -20.5, -18.0].map((dz, j) => (
              <mesh key={`sdl-${i}-${j}`} position={[dx, 3.4, dz]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.08, 12]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            )),
          )}

          {/* 4 Dinding Ubin Batu Slate Arsitektural */}
          <mesh position={[-30.5, 1.74, -26.05]}>
            <boxGeometry args={[12.4, 3.5, 0.24]} />
            <meshStandardMaterial map={slateTex || undefined} color="#636d7a" roughness={0.62} />
          </mesh>
          <mesh position={[-30.5, 1.74, -15.95]}>
            <boxGeometry args={[12.4, 3.5, 0.24]} />
            <meshStandardMaterial map={slateTex || undefined} color="#636d7a" roughness={0.62} />
          </mesh>
          <mesh position={[-36.55, 1.74, -21.0]}>
            <boxGeometry args={[0.24, 3.5, 10.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#636d7a" roughness={0.62} />
          </mesh>
          <mesh position={[-24.45, 1.74, -21.0]}>
            <boxGeometry args={[0.24, 3.5, 10.2]} />
            <meshStandardMaterial map={slateTex || undefined} color="#636d7a" roughness={0.62} />
          </mesh>

          {/* --- SISI KIRI (x = -36.0): DOUBLE FLOATING STONE VANITY + 2 CERMIN BACKLIT VERTIKAL --- */}
          <group position={[-35.95, 0, -21.0]}>
            {/* Meja Wastafel Batu Slate Gantung */}
            <mesh position={[0.38, 0.88, 0]}>
              <boxGeometry args={[0.76, 0.24, 3.4]} />
              <meshStandardMaterial map={slateTex || undefined} color="#768291" roughness={0.48} />
            </mesh>
            {/* 2 Cekungan Basin & 2 Kran Hitam Matte */}
            {[-0.86, 0.86].map((zb, i) => (
              <group key={`van-${i}`} position={[0.38, 1.0, zb]}>
                <mesh>
                  <boxGeometry args={[0.46, 0.04, 0.78]} />
                  <meshStandardMaterial color="#334155" roughness={0.35} />
                </mesh>
                <mesh position={[-0.28, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
                </mesh>
                {/* Cermin Frameless Vertikal + Strip Backlit LED Hangat Terang */}
                <mesh position={[-0.36, 0.98, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[0.98, 1.46]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.12} />
                </mesh>
                {[-0.53, 0.53].map((zled, li) => (
                  <mesh key={li} position={[-0.37, 0.98, zled]}>
                    <boxGeometry args={[0.05, 1.46, 0.05]} />
                    <meshBasicMaterial color="#fef3c7" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>

          {/* --- DINDING BELAKANG (z = -25.8): 2 BILIK WALK-IN RAIN SHOWER BERSEKAT KACA --- */}
          <group>
            <mesh position={[-32.5, 1.65, -24.75]}>
              <boxGeometry args={[0.2, 3.3, 2.15]} />
              <meshStandardMaterial map={slateTex || undefined} color="#555f6d" roughness={0.62} />
            </mesh>
            {[-34.4, -30.6].map((xSh, i) => (
              <group key={`shw-${i}`}>
                <mesh position={[xSh, 1.28, -23.65]}>
                  <boxGeometry args={[1.45, 2.52, 0.03]} />
                  <meshStandardMaterial
                    color="#cbd5e1"
                    transparent
                    opacity={0.22}
                    roughness={0.06}
                    metalness={0.2}
                    depthWrite={false}
                  />
                </mesh>
                {/* Spot LED di Plafon Bilik Shower */}
                <mesh position={[xSh, 3.38, -24.9]} rotation={[Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.1, 12]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
                <mesh position={[xSh, 2.48, -25.45]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.72, 8]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[xSh, 2.42, -25.12]}>
                  <cylinderGeometry args={[0.2, 0.22, 0.045, 16]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
                </mesh>
                <mesh position={[xSh, 1.25, -25.86]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.06, 12]} />
                  <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.26} />
                </mesh>
                {/* Ceruk Sabun Ber-LED di Dinding Shower */}
                <mesh position={[xSh + (i === 0 ? -0.9 : 0.9), 1.32, -25.0]}>
                  <boxGeometry args={[0.08, 0.36, 0.42]} />
                  <meshBasicMaterial color="#fef3c7" />
                </mesh>
              </group>
            ))}
          </group>

          {/* --- SISI KANAN (x = -28.6..-24.6, z = -25.8..-20.2): SAUNA KAYU CEDAR NORDIK BERLAPIS KACA --- */}
          <group>
            {/* Lantai, Plafon & 3 Dinding Dalam Kayu Cedar Hangat */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-26.6, 0.03, -23.0]}>
              <planeGeometry args={[4.0, 5.6]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#c4864b" roughness={0.62} />
            </mesh>
            <mesh position={[-26.6, 2.85, -23.0]}>
              <boxGeometry args={[4.1, 0.14, 5.7]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#b8783d" roughness={0.64} />
            </mesh>
            <mesh position={[-24.62, 1.44, -23.0]}>
              <boxGeometry args={[0.14, 2.84, 5.6]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#d49354" roughness={0.6} />
            </mesh>
            <mesh position={[-26.6, 1.44, -25.82]}>
              <boxGeometry args={[4.0, 2.84, 0.14]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#d49354" roughness={0.6} />
            </mesh>
            <mesh position={[-26.6, 1.44, -20.18]}>
              <boxGeometry args={[4.0, 2.84, 0.14]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#d49354" roughness={0.6} />
            </mesh>

            {/* Bangku Sauna Kayu Cedar 2 Tingkat (Bentuk L) + Glow Cove LED Amber Bawah Bangku */}
            {/* Tingkat Atas (y = 0.94m) */}
            <mesh position={[-25.15, 0.94, -23.0]}>
              <boxGeometry args={[0.92, 0.1, 5.3]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#dda164" roughness={0.55} />
            </mesh>
            <mesh position={[-26.6, 0.94, -25.25]}>
              <boxGeometry args={[3.6, 0.1, 0.92]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#dda164" roughness={0.55} />
            </mesh>
            {/* Tingkat Bawah (y = 0.48m) */}
            <mesh position={[-25.9, 0.48, -22.5]}>
              <boxGeometry args={[0.72, 0.1, 4.3]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#cf9153" roughness={0.58} />
            </mesh>
            {/* Strip Amber Indirect LED di Belakang Sandaran & Bawah Bangku Sauna */}
            <mesh position={[-24.72, 1.42, -23.0]}>
              <boxGeometry args={[0.05, 0.06, 5.1]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>
            <mesh position={[-26.6, 1.42, -25.72]}>
              <boxGeometry args={[3.4, 0.06, 0.05]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>

            {/* Tungku Batu Sauna (Dark Volcanic Stone Stove Heater) */}
            <group position={[-27.8, 0, -24.4]}>
              <mesh position={[0, 0.48, 0]}>
                <boxGeometry args={[0.68, 0.94, 0.56]} />
                <meshStandardMaterial color="#1f242c" roughness={0.72} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0.98, 0]}>
                <boxGeometry args={[0.56, 0.14, 0.44]} />
                <meshStandardMaterial color="#374151" emissive="#ea580c" emissiveIntensity={0.35} roughness={0.9} />
              </mesh>
            </group>

            {/* Dinding Kaca Depan Frameless Sauna & Pintu Kaca (x = -28.62, menghadap -X) */}
            <mesh position={[-28.62, 1.42, -23.0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[5.5, 2.8]} />
              <meshStandardMaterial
                color="#fef3c7"
                transparent
                opacity={0.14}
                roughness={0.05}
                metalness={0.18}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Frame Kayu Cedar Tebal di Sekeliling Bukaan Kaca Sauna */}
            <mesh position={[-28.64, 2.86, -23.0]}>
              <boxGeometry args={[0.16, 0.14, 5.75]} />
              <meshStandardMaterial map={cedarTex || undefined} color="#b8783d" roughness={0.6} />
            </mesh>
            {/* Gagang Pintu Kayu Vertikal Sauna */}
            <mesh position={[-28.72, 1.18, -21.2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.64, 8]} />
              <meshStandardMaterial color="#9a5c28" roughness={0.5} />
            </mesh>
          </group>

          {/* --- SISI KANAN DEPAN (x = -28.0, z = -19.2): BAK COLD-PLUNGE RECOVERY TUB --- */}
          <group position={[-28.1, 0, -19.1]}>
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[2.3, 0.88, 1.9]} />
              <meshStandardMaterial map={slateTex || undefined} color="#4e5866" roughness={0.52} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.89, 0]}>
              <planeGeometry args={[1.96, 1.56]} />
              <meshStandardMaterial
                color="#7dd3fc"
                emissive="#0284c7"
                emissiveIntensity={0.34}
                roughness={0.08}
                metalness={0.22}
              />
            </mesh>
          </group>

          {/* Pencahayaan Interior Spa (Terang Bersih di Area Shower & Vanity + Hangat Amber di Dalam Sauna) */}
          <pointLight position={[-32.5, 2.95, -22.2]} intensity={46} distance={18} color="#f8fafc" />
          <pointLight position={[-33.5, 2.55, -19.2]} intensity={26} distance={12} color="#fffbeb" />
          <pointLight position={[-26.2, 2.25, -23.2]} intensity={30} distance={12} color="#fbbf24" />
        </group>
      )}
    </group>
  );
}
