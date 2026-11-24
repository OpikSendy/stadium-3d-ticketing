"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBrushedHeaderTexture,
  createLiveBroadcastTvTexture,
  createWoodPlankTexture,
  createWovenRugTexture,
} from "./ArenaTextures";
import {
  CognacCurvedArmchair,
  IlluminatedGlassFridge,
  OrganicIkeaSofaLShape,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
  createTubeFromPoints,
  getBeveledPadGeometry,
} from "./OrganicFurnitureGeometry";

/**
 * 1 Kursi Bar Melengkung Ergonomis + Pijakan Kaki Kuningan (Minibar VIP Lounge).
 */
function CurvedBarStool({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const seatGeom = useMemo(() => getBeveledPadGeometry(0.42, 0.08, 0.38, 0.14, 0.028), []);
  const backGeom = useMemo(() => getBeveledPadGeometry(0.4, 0.06, 0.18, 0.09, 0.022), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[
        [-0.15, -0.14],
        [0.15, -0.14],
        [-0.15, 0.14],
        [0.15, 0.14],
      ].map(([lx, lz], i) => (
        <mesh key={`bsl-${i}`} position={[lx, 0.34, lz]} rotation={[0, 0, lx > 0 ? 0.06 : -0.06]}>
          <cylinderGeometry args={[0.015, 0.011, 0.68, 8]} />
          <meshStandardMaterial color="#4a3628" roughness={0.5} />
        </mesh>
      ))}
      {/* Pijakan Kaki Kuningan */}
      <mesh position={[0, 0.24, 0.14]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.009, 0.009, 0.32, 8]} />
        <meshStandardMaterial color="#c8a256" metalness={0.82} roughness={0.24} />
      </mesh>
      <mesh geometry={seatGeom} position={[0, 0.7, 0]} castShadow>
        <meshStandardMaterial color="#c9bfb2" roughness={0.82} />
      </mesh>
      <mesh geometry={backGeom} position={[0, 0.85, -0.17]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
        <meshStandardMaterial color="#bfb4a6" roughness={0.84} />
      </mesh>
    </group>
  );
}

/**
 * Lampu Lantai Lengkung Kuningan (Brass Arc Floor Lamp — TubeGeometry lengkung mulus!).
 */
function BrassArcFloorLamp({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const arcGeom = useMemo(
    () =>
      createTubeFromPoints(
        [
          [0, 0.06, 0],
          [0, 1.35, 0.04],
          [0, 2.08, 0.42],
          [0, 2.18, 1.02],
          [0, 1.98, 1.38],
        ],
        0.016,
        24,
      ),
    [],
  );

  useEffect(() => () => arcGeom.dispose(), [arcGeom]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Basis marmer/kuningan bundar */}
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.06, 16]} />
        <meshStandardMaterial color="#b9934c" metalness={0.82} roughness={0.24} />
      </mesh>
      {/* Batang Lengkung Kuningan */}
      <mesh geometry={arcGeom} castShadow>
        <meshStandardMaterial color="#c8a256" metalness={0.84} roughness={0.22} />
      </mesh>
      {/* Kap Lampu Dome Kuningan + Bohlam Hangat */}
      <mesh position={[0, 1.92, 1.38]}>
        <cylinderGeometry args={[0.14, 0.22, 0.14, 16, 1, true]} />
        <meshStandardMaterial color="#c8a256" metalness={0.82} roughness={0.26} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.88, 1.38]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>
    </group>
  );
}

/**
 * 1 Unit VIP Hospitality Lounge Lengkap (x: ±2.50..±11.20, z: -44.0..-34.8):
 * - Bukaan Pintu Kaca Geser Nyata dari Lorong GARUDA ARENA (z = -43.2..-41.6, lebar 1.60m!)
 * - Sofa Modular L-Shape Organik IKEA-Style + 2 Cognac Curved Armchairs + Meja Oval Walnut + Karpet Tenun
 * - OLED Smart TV 65" Siaran Langsung Futsal + Credenza Fluted Oak
 * - Minibar & Counter: Kulkas Kaca Minuman Menyala, Mesin Kopi Espresso, Gelas & 2 Curved Bar Stools
 * - Brass Arc Floor Lamp + Tanaman Monstera + Slat Kayu Oak Akustik Hangat
 */
