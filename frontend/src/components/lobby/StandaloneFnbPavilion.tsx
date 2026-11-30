"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createMenuBoardTexture,
  createSignTexture,
  createSubwayTileTexture,
  createTerrazzoPbrSet,
  createWoodPlankTexture,
} from "../ArenaTextures";
import {
  BabyHighChair3D,
  CafeTablewareProps,
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
} from "../OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "../shared/ArchitecturalDoors";
import {
  InstancedChairSpec,
  InstancedTeakRattanChairs,
} from "../shared/InstancedFurniture";

interface StandaloneFnbPavilionProps {
  isDaylight: boolean;
  isCutawayOverview: boolean;
  oakTex: THREE.CanvasTexture | null;
  lightsActive?: boolean;
}

/**
 * 1 Set Meja Makan 4-Kursi (Indoor Oak atau Outdoor Patio + Payung Kafe).
 */
function FoodHallDiningSet({
  position,
  oakTex,
  withUmbrella = false,
  seed = 0,
  withBabyChair = false,
}: {
  position: [number, number, number];
  oakTex: THREE.CanvasTexture | null;
  withUmbrella?: boolean;
  seed?: number;
  withBabyChair?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.56, 0.04, 0.56]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.048, 0.052, 0.72, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.68} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.05, 0.96]} />
        <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.44} />
      </mesh>

      <CafeTablewareProps position={[0, 0.775, 0]} seed={seed} />

      {/* Kursi Makan Bayi Pastel (Khusus Meja Keluarga!) */}
      {withBabyChair && (
        <BabyHighChair3D position={[1.12, 0, 0]} rotationY={-Math.PI / 2} shellColor="#bed6eb" />
      )}

      {withUmbrella && (
        <group>
          <mesh position={[0, 1.55, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.038, 2.5, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.68} roughness={0.34} />
          </mesh>
          <mesh position={[0, 2.75, 0]} castShadow>
            <coneGeometry args={[1.55, 0.46, 8]} />
            <meshStandardMaterial color="#ebe6dd" roughness={0.78} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * 1 Unit Tenant Kuliner Penuh (7.0m Lebar x 4.4m Dalam di Dinding Utara Food Hall).
 */
function CulinaryTenantUnit({
  centerX,
  variant,
  oakTex,
  walnutTex,
  subwayTex,
  headerTex,
  menuTexA,
  menuTexB,
}: {
  centerX: number;
  variant: "coffee" | "nusantara" | "grill" | "gelato";
  oakTex: THREE.CanvasTexture | null;
  walnutTex: THREE.CanvasTexture | null;
  subwayTex: THREE.CanvasTexture | null;
  headerTex: THREE.CanvasTexture | null;
  menuTexA: THREE.CanvasTexture | null;
  menuTexB: THREE.CanvasTexture | null;
}) {
  const accentMap: Record<typeof variant, string> = {
    coffee: "#b45309",
    nusantara: "#059669",
    grill: "#dc2626",
    gelato: "#0284c7",
  };
  const accent = accentMap[variant];

  return (
    <group position={[centerX, 0, -7.8]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]} receiveShadow>
        <planeGeometry args={[7.0, 4.3]} />
        <meshStandardMaterial color="#d6d1c7" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.1, -2.06]} receiveShadow>
        <boxGeometry args={[7.0, 4.2, 0.14]} />
        <meshStandardMaterial map={subwayTex || undefined} color="#f5f2eb" roughness={0.36} />
      </mesh>
      <mesh position={[3.54, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 4.2, 4.35]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </mesh>

      <mesh position={[0, 3.68, 2.08]} castShadow>
        <boxGeometry args={[7.0, 0.96, 0.24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.19, 2.12]}>
        <boxGeometry args={[7.0, 0.08, 0.28]} />
        <meshStandardMaterial color={accent} roughness={0.35} />
      </mesh>
      {headerTex && (
        <mesh position={[0, 3.7, 2.24]}>
          <planeGeometry args={[6.4, 0.72]} />
          <meshBasicMaterial map={headerTex} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}

      {[-2.0, 0, 2.0].map((px, pi) => (
        <group key={`tpnd-${pi}`} position={[px, 2.58, 1.48]}>
          <mesh position={[0, 0.56, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 1.12, 6]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
          <mesh>
            <coneGeometry args={[0.2, 0.2, 14, 1, true]} />
            <meshStandardMaterial color="#292524" roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <sphereGeometry args={[0.048, 10, 8]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        </group>
      ))}

      <mesh position={[-0.55, 0.5, 1.55]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.0, 0.84]} />
        <meshStandardMaterial
          map={(variant === "coffee" ? walnutTex : oakTex) || undefined}
          color={variant === "coffee" ? "#6b462b" : "#b48554"}
          roughness={0.48}
        />
      </mesh>
      <mesh position={[-0.55, 1.03, 1.57]}>
        <boxGeometry args={[5.62, 0.06, 0.94]} />
        <meshStandardMaterial color="#f5f2eb" roughness={0.22} />
      </mesh>
      <mesh position={[-0.55, 0.95, 2.0]}>
        <boxGeometry args={[5.4, 0.025, 0.025]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      <IlluminatedGlassFridge position={[2.82, 0.028, 1.55]} rotationY={0} height={1.92} />

      <mesh position={[-0.2, 0.48, -1.55]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.96, 0.8]} />
        <meshStandardMaterial color="#475569" roughness={0.52} />
      </mesh>
      <mesh position={[-0.2, 0.99, -1.55]}>
        <boxGeometry args={[6.26, 0.055, 0.86]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.26} />
      </mesh>

      {menuTexA && (
        <mesh position={[-1.4, 2.45, -1.94]}>
          <planeGeometry args={[1.65, 1.35]} />
          <meshBasicMaterial map={menuTexA} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}
      {menuTexB && (
        <mesh position={[0.75, 2.45, -1.94]}>
          <planeGeometry args={[1.65, 1.35]} />
          <meshBasicMaterial map={menuTexB} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
      )}

      {variant === "coffee" && (
        <>
          <mesh position={[-1.4, 1.25, -1.5]} castShadow>
            <boxGeometry args={[0.98, 0.48, 0.52]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh position={[-0.55, 1.3, -1.5]}>
            <cylinderGeometry args={[0.09, 0.1, 0.52, 10]} />
            <meshStandardMaterial color="#18181b" metalness={0.7} />
          </mesh>
          <mesh position={[-1.55, 1.36, 1.56]}>
            <boxGeometry args={[1.85, 0.6, 0.66]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.28} roughness={0.05} depthWrite={false} />
          </mesh>
        </>
      )}

      {(variant === "nusantara" || variant === "grill") && (
        <>
          <mesh position={[-0.4, 2.85, -1.45]} castShadow>
            <boxGeometry args={[4.4, 0.58, 1.05]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
          </mesh>
          <group position={[-1.45, 1.28, 1.55]}>
            <mesh>
              <boxGeometry args={[2.3, 0.46, 0.68]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.24} roughness={0.06} depthWrite={false} />
            </mesh>
            {[-0.78, -0.26, 0.26, 0.78].map((tx, ti) => (
              <mesh key={`ft-${ti}`} position={[tx, -0.14, 0]}>
                <boxGeometry args={[0.42, 0.12, 0.5]} />
                <meshStandardMaterial color={ti % 2 === 0 ? "#b45309" : "#15803d"} roughness={0.45} />
              </mesh>
            ))}
          </group>
        </>
      )}

      {variant === "gelato" && (
        <>
          <group position={[-1.35, 1.26, 1.55]}>
            <mesh>
              <boxGeometry args={[2.45, 0.56, 0.72]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.05} depthWrite={false} />
            </mesh>
            {["#f472b6", "#fef08a", "#86efac", "#93c5fd", "#fdba74", "#c4b5fd"].map((gc, gi) => (
              <mesh key={`gel-${gi}`} position={[-0.9 + gi * 0.36, -0.14, 0]}>
                <boxGeometry args={[0.28, 0.14, 0.48]} />
                <meshStandardMaterial color={gc} roughness={0.35} />
              </mesh>
            ))}
          </group>
          <IlluminatedGlassFridge position={[2.82, 0.028, -1.55]} rotationY={0} height={1.92} />
        </>
      )}
    </group>
  );
}

/**
 * V16 FINAL — GARUDA FOOD & COFFEE HALL (30m x 20m: X=+31.0..+61.0, Z=+48.2..+68.2)
 * - 1 Pintu Utama Tengah Depan (4.2m) bebas tiang tengah + 6 kolom pergola penopang simetris
 * - Fascia brand di muka depan pergola (0% terpotong bilah kayu!)
 * - Glass-Oak Transition Gallery (X=+25.9..+31.0, Z=+49.8..+56.6) masuk ke samping jendela dining (0% menabrak kasir Roastery!)
 */
export function StandaloneFnbPavilion({
  isDaylight,
  isCutawayOverview,
  oakTex,
  lightsActive = false,
}: StandaloneFnbPavilionProps) {
  const hallTerrazzo = useMemo(
    () => (typeof document !== "undefined" ? createTerrazzoPbrSet(isDaylight, 10, 5) : null),
    [isDaylight],
  );

  // V21 GPU-Instanced 56 Kursi Teak-Rotan Food Hall (32 Indoor + 24 Outdoor Patio -> 6 Draw Calls!)
  const allFoodHallChairs = useMemo<InstancedChairSpec[]>(() => {
    const list: InstancedChairSpec[] = [];
    const add4Chairs = (tx: number, ty: number, tz: number, woodTint: string) => {
      list.push(
        { x: tx - 0.46, y: ty, z: tz - 0.7, rotY: 0, scale: 0.94, woodTint, cushionColor: "#f4f0e8" },
        { x: tx + 0.46, y: ty, z: tz - 0.7, rotY: 0, scale: 0.94, woodTint, cushionColor: "#f4f0e8" },
        { x: tx - 0.46, y: ty, z: tz + 0.7, rotY: Math.PI, scale: 0.94, woodTint, cushionColor: "#f4f0e8" },
        { x: tx + 0.46, y: ty, z: tz + 0.7, rotY: Math.PI, scale: 0.94, woodTint, cushionColor: "#f4f0e8" },
      );
    };

    // 8 Meja Indoor Food Hall (sesuai koordinat lokal di dalam grup bangunan Food Hall)
    for (const tx of [-10.2, -4.4, 4.4, 10.2]) {
      add4Chairs(tx, 0.042, -2.2, "#b5804f");
      add4Chairs(tx, 0.042, 1.4, "#b5804f");
    }

    // 6 Meja Outdoor Patio (sesuai koordinat FoodHallDiningSet withUmbrella)
    for (const px of [-12.2, -8.0, -3.8, 3.8, 8.0, 12.2]) {
      add4Chairs(px, 0.075, 7.1, "#9e6b3f");
    }
    return list;
  }, []);
  const galleryTerrazzo = useMemo(
    () => (typeof document !== "undefined" ? createTerrazzoPbrSet(isDaylight, 2, 3) : null),
    [isDaylight],
  );
  const walnutTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("walnut", 2, 2) : null),
    [],
  );
  const deckOakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 8, 2) : null),
    [],
  );
  const subwayTex = useMemo(
    () => (typeof document !== "undefined" ? createSubwayTileTexture(6, 3) : null),
    [],
  );
  const brandFasciaTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA FOOD & COFFEE HALL  ·  4 CULINARY TENANTS & PATIO", {
            width: 1536,
            height: 144,
            bg: "#0f172a",
            fg: "#fef3c7",
            fontSize: 54,
            border: "#d97706",
          })
        : null,
    [],
  );

  const tenantTextures = useMemo(() => {
    if (typeof document === "undefined") return null;
    const mkHead = (txt: string, border: string) =>
      createSignTexture(txt, { width: 896, height: 112, bg: "#0f172a", fg: "#ffffff", fontSize: 48, border });
    return {
      hCoffee: mkHead("GARUDA ROASTERY & COFFEE", "#b45309"),
      hNusantara: mkHead("NUSANTARA HOT KITCHEN", "#059669"),
      hGrill: mkHead("ARENA BURGER & GRILL", "#dc2626"),
      hGelato: mkHead("GELATO, BAKERY & COLD BAR", "#0284c7"),
      mCoffee: createMenuBoardTexture("ARTISAN COFFEE", [
        ["Espresso Double", "28K"],
        ["Kopi Susu Gula Aren", "32K"],
        ["Caramel Macchiato", "36K"],
        ["V60 Manual Brew", "38K"],
      ]),
      mPastry: createMenuBoardTexture("FRESH PASTRY", [
        ["Butter Croissant", "26K"],
        ["Almond Danish", "32K"],
        ["Pain au Chocolat", "28K"],
        ["Cinnamon Roll", "25K"],
      ]),
      mNusantara: createMenuBoardTexture("NUSANTARA RICE", [
        ["Nasi Goreng Arena", "45K"],
        ["Sate Ayam Madura", "42K"],
        ["Soto Betawi", "48K"],
        ["Ayam Bakar Madu", "46K"],
      ]),
      mGrill: createMenuBoardTexture("BURGER & FRIES", [
        ["Garuda Smash Burger", "52K"],
        ["Double Cheese BBQ", "64K"],
        ["Crispy Chicken Wrap", "38K"],
        ["Truffle French Fries", "32K"],
      ]),
      mGelato: createMenuBoardTexture("GELATO & JUICE", [
        ["Gelato 2 Scoops", "38K"],
        ["Mango Smoothie", "32K"],
        ["Matcha Frappe", "36K"],
        ["Fresh Orange Juice", "28K"],
      ]),
    };
  }, []);

  useEffect(() => {
    return () => {
      hallTerrazzo?.dispose();
      galleryTerrazzo?.dispose();
      walnutTex?.dispose();
      deckOakTex?.dispose();
      subwayTex?.dispose();
      brandFasciaTex?.dispose();
      if (tenantTextures) {
        Object.values(tenantTextures).forEach((t) => t.dispose());
      }
    };
  }, [hallTerrazzo, galleryTerrazzo, walnutTex, deckOakTex, subwayTex, brandFasciaTex, tenantTextures]);

  const wallCol = isDaylight ? "#ded9d0" : "#5a5752";
  const frameCol = "#1e293b";

  return (
    <group>
      {/* ==================== 1. GLASS-OAK TRANSITION GALLERY (X: +25.9..+31.0, Z: +49.8..+56.6) ==================== */}
      {/* Menghubungkan South Atrium Timur (Z=49.8..53.2) ke Samping Jendela Dining Food Hall (Z=53.1..56.5) */}
      <group position={[28.45, 0, 53.2]}>
        {/* Lantai Terrazzo Galeri Penghubung */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
          <planeGeometry args={[5.2, 6.8]} />
          <meshStandardMaterial
            color="#ffffff"
            map={galleryTerrazzo?.map}
            roughnessMap={galleryTerrazzo?.roughnessMap}
            roughness={0.38}
          />
        </mesh>
        {/* Jalur Pemandu Kuning Tactile L-Path Natural (Atrium -> Samping Jendela Dining) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.2, 0.024, -1.7]}>
          <planeGeometry args={[2.5, 0.38]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.0, 0.024, 0.0]}>
          <planeGeometry args={[0.38, 3.6]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.024, 1.6]}>
          <planeGeometry args={[2.5, 0.38]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {/* Dinding Kaca Utara (worldZ = 49.8) & Selatan (worldZ = 56.6) */}
        {[-3.36, 3.36].map((zs, si) => (
          <group key={`fcon-w-${si}`} position={[0, 0, zs]}>
            <mesh position={[0, 1.82, 0]}>
              <boxGeometry args={[5.1, 3.56, 0.05]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.24}
                roughness={0.05}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            {[-2.5, -0.84, 0.84, 2.5].map((xm, mi) => (
              <mesh key={`fcon-m-${mi}`} position={[xm, 1.82, 0]} castShadow>
                <boxGeometry args={[0.1, 3.64, 0.12]} />
                <meshStandardMaterial color={frameCol} metalness={0.65} roughness={0.35} />
              </mesh>
            ))}
            <mesh position={[0, 0.14, 0]} receiveShadow>
              <boxGeometry args={[5.14, 0.28, 0.16]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Dinding Kaca Barat Galeri bagian Selatan (worldX = 25.9, worldZ = 53.2..56.6 — menutup rapi sayap keluar Atrium) */}
        <group position={[-2.52, 0, 1.7]}>
          <mesh position={[0, 1.82, 0]}>
            <boxGeometry args={[0.05, 3.56, 3.32]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.24}
              roughness={0.05}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <boxGeometry args={[0.16, 0.28, 3.36]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.82, 0]} castShadow>
            <boxGeometry args={[0.12, 3.64, 0.1]} />
            <meshStandardMaterial color={frameCol} metalness={0.65} roughness={0.35} />
          </mesh>
        </group>

        {/* Pintu Kaca Ganda 3D di Mulut South Atrium Timur (worldX = 25.9, worldZ = 51.5) */}
        <ArchitecturalDoor3D
          position={[-2.48, 0.02, -1.7]}
          rotY={Math.PI / 2}
          width={3.36}
          height={2.85}
          variant="double_glass"
          oakTex={oakTex}
          frameDepth={0.22}
          triggerDistance={3.8}
        />

        {/* Dekorasi Tanaman Sudut Sunlit Barat-Selatan Galeri */}
        <PottedMonsteraPlant position={[-1.78, 0.02, 2.52]} />

        {/* Atap Kanopi Galeri Baja–Kayu Oak (!isCutawayOverview) */}
        {!isCutawayOverview && (
          <group position={[0, 3.68, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[5.3, 0.22, 7.04]} />
              <meshStandardMaterial color={frameCol} metalness={0.55} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <boxGeometry args={[5.16, 0.04, 6.68]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
            </mesh>
            {[-1.5, 1.5].map((lz, li) => (
              <mesh key={`fgl-${li}`} position={[0, -0.15, lz]}>
                <boxGeometry args={[4.4, 0.025, 0.14]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ==================== 2. BANGUNAN UTAMA GARUDA FOOD & COFFEE HALL (30m x 20m, Center [+46.0, 0, +58.2]) ==================== */}
      <group position={[46.0, 0, 58.2]}>
        <mesh position={[0, 0.012, 0]} receiveShadow>
          <boxGeometry args={[30.2, 0.05, 20.2]} />
          <meshStandardMaterial color="#cfc9be" roughness={0.82} />
        </mesh>

        {/* --- A. LANTAI INDOOR FOOD HALL (30m x 14m: localZ -10.0 .. +4.0) --- */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.042, -3.0]} receiveShadow>
          <planeGeometry args={[29.8, 13.9]} />
          <meshStandardMaterial
            color="#ffffff"
            map={hallTerrazzo?.map}
            roughnessMap={hallTerrazzo?.roughnessMap}
            roughness={0.36}
          />
        </mesh>

        {/* --- B. 4 TENANT KULINER LENGKAP DI SEPANJANG DINDING UTARA (30m) --- */}
        {tenantTextures && (
          <>
            <CulinaryTenantUnit
              centerX={-11.1}
              variant="coffee"
              oakTex={oakTex}
              walnutTex={walnutTex}
              subwayTex={subwayTex}
              headerTex={tenantTextures.hCoffee}
              menuTexA={tenantTextures.mCoffee}
              menuTexB={tenantTextures.mPastry}
            />
            <CulinaryTenantUnit
              centerX={-3.7}
              variant="nusantara"
              oakTex={oakTex}
              walnutTex={walnutTex}
              subwayTex={subwayTex}
              headerTex={tenantTextures.hNusantara}
              menuTexA={tenantTextures.mNusantara}
              menuTexB={tenantTextures.mCoffee}
            />
            <CulinaryTenantUnit
              centerX={3.7}
              variant="grill"
              oakTex={oakTex}
              walnutTex={walnutTex}
              subwayTex={subwayTex}
              headerTex={tenantTextures.hGrill}
              menuTexA={tenantTextures.mGrill}
              menuTexB={tenantTextures.mGelato}
            />
            <CulinaryTenantUnit
              centerX={11.1}
              variant="gelato"
              oakTex={oakTex}
              walnutTex={walnutTex}
              subwayTex={subwayTex}
              headerTex={tenantTextures.hGelato}
              menuTexA={tenantTextures.mGelato}
              menuTexB={tenantTextures.mPastry}
            />
          </>
        )}

        {/* --- C. GRAND INDOOR DINING HALL (8 Meja Makan + Handwash Island + Sofa Lounge) --- */}
        <InstancedTeakRattanChairs chairs={allFoodHallChairs} />
        {[-10.2, -4.4, 4.4, 10.2].map((tx, ti) => (
          <React.Fragment key={`idtab-${ti}`}>
            <FoodHallDiningSet position={[tx, 0.042, -2.2]} oakTex={oakTex} seed={ti} />
            <FoodHallDiningSet
              position={[tx, 0.042, 1.4]}
              oakTex={oakTex}
              seed={ti + 2}
              withBabyChair={ti === 1 || ti === 2}
            />
          </React.Fragment>
        ))}

        {/* Central Handwash, Condiment & Self-Clearing Island */}
        <group position={[0, 0.042, -0.4]}>
          <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.92, 1.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[2.72, 0.06, 1.42]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.22} />
          </mesh>
          {[-0.65, 0.65].map((wx, wi) => (
            <group key={`fhws-${wi}`} position={[wx, 0.99, 0]}>
              <mesh>
                <boxGeometry args={[0.52, 0.02, 0.38]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0.12, -0.22]}>
                <cylinderGeometry args={[0.016, 0.018, 0.22, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.14} />
              </mesh>
            </group>
          ))}
          <PottedMonsteraPlant position={[0, 0.98, 0]} />
        </group>

        <OrganicIkeaSofa2Seater position={[-13.4, 0.042, 1.1]} rotationY={Math.PI / 2} fabricColor="#dcd5c9" />
        <OvalWalnutCoffeeTable position={[-12.2, 0.042, 1.1]} rotationY={Math.PI / 2} rx={0.58} rz={0.36} />
        <PottedMonsteraPlant position={[-14.1, 0.042, 3.1]} />
        <PottedMonsteraPlant position={[14.1, 0.042, 3.1]} />

        {/* --- D. SELUBUNG DINDING INDOOR HALL --- */}
        {/* Dinding Utara Solid (di belakang 4 tenant) */}
        <mesh position={[0, 2.3, -10.0]} castShadow receiveShadow>
          <boxGeometry args={[30.2, 4.6, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>

        {/* Dinding Timur (Travertine + Kisi Kayu Oak) */}
        <mesh position={[15.0, 2.3, -3.0]} castShadow receiveShadow>
          <boxGeometry args={[0.26, 4.6, 14.0]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        {[-8.8, -7.2, -5.6, -4.0, -2.4, -0.8, 0.8, 2.4].map((lz, li) => (
          <mesh key={`fel-${li}`} position={[15.16, 2.3, lz]} castShadow>
            <boxGeometry args={[0.12, 3.9, 0.26]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9a6b3e" roughness={0.52} />
          </mesh>
        ))}

        {/* DINDING BARAT (localX = -15.0): Roastery Tertutup Showcase Glass + Pintu Galeri di Samping Jendela Dining (localZ = -3.4)! */}
        {/* 1. Area Kasir/Dapur Garuda Roastery (localZ = -10.0 .. -5.1 -> 100% tertutup rapi!) */}
        <mesh position={[-15.0, 0.58, -7.55]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.16, 4.9]} />
          <meshStandardMaterial color={wallCol} roughness={0.76} />
        </mesh>
        <mesh position={[-15.0, 2.42, -7.55]}>
          <boxGeometry args={[0.06, 2.52, 4.82]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.22}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[-15.0, 4.14, -7.55]} receiveShadow>
          <boxGeometry args={[0.24, 0.92, 4.9]} />
          <meshStandardMaterial color={wallCol} roughness={0.76} />
        </mesh>

        {/* 2. Pintu Masuk Galeri Samping Jendela Dining (localZ = -3.4 -> worldZ = +54.8, lebar 3.4m) */}
        <ArchitecturalDoor3D
          position={[-15.0, 0.04, -3.4]}
          rotY={Math.PI / 2}
          width={3.4}
          height={2.85}
          variant="double_glass"
          oakTex={oakTex}
          frameDepth={0.24}
          triggerDistance={3.8}
        />
        <mesh position={[-15.0, 3.74, -3.4]}>
          <boxGeometry args={[0.24, 1.72, 3.44]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>

        {/* 3. Jendela Kaca Samping Selatan-Barat (localZ = -1.7 .. +4.0, lebar 5.7m) */}
        <mesh position={[-15.0, 2.3, 1.15]}>
          <boxGeometry args={[0.06, 4.5, 5.7]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.05}
            metalness={0.22}
            depthWrite={false}
          />
        </mesh>
        {[-7.55, -5.12, -1.68, 1.15, 4.0].map((zm, mi) => (
          <mesh key={`fwm-${mi}`} position={[-15.0, 2.3, zm]} castShadow>
            <boxGeometry args={[0.14, 4.6, 0.12]} />
            <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.36} />
          </mesh>
        ))}

        {/* DINDING SELATAN MENGHADAP PATIO (localZ = +4.0 — TEPAT 1 PINTU UTAMA TENGAH DEPAN, 0% TIANG TENGAH!) */}
        {[
          { cx: -8.55, len: 12.9 },
          { cx: 8.55, len: 12.9 },
        ].map((seg, si) => (
          <mesh key={`fsg-${si}`} position={[seg.cx, 2.3, 4.0]}>
            <boxGeometry args={[seg.len, 4.5, 0.06]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.22}
              roughness={0.05}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
        ))}
        <ArchitecturalDoor3D
          position={[0, 0.04, 4.0]}
          rotY={0}
          width={4.2}
          height={2.9}
          variant="double_glass"
          oakTex={oakTex}
          frameDepth={0.26}
          triggerDistance={4.4}
        />
        <mesh position={[0, 3.74, 4.0]}>
          <boxGeometry args={[4.2, 1.62, 0.06]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.24}
            roughness={0.05}
            depthWrite={false}
          />
        </mesh>
        {[-2.22, 2.22].map((px, pi) => (
          <mesh key={`fcpil-${pi}`} position={[px, 2.3, 4.0]} castShadow>
            <boxGeometry args={[0.24, 4.6, 0.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.48} />
          </mesh>
        ))}
        {[-12.0, -9.0, -5.6, 5.6, 9.0, 12.0].map((xm, mi) => (
          <mesh key={`fsm-${mi}`} position={[xm, 2.3, 4.0]} castShadow>
            <boxGeometry args={[0.12, 4.6, 0.14]} />
            <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.36} />
          </mesh>
        ))}

        {/* --- E. PATIO OUTDOOR BERPERGOLA (30m x 6m: localZ +4.0 .. +10.0) --- */}
        <group>
          <mesh position={[0, 0.045, 7.0]} receiveShadow>
            <boxGeometry args={[30.0, 0.06, 6.0]} />
            <meshStandardMaterial map={deckOakTex || undefined} color="#b48352" roughness={0.52} />
          </mesh>

          {/* Jalur Masuk Tengah Patio (Lebar 3.6m Terrazzo Inlay + Tactile Strip Lurus ke Pintu Utama) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 7.0]} receiveShadow>
            <planeGeometry args={[3.6, 6.0]} />
            <meshStandardMaterial color="#e5e0d8" roughness={0.56} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.084, 7.0]}>
            <planeGeometry args={[0.42, 5.8]} />
            <meshStandardMaterial color="#eab308" roughness={0.65} />
          </mesh>

          {/* 6 Set Meja Payung Kafe Outdoor (Tengah localX = -3.8..+3.8 Terbuka Lebar!) */}
          {[-12.2, -8.0, -3.8, 3.8, 8.0, 12.2].map((px, pi) => (
            <FoodHallDiningSet key={`patio-${pi}`} position={[px, 0.075, 7.1]} oakTex={oakTex} withUmbrella seed={pi + 1} />
          ))}

          {/* Planter Batu & Semak Pembatas Tepi Selatan Patio (Bukaan Tengah 8.0m Sejajar Kolom Pergola!) */}
          {[-11.8, -6.1, 6.1, 11.8].map((bx, bi) => (
            <group key={`pplan-${bi}`} position={[bx, 0.075, 9.65]}>
              <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.2, 0.48, 0.65]} />
                <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.62, 0]} castShadow>
                <boxGeometry args={[3.95, 0.38, 0.46]} />
                <meshStandardMaterial color={isDaylight ? "#3b6e30" : "#1f3d19"} roughness={0.86} />
              </mesh>
            </group>
          ))}

          {/* Rangka Pergola Baja Gelap + 6 Kolom Penopang Simetris (0% Tiang Tengah!) */}
          {!isCutawayOverview && (
            <group>
              {[-14.6, -9.0, -3.2, 3.2, 9.0, 14.6].map((cx, ci) => (
                <mesh key={`pcol-${ci}`} position={[cx, 2.02, 9.75]} castShadow>
                  <boxGeometry args={[0.18, 3.96, 0.18]} />
                  <meshStandardMaterial color={frameCol} metalness={0.68} roughness={0.34} />
                </mesh>
              ))}
              <mesh position={[0, 4.02, 9.75]} castShadow>
                <boxGeometry args={[29.8, 0.28, 0.26]} />
                <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.38} />
              </mesh>
              {Array.from({ length: 19 }, (_, i) => -13.5 + i * 1.5).map((lx, li) => (
                <mesh key={`plouv-${li}`} position={[lx, 4.04, 6.9]} castShadow>
                  <boxGeometry args={[0.12, 0.18, 5.7]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[0, 3.9, 7.0]}>
                <boxGeometry args={[28.4, 0.03, 0.14]} />
                <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
              </mesh>
            </group>
          )}
        </group>

        {/* --- F. ATAP KANOPI MODERN + SKYLIGHT CLERESTORY (!isCutawayOverview) --- */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 4.74, -3.0]} castShadow receiveShadow>
              <boxGeometry args={[31.2, 0.34, 15.2]} />
              <meshStandardMaterial color={frameCol} metalness={0.54} roughness={0.4} />
            </mesh>
            <mesh position={[0, 4.55, -3.0]}>
              <boxGeometry args={[30.8, 0.04, 14.8]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
            <mesh position={[0, 5.26, -3.0]}>
              <boxGeometry args={[20.0, 0.72, 4.6]} />
              <meshStandardMaterial
                color={isDaylight ? "#dbeafe" : "#fde68a"}
                emissive={isDaylight ? "#000000" : "#f59e0b"}
                emissiveIntensity={isDaylight ? 0 : 0.38}
                transparent
                opacity={0.44}
                roughness={0.08}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 5.66, -3.0]} castShadow>
              <boxGeometry args={[20.8, 0.18, 5.2]} />
              <meshStandardMaterial color={isDaylight ? "#d4d0c8" : "#334155"} roughness={0.46} metalness={0.32} />
            </mesh>
          </group>
        )}

        {/* Papan Nama Fasad "GARUDA FOOD & COFFEE HALL" di Muka Depan Balok Pergola (0% Terpotong Bilah!) */}
        {brandFasciaTex && (
          <>
            <group position={[0, 4.22, 9.94]}>
              <mesh castShadow>
                <boxGeometry args={[12.8, 0.96, 0.16]} />
                <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.38} />
              </mesh>
              <mesh position={[0, 0, 0.105]}>
                <planeGeometry args={[12.4, 0.84]} />
                <meshBasicMaterial map={brandFasciaTex} polygonOffset polygonOffsetFactor={-4} />
              </mesh>
            </group>
            <mesh position={[-15.22, 4.35, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[5.6, 0.56]} />
              <meshBasicMaterial map={brandFasciaTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}

        {lightsActive && (
          <>
            <pointLight position={[-8.0, 3.8, -2.0]} intensity={40} distance={24} color="#fff7ed" />
            <pointLight position={[8.0, 3.8, -2.0]} intensity={40} distance={24} color="#fffbeb" />
            <pointLight position={[0.0, 3.5, 6.8]} intensity={32} distance={22} color="#fef3c7" />
          </>
        )}
      </group>
    </group>
  );
}
