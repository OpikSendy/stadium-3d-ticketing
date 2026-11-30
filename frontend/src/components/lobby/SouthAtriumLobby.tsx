"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  PbrTextureSet,
  createJerseyTexture,
  createSignTexture,
  createTerrazzoPbrSet,
  createWoodPlankTexture,
} from "../ArenaTextures";
import {
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
  SwivelOperatorChair,
} from "../OrganicFurnitureGeometry";
import { OUTER_WALL_Z, SOUTH_ATRIUM_Z } from "../IndoorArenaMesh";

interface SouthAtriumLobbyProps {
  isDaylight: boolean;
  isCutawayOverview: boolean;
  oakTex: THREE.CanvasTexture | null;
}

/**
 * Tiang Antrean Retractable Belt Stanchion (Stainless + Pita Emerald).
 */
function QueueStanchionRow({
  z,
  xs,
}: {
  z: number;
  xs: number[];
}) {
  return (
    <group position={[0, 0, z]}>
      {xs.map((x, i) => (
        <React.Fragment key={`st-${i}`}>
          <group position={[x, 0, 0]}>
            <mesh position={[0, 0.02, 0]} receiveShadow>
              <cylinderGeometry args={[0.16, 0.17, 0.04, 14]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.028, 0.032, 0.92, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
            </mesh>
          </group>
          {i < xs.length - 1 && (
            <mesh position={[(x + xs[i + 1]) / 2, 0.82, 0]}>
              <boxGeometry args={[Math.abs(xs[i + 1] - x) - 0.06, 0.055, 0.012]} />
              <meshStandardMaterial color="#059669" roughness={0.65} />
            </mesh>
          )}
        </React.Fragment>
      ))}
    </group>
  );
}

/**
 * Jalur Antrean Zig-Zag 2-Lajur di Depan Box Office (Stainless + Pita Emerald + Papan Antrean).
 */
function ZigZagBoxOfficeQueue({
  position,
  signTex,
}: {
  position: [number, number, number];
  signTex: THREE.CanvasTexture | null;
}) {
  const Post = ({ x, z }: { x: number; z: number }) => (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[0.15, 0.16, 0.04, 14]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.03, 0.92, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
      </mesh>
    </group>
  );

  const Belt = ({ a, b }: { a: [number, number]; b: [number, number] }) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz);
    return (
      <mesh
        position={[(a[0] + b[0]) / 2, 0.82, (a[1] + b[1]) / 2]}
        rotation={[0, -Math.atan2(dz, dx), 0]}
      >
        <boxGeometry args={[Math.max(0.1, len - 0.06), 0.052, 0.012]} />
        <meshStandardMaterial color="#059669" roughness={0.65} />
      </mesh>
    );
  };

  // Zig-zag 2 baris rapi: depan z=+1.85, tengah z=+0.95, belakang terbuka menghadap meja Box Office
  return (
    <group position={position}>
      {/* Baris Depan (masuk dari sisi kanan x=+2.2) */}
      <Post x={-2.3} z={1.85} />
      <Post x={-0.6} z={1.85} />
      <Post x={1.1} z={1.85} />
      <Belt a={[-2.3, 1.85]} b={[-0.6, 1.85]} />
      <Belt a={[-0.6, 1.85]} b={[1.1, 1.85]} />

      {/* Penutup Samping Kiri & Kanan */}
      <Post x={-2.3} z={0.85} />
      <Post x={2.2} z={0.85} />
      <Belt a={[-2.3, 1.85]} b={[-2.3, 0.85]} />

      {/* Sekat Tengah Zig-Zag (berbelok ke kiri lalu maju ke loket) */}
      <Post x={-0.8} z={0.95} />
      <Post x={0.7} z={0.95} />
      <Post x={2.2} z={0.95} />
      <Belt a={[-0.8, 0.95]} b={[0.7, 0.95]} />
      <Belt a={[0.7, 0.95]} b={[2.2, 0.95]} />

      {/* Papan Kecil "ANTRIAN TIKET" di Tiang Masuk Kanan */}
      {signTex && (
        <group position={[2.2, 1.12, 0.95]}>
          <mesh>
            <boxGeometry args={[0.42, 0.28, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.38, 0.23]} />
            <meshBasicMaterial map={signTex} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Keset Pintu Masuk Karet Berbingkai Aluminium + Rak Payung Stainless.
 */
function EntranceFloorMat({
  position,
  width,
  depth,
  rotY = 0,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  rotY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.008, 0]} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.014, depth + 0.08]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[width, 0.016, depth]} />
        <meshStandardMaterial color="#1f242c" roughness={0.95} />
      </mesh>
    </group>
  );
}

