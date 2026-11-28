"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createCampusTurfPbrSet,
  createPlazaPavingPbrSet,
} from "./ArenaTextures";
import {
  SOUTH_PLAZA_BOLLARD_XS,
  makeRoundedRectHoleAt,
  makeRoundedRectShapeAt,
} from "./exterior/exteriorConfig";
import { ExteriorRoadAndParking } from "./exterior/ExteriorRoadAndParking";
import { ExteriorVehicles } from "./exterior/ExteriorVehicles";
import { ExteriorLandscape } from "./exterior/ExteriorLandscape";
import { ExteriorFacadeAndSignage } from "./exterior/ExteriorFacadeAndSignage";
import { ExteriorStreetscape } from "./exterior/ExteriorStreetscape";
import { ExteriorTrafficSimulation } from "./exterior/ExteriorTrafficSimulation";

export interface ArenaExteriorCampusProps {
  isDaylight?: boolean;
  isCutawayOverview?: boolean;
  scoreboard?: ScoreboardInfo;
  simulationActive?: boolean;
}

const DEFAULT_SCOREBOARD: ScoreboardInfo = {
  competition: "Pro Futsal League 2026",
  homeCode: "BTS",
  awayCode: "BSP",
};

/**
 * V13 EXTERIOR STADIUM CAMPUS ORCHESTRATOR (Fase 1 + Fase 2 + Fase 3)
 */
export function ArenaExteriorCampusMesh({
  isDaylight = true,
  scoreboard = DEFAULT_SCOREBOARD,
  simulationActive = true,
}: ArenaExteriorCampusProps) {
  const turfPbr = useMemo(
    () => (typeof document !== "undefined" ? createCampusTurfPbrSet(isDaylight, 28, 28) : null),
    [isDaylight],
  );
  const plazaRingPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 0.22, 0.22) : null),
    [isDaylight],
  );
  const plazaSouthPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 16, 4) : null),
    [isDaylight],
  );
  const plazaWestPbr = useMemo(
    () => (typeof document !== "undefined" ? createPlazaPavingPbrSet(isDaylight, 5, 5) : null),
    [isDaylight],
  );

  const stoneApronRingGeom = useMemo(() => {
    const outer = makeRoundedRectShapeAt(0, 0, 39.2, 49.6, 12.6);
    outer.holes.push(makeRoundedRectHoleAt(0, 0, 33.8, 43.8, 8.4));
    return new THREE.ShapeGeometry(outer, 16);
  }, []);

  useEffect(() => {
    return () => {
      turfPbr?.dispose();
      plazaRingPbr?.dispose();
      plazaSouthPbr?.dispose();
      plazaWestPbr?.dispose();
      stoneApronRingGeom.dispose();
    };
  }, [turfPbr, plazaRingPbr, plazaSouthPbr, plazaWestPbr, stoneApronRingGeom]);

  const plazaTint = isDaylight ? "#f5f2ec" : "#aeb5c0";

  return (
    <group>
      {/* 1. SEAMLESS RADIAL TURF HORIZON */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 7.5]} receiveShadow={false}>
        <circleGeometry args={[380, 64]} />
        <meshStandardMaterial
          color="#ffffff"
          map={turfPbr?.map}
          roughness={0.95}
          metalness={0.01}
        />
      </mesh>

      {/* 2. ROAD NETWORK, ARTERIAL HIGHWAY, WALKING AREAS & PARKING */}
      <ExteriorRoadAndParking isDaylight={isDaylight} plazaPavingPbr={plazaWestPbr} />

      {/* 3. PBR STONE APRON, SOUTH FORECOURT PLAZA & PROMENADE BOLLARDS */}
      <group>
        <mesh
          geometry={stoneApronRingGeom}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.003, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={plazaTint}
            map={plazaRingPbr?.map}
            bumpMap={plazaRingPbr?.bumpMap}
            bumpScale={0.02}
            roughness={0.76}
          />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.003, 61.25]} receiveShadow>
          <planeGeometry args={[66.0, 14.5]} />
          <meshStandardMaterial
            color={plazaTint}
            map={plazaSouthPbr?.map}
            bumpMap={plazaSouthPbr?.bumpMap}
            bumpScale={0.02}
            roughness={0.76}
          />
        </mesh>

        {[0, 1].map((st) => (
          <mesh key={`est-${st}`} position={[0, 0.01 + st * 0.015, 55.6 - st * 0.85]} receiveShadow>
            <boxGeometry args={[16.0, 0.04, 1.05]} />
            <meshStandardMaterial color="#e7e2d8" roughness={0.62} />
          </mesh>
        ))}

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44.5, -0.003, -39.5]} receiveShadow>
          <planeGeometry args={[21.0, 16.0]} />
          <meshStandardMaterial
            color={plazaTint}
            map={plazaWestPbr?.map}
            bumpMap={plazaWestPbr?.bumpMap}
            bumpScale={0.02}
            roughness={0.76}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-44.5, -0.003, 35.5]} receiveShadow>
          <planeGeometry args={[21.0, 21.0]} />
          <meshStandardMaterial
            color={plazaTint}
            map={plazaWestPbr?.map}
            bumpMap={plazaWestPbr?.bumpMap}
            bumpScale={0.02}
            roughness={0.76}
          />
        </mesh>

        {SOUTH_PLAZA_BOLLARD_XS.map((bx, bi) => (
          <group key={`sbol-${bi}`} position={[bx, -0.003, 67.4]}>
            <mesh position={[0, 0.42, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.125, 0.84, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <cylinderGeometry args={[0.115, 0.115, 0.06, 10]} />
              <meshBasicMaterial color={isDaylight ? "#fef3c7" : "#fde047"} />
            </mesh>
          </group>
        ))}
        {[-28, -20, -12, -4, 4, 12, 20, 28].map((bz, bi) => (
          <group key={`ebol-${bi}`} position={[38.8, -0.003, bz]}>
            <mesh position={[0, 0.4, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.115, 0.8, 10]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.28} />
            </mesh>
            <mesh position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.104, 0.104, 0.05, 10]} />
              <meshBasicMaterial color={isDaylight ? "#fef3c7" : "#fde047"} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 4. VEHICLES & V18 LIVING EXTERIOR TRAFFIC */}
      <ExteriorVehicles isDaylight={isDaylight} />
      <ExteriorTrafficSimulation isDaylight={isDaylight} simulationActive={simulationActive} />

      {/* 5. TROPICAL LANDSCAPE, ROYAL PALMS, HEDGES & PERIMETER FENCE */}
      <ExteriorLandscape isDaylight={isDaylight} />

      {/* 6. MAIN PORTAL, PYLON SIGN, LED MATCHDAY TOTEMS, FLAGPOLES & STREET LAMPS */}
      <ExteriorFacadeAndSignage isDaylight={isDaylight} scoreboard={scoreboard} />

      {/* 7. LIVING SIDEWALK, TRANSIT SHELTERS, BIKE RACKS, REST POCKETS & WAYFINDING */}
      <ExteriorStreetscape isDaylight={isDaylight} plazaPavingPbr={plazaWestPbr} />
    </group>
  );
}