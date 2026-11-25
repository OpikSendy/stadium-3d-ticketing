"use client";

import React, { useEffect, useMemo } from "react";
import {
  createConcretePbrSet,
  createJerseyTexture,
  createSlateTileTexture,
  createTacticalBoardTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";
import { ArenaLockerSuiteMesh } from "./ArenaLockerSuiteMesh";
import { ArenaRecoverySpaMesh } from "./ArenaRecoverySpaMesh";
import { ArenaSecurityCenterMesh } from "./ArenaSecurityCenterMesh";

/**
 * V12 Stage 2A — Orkestrator Kompleks Back-of-House Barat (Digeser Keluar |X| > 34.0m):
 * - Bus Drop-Off 4 Anak Tangga Batu Lebar (x = -52.5 .. -51.5m, z = -3.4 .. +3.4m, y = 0.00 -> +0.85m)
 * - Home Suite Bintang Timur (BTS, Z > 0): Locker (x = -48.5..-35.5, z = +6.95..+18.5), Gym (z = +18.5..+23.8), Spa (x = -52.5..-48.5, z = +6.95..+23.8)
 * - Away Suite Black Steel (BSP, Z < 0): Simetris penuh across Z = 0
 * - Security & CCTV Command Center Relokasi ke Sayap Barat-Utara Steril (x = -51.5..-42.5m, z = -30.5..-23.8m)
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
    return ["18", "10", "11", "13", "7", "4", "9", "5", "8", "14"].map((n) =>
      createJerseyTexture(n, "home"),
    );
  }, []);

  const awayJerseys = useMemo(() => {
    if (typeof document === "undefined") return [];
    return ["7", "9", "14", "2", "5", "12", "17", "6", "11", "20"].map((n) =>
      createJerseyTexture(n, "away"),
    );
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
    activeZone === "HOME_LOCKER" ||
    activeZone === "HOME_GYM" ||
    activeZone === "HOME_SPA" ||
    activeZone === "PLAYER_TUNNEL";
  const awayLightsActive =
    activeZone === "AWAY_LOCKER" ||
    activeZone === "AWAY_GYM" ||
    activeZone === "AWAY_SPA" ||
    activeZone === "PLAYER_TUNNEL";
  const securityLightsActive = activeZone === "SECURITY_CENTER" || activeZone === "PLAYER_TUNNEL";

  return (
    <group>
      {/* ==================== 1. PODIUM STRUKTURAL BETON KOMPLEKS BOH BARAT (|X| > 34.0m, TOP = +0.85m) ==================== */}
      {/* Podium Utama BOH (x = -52.5 .. -34.05, z = -24.1 .. +24.1) */}
      <mesh position={[-43.275, 0.415, 0]} receiveShadow>
        <boxGeometry args={[18.45, 0.87, 48.2]} />
        <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      {/* Podium Sayap Security NW (x = -51.8 .. -42.2, z = -30.8 .. -23.8) */}
      <mesh position={[-47.0, 0.415, -27.3]} receiveShadow>
        <boxGeometry args={[9.6, 0.87, 7.0]} />
        <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      {/* Podium Selasar Servis NW Steril (x = -35.6 .. -34.05, z = -26.0 .. -5.8 + belokan ke -42.5) */}
      <mesh position={[-34.825, 0.415, -15.9]} receiveShadow>
        <boxGeometry args={[1.55, 0.87, 20.2]} />
        <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.86} />
      </mesh>
      <mesh position={[-39.0, 0.415, -24.9]} receiveShadow>
        <boxGeometry args={[7.0, 0.87, 2.2]} />
        <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.86} />
      </mesh>

      {/* ==================== 2. TANGGA BATU DROP-OFF BUS TIM (4 ANAK TANGGA LEBAR 6.8m: x = -52.5 .. -51.5m) ==================== */}
      <group>
        {[0, 1, 2, 3].map((stepIdx) => {
          const topY = (stepIdx + 1) * 0.2125;
          const h = topY + 0.025;
          const xCenter = -52.375 + stepIdx * 0.25;
          return (
            <React.Fragment key={`busstep-${stepIdx}`}>
              <mesh position={[xCenter, topY - h / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.26, h, 6.8]} />
                <meshStandardMaterial color="#dad4c8" roughness={0.72} />
              </mesh>
              <mesh position={[xCenter + 0.11, topY - 0.012, 0]}>
                <boxGeometry args={[0.02, 0.015, 6.72]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </React.Fragment>
          );
        })}
        {/* Dinding pipi tangga batu travertine + cap bronze di kanan & kiri */}
        {[-3.52, 3.52].map((zc, ci) => (
          <group key={`bcheek-${ci}`} position={[-52.0, 0, zc]}>
            <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.2, 1.04, 0.24]} />
              <meshStandardMaterial color="#d4cfc5" map={concretePbr?.map} roughness={0.78} />
            </mesh>
            <mesh position={[0, 1.06, 0]}>
              <boxGeometry args={[1.24, 0.05, 0.28]} />
              <meshStandardMaterial color="#5c4734" metalness={0.5} roughness={0.38} />
            </mesh>
          </group>
        ))}
        {/* Kanopi Portal Kedatangan Bus Barat (kayu oak hangat & travertine) */}
        {!isCutawayOverview && (
          <group position={[-52.1, 4.56, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[1.5, 0.24, 7.6]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            <mesh position={[0, -0.14, 0]}>
              <boxGeometry args={[1.38, 0.05, 7.3]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.54} />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== 3. ATAP EKSTERIOR PRACETAK UTUH KOMPLEKS BOH BARAT (!isCutawayOverview) ==================== */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[-43.325, 4.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[18.55, 0.24, 48.3]} />
            <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
          </mesh>
          <mesh position={[-47.0, 4.62, -27.3]} castShadow receiveShadow>
            <boxGeometry args={[9.7, 0.24, 7.1]} />
            <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
          </mesh>
          <mesh position={[-34.825, 4.62, -15.9]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.24, 20.3]} />
            <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
          </mesh>
          <mesh position={[-39.0, 4.62, -24.9]} castShadow receiveShadow>
            <boxGeometry args={[7.1, 0.24, 2.3]} />
            <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
          </mesh>
        </group>
      )}

      {/* ==================== 4. RUANG INTERIOR BACK-OF-HOUSE (WORLD-ALIGNED BASE y = +0.85m) ==================== */}
      <group position={[0, 0.85, 0]}>
        {/* Dinding Eksterior Barat (x = -52.45m, terbuka penuh di z = -3.4..+3.4m untuk Pintu Kaca Bus) */}
        <mesh position={[-52.45, 1.82, 13.7]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 3.64, 20.6]} />
          <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[-52.45, 1.82, -13.7]} castShadow receiveShadow>
          <boxGeometry args={[0.28, 3.64, 20.6]} />
          <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {/* Ambang atas portal kaca kedatangan bus (x = -51.5..-52.45, z = -3.4..+3.4m) */}
        <mesh position={[-51.98, 3.64, 0]}>
          <boxGeometry args={[1.1, 0.14, 7.0]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.78} />
        </mesh>

        {/* Ruang Buffer Kit & Perlengkapan Tim di Sisi Barat Vestibule (x = -52.45..-44.5, |z| = 3.4..6.95m) */}
        {[-1, 1].map((zSign) => (
          <group key={`kitbuf-${zSign}`}>
            <mesh position={[-48.45, 1.82, zSign * 6.95]} receiveShadow>
              <boxGeometry args={[7.95, 3.64, 0.24]} />
              <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.82} />
            </mesh>
          </group>
        ))}

        {/* NORTH-WEST WING: RELOCATED SECURITY, REFEREE & CCTV COMMAND CENTER (x = -51.5..-42.5m, z = -30.5..-23.8m) */}
        <ArenaSecurityCenterMesh
          slateTex={slateTex}
          isCutawayOverview={isCutawayOverview}
          lightsActive={securityLightsActive}
        />

        {/* SOUTH-WEST WING (z > 0): HOME TEAM SUITE (BINTANG TIMUR / BTS — Warm Oak & Crimson) */}
        <ArenaLockerSuiteMesh
          side="home"
          concretePbr={concretePbr}
          woodTex={oakTex}
          tacticalTex={tacticalTex}
          jerseyTextures={homeJerseys}
          isCutawayOverview={isCutawayOverview}
        />
        <ArenaRecoverySpaMesh
          side="home"
          slateTex={slateTex}
          woodTex={oakTex}
          cedarTex={cedarTex}
          isCutawayOverview={isCutawayOverview}
        />
        {homeLightsActive && (
          <>
            <pointLight position={[-42.0, 3.1, 12.5]} intensity={42} distance={22} color="#fff6e6" />
            <pointLight position={[-41.5, 3.1, 21.2]} intensity={40} distance={20} color="#f8fafc" />
            <pointLight position={[-50.0, 2.75, 14.5]} intensity={36} distance={18} color="#fde68a" />
          </>
        )}

        {/* NORTH-WEST WING (z < 0): AWAY TEAM SUITE (BLACK STEEL / BSP — Dark Walnut & Cobalt) */}
        <ArenaLockerSuiteMesh
          side="away"
          concretePbr={concretePbr}
          woodTex={walnutTex}
          tacticalTex={tacticalTex}
          jerseyTextures={awayJerseys}
          isCutawayOverview={isCutawayOverview}
        />
        <ArenaRecoverySpaMesh
          side="away"
          slateTex={slateTex}
          woodTex={walnutTex}
          cedarTex={cedarTex}
          isCutawayOverview={isCutawayOverview}
        />
        {awayLightsActive && (
          <>
            <pointLight position={[-42.0, 3.1, -12.5]} intensity={42} distance={22} color="#fff6e6" />
            <pointLight position={[-41.5, 3.1, -21.2]} intensity={40} distance={20} color="#f8fafc" />
            <pointLight position={[-50.0, 2.75, -14.5]} intensity={36} distance={18} color="#fde68a" />
          </>
        )}
      </group>
    </group>
  );
}