function VipLoungeWing({
  xSide,
  oakWoodTex,
  rugTex,
  tvTex,
  headerTex,
  isCutawayOverview,
  lightsActive,
}: {
  xSide: -1 | 1;
  oakWoodTex: THREE.CanvasTexture | null;
  rugTex: THREE.CanvasTexture | null;
  tvTex: THREE.CanvasTexture | null;
  headerTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
  lightsActive: boolean;
}) {
  const cx = xSide * 6.85;
  const glassX = xSide * 2.52;
  const outerX = xSide * 11.15;
  const inwardRotY = xSide > 0 ? -Math.PI / 2 : Math.PI / 2;

  return (
    <group>
      {/* Lantai Kayu Oak Hangat VIP Lounge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.02, -39.4]} receiveShadow>
        <planeGeometry args={[8.7, 9.2]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#d8ba93" roughness={0.46} />
      </mesh>

      {/* ==================== DINDING KACA LORONG DENGAN BUKAAN PINTU NYATA (z = -43.2..-41.6 TERBUKA!) ==================== */}
      {/* Kaca Utama Selatan (z = -41.6 .. -34.8 -> panjang 6.8m, center -38.2) */}
      <mesh position={[glassX, 1.78, -38.2]} rotation={[0, inwardRotY, 0]}>
        <planeGeometry args={[6.8, 3.44]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.14}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Panel Kaca Pendek Ujung Utara (z = -44.0 .. -43.2 -> panjang 0.8m, center -43.6) */}
      <mesh position={[glassX, 1.78, -43.6]} rotation={[0, inwardRotY, 0]}>
        <planeGeometry args={[0.8, 3.44]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.14}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Kaca Transom di Atas Bukaan Pintu (z = -43.2..-41.6, y = 2.58..3.48) */}
      <mesh position={[glassX, 3.03, -42.4]} rotation={[0, inwardRotY, 0]}>
        <planeGeometry args={[1.6, 0.9]} />
        <meshStandardMaterial
          color="#dbeafe"
          transparent
          opacity={0.16}
          roughness={0.06}
          metalness={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Daun Pintu Kaca Geser Terbuka (bergeser rapi ke z = -40.7) + Handle Hitam Matte */}
      <mesh position={[glassX + xSide * 0.08, 1.29, -40.75]}>
        <boxGeometry args={[0.04, 2.54, 1.56]} />
        <meshStandardMaterial
          color="#bae6fd"
          transparent
          opacity={0.24}
          roughness={0.05}
          metalness={0.24}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[glassX + xSide * 0.13, 1.15, -41.42]}>
        <cylinderGeometry args={[0.015, 0.015, 0.62, 8]} />
        <meshStandardMaterial color="#0f172a" metalness={0.82} roughness={0.25} />
      </mesh>
      {/* Kusen & Mullion Aluminium Hitam Matte (TIDAK menghalangi lantai bukaan pintu z = -43.2..-41.6!) */}
      {[-43.95, -43.2, -41.6, -39.4, -37.2, -34.9].map((zm, i) => (
        <mesh key={`vmul-${i}`} position={[glassX, 1.78, zm]}>
          <boxGeometry args={[0.09, 3.52, 0.09]} />
          <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[glassX, 2.58, -42.4]}>
        <boxGeometry args={[0.12, 0.09, 1.66]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[glassX, 0.08, -38.2]}>
        <boxGeometry args={[0.12, 0.16, 6.8]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[glassX, 3.48, -39.4]}>
        <boxGeometry args={[0.12, 0.12, 9.2]} />
        <meshStandardMaterial color="#181c24" metalness={0.72} roughness={0.3} />
      </mesh>
      {/* Plakat Header "VIP SUITE WEST" / "VIP SUITE EAST" tepat di atas pintu masuk menghadap Lorong */}
      {headerTex && (
        <mesh position={[glassX - xSide * 0.08, 2.86, -42.4]} rotation={[0, inwardRotY, 0]}>
          <planeGeometry args={[1.56, 0.28]} />
          <meshStandardMaterial map={headerTex} metalness={0.55} roughness={0.28} />
        </mesh>
      )}

      {/* ==================== 3 DINDING PEMBUNGKUS & SLAT KAYU OAK AKUSTIK HANGAT ==================== */}
      <mesh position={[outerX, 1.76, -39.4]}>
        <boxGeometry args={[0.24, 3.52, 9.3]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c29362" roughness={0.58} />
      </mesh>
      <mesh position={[cx, 1.76, -44.0]}>
        <boxGeometry args={[8.7, 3.52, 0.24]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c29362" roughness={0.58} />
      </mesh>
      <mesh position={[cx, 1.76, -34.8]}>
        <boxGeometry args={[8.7, 3.52, 0.24]} />
        <meshStandardMaterial map={oakWoodTex || undefined} color="#c29362" roughness={0.58} />
      </mesh>
      {/* Slat Kayu Vertikal Akustik pada Dinding Utara (z = -43.84) + Cove LED Hangat */}
      {[-3.4, -2.8, -2.2, -1.6, -1.0, -0.4, 0.2, 0.8, 1.4, 2.0, 2.6, 3.2].map((ox, i) => (
        <mesh key={`vslat-${i}`} position={[cx + ox, 1.74, -43.84]}>
          <boxGeometry args={[0.18, 3.4, 0.06]} />
          <meshStandardMaterial color="#a67546" roughness={0.62} />
        </mesh>
      ))}
      <mesh position={[cx, 3.38, -43.82]}>
        <boxGeometry args={[8.2, 0.06, 0.06]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Plafon Lounge + Track Spotlight Hangat (Terbuka saat Cutaway Overview agar interior terlihat!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[cx, 3.5, -39.4]}>
            <boxGeometry args={[8.7, 0.12, 9.2]} />
            <meshStandardMaterial color="#ece5db" roughness={0.76} />
          </mesh>
          {[-42.0, -39.4, -36.8].map((zl, i) => (
            <mesh key={`vl-${i}`} position={[cx, 3.42, zl]}>
              <boxGeometry args={[5.8, 0.04, 0.12]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
        </group>
      )}

      {/* ==================== ZONA SANTAI UTAMA: SOFA IKEA L-SHAPE + 2 COGNAC ARMCHAIRS + MEJA OVAL + KARPET ==================== */}
      {/* Karpet Tenun Wol Oatmeal */}
      <mesh position={[xSide * 6.55, 0.03, -40.2]} receiveShadow>
        <boxGeometry args={[5.1, 0.02, 4.4]} />
        <meshStandardMaterial map={rugTex || undefined} color="#ddd6cc" roughness={0.92} />
      </mesh>

      {/* Sofa Modular L-Shape Organik IKEA-Style (Menghadap TV di dinding luar x = ±11.0!) */}
      <OrganicIkeaSofaLShape
        position={[xSide * 5.05, 0.03, -40.35]}
        rotationY={xSide > 0 ? Math.PI / 2 : -Math.PI / 2}
        mirrorChaise={xSide < 0}
      />

      {/* Meja Kopi Oval Kayu Walnut + Nampan Espresso + Majalah */}
      <OvalWalnutCoffeeTable
        position={[xSide * 6.95, 0.03, -40.25]}
        rotationY={Math.PI / 2}
        rx={0.78}
        rz={0.46}
      />

      {/* 2 Accent Armchair Kulit Cognac Melengkung — menghadap meja kopi & sofa (sandaran di belakang!) */}
      <CognacCurvedArmchair
        position={[xSide * 7.65, 0.03, -42.15]}
        rotationY={xSide > 0 ? -0.38 : 0.38}
      />
      <CognacCurvedArmchair
        position={[xSide * 7.55, 0.03, -38.35]}
        rotationY={xSide > 0 ? Math.PI + 0.42 : Math.PI - 0.42}
      />

      {/* Brass Arc Floor Lamp (di sudut belakang sofa bebas jalur kamera pintu!) + Tanaman Monstera */}
      <BrassArcFloorLamp
        position={[xSide * 4.45, 0.02, -37.95]}
        rotationY={xSide > 0 ? Math.PI - 0.65 : -(Math.PI - 0.65)}
      />
      <PottedMonsteraPlant position={[xSide * 9.95, 0.02, -43.05]} />

      {/* ==================== DINDING HIBURAN: SMART TV OLED 65" + CREDENZA FLUTED OAK ==================== */}
      <group position={[xSide * 10.95, 0, -40.25]} rotation={[0, inwardRotY, 0]}>
        {/* Smart TV OLED 65" Siaran Langsung Futsal */}
        <mesh position={[0, 1.72, 0.04]} castShadow>
          <boxGeometry args={[2.32, 1.32, 0.06]} />
          <meshStandardMaterial color="#090d16" metalness={0.55} roughness={0.28} />
        </mesh>
        {tvTex && (
          <mesh position={[0, 1.72, 0.076]}>
            <planeGeometry args={[2.22, 1.24]} />
            <meshBasicMaterial map={tvTex} />
          </mesh>
        )}
        {/* Credenza Media Kayu Fluted Oak */}
        <mesh position={[0, 0.46, 0.24]} castShadow receiveShadow>
          <boxGeometry args={[2.85, 0.52, 0.46]} />
          <meshStandardMaterial map={oakWoodTex || undefined} color="#c59763" roughness={0.52} />
        </mesh>
        {[-1.2, -0.4, 0.4, 1.2].map((xl, i) => (
          <mesh key={`cred-leg-${i}`} position={[xl, 0.1, 0.24]}>
            <cylinderGeometry args={[0.024, 0.016, 0.2, 8]} />
            <meshStandardMaterial color="#8c6239" roughness={0.55} />
          </mesh>
        ))}
        {/* Soundbar Matte Black di atas Credenza */}
        <mesh position={[0, 0.76, 0.22]}>
          <boxGeometry args={[1.15, 0.07, 0.12]} />
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
      </group>

      {/* ==================== MINIBAR & HOSPITALITY COUNTER (Dinding Selatan z = -35.55) ==================== */}
      <group position={[xSide * 7.25, 0, -35.58]} rotation={[0, Math.PI, 0]}>
        {/* Counter Bar Kayu Oak + Top Marmer Terang */}
        <mesh position={[0.45, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 1.02, 0.72]} />
          <meshStandardMaterial map={oakWoodTex || undefined} color="#b88856" roughness={0.54} />
        </mesh>
        <mesh position={[0, 1.06, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.07, 0.84]} />
          <meshStandardMaterial color="#ece8e1" roughness={0.28} />
        </mesh>
        {/* Kulkas Minuman Pintu Kaca Menyala di Sisi Kiri Counter */}
        <IlluminatedGlassFridge position={[-1.78, 0.02, -0.02]} rotationY={0} height={1.03} />

        {/* Mesin Kopi Espresso Chrome + Deretan Gelas Wine/Tumbler */}
        <group position={[-0.75, 1.09, -0.08]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.44, 0.44, 0.36]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.14, 0.185]}>
            <boxGeometry args={[0.36, 0.2, 0.03]} />
            <meshStandardMaterial color="#0f172a" roughness={0.4} />
          </mesh>
        </group>
        {/* Deretan 5 Gelas Kristal di Atas Counter */}
        {[0.55, 0.75, 0.95, 1.15, 1.35].map((xg, gi) => (
          <mesh key={`gls-${gi}`} position={[xg, 1.17, -0.14]}>
            <cylinderGeometry args={[0.036, 0.028, 0.15, 10]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.08} />
          </mesh>
        ))}

        {/* 2 Curved Bar Stools Ergonomis di Depan Counter */}
        <CurvedBarStool position={[0.35, 0.02, 0.78]} rotationY={Math.PI} />
        <CurvedBarStool position={[1.35, 0.02, 0.78]} rotationY={Math.PI} />
      </group>

      {/* Proximity Warm Hospitality Light (Menyala aktif saat berada di VIP Lounge atau Lorong -> 60 FPS!) */}
      {lightsActive && (
        <pointLight position={[cx, 3.05, -39.8]} intensity={34} distance={15} color="#fff5e4" />
      )}
    </group>
  );
}

/**
 * Orkestrator Twin Glazed VIP Hospitality Lounges (Barat & Timur Lorong GARUDA ARENA).
 */
export function ArenaVipLoungeMesh({
  isCutawayOverview = false,
  activeZone,
}: {
  isCutawayOverview?: boolean;
  activeZone: string;
}) {
  const oakWoodTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 3, 2) : null),
    [],
  );
  const rugTex = useMemo(
    () => (typeof document !== "undefined" ? createWovenRugTexture("oatmeal") : null),
    [],
  );
  const tvTex = useMemo(
    () => (typeof document !== "undefined" ? createLiveBroadcastTvTexture() : null),
    [],
  );
  const westHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("VIP SUITE WEST") : null),
    [],
  );
  const eastHeaderTex = useMemo(
    () => (typeof document !== "undefined" ? createBrushedHeaderTexture("VIP SUITE EAST") : null),
    [],
  );

  useEffect(() => {
    return () => {
      oakWoodTex?.dispose();
      rugTex?.dispose();
      tvTex?.dispose();
      westHeaderTex?.dispose();
      eastHeaderTex?.dispose();
    };
  }, [oakWoodTex, rugTex, tvTex, westHeaderTex, eastHeaderTex]);

  return (
    <group>
      <VipLoungeWing
        xSide={-1}
        oakWoodTex={oakWoodTex}
        rugTex={rugTex}
        tvTex={tvTex}
        headerTex={westHeaderTex}
        isCutawayOverview={isCutawayOverview}
        lightsActive={activeZone === "VIP_WEST" || activeZone === "PLAYER_TUNNEL"}
      />
      <VipLoungeWing
        xSide={1}
        oakWoodTex={oakWoodTex}
        rugTex={rugTex}
        tvTex={tvTex}
        headerTex={eastHeaderTex}
        isCutawayOverview={isCutawayOverview}
        lightsActive={activeZone === "VIP_EAST" || activeZone === "PLAYER_TUNNEL"}
      />
    </group>
  );
}
