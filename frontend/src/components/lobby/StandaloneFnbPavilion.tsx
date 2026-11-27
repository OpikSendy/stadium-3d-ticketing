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
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
} from "../OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "../shared/ArchitecturalDoors";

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
}: {
  position: [number, number, number];
  oakTex: THREE.CanvasTexture | null;
  withUmbrella?: boolean;
}) {
  return (
    <group position={position}>
      {/* Kaki & Daun Meja */}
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

      {/* 4 Kursi Kafe Ergonomis */}
      {[
        [-0.45, -0.68, 0],
        [0.45, -0.68, 0],
        [-0.45, 0.68, Math.PI],
        [0.45, 0.68, Math.PI],
      ].map(([cx, cz, ry], ci) => (
        <group key={`fdc-${ci}`} position={[cx, 0, cz]} rotation={[0, ry, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[0.42, 0.045, 0.42]} />
            <meshStandardMaterial color={withUmbrella ? "#334155" : "#475569"} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.68, -0.19]} rotation={[-0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.045]} />
            <meshStandardMaterial color={withUmbrella ? "#334155" : "#1e293b"} roughness={0.55} />
          </mesh>
          {[
            [-0.17, -0.17],
            [0.17, -0.17],
            [-0.17, 0.17],
            [0.17, 0.17],
          ].map(([lx, lz], li) => (
            <mesh key={`fcl-${li}`} position={[lx, 0.22, lz]}>
              <cylinderGeometry args={[0.015, 0.013, 0.44, 6]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Payung Kafe Patio Outdoor */}
      {withUmbrella && (
        <group position={[0, 0, 0]}>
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
      {/* Lantai Dapur Tenant */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]} receiveShadow>
        <planeGeometry args={[7.0, 4.3]} />
        <meshStandardMaterial color="#d6d1c7" roughness={0.55} />
      </mesh>
      {/* Dinding Backsplash Subway Tile + Sekat Samping */}
      <mesh position={[0, 2.1, -2.06]} receiveShadow>
        <boxGeometry args={[7.0, 4.2, 0.14]} />
        <meshStandardMaterial map={subwayTex || undefined} color="#f5f2eb" roughness={0.36} />
      </mesh>
      <mesh position={[3.54, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.16, 4.2, 4.35]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </mesh>

      {/* Fascia Header Tenant Atas + Aksen Warna Brand */}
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

      {/* 3 Lampu Gantung Pendant Hangat di Atas Counter Tenant */}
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

      {/* Main Front Counter (localZ = +1.55m) */}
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

      {/* Kulkas Minuman Kaca Menyala di Sisi Kanan Counter */}
      <IlluminatedGlassFridge position={[2.82, 0.028, 1.55]} rotationY={0} height={1.92} />

      {/* Back Kitchen Counter (localZ = -1.55m) */}
      <mesh position={[-0.2, 0.48, -1.55]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 0.96, 0.8]} />
        <meshStandardMaterial color="#475569" roughness={0.52} />
      </mesh>
      <mesh position={[-0.2, 0.99, -1.55]}>
        <boxGeometry args={[6.26, 0.055, 0.86]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.26} />
      </mesh>

      {/* 2 Papan Menu Dinding Belakang */}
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

      {/* Peralatan Spesifik Masing-Masing Tenant */}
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
          {/* Exhaust Hood Stainless Komersial di Atas Dapur Panas */}
          <mesh position={[-0.4, 2.85, -1.45]} castShadow>
            <boxGeometry args={[4.4, 0.58, 1.05]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
          </mesh>
          {/* Bain-Marie / Food Warmer Display dengan Nampan Makanan */}
          <group position={[-1.45, 1.28, 1.55]}>
            <mesh>
              <boxGeometry args={[2.3, 0.46, 0.68]} />
              <meshStandardMaterial color="#e0f2fe" transparent opacity={0.24} roughness={0.06} depthWrite={false} />
            </mesh>
            {[-0.78, -0.26, 0.26, 0.78].map((tx, ti) => (
              <mesh key={`ft-${ti}`} position={[tx, -0.14, 0]}>
                <boxGeometry args={[0.42, 0.12, 0.5]} />
                <meshStandardMaterial
                  color={ti % 2 === 0 ? "#b45309" : "#15803d"}
                  roughness={0.45}
                />
              </mesh>
            ))}
          </group>
        </>
      )}

      {variant === "gelato" && (
        <>
          {/* Etalase Freezer Gelato Warna-Warni */}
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
 * V14 FASE 4 — GARUDA FOOD & COFFEE HALL (30m x 20m: X=+31.0..+61.0, Z=+48.2..+68.2)
 * + LORONG KACA–OAK DARI SOUTH ATRIUM TIMUR (X=+25.9..+31.0, Z=+48.2..+52.2)
 * + 4 TENANT KULINER + INDOOR DINING + PATIO OUTDOOR BERPERGOLA (30m x 6m)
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
      walnutTex?.dispose();
      deckOakTex?.dispose();
      subwayTex?.dispose();
      brandFasciaTex?.dispose();
      if (tenantTextures) {
        Object.values(tenantTextures).forEach((t) => t.dispose());
      }
    };
  }, [hallTerrazzo, walnutTex, deckOakTex, subwayTex, brandFasciaTex, tenantTextures]);

  const wallCol = isDaylight ? "#ded9d0" : "#5a5752";
  const frameCol = "#1e293b";

  return (
    <group>
      {/* ==================== 1. LORONG KACA–OAK DARI SOUTH ATRIUM TIMUR (X: +25.9..+31.0, Z: +48.2..+52.2) ==================== */}
      <group position={[28.45, 0, 50.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
          <planeGeometry args={[5.2, 4.0]} />
          <meshStandardMaterial
            color="#ffffff"
            map={hallTerrazzo?.map}
            roughnessMap={hallTerrazzo?.roughnessMap}
            roughness={0.38}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]}>
          <planeGeometry args={[5.0, 0.42]} />
          <meshStandardMaterial color="#eab308" roughness={0.65} />
        </mesh>

        {[-1.96, 1.96].map((zs, si) => (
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

        {/* Pintu Kaca Ganda 3D Tertutup Rapat di Mulut South Atrium */}
        <ArchitecturalDoor3D position={[-2.48, 0.02, 0]} rotY={Math.PI / 2} width={3.76} height={2.85} variant="double_glass" oakTex={oakTex} />

        {!isCutawayOverview && (
          <group position={[0, 3.68, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[5.3, 0.22, 4.32]} />
              <meshStandardMaterial color={frameCol} metalness={0.55} roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.12, 0]}>
              <boxGeometry args={[5.16, 0.04, 3.96]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.15, 0]}>
              <boxGeometry args={[4.6, 0.025, 0.16]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== 2. BANGUNAN UTAMA GARUDA FOOD & COFFEE HALL (30m x 20m, Center [+46.0, 0, +58.2]) ==================== */}
      <group position={[46.0, 0, 58.2]}>
        {/* Plinth Podium Dasar Penuh 30.2m x 20.2m */}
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

        {/* --- C. GRAND INDOOR DINING HALL (10 Meja Makan + Handwash/Self-Clearing Island + Sofa Lounge) --- */}
        {/* 2 Baris x 4 Meja Makan Utama di Tengah & Timur */}
        {[-10.2, -4.4, 4.4, 10.2].map((tx, ti) => (
          <React.Fragment key={`idtab-${ti}`}>
            <FoodHallDiningSet position={[tx, 0.042, -2.2]} oakTex={oakTex} />
            <FoodHallDiningSet position={[tx, 0.042, 1.4]} oakTex={oakTex} />
          </React.Fragment>
        ))}

        {/* Central Handwash, Condiment & Self-Clearing Island (localX = 0, localZ = -0.4) */}
        <group position={[0, 0.042, -0.4]}>
          <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.92, 1.3]} />
            <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[2.72, 0.06, 1.42]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.22} />
          </mesh>
          {/* 2 Cekungan Cuci Tangan Stainless + Keran Chrome */}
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

        {/* Sudut Coffee Lounge Sofa di Sisi Barat-Selatan Dalam */}
        <OrganicIkeaSofa2Seater position={[-13.4, 0.042, 1.1]} rotationY={Math.PI / 2} fabricColor="#dcd5c9" />
        <OvalWalnutCoffeeTable position={[-12.2, 0.042, 1.1]} rotationY={Math.PI / 2} rx={0.58} rz={0.36} />
        <PottedMonsteraPlant position={[-14.1, 0.042, 3.1]} />
        <PottedMonsteraPlant position={[14.1, 0.042, 3.1]} />

        {/* --- D. SELUBUNG DINDING INDOOR HALL (Utara & Timur Solid, Barat & Selatan Curtain-Wall + Pintu 3D Tertutup) --- */}
        {/* Dinding Utara Solid (30m di belakang 4 tenant) */}
        <mesh position={[0, 2.3, -10.0]} castShadow receiveShadow>
          <boxGeometry args={[30.2, 4.6, 0.26]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        {/* Dinding Timur (Menghadap Jalan Masuk P1: Travertine + Kisi Kayu Oak + Jendela Clerestory) */}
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

        {/* Dinding Barat (localX = -15.0: Pintu Kaca Ganda Lorong di localZ=-10..-6 + Curtain-Wall Kaca -6..+4) */}
        <ArchitecturalDoor3D position={[-15.0, 0.04, -8.0]} rotY={Math.PI / 2} width={3.8} height={2.9} variant="double_glass" oakTex={oakTex} />
        <mesh position={[-15.0, 3.75, -8.0]}>
          <boxGeometry args={[0.24, 1.7, 3.84]} />
          <meshStandardMaterial color={wallCol} roughness={0.78} />
        </mesh>
        <mesh position={[-15.0, 2.3, -1.0]}>
          <boxGeometry args={[0.06, 4.5, 10.0]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.22} depthWrite={false} />
        </mesh>
        {[-6.0, -3.5, -1.0, 1.5, 4.0].map((zm, mi) => (
          <mesh key={`fwm-${mi}`} position={[-15.0, 2.3, zm]} castShadow>
            <boxGeometry args={[0.14, 4.6, 0.12]} />
            <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.36} />
          </mesh>
        ))}

        {/* Dinding Curtain-Wall Selatan Menghadap Patio (localZ = +4.0: 2 Pintu Kaca Ganda 3D Tertutup Rapat!) */}
        {[
          { cx: -11.3, len: 7.4 },
          { cx: 0.0, len: 8.8 },
          { cx: 11.3, len: 7.4 },
        ].map((seg, si) => (
          <mesh key={`fsg-${si}`} position={[seg.cx, 2.3, 4.0]}>
            <boxGeometry args={[seg.len, 4.5, 0.06]} />
            <meshStandardMaterial color="#dbeafe" transparent opacity={0.22} roughness={0.05} metalness={0.22} depthWrite={false} />
          </mesh>
        ))}
        {/* 2 Pintu Kaca Ganda 3D Tertutup Menuju Outdoor Patio (localX = -6.0 & +6.0) */}
        <ArchitecturalDoor3D position={[-6.0, 0.04, 4.0]} rotY={0} width={3.2} height={2.85} variant="double_glass" oakTex={oakTex} />
        <ArchitecturalDoor3D position={[6.0, 0.04, 4.0]} rotY={0} width={3.2} height={2.85} variant="double_glass" oakTex={oakTex} />
        {[-6.0, 6.0].map((dx, di) => (
          <mesh key={`fsgt-${di}`} position={[dx, 3.72, 4.0]}>
            <boxGeometry args={[3.2, 1.65, 0.06]} />
            <meshStandardMaterial color="#dbeafe" transparent opacity={0.24} roughness={0.05} depthWrite={false} />
          </mesh>
        ))}
        {[-12.0, -9.0, -7.6, -4.4, -2.0, 0.0, 2.0, 4.4, 7.6, 9.0, 12.0].map((xm, mi) => (
          <mesh key={`fsm-${mi}`} position={[xm, 2.3, 4.0]} castShadow>
            <boxGeometry args={[0.12, 4.6, 0.14]} />
            <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.36} />
          </mesh>
        ))}

        {/* --- E. PATIO OUTDOOR BERPERGOLA (30m x 6m: localZ +4.0 .. +10.0) --- */}
        <group>
          {/* Dek Lantai Kayu Oak Hangat Patio */}
          <mesh position={[0, 0.045, 7.0]} receiveShadow>
            <boxGeometry args={[30.0, 0.06, 6.0]} />
            <meshStandardMaterial map={deckOakTex || undefined} color="#b48352" roughness={0.52} />
          </mesh>

          {/* 6 Set Meja Payung Kafe Outdoor */}
          {[-12.0, -7.2, -2.4, 2.4, 7.2, 12.0].map((px, pi) => (
            <FoodHallDiningSet key={`patio-${pi}`} position={[px, 0.075, 7.1]} oakTex={oakTex} withUmbrella />
          ))}

          {/* Planter Batu & Semak Pembatas Tepi Selatan Patio (terbuka di akses jalan kaki kiri & kanan) */}
          {[-11.2, -4.5, 4.5, 11.2].map((bx, bi) => (
            <group key={`pplan-${bi}`} position={[bx, 0.075, 9.65]}>
              <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
                <boxGeometry args={[4.4, 0.48, 0.65]} />
                <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.62, 0]} castShadow>
                <boxGeometry args={[4.15, 0.38, 0.46]} />
                <meshStandardMaterial color={isDaylight ? "#3b6e30" : "#1f3d19"} roughness={0.86} />
              </mesh>
            </group>
          ))}

          {/* Rangka Pergola Baja Gelap + Bilah Kayu Oak di Atas Patio (Terbuka saat Cutaway) */}
          {!isCutawayOverview && (
            <group>
              {[-14.6, -7.3, 0, 7.3, 14.6].map((cx, ci) => (
                <mesh key={`pcol-${ci}`} position={[cx, 2.02, 9.75]} castShadow>
                  <boxGeometry args={[0.18, 3.96, 0.18]} />
                  <meshStandardMaterial color={frameCol} metalness={0.68} roughness={0.34} />
                </mesh>
              ))}
              {/* Balok Perimeter Depan Pergola */}
              <mesh position={[0, 4.02, 9.75]} castShadow>
                <boxGeometry args={[29.8, 0.26, 0.24]} />
                <meshStandardMaterial color={frameCol} metalness={0.62} roughness={0.38} />
              </mesh>
              {/* Bilah Kisi Kayu Pergola Membentang Utara-Selatan */}
              {Array.from({ length: 19 }, (_, i) => -13.5 + i * 1.5).map((lx, li) => (
                <mesh key={`plouv-${li}`} position={[lx, 4.04, 6.9]} castShadow>
                  <boxGeometry args={[0.12, 0.18, 5.7]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                </mesh>
              ))}
              {/* Lampu Linear Hangat Bawah Pergola */}
              <mesh position={[0, 3.9, 7.0]}>
                <boxGeometry args={[28.4, 0.03, 0.14]} />
                <meshBasicMaterial color={isDaylight ? "#fffbeb" : "#fef08a"} />
              </mesh>
            </group>
          )}
        </group>

        {/* --- F. ATAP KANOPI MODERN + SKYLIGHT CLERESTORY & FASCIA SIGNAGE (!isCutawayOverview) --- */}
        {!isCutawayOverview && (
          <group>
            {/* Pelat Atap Utama Hall 31.2m x 15.2m */}
            <mesh position={[0, 4.74, -3.0]} castShadow receiveShadow>
              <boxGeometry args={[31.2, 0.34, 15.2]} />
              <meshStandardMaterial color={frameCol} metalness={0.54} roughness={0.4} />
            </mesh>
            <mesh position={[0, 4.55, -3.0]}>
              <boxGeometry args={[30.8, 0.04, 14.8]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
            {/* Raised Skylight Clerestory Tengah (20m x 4.6m) */}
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

        {/* Papan Nama Fasad "GARUDA FOOD & COFFEE HALL" (Menghadap Selatan ke Ring Road & Menghadap Barat ke South Forecourt) */}
        {brandFasciaTex && (
          <>
            <mesh position={[0, 4.35, 4.24]}>
              <planeGeometry args={[13.6, 1.15]} />
              <meshBasicMaterial map={brandFasciaTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
            <mesh position={[-15.22, 4.35, -1.0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[9.8, 0.88]} />
              <meshBasicMaterial map={brandFasciaTex} polygonOffset polygonOffsetFactor={-4} />
            </mesh>
          </>
        )}

        {/* Proximity Warm Lights Khusus Food Hall */}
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