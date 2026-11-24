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
 * Orkestrator Zona Back-of-House v7 — 100% Ter-Mount Bersama, Zero Ruangan Putus!
 * - Barat (X < 0): HOME SUITE · Bintang Timur (BTS) — Dense Oak Lockers + 4-Zone Structured Spa & Cedar Sauna
 * - Timur (X > 0): AWAY SUITE · Black Steel (BSP) — Dense Dark Walnut Lockers + 4-Zone Structured Spa & Cedar Sauna
 * - Tengah Belakang (x: -6.4..+6.4, z: -60.2..-51.45): STADIUM SECURITY & CCTV COMMAND CENTER + 24H BREAK LOUNGE
 * Menggunakan Proximity Dynamic Light Pool agar performa tetap 60 FPS di WebGL!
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
    activeZone === "AWAY_LOCKER" || activeZone === "AWAY_GYM" || activeZone === "AWAY_SPA";
  const securityLightsActive = activeZone === "SECURITY_CENTER" || activeZone === "PLAYER_TUNNEL";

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

      {/* CENTER BACK: STADIUM SECURITY & CCTV COMMAND CENTER + 24H BREAK LOUNGE & PANTRY */}
      <ArenaSecurityCenterMesh
        slateTex={slateTex}
        isCutawayOverview={isCutawayOverview}
        lightsActive={securityLightsActive}
      />

      {/* WEST WING: HOME TEAM SUITE (BINTANG TIMUR / BTS — Warm Oak & Crimson) */}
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
          <pointLight position={[-14.8, 3.1, -48.2]} intensity={42} distance={22} color="#fff6e6" />
          <pointLight position={[-20.8, 3.1, -55.4]} intensity={42} distance={20} color="#f8fafc" />
          <pointLight position={[-11.2, 2.65, -56.4]} intensity={36} distance={18} color="#fde68a" />
        </>
      )}

      {/* EAST WING: AWAY TEAM SUITE (BLACK STEEL / BSP — Dark Walnut & Cobalt) */}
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
          <pointLight position={[14.8, 3.1, -48.2]} intensity={42} distance={22} color="#fff6e6" />
          <pointLight position={[20.8, 3.1, -55.4]} intensity={42} distance={20} color="#f8fafc" />
          <pointLight position={[11.2, 2.65, -56.4]} intensity={36} distance={18} color="#fde68a" />
        </>
      )}
    </group>
  );
}