function StandingDirectoryKiosk({
  position,
  rotY = 0,
  screenTex,
}: {
  position: [number, number, number];
  rotY?: number;
  screenTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[0.78, 0.06, 0.46]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.96, 0]} castShadow>
        <boxGeometry args={[0.68, 1.82, 0.12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.34} />
      </mesh>
      <mesh position={[0, 1.88, 0]}>
        <boxGeometry args={[0.7, 0.04, 0.14]} />
        <meshStandardMaterial color="#059669" roughness={0.35} />
      </mesh>
      {screenTex && (
        <>
          <mesh position={[0, 1.14, 0.066]}>
            <planeGeometry args={[0.58, 1.04]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>
          <mesh position={[0, 1.14, -0.066]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.58, 1.04]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function SouthAtriumLobby({
  isDaylight,
  isCutawayOverview,
  oakTex,
}: SouthAtriumLobbyProps) {
  const atriumTerrazzo: PbrTextureSet | null = useMemo(
    () => (typeof document !== "undefined" ? createTerrazzoPbrSet(isDaylight, 14, 3) : null),
    [isDaylight],
  );
  const walnutTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("walnut", 2, 2) : null),
    [],
  );
  const atriumBrandSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDAFUTSAL ARENA", {
            width: 1536,
            height: 176,
            bg: "#0f172a",
            fg: "#ffffff",
            fontSize: 96,
            border: "#10b981",
          })
        : null,
    [],
  );
  const mainEntranceSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MAIN ENTRANCE  ·  SMART QR TICKET CHECKPOINT", {
            width: 1408,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#10b981",
          })
        : null,
    [],
  );
  const infoDeskTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BOX OFFICE & PUSAT INFORMASI", {
            width: 896,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#10b981",
          })
        : null,
    [],
  );
  const infoBoardTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GATE A/D: BARAT  ·  GATE B/C: TIMUR  ·  LIFT DI GATE C & D", {
            width: 1280,
            height: 144,
            bg: "#090d16",
            fg: "#34d399",
            fontSize: 38,
            border: "#1e293b",
          })
        : null,
    [],
  );
  const storeSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA OFFICIAL MERCH STORE", {
            width: 896,
            height: 112,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 42,
            border: "#d97706",
          })
        : null,
    [],
  );
  const foodHallDirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA FOOD & COFFEE HALL →", {
            width: 768,
            height: 96,
            bg: "#0f172a",
            fg: "#fde68a",
            fontSize: 38,
            border: "#d97706",
          })
        : null,
    [],
  );
  const homeJerseyTex = useMemo(
    () => (typeof document !== "undefined" ? createJerseyTexture("10", "home") : null),
    [],
  );
  const awayJerseyTex = useMemo(
    () => (typeof document !== "undefined" ? createJerseyTexture("7", "away") : null),
    [],
  );
  const queueSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("ANTRIAN TIKET", {
            width: 384,
            height: 224,
            bg: "#064e3b",
            fg: "#fef3c7",
            fontSize: 44,
            border: "#10b981",
          })
        : null,
    [],
  );
  const directoryKioskTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("PETA ARENA  ·  GATE A–D · MUSHOLA · FOOD HALL", {
            width: 512,
            height: 896,
            bg: "#090d16",
            fg: "#34d399",
            fontSize: 32,
            border: "#059669",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      atriumTerrazzo?.dispose();
      walnutTex?.dispose();
      atriumBrandSignTex?.dispose();
      mainEntranceSignTex?.dispose();
      infoDeskTex?.dispose();
      infoBoardTex?.dispose();
      storeSignTex?.dispose();
      foodHallDirTex?.dispose();
      homeJerseyTex?.dispose();
      awayJerseyTex?.dispose();
      queueSignTex?.dispose();
      directoryKioskTex?.dispose();
    };
  }, [
    atriumTerrazzo,
    walnutTex,
    atriumBrandSignTex,
    mainEntranceSignTex,
    infoDeskTex,
    infoBoardTex,
    storeSignTex,
    foodHallDirTex,
    homeJerseyTex,
    awayJerseyTex,
    queueSignTex,
    directoryKioskTex,
  ]);

  const turnstilePedestalXs = [-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0];
  const atriumBaffleXs = [
    -23.4, -20.8, -18.2, -15.6, -13.0, -10.4, -7.8, -5.2, -2.6, 0.0, 2.6, 5.2, 7.8, 10.4, 13.0,
    15.6, 18.2, 20.8, 23.4,
  ];
  const atriumCenterZ = (OUTER_WALL_Z + SOUTH_ATRIUM_Z) / 2; // +49.0m
  const atriumDepth = SOUTH_ATRIUM_Z - OUTER_WALL_Z; // 10.0m

  return (
    <group>
      {/* ==================== 1. KANOPI UTAMA BATU-KAYU OAK & BRAND SIGNAGE (Z = +54.0m) ==================== */}
      <group position={[0, 0, SOUTH_ATRIUM_Z]}>
        <mesh position={[0, 5.64, -0.15]} castShadow receiveShadow>
          <boxGeometry args={[52.4, 0.44, 1.4]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
        <mesh position={[0, 5.42, 0.9]} castShadow receiveShadow>
          <boxGeometry args={[17.4, 0.44, 4.4]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
        </mesh>
        {/* Fascia Brand Identity "GARUDAFUTSAL ARENA" flush bibir depan kanopi + anti Z-fighting */}
        <group position={[0, 5.42, 3.16]}>
          <mesh castShadow>
            <boxGeometry args={[13.2, 0.64, 0.18]} />
            <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.34, 0.01]}>
            <boxGeometry args={[13.28, 0.05, 0.22]} />
            <meshStandardMaterial color="#059669" roughness={0.35} />
          </mesh>
          {atriumBrandSignTex && (
            <mesh position={[0, 0, 0.12]}>
              <planeGeometry args={[12.6, 0.54]} />
              <meshBasicMaterial map={atriumBrandSignTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          )}
        </group>
        {/* Strip Lampu LED Hangat Bawah Kanopi Kedatangan Selatan */}
        <mesh position={[0, 5.18, 1.45]}>
          <boxGeometry args={[15.2, 0.035, 0.18]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        {[-8.3, 8.3].map((xc, ci) => (
          <mesh key={`wcan-${ci}`} position={[xc, 2.8, 0.9]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 5.6, 4.4]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.74} />
          </mesh>
        ))}
        {[-7.95, 7.95].map((xc, ci) => (
          <mesh key={`wcan-oak-${ci}`} position={[xc, 2.7, 0.9]}>
            <boxGeometry args={[0.12, 5.4, 4.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a8794b" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* ==================== 2. LANTAI TERRAZZO PBR & DINDING KACA ATRIUM ==================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, atriumCenterZ - 0.15]} receiveShadow>
        <planeGeometry args={[51.8, atriumDepth - 0.2]} />
        <meshStandardMaterial
          color="#ffffff"
          map={atriumTerrazzo?.map}
          roughnessMap={atriumTerrazzo?.roughnessMap}
          roughness={0.36}
          metalness={0.04}
        />
      </mesh>
      {/* V19: Keset Pintu Masuk Utama & Portal Food Hall + Rak Payung + 2 Digital Directory Kiosk */}
      <EntranceFloorMat position={[0, 0.016, 53.35]} width={11.8} depth={1.75} />
      <EntranceFloorMat position={[25.15, 0.016, 51.5]} width={1.05} depth={3.1} />
      {[-7.55, 7.55].map((ux, ui) => (
        <group key={`umbst-${ui}`} position={[ux, 0.016, 53.05]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.14, 0.68, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.76} roughness={0.28} />
          </mesh>
          <mesh position={[0.04, 0.54, 0]} rotation={[0, 0, -0.14]}>
            <cylinderGeometry args={[0.018, 0.018, 0.56, 8]} />
            <meshStandardMaterial color={ui === 0 ? "#059669" : "#1d4ed8"} roughness={0.6} />
          </mesh>
        </group>
      ))}
      <StandingDirectoryKiosk position={[-9.8, 0.016, 52.0]} rotY={0.24} screenTex={directoryKioskTex} />
      <StandingDirectoryKiosk position={[9.8, 0.016, 52.0]} rotY={-0.24} screenTex={directoryKioskTex} />

      {/* Dinding Samping Barat Atrium (solid) */}
      <mesh position={[-25.9, 2.9, atriumCenterZ - 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.36, 5.8, atriumDepth - 0.2]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.78} />
      </mesh>

      {/* Dinding Samping Timur Atrium: Portal 3.4m (z = +49.8..+53.2) Menuju Glass-Oak Gallery Food Hall */}
      <group position={[25.9, 0, 0]}>
        <mesh position={[0, 2.9, 46.9]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 5.8, 5.8]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.9, 53.55]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 5.8, 0.7]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.34, 51.5]} castShadow receiveShadow>
          <boxGeometry args={[0.36, 2.92, 3.4]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.78} />
        </mesh>
        {[49.82, 53.18].map((zp, pi) => (
          <mesh key={`fhp-${pi}`} position={[0, 1.44, zp]}>
            <boxGeometry args={[0.42, 2.88, 0.12]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 2.9, 51.5]}>
          <boxGeometry args={[0.42, 0.12, 3.48]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
        </mesh>
        {foodHallDirTex && (
          <mesh position={[-0.22, 3.48, 51.5]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[3.2, 0.42]} />
            <meshBasicMaterial map={foodHallDirTex} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        )}
      </group>

      {/* Curtain-Wall Kaca Depan Atrium (Z = +53.75m) */}
      {[-17.1, 17.1].map((xf, fi) => (
        <group key={`atrf-${fi}`} position={[xf, 2.9, SOUTH_ATRIUM_Z - 0.25]}>
          <mesh>
            <boxGeometry args={[17.2, 5.72, 0.1]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.24}
              roughness={0.08}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          {[-6.4, -3.2, 0.0, 3.2, 6.4].map((xm, mi) => (
            <mesh key={`atrmul-${mi}`} position={[xm, 0, 0]}>
              <boxGeometry args={[0.1, 5.76, 0.14]} />
              <meshStandardMaterial color="#2d2a26" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
          <mesh position={[0, 2.55, 0]}>
            <boxGeometry args={[17.4, 0.62, 0.36]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.78} />
          </mesh>
        </group>
      ))}

      {/* Plafon Kisi Kayu Oak Atrium 5.8m */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[0, 5.72, atriumCenterZ - 0.1]}>
            <boxGeometry args={[52.0, 0.24, atriumDepth]} />
            <meshStandardMaterial color="#ebe6dd" roughness={0.78} />
          </mesh>
          {atriumBaffleXs.map((bx, bi) => (
            <mesh key={`abaf-${bi}`} position={[bx, 5.44, atriumCenterZ - 0.1]}>
              <boxGeometry args={[0.16, 0.3, atriumDepth - 0.5]} />
              <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
            </mesh>
          ))}
          {[-16.0, 0.0, 16.0].map((lx, li) => (
            <mesh key={`aled-${li}`} position={[lx, 5.56, atriumCenterZ - 0.1]}>
              <boxGeometry args={[0.16, 0.04, atriumDepth - 1.0]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== 3. SAYAP BARAT ATRIUM: BOX OFFICE, INFO & WAITING LOUNGE ==================== */}
      <group position={[-16.4, 0, 47.6]}>
        {/* Dinding Aksen Kisi Kayu Belakang Box Office + Layar Info Digital */}
        <mesh position={[0, 2.0, -3.1]} receiveShadow>
          <boxGeometry args={[7.4, 3.8, 0.16]} />
          <meshStandardMaterial map={oakTex || undefined} color="#96683d" roughness={0.54} />
        </mesh>
        {infoBoardTex && (
          <group position={[0, 2.62, -2.96]}>
            <mesh>
              <boxGeometry args={[5.8, 0.86, 0.08]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.055]}>
              <planeGeometry args={[5.55, 0.72]} />
              <meshBasicMaterial map={infoBoardTex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          </group>
        )}

        {/* Meja Resepsionis Travertine + Fluted Oak + Top Kuarsa */}
        <mesh position={[0, 0.54, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.08, 0.92]} />
          <meshStandardMaterial color="#d8d3ca" roughness={0.62} />
        </mesh>
        {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((fx, fi) => (
          <mesh key={`flut-${fi}`} position={[fx, 0.54, -0.02]}>
            <boxGeometry args={[0.12, 1.02, 0.04]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
          </mesh>
        ))}
        <mesh position={[0, 1.11, -0.48]}>
          <boxGeometry args={[6.6, 0.08, 1.08]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.22} />
        </mesh>
        {infoDeskTex && (
          <mesh position={[0, 0.62, 0.015]}>
            <planeGeometry args={[4.6, 0.52]} />
            <meshBasicMaterial map={infoDeskTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* 2 Workstation Monitor + 2 Kursi Staf Ergonomis */}
        {[-1.55, 1.55].map((mx, mi) => (
          <React.Fragment key={`bmon-${mi}`}>
            <group position={[mx, 1.38, -0.56]}>
              <mesh>
                <boxGeometry args={[0.56, 0.36, 0.04]} />
                <meshStandardMaterial color="#0f172a" metalness={0.5} />
              </mesh>
              <mesh position={[0, 0, -0.025]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.5, 0.31]} />
                <meshBasicMaterial color="#38bdf8" />
              </mesh>
            </group>
            <SwivelOperatorChair position={[mx, 0.02, -1.48]} rotationY={Math.PI} accentColor="#1e293b" />
          </React.Fragment>
        ))}

        {/* Area Duduk Tunggu Natural Sayap Barat */}
        <OrganicIkeaSofa2Seater position={[-5.6, 0.02, 2.2]} rotationY={Math.PI / 2} fabricColor="#dcd5c9" />
        <OvalWalnutCoffeeTable position={[-4.2, 0.02, 2.2]} rotationY={Math.PI / 2} rx={0.62} rz={0.38} />
        <PottedMonsteraPlant position={[-5.6, 0.02, 4.1]} />
        <PottedMonsteraPlant position={[4.1, 0.02, -1.6]} />
        {/* V19: Tiang Antrean Zig-Zag 2-Lajur Depan Box Office */}
        <ZigZagBoxOfficeQueue position={[0, 0.016, 0.55]} signTex={queueSignTex} />
      </group>

      {/* ==================== 4. SAYAP TIMUR ATRIUM: GARUDA OFFICIAL STORE & LOUNGE ==================== */}
      <group position={[16.2, 0, 47.6]}>
        {/* Dinding Display Merch Kayu Walnut + 4 Jersey Gantung BTS & BSP */}
        <mesh position={[0, 2.0, -3.1]} receiveShadow>
          <boxGeometry args={[7.4, 3.8, 0.16]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#6b462b" roughness={0.52} />
        </mesh>
        {[-2.4, -0.8, 0.8, 2.4].map((jx, ji) => {
          const tex = ji % 2 === 0 ? homeJerseyTex : awayJerseyTex;
          return (
            <group key={`mjers-${ji}`} position={[jx, 2.15, -2.92]}>
              {/* Lampu sorot rak kecil */}
              <mesh position={[0, 0.85, 0.12]}>
                <boxGeometry args={[0.9, 0.04, 0.16]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
              {tex && (
                <mesh>
                  <planeGeometry args={[0.92, 1.16]} />
                  <meshBasicMaterial map={tex} transparent />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Meja Kasir & Etalase Merch */}
        <mesh position={[0, 0.54, -0.5]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 1.08, 0.92]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.11, -0.48]}>
          <boxGeometry args={[6.4, 0.08, 1.06]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.22} />
        </mesh>
        {storeSignTex && (
          <mesh position={[0, 0.62, 0.015]}>
            <planeGeometry args={[4.6, 0.52]} />
            <meshBasicMaterial map={storeSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}

        {/* Etalase Kaca Bola Futsal & Merchandise di Atas Counter */}
        {[-1.8, 1.8].map((bx, bi) => (
          <group key={`balldisp-${bi}`} position={[bx, 1.38, -0.48]}>
            <mesh>
              <boxGeometry args={[0.72, 0.46, 0.52]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.05} depthWrite={false} />
            </mesh>
            <mesh position={[0, -0.06, 0]} castShadow>
              <sphereGeometry args={[0.13, 14, 12]} />
              <meshStandardMaterial color={bi === 0 ? "#f8fafc" : "#f59e0b"} roughness={0.42} />
            </mesh>
          </group>
        ))}

        {/* Area Duduk Santai Sayap Timur */}
        <OrganicIkeaSofa2Seater position={[1.5, 0.02, 3.3]} rotationY={Math.PI} fabricColor="#dcd5c9" />
        <OvalWalnutCoffeeTable position={[1.5, 0.02, 2.0]} rotationY={0} rx={0.62} rz={0.38} />
        <PottedMonsteraPlant position={[-4.2, 0.02, -1.6]} />
        <PottedMonsteraPlant position={[4.8, 0.02, 3.6]} />
      </group>

      {/* ==================== 5. PORTAL SMART QR SPEED-GATE TURNSTILES (Z = +44.0m) ==================== */}
      <group position={[0, 0, OUTER_WALL_Z]}>
        {[-17.2, 17.2].map((xw, wi) => (
          <mesh key={`mlouv-${wi}`} position={[xw, 2.2, -0.45]}>
            <boxGeometry args={[16.2, 4.4, 0.24]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
          </mesh>
        ))}
        {[-8.85, 8.85].map((xg, gi) => (
          <mesh key={`mgp-${gi}`} position={[xg, 2.2, -0.42]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 4.4, 0.66]} />
            <meshStandardMaterial color="#dedad2" roughness={0.76} />
          </mesh>
        ))}
        <mesh position={[0, 4.12, -0.42]} castShadow receiveShadow>
          <boxGeometry args={[18.26, 0.68, 0.68]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 3.74, -0.42]}>
          <boxGeometry args={[17.14, 0.07, 0.62]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
        </mesh>
        {mainEntranceSignTex && (
          <mesh position={[0, 4.12, -0.04]}>
            <planeGeometry args={[12.4, 0.52]} />
            <meshBasicMaterial map={mainEntranceSignTex} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        )}

        {/* 7 Pedestal Smart QR Speed-Gates + Acrylic Swing Flaps + Glowing QR Scanners */}
        {turnstilePedestalXs.map((xt, ti) => (
          <group key={`qrf-${ti}`} position={[xt, 0, -0.18]}>
            {/* Bodi Stainless Utama */}
            <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.26, 1.0, 1.56]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
            </mesh>
            {/* Top Plate Kaca Hitam Mengilap */}
            <mesh position={[0, 1.015, 0]}>
              <boxGeometry args={[0.27, 0.03, 1.58]} />
              <meshStandardMaterial color="#0f172a" metalness={0.4} roughness={0.14} />
            </mesh>
            {/* Panel Scanner QR Menyala Hijau/Amber */}
            <mesh position={[0, 1.038, 0.54]} rotation={[-0.25, 0, 0]}>
              <boxGeometry args={[0.16, 0.02, 0.22]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            {/* Lampu Indikator Status Lajur di Depan */}
            <mesh position={[0, 0.72, 0.79]}>
              <planeGeometry args={[0.14, 0.22]} />
              <meshBasicMaterial color={ti % 2 === 0 ? "#10b981" : "#34d399"} />
            </mesh>
            {/* Flap Kaca Akrilik Transparan Mengapit Setiap Jalur Masuk (6 jalur di antara 7 pedestal) */}
            {ti < turnstilePedestalXs.length - 1 && (
              <>
                <mesh position={[0.46, 0.54, 0]}>
                  <boxGeometry args={[0.64, 0.72, 0.024]} />
                  <meshStandardMaterial
                    color="#bae6fd"
                    transparent
                    opacity={0.34}
                    roughness={0.05}
                    metalness={0.18}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[1.54, 0.54, 0]}>
                  <boxGeometry args={[0.64, 0.72, 0.024]} />
                  <meshStandardMaterial
                    color="#bae6fd"
                    transparent
                    opacity={0.34}
                    roughness={0.05}
                    metalness={0.18}
                    depthWrite={false}
                  />
                </mesh>
              </>
            )}
          </group>
        ))}

        {/* Barisan Tiang Antrean Stanchions Kiri & Kanan sebelum Speed-Gate */}
        <QueueStanchionRow z={2.6} xs={[-7.6, -5.8, -4.0]} />
        <QueueStanchionRow z={2.6} xs={[4.0, 5.8, 7.6]} />
        <QueueStanchionRow z={1.55} xs={[-7.6, -5.8]} />
        <QueueStanchionRow z={1.55} xs={[5.8, 7.6]} />
      </group>
    </group>
  );
}