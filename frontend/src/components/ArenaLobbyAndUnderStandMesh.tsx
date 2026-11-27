"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createSignTexture,
  createTerrazzoPbrSet,
  createWoodPlankTexture,
} from "./ArenaTextures";
import { OUTER_WALL_X, OUTER_WALL_Z, SOUTH_ATRIUM_Z } from "./IndoorArenaMesh";
import { SouthAtriumLobby } from "./lobby/SouthAtriumLobby";
import { ConcourseAirportLounge } from "./lobby/ConcourseAirportLounge";
import { ConcourseRestrooms } from "./lobby/ConcourseRestrooms";
import { StandaloneMusholaPavilion } from "./lobby/StandaloneMusholaPavilion";
import { StandaloneFnbPavilion } from "./lobby/StandaloneFnbPavilion";

/**
 * V14 Grand Lobby & Airport-Style Concourse Orchestrator:
 * - SouthAtriumLobby: Terrazzo, Smart QR Speed-Gates, Box Office, Garuda Store & Portal Food Hall
 * - ConcourseAirportLounge: Airport Window Benches, Charging Bars, Express Kiosks & Water Stations (E/W)
 * - ConcourseRestrooms: Sanitair 3D Natural Timur (13.1m) & Barat (6.4m)
 * (Fase 3 & 4 akan menempelkan StandaloneMusholaPavilion & StandaloneFnbPavilion di sini)
 */
