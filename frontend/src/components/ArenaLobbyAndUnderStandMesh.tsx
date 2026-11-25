"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import {
  OUTER_WALL_X,
  OUTER_WALL_Z,
  SOUTH_ATRIUM_Z,
  TOP_CONCOURSE_H,
} from "./IndoorArenaMesh";

function createMenuBoardTexture(title: string, items: Array<[string, string]>): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 384;
  c.height = 420;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c99f6e";
  g.fillRect(0, 0, 384, 420);
  g.strokeStyle = "#8c6239";
  g.lineWidth = 10;
  g.strokeRect(5, 5, 374, 410);
  g.fillStyle = "#292524";
  g.font = '800 44px "Barlow Condensed", system-ui, sans-serif';
  g.fillText(title, 28, 64);
  g.fillRect(28, 82, 328, 3);
  items.forEach(([name, price], i) => {
    const y = 138 + i * 68;
    g.font = '600 30px "Barlow Condensed", system-ui, sans-serif';
    g.fillText(name, 28, y);
    g.textAlign = "right";
    g.font = '700 30px "Barlow Condensed", system-ui, sans-serif';
    g.fillText(price, 356, y);
    g.textAlign = "left";
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPrayerRugTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b08a58";
  g.fillRect(0, 0, 256, 384);
  g.strokeStyle = "#5c3d22";
  g.lineWidth = 14;
  g.strokeRect(14, 14, 228, 356);
  g.fillStyle = "#7a5330";
  g.beginPath();
  g.moveTo(42, 336);
  g.lineTo(42, 118);
  g.quadraticCurveTo(128, 42, 214, 118);
  g.lineTo(214, 336);
  g.closePath();
  g.fill();
  g.strokeStyle = "#e6cfa8";
  g.lineWidth = 5;
  g.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tanaman Indoor Multi-Batang & Multi-Daun Realistis (Monstera / Ficus di atas Batu Koral Putih!)
 */
function NaturalMultiLeafPlanter({ position }: { position: [number, number, number] }) {
  const leaves = [
    { rotY: 0.2, tilt: 0.45, h: 0.92, s: 0.34 },
    { rotY: 1.35, tilt: 0.52, h: 0.86, s: 0.32 },
    { rotY: 2.5, tilt: 0.42, h: 0.98, s: 0.36 },
    { rotY: 3.7, tilt: 0.5, h: 0.84, s: 0.3 },
    { rotY: 4.9, tilt: 0.46, h: 0.94, s: 0.34 },
    { rotY: 0.8, tilt: 0.22, h: 1.12, s: 0.28 },
    { rotY: 3.1, tilt: 0.24, h: 1.08, s: 0.28 },
  ];
  return (
    <group position={position}>
      {/* Pot Batu Pracetak Ber-Bevel Halus */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.56, 0.92]} />
        <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.78, 0.04, 0.78]} />
        <meshStandardMaterial color="#4a3b31" roughness={0.95} />
      </mesh>
      {/* Hamparan Batu Koral Putih Alami di Permukaan Pot */}
      {[
        [-0.22, -0.18],
        [0.0, -0.24],
        [0.24, -0.16],
        [-0.24, 0.14],
        [0.04, 0.22],
        [0.22, 0.18],
        [-0.1, 0.02],
        [0.12, -0.04],
      ].map(([px, pz], pi) => (
        <mesh key={`peb-${pi}`} position={[px, 0.58, pz]} scale={[1.2, 0.65, 1.0]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.45} />
        </mesh>
      ))}
      {/* Tangkai & Helai Daun Lebar Multi-Arah (Bukan Bola Polos!) */}
      {leaves.map((lf, li) => (
        <group key={`lf-${li}`} position={[0, 0.56, 0]} rotation={[0, lf.rotY, 0]}>
          <mesh position={[0, lf.h * 0.32, 0.08]} rotation={[lf.tilt * 0.5, 0, 0]}>
            <cylinderGeometry args={[0.012, 0.018, lf.h * 0.68, 6]} />
            <meshStandardMaterial color="#3f6212" roughness={0.75} />
          </mesh>
          <mesh
            position={[0, lf.h * 0.64, 0.22]}
            rotation={[lf.tilt, 0, 0]}
            scale={[1.0, 0.12, 1.45]}
            castShadow
          >
            <sphereGeometry args={[lf.s, 10, 8]} />
            <meshStandardMaterial color={li % 2 === 0 ? "#2d5a36" : "#3b6e45"} roughness={0.58} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Bangku Bilah Kayu Oak Lengkung Organik + Planter Batu Terintegrasi (1:1 Mockup Item 3 & Interior Trio Panel 2)
 */
function CurvedConcourseBenchWithPlanter({
  position,
  rotationY = 0,
  oakTex,
}: {
  position: [number, number, number];
  rotationY?: number;
  oakTex: THREE.CanvasTexture | null;
}) {
  const { plinthGeom, slatGeoms } = useMemo(() => {
    const outerR = 1.95;
    const innerR = 1.25;
    const span = Math.PI * 0.62;
    const a0 = -span / 2;
    const a1 = span / 2;

    const baseShape = new THREE.Shape();
    baseShape.absarc(0, 0, outerR, a0, a1, false);
    baseShape.absarc(0, 0, innerR, a1, a0, true);
    baseShape.closePath();
    const plinth = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 16,
    });
    plinth.rotateX(-Math.PI / 2);

    const slats: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const rIn = innerR + 0.03 + i * 0.135;
      const rOut = rIn + 0.09;
      const s = new THREE.Shape();
      s.absarc(0, 0, rOut, a0 - 0.015, a1 + 0.015, false);
      s.absarc(0, 0, rIn, a1 + 0.015, a0 - 0.015, true);
      s.closePath();
      const sg = new THREE.ExtrudeGeometry(s, {
        depth: 0.045,
        bevelEnabled: false,
        curveSegments: 16,
      });
      sg.rotateX(-Math.PI / 2);
      slats.push(sg);
    }

    return { plinthGeom: plinth, slatGeoms: slats };
  }, []);

  useEffect(() => {
    return () => {
      plinthGeom.dispose();
      slatGeoms.forEach((g) => g.dispose());
    };
  }, [plinthGeom, slatGeoms]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={plinthGeom} position={[0, 0.02, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
      </mesh>
      {slatGeoms.map((sg, idx) => (
        <mesh key={`cslat-${idx}`} geometry={sg} position={[0, 0.385, 0]} castShadow>
          <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
        </mesh>
      ))}
      <NaturalMultiLeafPlanter position={[1.42, 0, 1.48]} />
    </group>
  );
}

/**
 * V12 Grand Atrium Selatan (Z=+44..+54m, 52m x 5.8m), Grand Under-Stand Concourse (7.8m x 4.40m+),
 * dan 4 Zona Ceruk Timur Terpisah Tegas (|X|=+21.6..+25.4m, Z=-14.3..+18.0m):
 * - Grand Snack, Coffee & Merch Pavilion (11.0m x 3.8m)
 * - Alcove 3: Dry Mushola Luas (7.2m x 3.8m — 100% kering tanpa keran air)
 * - Alcove 2: Tempat Wudhu Terpisah (4.8m x 3.8m — dipisah tembok batu penuh dari Mushola & Toilet)
 * - Alcove 1: Toilet Pria & Wanita (8.4m x 3.8m)
 */
export function ArenaLobbyAndUnderStandMesh({
  isCutawayOverview = false,
  lightsActive = false,
}: {
  isCutawayOverview?: boolean;
  lightsActive?: boolean;
}) {
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const mainEntranceSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MAIN ENTRANCE  ·  PEMERIKSAAN TIKET", {
            width: 1280,
            height: 112,
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 42,
          })
        : null,
    [],
  );
  const splitDirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture(
            "← LORONG BARAT (GATE D & A)     |     LORONG TIMUR (GATE C & B) →",
            {
              width: 1664,
              height: 132,
              bg: "#e5e0d8",
              fg: "#292524",
              fontSize: 38,
              border: "#b8b0a4",
            },
          )
        : null,
    [],
  );
  const infoDeskTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("PUSAT INFORMASI & TIKET", {
            width: 896,
            height: 112,
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 42,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const storeCafeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA STORE & KOPI ARENA", {
            width: 1024,
            height: 112,
            bg: "#dedad2",
            fg: "#292524",
            fontSize: 42,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const menuSnackTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("SNACK", [
            ["Croissant", "25K"],
            ["Danish Pastry", "28K"],
            ["Club Sandwich", "35K"],
            ["Muffin Cokelat", "22K"],
          ])
        : null,
    [],
  );
  const menuCoffeeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("& COFFEE", [
            ["Espresso", "25K"],
            ["Cappuccino", "32K"],
            ["Kopi Susu Arena", "28K"],
            ["Iced Americano", "26K"],
          ])
        : null,
    [],
  );
  const menuDrinksTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("DRINKS", [
            ["Air Mineral", "10K"],
            ["Isotonic Drink", "15K"],
            ["Iced Lemon Tea", "18K"],
            ["Cold Brew", "34K"],
          ])
        : null,
    [],
  );
  const musholaSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MUSHOLA", {
            width: 384,
            height: 96,
            bg: "#b08254",
            fg: "#fffbeb",
            fontSize: 42,
          })
        : null,
    [],
  );
  const wudhuSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TEMPAT WUDHU", {
            width: 448,
            height: 96,
            bg: "#c7bfb3",
            fg: "#292524",
            fontSize: 38,
          })
        : null,
    [],
  );
  const toiletSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET PRIA · WANITA", {
            width: 512,
            height: 96,
            bg: "#dad5cd",
            fg: "#292524",
            fontSize: 36,
          })
        : null,
    [],
  );
  const prayerRugTex = useMemo(
    () => (typeof document !== "undefined" ? createPrayerRugTexture() : null),
    [],
  );

  const concourseRingGeom = useMemo(() => {
    const hw = OUTER_WALL_X - 0.35; // 33.65m (stays inside R=8.5m facade)
    const hl = OUTER_WALL_Z - 0.35; // 43.65m
    const rad = 8.15;
    const outer = new THREE.Shape();
    outer.moveTo(-hw + rad, -hl);
    outer.lineTo(hw - rad, -hl);
    outer.quadraticCurveTo(hw, -hl, hw, -hl + rad);
    outer.lineTo(hw, hl - rad);
    outer.quadraticCurveTo(hw, hl, hw - rad, hl);
    outer.lineTo(-hw + rad, hl);
    outer.quadraticCurveTo(-hw, hl, -hw, hl - rad);
    outer.lineTo(-hw, -hl + rad);
    outer.quadraticCurveTo(-hw, -hl, -hw + rad, -hl);

    // Cutout inner bowl + West player tunnel corridor (|z| <= 2.48m, x < -25.2m) so terrazzo never overlaps the +0.85m tunnel
    const inner = new THREE.Path();
    inner.moveTo(-25.25, -35.25);
    inner.lineTo(25.25, -35.25);
    inner.lineTo(25.25, 35.25);
    inner.lineTo(-25.25, 35.25);
    inner.lineTo(-25.25, 2.48);
    inner.lineTo(-hw - 0.1, 2.48);
    inner.lineTo(-hw - 0.1, -2.48);
    inner.lineTo(-25.25, -2.48);
    inner.closePath();
    outer.holes.push(inner);

    const geom = new THREE.ShapeGeometry(outer, 16);
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      mainEntranceSignTex?.dispose();
      splitDirTex?.dispose();
      infoDeskTex?.dispose();
      storeCafeTex?.dispose();
      menuSnackTex?.dispose();
      menuCoffeeTex?.dispose();
      menuDrinksTex?.dispose();
      musholaSignTex?.dispose();
      wudhuSignTex?.dispose();
      toiletSignTex?.dispose();
      prayerRugTex?.dispose();
      concourseRingGeom.dispose();
    };
  }, [
    oakTex,
    mainEntranceSignTex,
    splitDirTex,
    infoDeskTex,
    storeCafeTex,
    menuSnackTex,
    menuCoffeeTex,
    menuDrinksTex,
    musholaSignTex,
    wudhuSignTex,
    toiletSignTex,
    prayerRugTex,
    concourseRingGeom,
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
      {/* ==================== 1. GRAND SOUTH ATRIUM & MAIN ENTRANCE CANOPY (Z = +44.0 .. +54.0m, 52m x 5.8m) ==================== */}
      <group>
        {/* Kanopi Utama Batu-Kayu Oak 52m x 5.8m + Portal Teras Masuk di Z = SOUTH_ATRIUM_Z (+54.0m) */}
        <group position={[0, 0, SOUTH_ATRIUM_Z]}>
          <mesh position={[0, 5.64, -0.15]} castShadow receiveShadow>
            <boxGeometry args={[52.4, 0.44, 1.4]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
          </mesh>
          <mesh position={[0, 5.42, 0.9]} castShadow receiveShadow>
            <boxGeometry args={[17.4, 0.44, 4.4]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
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

        {/* Lantai Batu Terrazzo Hangat Atrium Utama (y = +0.016m -> 16mm bebas Z-fighting) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, atriumCenterZ - 0.15]} receiveShadow>
          <planeGeometry args={[51.8, atriumDepth - 0.2]} />
          <meshStandardMaterial color="#e5e1d8" roughness={0.34} metalness={0.04} />
        </mesh>

        {/* Dinding Batu Samping Atrium (|X| = 25.9m) & Curtain-Wall Kaca Depan (Z = +53.75m, Tinggi 5.8m) */}
        {[-25.9, 25.9].map((xs, si) => (
          <mesh key={`atrs-${si}`} position={[xs, 2.9, atriumCenterZ - 0.1]} castShadow receiveShadow>
            <boxGeometry args={[0.36, 5.8, atriumDepth - 0.2]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.78} />
          </mesh>
        ))}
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

        {/* Plafon Kisi Kayu Oak Atrium 5.8m (Terbuka saat Stage-1 Cutaway) */}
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

        {/* Sayap Barat Atrium: PUSAT INFORMASI & TIKET */}
        <group position={[-16.8, 0, atriumCenterZ]} rotation={[0, 0.18, 0]}>
          <mesh position={[0, 0.54, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 1.08, 0.92]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.11, -0.78]}>
            <boxGeometry args={[6.0, 0.08, 1.04]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.45} />
          </mesh>
          {infoDeskTex && (
            <mesh position={[0, 0.6, -0.32]}>
              <planeGeometry args={[4.4, 0.52]} />
              <meshBasicMaterial map={infoDeskTex} />
            </mesh>
          )}
          <NaturalMultiLeafPlanter position={[3.8, 0, 1.3]} />
        </group>

        {/* Sayap Timur Atrium: GARUDA STORE & KOPI ARENA */}
        <group position={[16.8, 0, atriumCenterZ]} rotation={[0, -0.18, 0]}>
          <mesh position={[0, 0.54, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 1.08, 0.92]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.11, -0.78]}>
            <boxGeometry args={[6.0, 0.08, 1.04]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.25} />
          </mesh>
          {storeCafeTex && (
            <mesh position={[0, 0.6, -0.32]}>
              <planeGeometry args={[4.4, 0.52]} />
              <meshBasicMaterial map={storeCafeTex} />
            </mesh>
          )}
          <NaturalMultiLeafPlanter position={[-3.8, 0, 1.3]} />
        </group>

        {/* ==================== PORTAL MAIN ENTRANCE CHECKPOINT BATU ARENA & KAYU OAK (Z = OUTER_WALL_Z - 0.35 = +43.65m) ==================== */}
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
            <boxGeometry args={[18.26, 0.6, 0.68]} />
            <meshStandardMaterial color="#dedad2" roughness={0.76} />
          </mesh>
          <mesh position={[0, 3.78, -0.42]}>
            <boxGeometry args={[17.14, 0.07, 0.62]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          {mainEntranceSignTex && (
            <mesh position={[0, 4.12, -0.06]}>
              <planeGeometry args={[11.8, 0.44]} />
              <meshBasicMaterial map={mainEntranceSignTex} />
            </mesh>
          )}

          {/* 7 Pedestal Brushed Stainless Turnstiles (Amber 3000K Indicator) */}
          {turnstilePedestalXs.map((xt, ti) => (
            <group key={`qrf-${ti}`} position={[xt, 0, -0.18]}>
              <mesh position={[0, 0.5, 0]} castShadow>
                <boxGeometry args={[0.24, 1.0, 1.38]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.24} />
              </mesh>
              <mesh position={[0, 1.01, 0]}>
                <boxGeometry args={[0.25, 0.03, 1.4]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.28} />
              </mesh>
              <mesh position={[0, 1.03, 0.48]}>
                <boxGeometry args={[0.14, 0.015, 0.18]} />
                <meshBasicMaterial color="#fde68a" />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ==================== 2. GRAND UNDER-STAND CONCOURSE (7.8m LEBAR x 4.40m+ TINGGI BERSIH) ==================== */}
      <group>
        {/* Lantai Terrazzo Concourse Ring Melengkung (y = +0.014m -> 34mm di atas hall floor) */}
        <mesh geometry={concourseRingGeom} position={[0, 0.014, 0]} receiveShadow>
          <meshStandardMaterial color="#ddd8ce" roughness={0.38} metalness={0.04} />
        </mesh>

        {/* Dinding Dalam Concourse Selatan & Utara (|Z| = 35.30m, |X| <= 16.36m — terbuka bersih di lubang Gate A-D!) */}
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
        {splitDirTex && (
          <mesh position={[0, 2.65, 35.46]}>
            <planeGeometry args={[11.2, 0.88]} />
            <meshBasicMaterial map={splitDirTex} />
          </mesh>
        )}

        {/* Lampu Linear Plafon Tinggi Concourse Timur & Barat (|X| = 29.3m, y = 5.24m) */}
        {([-1, 1] as Array<-1 | 1>).map((xSign, si) => (
          <group key={`mall-prom-${si}`}>
            {xSign > 0 ? (
              <mesh position={[29.3, 5.24, 0]}>
                <boxGeometry args={[0.18, 0.04, 68.0]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ) : (
              <>
                <mesh position={[-29.3, 5.24, -19.5]}>
                  <boxGeometry args={[0.18, 0.04, 29.0]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
                <mesh position={[-29.3, 5.24, 19.5]}>
                  <boxGeometry args={[0.18, 0.04, 29.0]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
                {/* Dinding Penyekat Steril Terowongan Pemain Barat (x = -33.65..-25.25, z = ±2.48m, tinggi 4.40m) */}
                {[-2.48, 2.48].map((zw, wi) => (
                  <mesh key={`wster-${wi}`} position={[-29.45, 2.2, zw]} receiveShadow>
                    <boxGeometry args={[8.4, 4.4, 0.24]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                ))}
              </>
            )}

            {/* Dinding Kantong Tangga Gate Recessed (|X|=16.36 & 20.64, |Z|=27.50..35.30 — Rapat Keliling Lubang +6.20m!) */}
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

            {/* ==================== KHUSUS CONCOURSE TIMUR: 4 CERUK DALAM 3.8m TERPISAH (|X| = +21.6 .. +25.4m, Z = -14.6 .. +18.0m) ==================== */}
            {xSign > 0 ? (
              <group>
                {/* Dinding Belakang Menerus Penutup Ceruk Timur (x = +21.62m) & Plafon Ceruk (y = 3.16m, bebas raker!) */}
                <mesh position={[21.62, 1.58, 1.7]} receiveShadow>
                  <boxGeometry args={[0.24, 3.16, 32.8]} />
                  <meshStandardMaterial color="#e5e0d8" roughness={0.75} />
                </mesh>
                <mesh position={[23.48, 3.16, 1.7]} receiveShadow>
                  <boxGeometry args={[3.72, 0.14, 32.8]} />
                  <meshStandardMaterial color="#e7e2d8" roughness={0.74} />
                </mesh>
                <mesh position={[23.48, 3.07, 1.7]}>
                  <boxGeometry args={[0.14, 0.025, 31.8]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>

                {/* Tembok Pemisah Batu Penuh Antar-Ceruk (3.76m dalam x 3.16m tinggi — Pemisahan Tegas!) */}
                {[
                  18.05, // Ujung Selatan Pavilion
                  6.85,  // Pemisah Pavilion <-> Dry Mushola
                  -0.65, // PEMISAH TEGAS MUSHOLA KERING <-> TEMPAT WUDHU (0% tembus!)
                  -5.75, // PEMISAH TEGAS TEMPAT WUDHU <-> TOILET PRIA & WANITA (0% tembus!)
                  -14.45, // Ujung Utara Toilet
                ].map((wz, wi) => (
                  <mesh key={`ewdiv-${wi}`} position={[23.48, 1.58, wz]} castShadow receiveShadow>
                    <boxGeometry args={[3.76, 3.16, 0.3]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                ))}

                {/* Penutup Segmen Dinding Transisi Utara (z=-21.4..-14.45) & Selatan (z=+18.05..+21.4) agar Rapat 100% */}
                <mesh position={[25.25, 2.2, -17.92]} receiveShadow>
                  <boxGeometry args={[0.26, 4.4, 6.96]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[25.25, 2.2, 19.72]} receiveShadow>
                  <boxGeometry args={[0.26, 4.4, 3.36]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>

                {/* --- A. GRAND SNACK, COFFEE & MERCH PAVILION (11.0m x 3.8m, z = +7.0 .. +18.0m) --- */}
                <group position={[23.5, 0, 12.5]}>
                  {/* Lantai Podium Kayu-Terrazzo Pavilion (y = +0.024m -> 10mm di atas concourse) */}
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} receiveShadow>
                    <planeGeometry args={[3.5, 10.7]} />
                    <meshStandardMaterial color="#e7dfd3" roughness={0.42} />
                  </mesh>

                  {/* Kabinet Belakang Kayu Oak + Rak Kaos & Topi Club Merch */}
                  <mesh position={[-1.48, 1.38, 0]} castShadow>
                    <boxGeometry args={[0.42, 2.76, 10.4]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.54} />
                  </mesh>
                  {[-3.6, -2.8, -2.0].map((mz, mi) => (
                    <React.Fragment key={`mrch-${mi}`}>
                      <mesh position={[-1.18, 1.65, mz]}>
                        <boxGeometry args={[0.32, 0.16, 0.5]} />
                        <meshStandardMaterial color={mi === 0 ? "#1e3a8a" : mi === 1 ? "#f8fafc" : "#18181b"} roughness={0.7} />
                      </mesh>
                      <mesh position={[-1.18, 2.04, mz]}>
                        <sphereGeometry args={[0.15, 10, 8]} />
                        <meshStandardMaterial color={mi === 1 ? "#991b1b" : "#1e293b"} roughness={0.65} />
                      </mesh>
                    </React.Fragment>
                  ))}

                  {/* Meja Counter Kayu Oak Terpisah Mengapit Bay Kulkas Minuman + Top Kuarsa Terang (x = +24.3m) */}
                  <mesh position={[0.82, 0.492, -1.59]} castShadow receiveShadow>
                    <boxGeometry args={[0.84, 0.936, 6.62]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.48} />
                  </mesh>
                  <mesh position={[0.82, 0.492, 4.39]} castShadow receiveShadow>
                    <boxGeometry args={[0.84, 0.936, 1.02]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.48} />
                  </mesh>
                  <mesh position={[0.82, 0.99, 0]}>
                    <boxGeometry args={[0.94, 0.06, 9.9]} />
                    <meshStandardMaterial color="#ede8df" roughness={0.28} />
                  </mesh>

                  {/* 1. Etalase Kaca Croissant & Pastry */}
                  <group position={[0.88, 1.26, -2.8]}>
                    <mesh>
                      <boxGeometry args={[0.6, 0.48, 1.9]} />
                      <meshStandardMaterial
                        color="#e0f2fe"
                        transparent
                        opacity={0.28}
                        roughness={0.06}
                        depthWrite={false}
                      />
                    </mesh>
                    {[-0.08, 0.12].map((sy, si) => (
                      <React.Fragment key={`pshelf-${si}`}>
                        <mesh position={[0, sy, 0]}>
                          <boxGeometry args={[0.52, 0.015, 1.8]} />
                          <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
                        </mesh>
                        {[-0.6, -0.2, 0.2, 0.6].map((pz, pi) => (
                          <mesh key={`crois-${pi}`} position={[0, sy + 0.045, pz]} scale={[0.95, 0.65, 1.35]}>
                            <sphereGeometry args={[0.08, 10, 8]} />
                            <meshStandardMaterial color="#d98a3c" roughness={0.52} />
                          </mesh>
                        ))}
                      </React.Fragment>
                    ))}
                  </group>

                  {/* 2. Mesin Espresso 2-Group + Grinder + Tumpukan Cup + Tablet POS */}
                  <mesh position={[-0.95, 1.22, -0.4]} castShadow>
                    <boxGeometry args={[0.48, 0.4, 0.82]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
                  </mesh>
                  <mesh position={[-0.95, 1.28, 0.32]}>
                    <cylinderGeometry args={[0.08, 0.09, 0.5, 10]} />
                    <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.28} />
                  </mesh>
                  {[-1.15, -1.0, -0.85].map((cz, ci) => (
                    <mesh key={`cups-${ci}`} position={[-0.92, 1.16, cz]}>
                      <cylinderGeometry args={[0.048, 0.038, 0.3, 10]} />
                      <meshStandardMaterial color="#c89f72" roughness={0.7} />
                    </mesh>
                  ))}
                  <group position={[0.92, 1.14, 0.6]}>
                    <mesh position={[0, -0.06, 0]}>
                      <cylinderGeometry args={[0.04, 0.07, 0.12, 8]} />
                      <meshStandardMaterial color="#334155" />
                    </mesh>
                    <mesh rotation={[0, 0, -0.45]}>
                      <boxGeometry args={[0.02, 0.24, 0.34]} />
                      <meshStandardMaterial color="#18181b" />
                    </mesh>
                  </group>

                  {/* 3. Kulkas Minuman Dingin Pintu Kaca di Bay Terbuka (80mm clearance Z, 60mm recessed dari muka oak counter) */}
                  <group position={[0.8, 0.024, 2.8]}>
                    {/* Kabinet Belakang & Samping Kulkas */}
                    <mesh position={[-0.33, 0.45, 0]}>
                      <boxGeometry args={[0.06, 0.9, 2.0]} />
                      <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
                    </mesh>
                    <mesh position={[0.0, 0.025, 0]}>
                      <boxGeometry args={[0.72, 0.05, 2.0]} />
                      <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
                    </mesh>
                    <mesh position={[0.0, 0.875, 0]}>
                      <boxGeometry args={[0.72, 0.05, 2.0]} />
                      <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
                    </mesh>
                    {[-0.975, 0.975].map((sz, si) => (
                      <mesh key={`frside-${si}`} position={[0.0, 0.45, sz]}>
                        <boxGeometry args={[0.72, 0.9, 0.05]} />
                        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.38} />
                      </mesh>
                    ))}
                    {/* Mullion Tengah & Strip LED Dingin Interior */}
                    <mesh position={[0.34, 0.45, 0]}>
                      <boxGeometry args={[0.04, 0.84, 0.04]} />
                      <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.32} />
                    </mesh>
                    <mesh position={[0.26, 0.835, 0]}>
                      <boxGeometry args={[0.05, 0.02, 1.86]} />
                      <meshBasicMaterial color="#f0f9ff" />
                    </mesh>
                    {/* 3 Rak Logam + 2 Baris Botol Minuman Berwarna */}
                    {[0.13, 0.38, 0.63].map((sy, ri) => (
                      <React.Fragment key={`frshelf-${ri}`}>
                        <mesh position={[-0.02, sy, 0]}>
                          <boxGeometry args={[0.56, 0.02, 1.88]} />
                          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.28} />
                        </mesh>
                        {[-0.04, 0.16].map((bx, bxi) =>
                          [-0.72, -0.52, -0.32, -0.14, 0.14, 0.32, 0.52, 0.72].map((bz, bi) => (
                            <mesh key={`btl-${ri}-${bxi}-${bi}`} position={[bx, sy + 0.105, bz]}>
                              <cylinderGeometry args={[0.034, 0.034, 0.19, 8]} />
                              <meshStandardMaterial
                                color={ri === 0 ? "#38bdf8" : ri === 1 ? "#22c55e" : "#f97316"}
                                roughness={0.2}
                              />
                            </mesh>
                          )),
                        )}
                      </React.Fragment>
                    ))}
                    {/* Pintu Kaca Bening + Handle Brushed Steel */}
                    <mesh position={[0.35, 0.45, 0]}>
                      <boxGeometry args={[0.018, 0.79, 1.88]} />
                      <meshStandardMaterial
                        color="#e0f2fe"
                        transparent
                        opacity={0.2}
                        roughness={0.05}
                        metalness={0.18}
                        depthWrite={false}
                      />
                    </mesh>
                    {[-0.08, 0.08].map((hz, hi) => (
                      <mesh key={`frh-${hi}`} position={[0.37, 0.45, hz]}>
                        <boxGeometry args={[0.016, 0.24, 0.016]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
                      </mesh>
                    ))}
                  </group>

                  {/* 4. 3 Papan Menu Kayu Gantung (SNACK / & COFFEE / DRINKS) */}
                  {[
                    { z: -2.7, tex: menuSnackTex },
                    { z: 0.0, tex: menuCoffeeTex },
                    { z: 2.7, tex: menuDrinksTex },
                  ].map(
                    (mb, mi) =>
                      mb.tex && (
                        <group key={`mboard-${mi}`} position={[1.18, 2.32, mb.z]}>
                          {[-0.44, 0.44].map((rz, ri) => (
                            <mesh key={`mrod-${ri}`} position={[0, 0.6, rz]}>
                              <cylinderGeometry args={[0.012, 0.012, 0.55, 6]} />
                              <meshStandardMaterial color="#292524" metalness={0.6} />
                            </mesh>
                          ))}
                          <mesh rotation={[0, Math.PI / 2, 0]}>
                            <planeGeometry args={[1.38, 1.04]} />
                            <meshBasicMaterial map={mb.tex} />
                          </mesh>
                        </group>
                      ),
                  )}
                </group>

                {/* --- B. ALCOVE 3: DRY MUSHOLA LUAS (7.2m x 3.8m, z = -0.5 .. +6.7m — 100% KERING TANPA KERAN AIR!) --- */}
                <group position={[23.5, 0, 3.1]}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} receiveShadow>
                    <planeGeometry args={[3.48, 6.9]} />
                    <meshStandardMaterial color="#e7dfd3" roughness={0.6} />
                  </mesh>
                  {/* Sekat Kisi Kayu Vertikal Oak di Sisi Depan Concourse */}
                  {Array.from({ length: 14 }).map((_, li) => (
                    <mesh key={`mlat-${li}`} position={[1.66, 1.56, -3.2 + li * 0.18]}>
                      <boxGeometry args={[0.06, 3.08, 0.06]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                  ))}
                  {/* Rak Sepatu Kayu Bertingkat di Ambang Luar */}
                  <group position={[1.55, 0, -0.3]}>
                    <mesh position={[0, 0.34, 0]} castShadow>
                      <boxGeometry args={[0.42, 0.68, 1.4]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                    {[-0.45, -0.15, 0.15, 0.45].map((sz, si) => (
                      <React.Fragment key={`shoe-${si}`}>
                        <mesh position={[0.05, 0.14, sz]}>
                          <boxGeometry args={[0.24, 0.08, 0.18]} />
                          <meshStandardMaterial color={si % 2 === 0 ? "#292524" : "#78350f"} />
                        </mesh>
                        <mesh position={[0.05, 0.44, sz]}>
                          <boxGeometry args={[0.22, 0.07, 0.16]} />
                          <meshStandardMaterial color={si === 1 ? "#f8fafc" : "#475569"} />
                        </mesh>
                      </React.Fragment>
                    ))}
                  </group>
                  {/* 2 Baris Hamparan Sajadah Tenun (8 Unit) di Lantai Kering Mushola */}
                  {prayerRugTex &&
                    [-0.85, 0.55].map((rx, rxi) =>
                      [-2.35, -0.85, 0.65, 2.15].map((rz, rzi) => (
                        <mesh
                          key={`sjd-${rxi}-${rzi}`}
                          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
                          position={[rx, 0.036, rz]}
                        >
                          <planeGeometry args={[0.82, 1.24]} />
                          <meshBasicMaterial map={prayerRugTex} />
                        </mesh>
                      )),
                    )}
                  {musholaSignTex && (
                    <group position={[1.95, 2.38, 3.0]}>
                      <mesh>
                        <boxGeometry args={[0.56, 0.26, 0.05]} />
                        <meshStandardMaterial map={oakTex || undefined} color="#b08254" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.54, 0.24]} />
                        <meshBasicMaterial map={musholaSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.54, 0.24]} />
                        <meshBasicMaterial map={musholaSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- C. ALCOVE 2: TEMPAT WUDHU TERPISAH (4.8m x 3.8m, z = -5.6 .. -0.8m — TERTUTUP PENUH DARI MUSHOLA & TOILET!) --- */}
                <group position={[23.5, 0, -3.2]}>
                  {/* Dinding Depan Penutup Wudhu (x = +25.25m) dengan Pintu Masuk 1.8m */}
                  {[-1.65, 1.65].map((wz, wi) => (
                    <mesh key={`wudfront-${wi}`} position={[1.75, 1.58, wz]} castShadow receiveShadow>
                      <boxGeometry args={[0.24, 3.16, 1.5]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                  ))}
                  <mesh position={[1.75, 2.86, 0]}>
                    <boxGeometry args={[0.24, 0.6, 1.8]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>

                  {/* Lantai Batu Anti-Selip & Kanstin Penahan Air Wudhu */}
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
                    <planeGeometry args={[3.48, 4.7]} />
                    <meshStandardMaterial color="#cbd5e1" roughness={0.74} />
                  </mesh>
                  <mesh position={[1.55, 0.06, 0]}>
                    <boxGeometry args={[0.14, 0.12, 4.6]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.68} />
                  </mesh>

                  {/* Saluran Drainase Batu Alam + Bangku Batu Anti-Selip + 6 Keran Chrome */}
                  <mesh position={[-1.42, 0.42, 0]} receiveShadow>
                    <boxGeometry args={[0.62, 0.84, 4.4]} />
                    <meshStandardMaterial color="#a8a29e" roughness={0.6} />
                  </mesh>
                  <mesh position={[-1.08, 0.04, 0]}>
                    <boxGeometry args={[0.36, 0.05, 4.4]} />
                    <meshStandardMaterial color="#64748b" roughness={0.85} />
                  </mesh>
                  <mesh position={[-1.08, 0.42, 0]}>
                    <boxGeometry args={[0.04, 0.04, 4.2]} />
                    <meshBasicMaterial color="#fef3c7" />
                  </mesh>
                  {/* Bangku Batu Anti-Selip untuk Lansia/Jamaah */}
                  <mesh position={[0.45, 0.22, -1.5]} castShadow receiveShadow>
                    <boxGeometry args={[0.52, 0.44, 1.4]} />
                    <meshStandardMaterial color="#d6d1c7" roughness={0.74} />
                  </mesh>
                  {/* 6 Keran Chrome Wudhu */}
                  {[-1.8, -1.08, -0.36, 0.36, 1.08, 1.8].map((wz, wi) => (
                    <group key={`wtap-${wi}`} position={[-1.12, 1.06, wz]}>
                      <mesh rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
                        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                      </mesh>
                      <mesh position={[0.1, -0.05, 0]}>
                        <cylinderGeometry args={[0.015, 0.015, 0.1, 8]} />
                        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                      </mesh>
                    </group>
                  ))}
                  {wudhuSignTex && (
                    <group position={[1.95, 2.38, 1.85]}>
                      <mesh>
                        <boxGeometry args={[0.6, 0.26, 0.05]} />
                        <meshStandardMaterial color="#c7bfb3" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.58, 0.24]} />
                        <meshBasicMaterial map={wudhuSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.58, 0.24]} />
                        <meshBasicMaterial map={wudhuSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- D. ALCOVE 1: TOILET PRIA & WANITA (8.4m x 3.8m, z = -14.3 .. -5.9m — Baffle Batu Privasi + Cermin Backlit + Bilik Oak!) --- */}
                <group position={[23.5, 0, -10.1]}>
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
                    <planeGeometry args={[3.48, 8.2]} />
                    <meshStandardMaterial color="#e2ded5" roughness={0.5} />
                  </mesh>
                  {/* Dinding Depan Toilet dengan 2 Portal Masuk Terpisah (Pria z=-13.1..-11.5, Wanita z=-8.7..-7.1) */}
                  {[
                    { zc: -3.6, len: 1.2 },
                    { zc: 0.0, len: 2.8 },
                    { zc: 3.6, len: 1.2 },
                  ].map((fw, fi) => (
                    <mesh key={`tfront-${fi}`} position={[1.75, 1.58, fw.zc]} castShadow receiveShadow>
                      <boxGeometry args={[0.24, 3.16, fw.len]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                  ))}
                  {[-2.2, 2.2].map((pz, pi) => (
                    <mesh key={`tlint-${pi}`} position={[1.75, 2.86, pz]}>
                      <boxGeometry args={[0.24, 0.6, 1.6]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                  ))}
                  {/* Dinding Pembatas Tengah Pria vs Wanita & Dinding Baffle Privasi */}
                  <mesh position={[0, 1.58, 0]} receiveShadow>
                    <boxGeometry args={[3.52, 3.16, 0.22]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                  {[-2.2, 2.2].map((bz, bi) => (
                    <mesh key={`tbaf-${bi}`} position={[0.92, 1.38, bz]} castShadow receiveShadow>
                      <boxGeometry args={[0.22, 2.76, 2.4]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.74} />
                    </mesh>
                  ))}
                  {/* Meja Wastafel Kembar + Cermin Backlit Hangat + 6 Pintu Bilik Kayu Oak */}
                  {[-2.1, 2.1].map((vz, vi) => (
                    <group key={`van-${vi}`} position={[-0.1, 0, vz]}>
                      <mesh position={[0, 0.82, 0]}>
                        <boxGeometry args={[0.54, 0.14, 1.5]} />
                        <meshStandardMaterial color="#d6d1c7" roughness={0.45} />
                      </mesh>
                      <mesh position={[-0.25, 1.56, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[1.25, 0.96]} />
                        <meshBasicMaterial color="#fef3c7" />
                      </mesh>
                      <mesh position={[-0.24, 1.56, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[1.15, 0.86]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.1} />
                      </mesh>
                    </group>
                  ))}
                  {[-3.45, -2.35, -1.25, 1.25, 2.35, 3.45].map((sz, si) => (
                    <mesh key={`tstall-${si}`} position={[-1.08, 1.15, sz]} castShadow>
                      <boxGeometry args={[0.06, 2.25, 0.92]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                  ))}
                  {toiletSignTex && (
                    <group position={[1.95, 2.38, 3.4]}>
                      <mesh>
                        <boxGeometry args={[0.64, 0.26, 0.05]} />
                        <meshStandardMaterial color="#dad5cd" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.62, 0.24]} />
                        <meshBasicMaterial map={toiletSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.62, 0.24]} />
                        <meshBasicMaterial map={toiletSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- E. BANGKU BILAH KAYU LENGKUNG ORGANIK + POT MONSTERA + TEMPAT SAMPAH (7.8m Concourse Timur) --- */}
                {[-9.5, 1.5, 13.5].map((bz, bi) => (
                  <group key={`ebench-${bi}`}>
                    <CurvedConcourseBenchWithPlanter
                      position={[29.2, 0, bz]}
                      rotationY={Math.PI}
                      oakTex={oakTex}
                    />
                    <group position={[28.4, 0, bz - 2.3]}>
                      <mesh position={[0, 0.42, 0]} castShadow>
                        <boxGeometry args={[0.52, 0.84, 0.48]} />
                        <meshStandardMaterial map={oakTex || undefined} color="#b08254" roughness={0.52} />
                      </mesh>
                      <mesh position={[0, 0.85, 0]}>
                        <boxGeometry args={[0.54, 0.04, 0.5]} />
                        <meshStandardMaterial color="#475569" roughness={0.5} />
                      </mesh>
                    </group>
                  </group>
                ))}
              </group>
            ) : (
              /* Dinding Dalam Sayap Barat (|X| = -25.25m, Utara z=-21.4..-2.5 & Selatan z=+2.5..+21.4) + Bangku Lengkung & Planter */
              <>
                {[-11.95, 11.95].map((zwc, wi) => (
                  <group key={`wwseg-${wi}`}>
                    <mesh position={[-25.25, 2.2, zwc]} receiveShadow>
                      <boxGeometry args={[0.26, 4.4, 18.9]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                    <CurvedConcourseBenchWithPlanter
                      position={[-29.2, 0, zwc]}
                      rotationY={0}
                      oakTex={oakTex}
                    />
                  </group>
                ))}
              </>
            )}
          </group>
        ))}

        {/* Bangku Lengkung & Planter di Concourse Utara & Selatan */}
        <CurvedConcourseBenchWithPlanter position={[0, 0, -39.2]} rotationY={-Math.PI / 2} oakTex={oakTex} />
        <CurvedConcourseBenchWithPlanter position={[-11.5, 0, 39.2]} rotationY={Math.PI / 2} oakTex={oakTex} />
        <CurvedConcourseBenchWithPlanter position={[11.5, 0, 39.2]} rotationY={Math.PI / 2} oakTex={oakTex} />

        {/* Proximity Dynamic Lights Hangat 3000K */}
        {lightsActive && (
          <>
            <pointLight position={[0, 4.8, atriumCenterZ]} intensity={42} distance={32} color="#fffbeb" />
            <pointLight position={[28.5, 3.6, 4.0]} intensity={36} distance={30} color="#fff7ed" />
            <pointLight position={[28.5, 3.6, -10.0]} intensity={32} distance={26} color="#fffbeb" />
            <pointLight position={[-28.5, 3.6, 12.0]} intensity={30} distance={26} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
