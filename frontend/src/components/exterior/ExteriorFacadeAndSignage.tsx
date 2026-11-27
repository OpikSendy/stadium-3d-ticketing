"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ScoreboardInfo,
  createMainPortalSignTexture,
  createMatchdayTotemTexture,
  createNightLightPoolTexture,
  createPylonSignTexture,
  createWayfindingTotemTexture,
  createWoodPlankTexture,
} from "../ArenaTextures";

interface ExteriorFacadeAndSignageProps {
  isDaylight: boolean;
  scoreboard: ScoreboardInfo;
}

/**
 * Gerbang Utama Selatan (X = 0, Z = +86.0, span 18.8m melewati Boulevard + 2 trotoar, clear height 5.6m).
 */
function SouthMainEntrancePortal({
  isDaylight,
  oakTex,
  portalSignTex,
}: {
  isDaylight: boolean;
  oakTex: THREE.CanvasTexture | null;
  portalSignTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={[0, 0, 86.0]}>
      {/* 2 Pilar Monumen Kiri & Kanan (X = ±9.2, tepat menyambung Pagar Perimeter Selatan) */}
      {[-9.2, 9.2].map((px, pi) => (
        <group key={`mpil-${pi}`} position={[px, 0, 0]}>
          {/* Plinth Beton Dasar */}
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 1.1, 2.35]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          </mesh>
          {/* Badan Pilar Travertine + Trim Baja Gelap */}
          <mesh position={[0, 3.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.25, 4.9, 1.85]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.72} />
          </mesh>
          {/* Aksen Kisi Kayu Oak Sisi Depan & Belakang Pilar */}
          <mesh position={[0, 3.2, 0.94]}>
            <boxGeometry args={[0.78, 4.4, 0.08]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          <mesh position={[0, 3.2, -0.94]}>
            <boxGeometry args={[0.78, 4.4, 0.08]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          {/* Garis LED Vertikal Aksen Pilar */}
          <mesh position={[pi === 0 ? 0.64 : -0.64, 3.35, 0]}>
            <boxGeometry args={[0.05, 4.4, 0.16]} />
            <meshBasicMaterial color={isDaylight ? "#10b981" : "#34d399"} />
          </mesh>
        </group>
      ))}

      {/* Balok Kanopi Gapura Arsitektural (Clear Height 5.6m) */}
      <group position={[0, 6.28, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[20.8, 1.38, 2.4]} />
          <meshStandardMaterial color="#1e293b" metalness={0.58} roughness={0.38} />
        </mesh>
        {/* Lis Atap Atas Aluminium Cerah */}
        <mesh position={[0, 0.76, 0]}>
          <boxGeometry args={[21.2, 0.16, 2.55]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.35} />
        </mesh>
        {/* Plafon Bawah Kayu Oak + Downlight Strip */}
        <mesh position={[0, -0.71, 0]}>
          <boxGeometry args={[17.8, 0.06, 2.1]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
        </mesh>
        <mesh position={[0, -0.75, 0]}>
          <boxGeometry args={[16.2, 0.03, 0.24]} />
          <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
        </mesh>

        {/* Papan Nama GARUDAFUTSAL ARENA 2-Sisi (Menghadap Jalan Arteri +Z & Kampus -Z) */}
        {portalSignTex && (
          <>
            <mesh position={[0, 0.02, 1.26]}>
              <planeGeometry args={[13.2, 1.24]} />
              <meshBasicMaterial map={portalSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[0, 0.02, -1.26]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[13.2, 1.24]} />
              <meshBasicMaterial map={portalSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

/**
 * Menara Pylon Sign di Persimpangan Jalan Raya Arteri Selatan (X = +12.6, Z = +105.5).
 */
function ArterialLandmarkPylon({
  position,
  isDaylight,
  pylonTex,
}: {
  position: [number, number, number];
  isDaylight: boolean;
  pylonTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, -0.22, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.56, 1.1]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
      </mesh>
      <mesh position={[0, 3.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.55, 6.2, 0.58]} />
        <meshStandardMaterial color="#0f172a" metalness={0.52} roughness={0.38} />
      </mesh>
      {/* Strip Aksen Samping Emerald */}
      {[-1.3, 1.3].map((sx, si) => (
        <mesh key={`pyl-s-${si}`} position={[sx, 3.65, 0]}>
          <boxGeometry args={[0.08, 6.0, 0.42]} />
          <meshBasicMaterial color={isDaylight ? "#059669" : "#34d399"} />
        </mesh>
      ))}
      {pylonTex && (
        <>
          <mesh position={[0, 3.72, 0.305]}>
            <planeGeometry args={[2.35, 5.65]} />
            <meshBasicMaterial map={pylonTex} />
          </mesh>
          <mesh position={[0, 3.72, -0.305]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[2.35, 5.65]} />
            <meshBasicMaterial map={pylonTex} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * LED Matchday Totem di South Forecourt (sinkron match BTS vs BSP).
 */
function MatchdayLedTotem({
  position,
  rotY = 0,
  tex,
}: {
  position: [number, number, number];
  rotY?: number;
  tex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.28, 0.72]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
      </mesh>
      <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 3.52, 0.32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.58} roughness={0.34} />
      </mesh>
      {tex && (
        <>
          <mesh position={[0, 2.08, 0.17]}>
            <planeGeometry args={[1.24, 3.12]} />
            <meshBasicMaterial map={tex} />
          </mesh>
          <mesh position={[0, 2.08, -0.17]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.24, 3.12]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Totem Wayfinding Zona (2.6m tinggi).
 */
function WayfindingTotem({
  position,
  rotY = 0,
  tex,
}: {
  position: [number, number, number];
  rotY?: number;
  tex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[1.05, 0.2, 0.45]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <boxGeometry args={[0.88, 2.4, 0.2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
      </mesh>
      {tex && (
        <>
          <mesh position={[0, 1.4, 0.11]}>
            <planeGeometry args={[0.78, 2.15]} />
            <meshBasicMaterial map={tex} />
          </mesh>
          <mesh position={[0, 1.4, -0.11]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.78, 2.15]} />
            <meshBasicMaterial map={tex} />
          </mesh>
        </>
      )}
    </group>
  );
}

/**
 * Tiang Bendera Seremonial (Stainless Steel 8.2m + Bendera).
 */
function CeremonialFlagpole({
  position,
  topColor,
  bottomColor,
}: {
  position: [number, number, number];
  topColor: string;
  bottomColor: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[0.24, 0.3, 0.28, 10]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.76} />
      </mesh>
      <mesh position={[0, 4.15, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.08, 8.1, 10]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[0, 8.26, 0]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.8} roughness={0.22} />
      </mesh>
      {/* Bendera berkibar ke arah +X */}
      <group position={[0.92, 7.38, 0]} rotation={[0, 0.18, 0]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <boxGeometry args={[1.76, 0.52, 0.025]} />
          <meshStandardMaterial color={topColor} roughness={0.72} />
        </mesh>
        <mesh position={[0, -0.26, 0]} castShadow>
          <boxGeometry args={[1.76, 0.52, 0.025]} />
          <meshStandardMaterial color={bottomColor} roughness={0.72} />
        </mesh>
      </group>
    </group>
  );
}

function CampusStreetLamp({
  position,
  rotY = 0,
  isDaylight,
  lightPoolTex,
}: {
  position: [number, number, number];
  rotY?: number;
  isDaylight: boolean;
  lightPoolTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 6.4, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0.62, 6.32, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[1.35, 0.08, 0.12]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[1.15, 6.18, 0]}>
        <boxGeometry args={[0.48, 0.06, 0.24]} />
        <meshBasicMaterial color={isDaylight ? "#f8fafc" : "#fef08a"} />
      </mesh>
      {/* Ground Light Pool Decal otomatis menyala di Mode Malam (0 PointLight GPU cost) */}
      {!isDaylight && lightPoolTex && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.35, 0.04, 0]}>
          <planeGeometry args={[9.5, 9.5]} />
          <meshBasicMaterial
            map={lightPoolTex}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function ExteriorFacadeAndSignage({
  isDaylight,
  scoreboard,
}: ExteriorFacadeAndSignageProps) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const portalSignTex = useMemo(
    () => (typeof document !== "undefined" ? createMainPortalSignTexture() : null),
    [],
  );
  const pylonTex = useMemo(
    () => (typeof document !== "undefined" ? createPylonSignTexture() : null),
    [],
  );
  const matchdayTex = useMemo(
    () => (typeof document !== "undefined" ? createMatchdayTotemTexture(scoreboard) : null),
    [scoreboard.competition, scoreboard.homeCode, scoreboard.awayCode],
  );
  const lightPoolTex = useMemo(
    () => (typeof document !== "undefined" ? createNightLightPoolTexture() : null),
    [],
  );

  const wayfindingTextures = useMemo(() => {
    if (typeof document === "undefined") return null;
    return {
      p1: createWayfindingTotemTexture("P1", "PARKIR MOBIL", "48 SLOT · DISABILITAS", "#0284c7"),
      eastGate: createWayfindingTotemTexture("GATE", "TRIBUN TIMUR", "BLOK T1–T3 · SKY VIP", "#059669"),
      p2: createWayfindingTotemTexture("P2", "PARKIR MOTOR", "40 SLOT · BERATAP", "#d97706"),
      westBus: createWayfindingTotemTexture("BUS", "TEAM ARRIVAL", "OFFICIALS ONLY", "#dc2626"),
      northGate: createWayfindingTotemTexture("GATE", "TRIBUN UTARA", "GATE A · GATE B", "#059669"),
    };
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      portalSignTex?.dispose();
      pylonTex?.dispose();
      matchdayTex?.dispose();
      lightPoolTex?.dispose();
      wayfindingTextures?.p1.dispose();
      wayfindingTextures?.eastGate.dispose();
      wayfindingTextures?.p2.dispose();
      wayfindingTextures?.westBus.dispose();
      wayfindingTextures?.northGate.dispose();
    };
  }, [oakTex, portalSignTex, pylonTex, matchdayTex, lightPoolTex, wayfindingTextures]);

  const streetLamps: Array<[number, number, number, number]> = [
    [-26, -0.003, 68.5, -Math.PI / 2],
    [26, -0.003, 68.5, -Math.PI / 2],
    [-54, -0.06, 68.5, -Math.PI / 2],
    [80.8, -0.06, 38, Math.PI],
    [80.8, -0.06, 0, Math.PI],
    [80.8, -0.06, -38, Math.PI],
    [-70.8, -0.06, 36, 0],
    [-70.8, -0.06, -36, 0],
    [-26, -0.06, -53.0, Math.PI / 2],
    [26, -0.06, -53.0, Math.PI / 2],
    // Lampu Jalan Main Boulevard Selatan
    [-7.4, 0.06, 94.0, 0],
    [7.4, 0.06, 94.0, Math.PI],
    [-7.4, 0.06, 105.0, 0],
    [7.4, 0.06, 105.0, Math.PI],
  ];

  return (
    <group>
      {/* 1. GERBANG UTAMA SELATAN (Z = +86.0) */}
      <SouthMainEntrancePortal
        isDaylight={isDaylight}
        oakTex={oakTex}
        portalSignTex={portalSignTex}
      />

      {/* 2. LANDMARK PYLON SIGN PERSIMPANGAN JALAN RAYA ARTERI */}
      <ArterialLandmarkPylon
        position={[13.2, -0.04, 105.2]}
        isDaylight={isDaylight}
        pylonTex={pylonTex}
      />

      {/* 3. 2x LED MATCHDAY TOTEM SOUTH FORECOURT (Sinkron Match BTS vs BSP) */}
      <MatchdayLedTotem position={[-7.8, -0.003, 65.2]} rotY={0.22} tex={matchdayTex} />
      <MatchdayLedTotem position={[7.8, -0.003, 65.2]} rotY={-0.22} tex={matchdayTex} />

      {/* 4. 6 TIANG BENDERA SEREMONIAL (Mengapit South Forecourt Plaza) */}
      <CeremonialFlagpole position={[-28.2, -0.003, 65.8]} topColor="#dc2626" bottomColor="#f8fafc" />
      <CeremonialFlagpole position={[-24.6, -0.003, 65.8]} topColor="#059669" bottomColor="#065f46" />
      <CeremonialFlagpole position={[-21.0, -0.003, 65.8]} topColor="#1e3a8a" bottomColor="#f59e0b" />
      <CeremonialFlagpole position={[21.0, -0.003, 65.8]} topColor="#1e3a8a" bottomColor="#f59e0b" />
      <CeremonialFlagpole position={[24.6, -0.003, 65.8]} topColor="#059669" bottomColor="#065f46" />
      <CeremonialFlagpole position={[28.2, -0.003, 65.8]} topColor="#dc2626" bottomColor="#f8fafc" />

      {/* 5. 5 TOTEM WAYFINDING ZONA KAMPUS */}
      {wayfindingTextures && (
        <>
          <WayfindingTotem position={[62.6, -0.04, 66.2]} rotY={0} tex={wayfindingTextures.p1} />
          <WayfindingTotem position={[39.6, 0.0, 3.2]} rotY={Math.PI / 2} tex={wayfindingTextures.eastGate} />
          <WayfindingTotem position={[-36.8, -0.02, 51.4]} rotY={Math.PI / 4} tex={wayfindingTextures.p2} />
          <WayfindingTotem position={[-65.4, -0.02, -3.4]} rotY={-Math.PI / 2} tex={wayfindingTextures.westBus} />
          <WayfindingTotem position={[4.4, -0.02, -51.6]} rotY={Math.PI} tex={wayfindingTextures.northGate} />
        </>
      )}

      {/* 6. LAMPU JALAN KAMPUS + BOULEVARD SELATAN */}
      {streetLamps.map(([lx, ly, lz, lrot], li) => (
        <CampusStreetLamp
          key={`slamp-${li}`}
          position={[lx, ly, lz]}
          rotY={lrot}
          isDaylight={isDaylight}
          lightPoolTex={lightPoolTex}
        />
      ))}
      {/* 7. NIGHT MATCHDAY GROUND GLOW (Gerbang Utama Selatan & Fasad Depan South Atrium) */}
      {!isDaylight && lightPoolTex && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 86.0]}>
            <planeGeometry args={[21.0, 11.0]} />
            <meshBasicMaterial
              map={lightPoolTex}
              transparent
              opacity={0.66}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 57.6]}>
            <planeGeometry args={[22.0, 10.5]} />
            <meshBasicMaterial
              map={lightPoolTex}
              transparent
              opacity={0.62}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}