export function ArenaLobbyAndUnderStandMesh({
  isDaylight = true,
  isCutawayOverview = false,
  lightsActive = false,
}: {
  isDaylight?: boolean;
  isCutawayOverview?: boolean;
  lightsActive?: boolean;
}) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  // UV ShapeGeometry bersatuan meter -> repeat 0.28 per meter agar ukuran chip terrazzo konsisten
  const concourseTerrazzo = useMemo(
    () => (typeof document !== "undefined" ? createTerrazzoPbrSet(isDaylight, 0.28, 0.28) : null),
    [isDaylight],
  );
  const splitLeftTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("← LORONG BARAT  ·  GATE D, A & MUSHOLA", {
            width: 960,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#10b981",
          })
        : null,
    [],
  );
  const splitRightTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LORONG TIMUR  ·  GATE C, B & TOILET →", {
            width: 960,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#0284c7",
          })
        : null,
    [],
  );

  const concourseRingGeom = useMemo(() => {
    const hw = OUTER_WALL_X - 0.35; // 33.65m
    const hl = OUTER_WALL_Z - 0.35; // 43.65m
    const rad = 8.15;
    const innerX = 24.85;
    const innerZ = 35.25;
    const tunnelHalfZ = 2.48;

    // Single C-shaped simple polygon (CCW outer -> notch tunnel Barat -> CW inner bowl):
    // 0% hole-intersection bug -> area lapangan & apron slate bersih total!
    const s = new THREE.Shape();
    s.moveTo(-hw, -tunnelHalfZ);
    s.lineTo(-hw, -hl + rad);
    s.quadraticCurveTo(-hw, -hl, -hw + rad, -hl);
    s.lineTo(hw - rad, -hl);
    s.quadraticCurveTo(hw, -hl, hw, -hl + rad);
    s.lineTo(hw, hl - rad);
    s.quadraticCurveTo(hw, hl, hw - rad, hl);
    s.lineTo(-hw + rad, hl);
    s.quadraticCurveTo(-hw, hl, -hw, hl - rad);
    s.lineTo(-hw, tunnelHalfZ);

    // Masuk menyusuri dinding utara terowongan pemain lalu mengitari bowl bagian dalam
    s.lineTo(-innerX, tunnelHalfZ);
    s.lineTo(-innerX, innerZ);
    s.lineTo(innerX, innerZ);
    s.lineTo(innerX, -innerZ);
    s.lineTo(-innerX, -innerZ);
    s.lineTo(-innerX, -tunnelHalfZ);
    s.closePath();

    const geom = new THREE.ShapeGeometry(s, 16);
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      concourseTerrazzo?.dispose();
      splitLeftTex?.dispose();
      splitRightTex?.dispose();
      concourseRingGeom.dispose();
    };
  }, [oakTex, concourseTerrazzo, splitLeftTex, splitRightTex, concourseRingGeom]);

  const atriumCenterZ = (OUTER_WALL_Z + SOUTH_ATRIUM_Z) / 2;

  return (
    <group>
      {/* 1. MAIN LOBBY / SOUTH ATRIUM */}
      <SouthAtriumLobby
        isDaylight={isDaylight}
        isCutawayOverview={isCutawayOverview}
        oakTex={oakTex}
      />

      {/* 2. GRAND UNDER-STAND CONCOURSE SHELL (Terrazzo Ring, Structural Walls & Ceiling Linear Lights) */}
      <group>
        <mesh geometry={concourseRingGeom} position={[0, 0.014, 0]} receiveShadow>
          <meshStandardMaterial
            color="#ffffff"
            map={concourseTerrazzo?.map}
            roughnessMap={concourseTerrazzo?.roughnessMap}
            roughness={0.38}
            metalness={0.04}
          />
        </mesh>

        {/* Dinding Dalam Concourse Selatan & Utara (|Z| = 35.30m) + Linear Ceiling Lights */}
        {[1, -1].map((zSign, nsi) => (
          <group key={`ns-prom-${nsi}`}>
            <mesh position={[0, 2.2, zSign * 35.3]} receiveShadow>
              <boxGeometry args={[32.72, 4.4, 0.24]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            <mesh position={[0, 5.24, zSign * 39.3]}>
              <boxGeometry args={[52.0, 0.04, 0.18]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          </group>
        ))}

        {/* 2 Papan Arah Selatan Bebas Kolom (x = ±3.7) */}
        {splitLeftTex && (
          <mesh position={[-3.7, 2.75, 35.46]}>
            <planeGeometry args={[5.4, 0.68]} />
            <meshBasicMaterial map={splitLeftTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
        {splitRightTex && (
          <mesh position={[3.7, 2.75, 35.46]}>
            <planeGeometry args={[5.4, 0.68]} />
            <meshBasicMaterial map={splitRightTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* Lampu Linear Plafon Terpusat di Tengah Koridor Baru (|X| = 30.6m) */}
        {([-1, 1] as Array<-1 | 1>).map((xSign, si) => (
          <group key={`mall-prom-${si}`}>
            {xSign > 0 ? (
              <mesh position={[30.6, 5.24, 0]}>
                <boxGeometry args={[0.18, 0.04, 68.0]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ) : (
              <>
                <mesh position={[-30.6, 5.24, -19.5]}>
                  <boxGeometry args={[0.18, 0.04, 29.0]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
                <mesh position={[-30.6, 5.24, 19.5]}>
                  <boxGeometry args={[0.18, 0.04, 29.0]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
                {[-2.48, 2.48].map((zw, wi) => (
                  <mesh key={`wster-${wi}`} position={[-29.45, 2.73, zw]} receiveShadow>
                    <boxGeometry args={[8.4, 5.46, 0.24]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                ))}
              </>
            )}

            {/* Dinding Kantong Tangga Gate A-D (|X| = 16.36 & 20.64, |Z| = 27.50..35.30) */}
            {([-1, 1] as Array<-1 | 1>).map((zSign, zi) => (
              <group key={`stwall-${si}-${zi}`}>
                <mesh position={[xSign * 16.36, 2.86, zSign * 31.4]} receiveShadow>
                  <boxGeometry args={[0.24, 5.72, 7.8]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 20.64, 2.86, zSign * 31.4]} receiveShadow>
                  <boxGeometry args={[0.24, 5.72, 7.8]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 21.18, 2.2, zSign * 27.32]} receiveShadow>
                  <boxGeometry args={[1.28, 4.4, 0.24]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* 3. AIRPORT-STYLE WINDOW SEATING, CHARGING BARS, EXPRESS KIOSKS & WATER STATIONS */}
        <ConcourseAirportLounge isDaylight={isDaylight} oakTex={oakTex} />

        {/* 4. NATURAL 3D RESTROOMS (TIMUR & BARAT) */}
        <ConcourseRestrooms oakTex={oakTex} />
        {/* 5. PAVILIUN MUSHOLA MANDIRI + LORONG KACA–OAK (BARAT-DAYA) */}
        <StandaloneMusholaPavilion
          isDaylight={isDaylight}
          isCutawayOverview={isCutawayOverview}
          oakTex={oakTex}
          lightsActive={lightsActive}
        />
        {/* 6. GARUDA FOOD & COFFEE HALL MANDIRI 30x20m + LORONG KACA (TENGGARA) */}
        <StandaloneFnbPavilion
          isDaylight={isDaylight}
          isCutawayOverview={isCutawayOverview}
          oakTex={oakTex}
          lightsActive={lightsActive}
        />

        {/* Proximity Warm Lights (Maks 4 PointLight -> 60 FPS!) */}
        {lightsActive && (
          <>
            <pointLight position={[0, 4.8, atriumCenterZ]} intensity={42} distance={34} color="#fffbeb" />
            <pointLight position={[28.8, 3.8, 8.0]} intensity={36} distance={30} color="#fff7ed" />
            <pointLight position={[28.8, 3.8, -8.0]} intensity={32} distance={28} color="#fffbeb" />
            <pointLight position={[-28.8, 3.8, 10.0]} intensity={32} distance={28} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}