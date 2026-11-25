"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";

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
 * V11-5:
 * 1. PORTAL MAIN ENTRANCE & CHECKPOINT BERKONSEP BATU ARENA (#dad5cd) & KAYU OAK HANGAT (#a87c51) SEDERHANA (1:1 Mockup Item 2 & 5!)
 * 2. PROMENADE MENYAMBUNG UTUH TERMASUK SISI UTARA (Selatan, Timur, Utara, & 2 Sayap Barat mengapit steril Terowongan Pemain Barat!)
 * 3. MICRO-DETAILING BOOTH JUALAN & FASILITAS NATURAL (1:1 Mockup Item 3 + Pemisahan Tegas Wudhu & Mushola!):
 *    - Booth Snack & Coffee + Mini-Merch: Etalase kaca croissant/pastry, mesin espresso + grinder + tumpukan cup,
 *      kulkas botol air mineral & minuman, tablet kasir POS, & 3 papan menu kayu gantung!
 *    - RUANG MUSHOLA KERING TERPISAH (z = +0.5..+5.0): Rak sepatu kayu berisi sepatu, kisi kayu, & hamparan sajadah (TANPA KERAN AIR!)
 *    - AREA TEMPAT WUDHU TERPISAH SENDIRI (z = -3.8..-0.4): Dipisah tembok batu penuh dari Mushola DAN dari Toilet!
 *    - CERUK TOILET PRIA & WANITA TERPISAH (z = -12.0..-7.4): Dinding baffle batu privasi + wastafel batu & cermin backlit!
 *    - Bangku Bilah Kayu Oak Organik + Pot Batu Koral Tanaman Multi-Daun + Tempat Sampah Aksen Kayu!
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
  ]);

  const turnstilePedestalXs = [-6.0, -4.0, -2.0, 0.0, 2.0, 4.0, 6.0];
  const atriumBaffleXs = [
    -19.5, -17.2, -14.9, -12.6, -10.3, -8.0, -5.7, -3.4, -1.1, 1.1, 3.4, 5.7, 8.0, 10.3, 12.6,
    14.9, 17.2, 19.5,
  ];
  const outerColZs = [-30, -24, -18, -12, -6, 6, 12, 18, 24, 30];

  return (
    <group>
      {/* ==================== 1. KANOPI KAYU OAK SEDERHANA & GRAND ATRIUM LOBBY SELALU NATURAL (z = +34.6 .. +47.5m) ==================== */}
      <group>
        {/* Kanopi Portal Kayu Oak Hangat di Pintu Masuk Utama Selatan (1:1 Mockup Item 5!) */}
        <group position={[0, 0, 45.0]}>
          <mesh position={[0, 4.88, 0]} castShadow receiveShadow>
            <boxGeometry args={[14.4, 0.42, 4.4]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b48352" roughness={0.48} />
          </mesh>
          {[-6.95, 6.95].map((xc, ci) => (
            <mesh key={`wcan-${ci}`} position={[xc, 2.44, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.5, 4.88, 4.4]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a8794b" roughness={0.5} />
            </mesh>
          ))}
        </group>

        {/* Lantai Batu Terrazzo Hangat Atrium Utama */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 38.8]} receiveShadow>
          <planeGeometry args={[44.4, 8.6]} />
          <meshStandardMaterial color="#e5e1d8" roughness={0.34} metalness={0.04} />
        </mesh>

        {/* Fasad Batu Pracetak & Kaca Atrium Selatan (z = +43.0, terbuka lebar 13.4m di tengah kanopi kayu!) */}
        {[-22.0, 22.0].map((xs, si) => (
          <mesh key={`atrs-${si}`} position={[xs, 2.55, 38.8]} castShadow receiveShadow>
            <boxGeometry args={[0.32, 5.1, 8.4]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.78} />
          </mesh>
        ))}
        {[-14.4, 14.4].map((xf, fi) => (
          <group key={`atrf-${fi}`} position={[xf, 2.55, 43.0]}>
            <mesh>
              <boxGeometry args={[14.8, 5.1, 0.16]} />
              <meshStandardMaterial
                color="#cbd5e1"
                transparent
                opacity={0.28}
                roughness={0.1}
                metalness={0.25}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 2.25, 0]}>
              <boxGeometry args={[15.2, 0.6, 0.36]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Plafon Kisi Kayu Oak Atrium (Terbuka saat Stage-1 Cutaway) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0, 5.08, 38.8]}>
              <boxGeometry args={[44.4, 0.22, 8.6]} />
              <meshStandardMaterial color="#ebe6dd" roughness={0.78} />
            </mesh>
            {atriumBaffleXs.map((bx, bi) => (
              <mesh key={`abaf-${bi}`} position={[bx, 4.84, 38.8]}>
                <boxGeometry args={[0.14, 0.28, 8.1]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.55} />
              </mesh>
            ))}
            {[-14.0, 0.0, 14.0].map((lx, li) => (
              <mesh key={`aled-${li}`} position={[lx, 4.92, 38.8]}>
                <boxGeometry args={[0.14, 0.04, 7.6]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
          </group>
        )}

        {/* Sayap Barat Atrium: PUSAT INFORMASI & TIKET (Batu & Kayu Kalem) */}
        <group position={[-13.8, 0, 38.8]} rotation={[0, 0.22, 0]}>
          <mesh position={[0, 0.54, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 1.08, 0.9]} />
            <meshStandardMaterial color="#d6d1c7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.11, -0.78]}>
            <boxGeometry args={[5.6, 0.08, 1.02]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.45} />
          </mesh>
          {infoDeskTex && (
            <mesh position={[0, 0.6, -0.33]}>
              <planeGeometry args={[4.2, 0.52]} />
              <meshBasicMaterial map={infoDeskTex} />
            </mesh>
          )}
          <NaturalMultiLeafPlanter position={[3.4, 0, 1.2]} />
        </group>

        {/* Sayap Timur Atrium: GARUDA STORE & KOPI ARENA (Batu & Kayu Kalem) */}
        <group position={[13.8, 0, 38.8]} rotation={[0, -0.22, 0]}>
          <mesh position={[0, 0.54, -0.8]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 1.08, 0.9]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.11, -0.78]}>
            <boxGeometry args={[5.6, 0.08, 1.02]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.25} />
          </mesh>
          {storeCafeTex && (
            <mesh position={[0, 0.6, -0.33]}>
              <planeGeometry args={[4.2, 0.52]} />
              <meshBasicMaterial map={storeCafeTex} />
            </mesh>
          )}
          <NaturalMultiLeafPlanter position={[-3.4, 0, 1.2]} />
        </group>

        {/* ==================== PORTAL MAIN ENTRANCE CHECKPOINT BATU ARENA & KAYU OAK SEDERHANA (1:1 Mockup Item 2 Panel 1!) ==================== */}
        <group position={[0, 0, 35.65]}>
          {/* Dinding Kisi Kayu Oak di Kiri & Kanan Portal Batu */}
          {[-9.2, 9.2].map((xw, wi) => (
            <mesh key={`mlouv-${wi}`} position={[xw, 1.92, -0.98]}>
              <boxGeometry args={[3.4, 3.84, 0.24]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
            </mesh>
          ))}
          {/* Bingkai Portal Batu Arena Pracetak Kalem (#dad5cd) */}
          {[-7.3, 7.3].map((xg, gi) => (
            <mesh key={`mgp-${gi}`} position={[xg, 1.92, -0.85]} castShadow receiveShadow>
              <boxGeometry args={[0.52, 3.84, 0.62]} />
              <meshStandardMaterial color="#dedad2" roughness={0.76} />
            </mesh>
          ))}
          <mesh position={[0, 3.56, -0.85]} castShadow receiveShadow>
            <boxGeometry args={[15.12, 0.56, 0.64]} />
            <meshStandardMaterial color="#dedad2" roughness={0.76} />
          </mesh>
          {/* Plafon Dalam Kayu Oak Hangat + Indirect Warm Light */}
          <mesh position={[0, 3.24, -0.85]}>
            <boxGeometry args={[14.08, 0.07, 0.58]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
          {mainEntranceSignTex && (
            <mesh position={[0, 3.56, -0.51]}>
              <planeGeometry args={[10.6, 0.42]} />
              <meshBasicMaterial map={mainEntranceSignTex} />
            </mesh>
          )}

          {/* 7 Pedestal Brushed Stainless Turnstiles (Tanpa Lampu Neon Mencolok — Indikator Kuning-Hangat Kalem!) */}
          {turnstilePedestalXs.map((xt, ti) => (
            <group key={`qrf-${ti}`} position={[xt, 0, -0.2]}>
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

      {/* ==================== 2. PROMENADE MENYAMBUNG UTUH (SELATAN, TIMUR, UTARA & SAYAP BARAT) + BOOTH/MUSHOLA/WUDHU/TOILET ==================== */}
      <group>
        {/* 2A. Promenade Selatan & Promenade Utara (Keduanya Menyambung Penuh x = -23.9..+23.9!) */}
        {[1, -1].map((zSign, nsi) => (
          <group key={`ns-prom-${nsi}`}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, zSign * 32.8]} receiveShadow>
              <planeGeometry args={[47.8, 3.65]} />
              <meshStandardMaterial color="#ddd8ce" roughness={0.38} metalness={0.04} />
            </mesh>
            <mesh position={[0, 1.925, zSign * 30.98]} receiveShadow>
              <boxGeometry args={[32.8, 3.85, 0.24]} />
              <meshStandardMaterial color="#dad5cd" roughness={0.76} />
            </mesh>
            <mesh position={[0, 3.56, zSign * 32.72]}>
              <boxGeometry args={[46.8, 0.07, 3.25]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.56} />
            </mesh>
            <mesh position={[0, 3.5, zSign * 32.72]}>
              <boxGeometry args={[45.0, 0.04, 0.16]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          </group>
        ))}
        {splitDirTex && (
          <mesh position={[0, 2.32, 31.12]}>
            <planeGeometry args={[10.4, 0.84]} />
            <meshBasicMaterial map={splitDirTex} />
          </mesh>
        )}

        {/* 2B. Promenade Timur (Utuh 68.6m) & Sayap Barat (Terpisah Steril dari Ramp Pemain Barat z = -2.35..+2.35!) */}
        {([-1, 1] as Array<-1 | 1>).map((xSign, si) => (
          <group key={`mall-prom-${si}`}>
            {/* Lantai Terrazzo Batu Hangat */}
            {xSign > 0 ? (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[21.15, 0.015, 0.05]} receiveShadow>
                <planeGeometry args={[5.6, 68.6]} />
                <meshStandardMaterial color="#ddd8ce" roughness={0.38} metalness={0.04} />
              </mesh>
            ) : (
              <>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-21.15, 0.015, -18.3]} receiveShadow>
                  <planeGeometry args={[5.6, 31.8]} />
                  <meshStandardMaterial color="#ddd8ce" roughness={0.38} metalness={0.04} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-21.15, 0.015, 18.35]} receiveShadow>
                  <planeGeometry args={[5.6, 31.9]} />
                  <meshStandardMaterial color="#ddd8ce" roughness={0.38} metalness={0.04} />
                </mesh>
                {/* Dinding Penyekat Steril Mengapit Terowongan Pemain Barat di z = ±2.38 */}
                {[-2.38, 2.38].map((zw, wi) => (
                  <mesh key={`wster-${wi}`} position={[-21.15, 1.78, zw]} receiveShadow>
                    <boxGeometry args={[5.6, 3.56, 0.22]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                ))}
              </>
            )}

            {/* Lantai Foyer Plaza Gate Utara & Selatan */}
            {[-1, 1].map((zSign, fzi) => (
              <mesh
                key={`gfoy-${fzi}`}
                rotation={[-Math.PI / 2, 0, 0]}
                position={[xSign * 17.4, 0.015, zSign * 32.62]}
                receiveShadow
              >
                <planeGeometry args={[2.1, 3.25]} />
                <meshStandardMaterial color="#ddd8ce" roughness={0.38} />
              </mesh>
            ))}

            {/* Plafon Coffered Batu & Kayu Hangat (Terbebas dari Terowongan Barat) */}
            {xSign > 0 ? (
              <mesh position={[21.9, 3.56, 0]}>
                <boxGeometry args={[3.9, 0.07, 68.4]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.58} />
              </mesh>
            ) : (
              [-18.3, 18.3].map((zc, ci) => (
                <mesh key={`wc-${ci}`} position={[-21.9, 3.56, zc]}>
                  <boxGeometry args={[3.9, 0.07, 31.6]} />
                  <meshStandardMaterial map={oakTex || undefined} color="#a9784c" roughness={0.58} />
                </mesh>
              ))
            )}
            {xSign > 0 && (
              <>
                <mesh position={[19.18, 2.58, 0]}>
                  <boxGeometry args={[1.66, 0.08, 42.0]} />
                  <meshStandardMaterial color="#ebe6dd" roughness={0.72} />
                </mesh>
                <mesh position={[19.96, 3.07, 0]}>
                  <boxGeometry args={[0.08, 1.04, 42.0]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.74} />
                </mesh>
              </>
            )}

            {/* Kolom Fasad Luar */}
            {outerColZs.map((zc, ci) => (
              <mesh key={`ocol-${si}-${ci}`} position={[xSign * 23.78, 1.9, zc]}>
                <boxGeometry args={[0.34, 3.8, 0.42]} />
                <meshStandardMaterial color="#dad5cd" roughness={0.76} />
              </mesh>
            ))}

            {/* Dinding Samping Kantong Tangga Gate & Dinding Belakang Dek Sudut (100% Rapat!) */}
            {([-1, 1] as Array<-1 | 1>).map((zSign, zi) => (
              <group key={`stwall-${si}-${zi}`}>
                <mesh position={[xSign * 16.32, 2.1, zSign * 28.92]} receiveShadow>
                  <boxGeometry args={[0.22, 4.2, 4.25]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 19.88, 2.1, zSign * 28.19]} receiveShadow>
                  <boxGeometry args={[0.22, 4.2, 5.62]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 18.1, 2.1, zSign * 26.82]} receiveShadow>
                  <boxGeometry args={[3.56, 4.2, 0.22]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 20.25, 2.1, zSign * 25.38]} receiveShadow>
                  <boxGeometry args={[0.96, 4.2, 0.24]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 20.62, 2.1, zSign * 23.25]} receiveShadow>
                  <boxGeometry args={[0.2, 4.2, 4.5]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
                <mesh position={[xSign * 19.48, 1.925, zSign * 21.0]} receiveShadow>
                  <boxGeometry args={[2.48, 3.85, 0.24]} />
                  <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                </mesh>
              </group>
            ))}

            {/* ==================== KHUSUS PROMENADE UTAMA TIMUR (x = +18.35): MICRO-DETAILING BOOTH, MUSHOLA, WUDHU TERPISAH, & TOILET! ==================== */}
            {xSign > 0 ? (
              <group>
                {/* Segmen Dinding Batu Utama yang Membagi Tegas 4 Zona Fungsional:
                    - Booth Snack, Coffee & Mini-Merch: z = +6.8 .. +13.6
                    - Ruang Mushola Kering: z = +0.5 .. +5.0
                    - Area Tempat Wudhu Terpisah: z = -3.8 .. -0.4 (Dinding Pemisah Penuh di z = +0.05!)
                    - Ceruk Toilet Pria & Wanita Terpisah: z = -12.2 .. -7.4 (Dinding Pemisah Penuh di z = -5.6!) */}
                {[
                  { zc: 17.3, len: 7.4 },
                  { zc: 5.9, len: 1.8 },
                  { zc: 0.05, len: 0.9 },
                  { zc: -5.6, len: 3.6 },
                  { zc: -16.6, len: 8.8 },
                ].map((ws, wi) => (
                  <mesh key={`ewseg-${wi}`} position={[18.35, 1.32, ws.zc]} receiveShadow>
                    <boxGeometry args={[0.26, 2.64, ws.len]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                  </mesh>
                ))}
                {/* Dinding Belakang Menerus Penutup Seluruh Ceruk (x = +16.95 -> 0% Tembus ke Lapangan!) */}
                <mesh position={[16.95, 1.32, 0]} receiveShadow>
                  <boxGeometry args={[0.22, 2.64, 30.0]} />
                  <meshStandardMaterial color="#e7e2d8" roughness={0.75} />
                </mesh>

                {/* --- A. BOOTH SNACK, COFFEE & MINI-MERCH HIDUP (z = +6.8 .. +13.6, 1:1 Mockup Item 3 Kiri!) --- */}
                <group position={[18.2, 0, 10.2]}>
                  {/* Kabinet Belakang Kayu Oak + Rak Kaos/Topi Mini-Merch */}
                  <mesh position={[-1.02, 1.35, 0]}>
                    <boxGeometry args={[0.32, 2.5, 6.6]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.54} />
                  </mesh>
                  {[-2.4, -1.7].map((mz, mi) => (
                    <React.Fragment key={`mrch-${mi}`}>
                      <mesh position={[-0.78, 1.65, mz]}>
                        <boxGeometry args={[0.28, 0.14, 0.44]} />
                        <meshStandardMaterial color={mi === 0 ? "#1d4ed8" : "#f8fafc"} roughness={0.7} />
                      </mesh>
                      <mesh position={[-0.78, 1.98, mz]}>
                        <sphereGeometry args={[0.14, 10, 8]} />
                        <meshStandardMaterial color={mi === 0 ? "#1e293b" : "#991b1b"} roughness={0.65} />
                      </mesh>
                    </React.Fragment>
                  ))}

                  {/* Meja Counter Kayu Oak + Top Batu Kuarsa Terang */}
                  <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.72, 0.96, 6.5]} />
                    <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.48} />
                  </mesh>
                  <mesh position={[0, 0.99, 0]}>
                    <boxGeometry args={[0.8, 0.06, 6.6]} />
                    <meshStandardMaterial color="#ede8df" roughness={0.28} />
                  </mesh>

                  {/* 1. Etalase Kaca Croissant & Danish Pastry (z_rel = -1.6) */}
                  <group position={[0.04, 1.24, -1.6]}>
                    <mesh>
                      <boxGeometry args={[0.52, 0.44, 1.45]} />
                      <meshStandardMaterial
                        color="#e0f2fe"
                        transparent
                        opacity={0.28}
                        roughness={0.06}
                        depthWrite={false}
                      />
                    </mesh>
                    {[-0.08, 0.1].map((sy, si) => (
                      <React.Fragment key={`pshelf-${si}`}>
                        <mesh position={[0, sy, 0]}>
                          <boxGeometry args={[0.46, 0.015, 1.36]} />
                          <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
                        </mesh>
                        {[-0.45, -0.15, 0.15, 0.45].map((pz, pi) => (
                          <mesh key={`crois-${pi}`} position={[0, sy + 0.045, pz]} scale={[0.9, 0.65, 1.3]}>
                            <sphereGeometry args={[0.075, 10, 8]} />
                            <meshStandardMaterial color="#d98a3c" roughness={0.52} />
                          </mesh>
                        ))}
                      </React.Fragment>
                    ))}
                  </group>

                  {/* 2. Mesin Espresso Chrome 2-Group + Grinder + 3 Tumpukan Paper Cups + Tablet POS Kasir */}
                  <mesh position={[-0.45, 1.22, -0.25]} castShadow>
                    <boxGeometry args={[0.42, 0.38, 0.68]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
                  </mesh>
                  <mesh position={[-0.45, 1.28, 0.28]}>
                    <cylinderGeometry args={[0.07, 0.08, 0.48, 10]} />
                    <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.28} />
                  </mesh>
                  {[-0.82, -0.7, -0.58].map((cz, ci) => (
                    <mesh key={`cups-${ci}`} position={[-0.42, 1.16, cz]}>
                      <cylinderGeometry args={[0.045, 0.036, 0.28, 10]} />
                      <meshStandardMaterial color="#c89f72" roughness={0.7} />
                    </mesh>
                  ))}
                  {/* Layar Tablet POS Kasir Miring */}
                  <group position={[0.08, 1.14, 0.72]}>
                    <mesh position={[0, -0.06, 0]}>
                      <cylinderGeometry args={[0.04, 0.07, 0.12, 8]} />
                      <meshStandardMaterial color="#334155" />
                    </mesh>
                    <mesh rotation={[0, 0, -0.45]}>
                      <boxGeometry args={[0.02, 0.24, 0.32]} />
                      <meshStandardMaterial color="#18181b" />
                    </mesh>
                  </group>

                  {/* 3. Undercounter Glass Beverage Chiller Berisi Deretan Botol Air Mineral & Isotonik (z_rel = +1.85) */}
                  <group position={[0.06, 0.48, 1.85]}>
                    <mesh>
                      <boxGeometry args={[0.64, 0.82, 1.55]} />
                      <meshStandardMaterial color="#f8fafc" roughness={0.3} />
                    </mesh>
                    {[-0.22, 0.04, 0.28].map((ry, ri) =>
                      [-0.55, -0.38, -0.21, -0.04, 0.13, 0.3, 0.47].map((bz, bi) => (
                        <mesh key={`btl-${ri}-${bi}`} position={[0.18, ry, bz]}>
                          <cylinderGeometry args={[0.032, 0.032, 0.18, 8]} />
                          <meshStandardMaterial
                            color={ri === 0 ? "#bae6fd" : ri === 1 ? "#22c55e" : "#f97316"}
                            roughness={0.18}
                          />
                        </mesh>
                      )),
                    )}
                  </group>

                  {/* 4. 3 Papan Menu Kayu Gantung (SNACK / & COFFEE / DRINKS) */}
                  {[
                    { z: -1.75, tex: menuSnackTex },
                    { z: 0.0, tex: menuCoffeeTex },
                    { z: 1.75, tex: menuDrinksTex },
                  ].map(
                    (mb, mi) =>
                      mb.tex && (
                        <mesh
                          key={`mboard-${mi}`}
                          position={[0.15, 2.02, mb.z]}
                          rotation={[0, Math.PI / 2, 0]}
                        >
                          <planeGeometry args={[1.22, 0.92]} />
                          <meshBasicMaterial map={mb.tex} />
                        </mesh>
                      ),
                  )}
                </group>

                {/* --- B. RUANG MUSHOLA KERING TERPISAH (z = +0.5 .. +5.0 — 100% BEBAS KERAN AIR!) --- */}
                <group position={[17.7, 0, 2.75]}>
                  {/* Lantai Batu Hangat Mushola */}
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
                    <planeGeometry args={[1.45, 4.4]} />
                    <meshStandardMaterial color="#e7dfd3" roughness={0.6} />
                  </mesh>
                  {/* Sekat Kisi Kayu Vertikal (Wooden Lattice Screen) di Depan Kanan */}
                  {[-2.0, -1.86, -1.72, -1.58, -1.44, -1.3, -1.16].map((lz, li) => (
                    <mesh key={`mlat-${li}`} position={[0.68, 1.28, lz]}>
                      <boxGeometry args={[0.06, 2.54, 0.05]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                  ))}
                  {/* Rak Sepatu Kayu 2-Tingkat + Sepatu Pengunjung di Ambang Luar */}
                  <group position={[0.88, 0, -1.6]}>
                    <mesh position={[0, 0.28, 0]} castShadow>
                      <boxGeometry args={[0.36, 0.56, 1.05]} />
                      <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
                    </mesh>
                    {[-0.32, 0.0, 0.32].map((sz, si) => (
                      <React.Fragment key={`shoe-${si}`}>
                        <mesh position={[0.04, 0.14, sz]}>
                          <boxGeometry args={[0.22, 0.08, 0.16]} />
                          <meshStandardMaterial color={si % 2 === 0 ? "#292524" : "#78350f"} />
                        </mesh>
                        <mesh position={[0.04, 0.38, sz]}>
                          <boxGeometry args={[0.2, 0.07, 0.15]} />
                          <meshStandardMaterial color={si === 1 ? "#f8fafc" : "#475569"} />
                        </mesh>
                      </React.Fragment>
                    ))}
                  </group>
                  {/* 4 Sajadah Tenun Terhampar Rapi di Ruang Kering Mushola */}
                  {prayerRugTex &&
                    [-0.4, 0.65, 1.55].map((rz, ri) => (
                      <mesh
                        key={`sjd-${ri}`}
                        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
                        position={[-0.08, 0.028, rz]}
                      >
                        <planeGeometry args={[0.72, 1.12]} />
                        <meshBasicMaterial map={prayerRugTex} />
                      </mesh>
                    ))}
                  {/* Blade Sign Kayu MUSHOLA */}
                  {musholaSignTex && (
                    <group position={[0.88, 2.18, 2.05]}>
                      <mesh>
                        <boxGeometry args={[0.46, 0.24, 0.05]} />
                        <meshStandardMaterial map={oakTex || undefined} color="#b08254" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.44, 0.22]} />
                        <meshBasicMaterial map={musholaSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.44, 0.22]} />
                        <meshBasicMaterial map={musholaSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- C. AREA TEMPAT WUDHU TERPISAH SENDIRI (z = -3.8 .. -0.4 — Dipisah Tembok Solid dari Mushola & dari Toilet!) --- */}
                <group position={[17.65, 0, -2.1]}>
                  {/* Lantai Batu Anti-Selip + Kanstin Penahan Air Wudhu */}
                  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                    <planeGeometry args={[1.45, 3.3]} />
                    <meshStandardMaterial color="#cbd5e1" roughness={0.72} />
                  </mesh>
                  <mesh position={[0.68, 0.06, 0]}>
                    <boxGeometry args={[0.12, 0.12, 3.3]} />
                    <meshStandardMaterial color="#94a3b8" roughness={0.68} />
                  </mesh>
                  {/* Dinding Keramik Batu Abu + Meja Saluran Wudhu + 4 Keran Air Chrome + Cove Light Bawah */}
                  <mesh position={[-0.48, 0.65, 0]}>
                    <boxGeometry args={[0.38, 0.34, 2.9]} />
                    <meshStandardMaterial color="#a8a29e" roughness={0.55} />
                  </mesh>
                  <mesh position={[-0.36, 0.42, 0]}>
                    <boxGeometry args={[0.04, 0.04, 2.8]} />
                    <meshBasicMaterial color="#fef3c7" />
                  </mesh>
                  {[-1.05, -0.35, 0.35, 1.05].map((wz, wi) => (
                    <group key={`wtap-${wi}`} position={[-0.42, 0.98, wz]}>
                      <mesh rotation={[0, 0, Math.PI / 2]}>
                        <cylinderGeometry args={[0.018, 0.018, 0.18, 8]} />
                        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                      </mesh>
                      <mesh position={[0.08, -0.04, 0]}>
                        <cylinderGeometry args={[0.014, 0.014, 0.08, 8]} />
                        <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
                      </mesh>
                    </group>
                  ))}
                  {/* Blade Sign Batu TEMPAT WUDHU */}
                  {wudhuSignTex && (
                    <group position={[0.92, 2.18, 1.48]}>
                      <mesh>
                        <boxGeometry args={[0.52, 0.24, 0.05]} />
                        <meshStandardMaterial color="#c7bfb3" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.5, 0.22]} />
                        <meshBasicMaterial map={wudhuSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.5, 0.22]} />
                        <meshBasicMaterial map={wudhuSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- D. CERUK TOILET PRIA & WANITA TERPISAH (z = -12.2 .. -7.4 — Baffle Batu Privasi + Cermin Backlit!) --- */}
                <group position={[17.7, 0, -9.8]}>
                  {/* Dinding Baffle Privasi Batu Terang di Tengah */}
                  <mesh position={[0.35, 1.28, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.2, 2.56, 2.3]} />
                    <meshStandardMaterial color="#dad5cd" roughness={0.72} />
                  </mesh>
                  {/* Glimpse Meja Wastafel Batu & Cermin Backlit Hangat di Sisi Dalam */}
                  {[-1.65, 1.65].map((vz, vi) => (
                    <group key={`van-${vi}`} position={[-0.38, 0, vz]}>
                      <mesh position={[0, 0.82, 0]}>
                        <boxGeometry args={[0.48, 0.14, 1.1]} />
                        <meshStandardMaterial color="#d6d1c7" roughness={0.45} />
                      </mesh>
                      <mesh position={[-0.22, 1.52, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[0.82, 0.92]} />
                        <meshBasicMaterial color="#fef3c7" />
                      </mesh>
                      <mesh position={[-0.21, 1.52, 0]} rotation={[0, Math.PI / 2, 0]}>
                        <planeGeometry args={[0.74, 0.84]} />
                        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.1} />
                      </mesh>
                    </group>
                  ))}
                  {toiletSignTex && (
                    <group position={[0.88, 2.18, 2.1]}>
                      <mesh>
                        <boxGeometry args={[0.56, 0.24, 0.05]} />
                        <meshStandardMaterial color="#dad5cd" />
                      </mesh>
                      <mesh position={[0, 0, 0.028]}>
                        <planeGeometry args={[0.54, 0.22]} />
                        <meshBasicMaterial map={toiletSignTex} />
                      </mesh>
                      <mesh position={[0, 0, -0.028]} rotation={[0, Math.PI, 0]}>
                        <planeGeometry args={[0.54, 0.22]} />
                        <meshBasicMaterial map={toiletSignTex} />
                      </mesh>
                    </group>
                  )}
                </group>

                {/* --- E. BANGKU BILAH KAYU OAK ORGANIK + POT TANAMAN MULTI-DAUN + TEMPAT SAMPAH KAYU (1:1 Mockup Item 3 Kanan!) --- */}
                {[-5.6, 5.9, 15.6].map((bz, bi) => (
                  <group key={`nat-bench-${bi}`} position={[20.35, 0, bz]}>
                    {/* Plinth Batu + Dudukan Bilah Kayu Oak */}
                    <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
                      <boxGeometry args={[0.78, 0.36, 2.6]} />
                      <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
                    </mesh>
                    {[-0.28, -0.14, 0.0, 0.14, 0.28].map((sx, si) => (
                      <mesh key={`bsl-${si}`} position={[sx, 0.39, 0]} castShadow>
                        <boxGeometry args={[0.09, 0.045, 2.68]} />
                        <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
                      </mesh>
                    ))}
                    <NaturalMultiLeafPlanter position={[0, 0, 1.82]} />
                    {/* Tempat Sampah Aksen Kayu & Batu Senada */}
                    <group position={[0, 0, -1.72]}>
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
              /* Dinding Dalam Sayap Barat (Utara z=-21..-2.4 & Selatan z=+2.4..+21) Rapat & Dilengkapi Bangku + Tanaman */
              <>
                {[-11.7, 11.7].map((zwc, wi) => (
                  <group key={`wwseg-${wi}`}>
                    <mesh position={[-18.35, 1.92, zwc]} receiveShadow>
                      <boxGeometry args={[0.26, 3.84, 18.6]} />
                      <meshStandardMaterial color="#dad5cd" roughness={0.76} />
                    </mesh>
                    <group position={[-20.35, 0, zwc]}>
                      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
                        <boxGeometry args={[0.78, 0.36, 2.4]} />
                        <meshStandardMaterial color="#d6d1c7" roughness={0.78} />
                      </mesh>
                      {[-0.24, 0, 0.24].map((sx, sxi) => (
                        <mesh key={`wbsl-${sxi}`} position={[sx, 0.39, 0]}>
                          <boxGeometry args={[0.14, 0.045, 2.46]} />
                          <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
                        </mesh>
                      ))}
                      <NaturalMultiLeafPlanter position={[0, 0, 1.68]} />
                    </group>
                  </group>
                ))}
              </>
            )}
          </group>
        ))}

        {/* Proximity Dynamic Lights Hangat 3000K */}
        {lightsActive && (
          <>
            <pointLight position={[0, 4.3, 39.0]} intensity={38} distance={28} color="#fffbeb" />
            <pointLight position={[20.8, 3.1, 2.0]} intensity={34} distance={28} color="#fff7ed" />
            <pointLight position={[20.8, 3.1, -10.0]} intensity={30} distance={24} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
