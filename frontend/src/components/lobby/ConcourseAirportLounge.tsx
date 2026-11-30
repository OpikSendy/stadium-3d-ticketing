"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createLiveBroadcastTvTexture,
  createMenuBoardTexture,
  createSignTexture,
  createSubwayTileTexture,
} from "../ArenaTextures";
import {
  getBeveledPadGeometry,
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
} from "../OrganicFurnitureGeometry";
import {
  InstancedBarStoolSpec,
  InstancedWalnutBarStools,
} from "../shared/InstancedFurniture";

interface ConcourseAirportLoungeProps {
  isDaylight: boolean;
  oakTex: THREE.CanvasTexture | null;
}

/**
 * Bangku Terminal Bandara 4-Dudukan + Meja Samping USB Charging.
 */
function AirportTandemWindowBench({
  position,
  rotY = 0,
  oakTex,
}: {
  position: [number, number, number];
  rotY?: number;
  oakTex: THREE.CanvasTexture | null;
}) {
  const seatPadGeom = useMemo(() => getBeveledPadGeometry(0.56, 0.075, 0.48, 0.06, 0.024), []);
  const backPadGeom = useMemo(() => getBeveledPadGeometry(0.56, 0.5, 0.065, 0.055, 0.02), []);

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.34, 0]} castShadow>
        <boxGeometry args={[3.4, 0.08, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.26} />
      </mesh>
      {[-1.5, 0, 1.5].map((lx, li) => (
        <group key={`aleg-${li}`} position={[lx, 0, 0]}>
          <mesh position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.032, 0.036, 0.34, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <boxGeometry args={[0.08, 0.04, 0.56]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.24} />
          </mesh>
        </group>
      ))}
      {[-1.26, -0.42, 0.42, 1.26].map((sx, si) => (
        <group key={`aseat-${si}`} position={[sx, 0.42, 0]}>
          <mesh geometry={seatPadGeom} position={[0, 0.02, 0.04]} castShadow receiveShadow>
            <meshStandardMaterial color="#334155" roughness={0.58} />
          </mesh>
          <mesh geometry={backPadGeom} position={[0, 0.32, -0.2]} rotation={[-0.18, 0, 0]} castShadow>
            <meshStandardMaterial color="#1e293b" roughness={0.54} />
          </mesh>
          <mesh position={[0, 0.32, -0.238]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[0.54, 0.46, 0.018]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
          </mesh>
        </group>
      ))}
      {[-1.62, -0.84, 0, 0.84, 1.62].map((ax, ai) => (
        <mesh key={`aarm-${ai}`} position={[ax, 0.58, 0.04]}>
          <boxGeometry args={[0.045, 0.035, 0.38]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
        </mesh>
      ))}
      <group position={[2.06, 0, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.032, 0.04, 0.48, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.49, 0]} castShadow>
          <boxGeometry args={[0.52, 0.045, 0.52]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.44} />
        </mesh>
        <mesh position={[0, 0.54, -0.14]}>
          <boxGeometry args={[0.16, 0.06, 0.08]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.575, -0.14]}>
          <boxGeometry args={[0.08, 0.01, 0.03]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Panoramic Window Charging Bar Menghadap Kaca Curtain-Wall + 5 High Stools.
 */
function WindowChargingBar({
  position,
  rotY = 0,
  length = 6.2,
  oakTex,
}: {
  position: [number, number, number];
  rotY?: number;
  length?: number;
  oakTex: THREE.CanvasTexture | null;
}) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[length, 0.06, 0.52]} />
        <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.42} />
      </mesh>
      {[-length / 2 + 0.25, 0, length / 2 - 0.25].map((kx, ki) => (
        <mesh key={`wbl-${ki}`} position={[kx, 0.5, 0]} castShadow>
          <boxGeometry args={[0.06, 1.0, 0.44]} />
          <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, 0.24, 0.14]}>
        <boxGeometry args={[length - 0.4, 0.035, 0.035]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.2} />
      </mesh>
      {[-1.65, 0, 1.65].map((px, pi) => (
        <group key={`wpd-${pi}`} position={[px, 1.07, -0.14]}>
          <mesh>
            <boxGeometry args={[0.18, 0.055, 0.08]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <boxGeometry args={[0.1, 0.01, 0.03]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * V14B — REAL 3D WALK-IN EXPRESS COFFEE & SNACK SHOP (6.8m Lebar x 6.0m Dalam, |X| = 21.6..27.6m):
 * - Shopfront terbuka 5.6m berbingkai travertine & oak + header signage + threshold stainless
 * - Zona walk-in antrean pelanggan (1.8m dalam) + Condiment Counter + Standing Table
 * - Main Barista Counter + Slanted Pastry Showcase + POS + 3 Pendant Lights
 * - Barista Prep Alley (2.0m lega!) + Back Espresso Kitchen + 2 Glass Chillers + 3 Menu Boards
 */
function WalkInExpressCafeShop({
  xSign,
  centerZ,
  oakTex,
  subwayTex,
  menuCoffeeTex,
  menuSnackTex,
  menuDrinkTex,
  headerTex,
}: {
  xSign: -1 | 1;
  centerZ: number;
  oakTex: THREE.CanvasTexture | null;
  subwayTex: THREE.CanvasTexture | null;
  menuCoffeeTex: THREE.CanvasTexture | null;
  menuSnackTex: THREE.CanvasTexture | null;
  menuDrinkTex: THREE.CanvasTexture | null;
  headerTex: THREE.CanvasTexture | null;
}) {
  const rotY = xSign > 0 ? Math.PI / 2 : -Math.PI / 2;
  const worldX = xSign * 24.6; // spans |X| = 21.6 .. 27.6 (depth 6.0m)

  return (
    <group position={[worldX, 0, centerZ]} rotation={[0, rotY, 0]}>
      {/* Lantai Kayu-Terrazzo Hangat + Threshold Aluminium di Ambang Depan (+3.0m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} receiveShadow>
        <planeGeometry args={[6.8, 5.98]} />
        <meshStandardMaterial color="#ded5c6" roughness={0.46} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 2.96]}>
        <planeGeometry args={[5.8, 0.12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
      </mesh>

      {/* Dinding Belakang Subway Tile (-2.92m), Plafon Kayu Oak (y=3.48m), & Dinding Samping Penutup Kolom */}
      <mesh position={[0, 1.74, -2.92]} receiveShadow>
        <boxGeometry args={[6.84, 3.48, 0.18]} />
        <meshStandardMaterial map={subwayTex || undefined} color="#f5f2eb" roughness={0.36} />
      </mesh>
      <mesh position={[0, 3.48, 0]}>
        <boxGeometry args={[6.9, 0.12, 6.04]} />
        <meshStandardMaterial map={oakTex || undefined} color="#96683d" roughness={0.54} />
      </mesh>
      {/* Lampu Linear Plafon Dalam Kafe */}
      <mesh position={[0, 3.4, -1.3]}>
        <boxGeometry args={[5.6, 0.03, 0.16]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>
      <mesh position={[0, 3.4, 2.0]}>
        <boxGeometry args={[5.6, 0.03, 0.16]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>
      {[-3.42, 3.42].map((sx, si) => (
        <mesh key={`kdiv-${si}`} position={[sx, 1.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.48, 6.04]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.76} />
        </mesh>
      ))}

      {/* SHOPFRONT PORTAL DEPAN (localZ = +2.92m — Pilaster Travertine + Trim Oak + Header Signage) */}
      {[-3.06, 3.06].map((px, pi) => (
        <group key={`sfp-${pi}`} position={[px, 0, 2.92]}>
          <mesh position={[0, 1.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 3.48, 0.28]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>
          <mesh position={[0, 1.45, 0.16]}>
            <boxGeometry args={[0.32, 2.8, 0.05]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.16, 2.92]} castShadow>
        <boxGeometry args={[6.68, 0.68, 0.3]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
      </mesh>
      {headerTex && (
        <mesh position={[0, 3.16, 3.11]}>
          <planeGeometry args={[5.4, 0.48]} />
          <meshBasicMaterial map={headerTex} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}

      {/* ZONA WALK-IN PELANGGAN (localZ = +1.3 .. +2.8): Condiment Bar Kiri & Standing Bistro Rail Kanan */}
      <group position={[-2.92, 0, 2.05]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.58, 0.96, 1.45]} />
          <meshStandardMaterial map={oakTex || undefined} color="#9e7047" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.98, 0]}>
          <boxGeometry args={[0.64, 0.05, 1.52]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.24} />
        </mesh>
        {/* Dispenser Tisu & Organizer Gula */}
        <mesh position={[0, 1.08, -0.35]}>
          <boxGeometry args={[0.24, 0.16, 0.28]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.07, 0.28]}>
          <boxGeometry args={[0.22, 0.14, 0.34]} />
          <meshStandardMaterial color="#334155" roughness={0.4} />
        </mesh>
      </group>
      <PottedMonsteraPlant position={[2.82, 0.024, 2.25]} />

      {/* MAIN BARISTA COUNTER (localZ = +0.55m, 4.8m lebar + Sayap Samping Kiri -> Bentuk L-Counter Nyata!) */}
      <group position={[-0.45, 0, 0.55]}>
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.85, 1.0, 0.84]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b48554" roughness={0.48} />
        </mesh>
        {/* Fluted Vertical Wood Slats di Muka Counter */}
        {[-2.1, -1.7, -1.3, -0.9, -0.5, -0.1, 0.3, 0.7, 1.1, 1.5, 1.9].map((fx, fi) => (
          <mesh key={`cfl-${fi}`} position={[fx, 0.5, 0.43]}>
            <boxGeometry args={[0.09, 0.94, 0.035]} />
            <meshStandardMaterial map={oakTex || undefined} color="#96683d" roughness={0.5} />
          </mesh>
        ))}
        {/* Top Kuarsa Putih + Cove LED Hangat di Bawah Bibir Counter */}
        <mesh position={[0, 1.03, 0.02]} castShadow>
          <boxGeometry args={[4.98, 0.065, 0.96]} />
          <meshStandardMaterial color="#f5f2eb" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.96, 0.46]}>
          <boxGeometry args={[4.72, 0.025, 0.025]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>

        {/* Etalase Kaca Miring Croissant, Sandwich & Muffin (2 Rak Menyala) */}
        <group position={[-1.25, 1.36, 0.02]}>
          <mesh>
            <boxGeometry args={[1.95, 0.62, 0.68]} />
            <meshStandardMaterial color="#e0f2fe" transparent opacity={0.26} roughness={0.05} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[1.82, 0.02, 0.06]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
          {[-0.14, 0.08].map((sy, si) => (
            <React.Fragment key={`psh-${si}`}>
              <mesh position={[0, sy, 0]}>
                <boxGeometry args={[1.86, 0.018, 0.58]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.65} />
              </mesh>
              {[-0.62, -0.2, 0.22, 0.64].map((cx, ci) => (
                <mesh key={`pitem-${si}-${ci}`} position={[cx, sy + 0.055, 0]} scale={[1.15, 0.65, 0.85]}>
                  <sphereGeometry args={[0.085, 10, 8]} />
                  <meshStandardMaterial color={si === 0 ? "#d98a3c" : "#854d0e"} roughness={0.48} />
                </mesh>
              ))}
            </React.Fragment>
          ))}
        </group>

        {/* Dual POS Terminal & Layar Antrean Pesanan */}
        {[0.55, 1.45].map((px, pi) => (
          <group key={`pos-${pi}`} position={[px, 1.18, 0.04]}>
            <mesh position={[0, -0.07, 0]}>
              <cylinderGeometry args={[0.035, 0.06, 0.14, 8]} />
              <meshStandardMaterial color="#334155" />
            </mesh>
            <mesh rotation={[0.42, 0, 0]}>
              <boxGeometry args={[0.36, 0.24, 0.025]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
            <mesh position={[0, 0.01, -0.018]} rotation={[-0.42, Math.PI, 0]}>
              <planeGeometry args={[0.32, 0.19]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        ))}

        {/* 3 Lampu Gantung Hangat (Warm Brass/Charcoal Pendant Lights) di Atas Bar */}
        {[-1.55, 0, 1.55].map((px, pi) => (
          <group key={`kpend-${pi}`} position={[px, 2.48, 0]}>
            <mesh position={[0, 0.46, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.92, 6]} />
              <meshStandardMaterial color="#18181b" />
            </mesh>
            <mesh>
              <coneGeometry args={[0.21, 0.22, 16, 1, true]} />
              <meshStandardMaterial color="#292524" roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -0.06, 0]}>
              <sphereGeometry args={[0.052, 10, 8]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2 KULKAS MINUMAN KACA MENYALA (Flush di Sisi Kanan Counter) */}
      <IlluminatedGlassFridge position={[2.68, 0.024, 0.55]} rotationY={0} height={1.92} />
      <IlluminatedGlassFridge position={[2.68, 0.024, -2.35]} rotationY={0} height={1.92} />

      {/* BACK BARISTA KITCHEN COUNTER (localZ = -2.35m — Jarak 2.0m Prep Alley yang Realistis!) */}
      <group position={[-0.55, 0, -2.35]}>
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.1, 0.96, 0.82]} />
          <meshStandardMaterial map={oakTex || undefined} color="#7c5333" roughness={0.52} />
        </mesh>
        <mesh position={[0, 0.99, 0]}>
          <boxGeometry args={[5.18, 0.06, 0.88]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.6} roughness={0.28} />
        </mesh>
        {/* Mesin Espresso 2-Group Commercial Stainless + Grinder + Blender */}
        <mesh position={[-1.35, 1.24, 0.02]} castShadow>
          <boxGeometry args={[0.92, 0.46, 0.52]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.86} roughness={0.18} />
        </mesh>
        <mesh position={[-0.55, 1.3, 0.02]}>
          <cylinderGeometry args={[0.085, 0.1, 0.54, 10]} />
          <meshStandardMaterial color="#18181b" metalness={0.7} roughness={0.26} />
        </mesh>
        <mesh position={[0.15, 1.26, 0.02]}>
          <cylinderGeometry args={[0.09, 0.11, 0.46, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Tumpukan Cup & Sirup di Rak Gantung Kayu */}
        <mesh position={[1.45, 1.62, -0.26]} castShadow>
          <boxGeometry args={[1.9, 0.05, 0.28]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
        </mesh>
        {[0.8, 1.15, 1.5, 1.85, 2.15].map((bx, bi) => (
          <mesh key={`syr-${bi}`} position={[bx, 1.78, -0.26]}>
            <cylinderGeometry args={[0.036, 0.04, 0.26, 8]} />
            <meshStandardMaterial color={bi % 2 === 0 ? "#b45309" : "#15803d"} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* 3 PAPAN MENU BESAR DI DINDING BELAKANG */}
      {[
        { x: -1.85, tex: menuCoffeeTex },
        { x: 0.0, tex: menuSnackTex },
        { x: 1.85, tex: menuDrinkTex },
      ].map(
        (m, mi) =>
          m.tex && (
            <mesh key={`mb-${mi}`} position={[m.x, 2.38, -2.79]}>
              <planeGeometry args={[1.55, 1.28]} />
              <meshBasicMaterial map={m.tex} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          ),
      )}
    </group>
  );
}

/**
 * V14B — HYDRATION & MATCHDAY LOUNGE ALCOVE (6.8m x 6.0m, Walk-In Relaxation & Bottle Refill Station).
 */
function HydrationAndLoungeAlcove({
  xSign,
  centerZ,
  oakTex,
  waterSignTex,
  tvTex,
}: {
  xSign: -1 | 1;
  centerZ: number;
  oakTex: THREE.CanvasTexture | null;
  waterSignTex: THREE.CanvasTexture | null;
  tvTex: THREE.CanvasTexture | null;
}) {
  const rotY = xSign > 0 ? Math.PI / 2 : -Math.PI / 2;
  const worldX = xSign * 24.6;

  return (
    <group position={[worldX, 0, centerZ]} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
        <planeGeometry args={[6.8, 5.98]} />
        <meshStandardMaterial color="#e0dad0" roughness={0.48} />
      </mesh>
      <mesh position={[0, 1.74, -2.92]} receiveShadow>
        <boxGeometry args={[6.84, 3.48, 0.18]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </mesh>
      <mesh position={[0, 3.48, 0]}>
        <boxGeometry args={[6.9, 0.12, 6.04]} />
        <meshStandardMaterial color="#e7e2d8" roughness={0.74} />
      </mesh>
      <mesh position={[0, 3.4, 0]}>
        <boxGeometry args={[5.4, 0.03, 0.18]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>
      {[-3.42, 3.42].map((sx, si) => (
        <mesh key={`ldiv-${si}`} position={[sx, 1.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.48, 6.04]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.76} />
        </mesh>
      ))}
      {/* Portal Depan Terbuka Lebar Berbingkai Oak */}
      {[-3.06, 3.06].map((px, pi) => (
        <mesh key={`lpil-${pi}`} position={[px, 1.74, 2.92]} castShadow receiveShadow>
          <boxGeometry args={[0.56, 3.48, 0.28]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.76} />
        </mesh>
      ))}
      <mesh position={[0, 3.22, 2.92]}>
        <boxGeometry args={[6.68, 0.56, 0.28]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
      </mesh>

      {/* Sisi Kiri Dalam: Dual Water Refill Bottle Fillers */}
      <group position={[-1.95, 0, -2.74]}>
        <mesh position={[0, 1.65, 0]}>
          <boxGeometry args={[2.3, 3.1, 0.08]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
        </mesh>
        {[-0.55, 0.55].map((wx, wi) => (
          <group key={`wdis-${wi}`} position={[wx, 1.32, 0.18]}>
            <mesh castShadow>
              <boxGeometry args={[0.62, 1.14, 0.28]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            <mesh position={[0, -0.08, 0.12]}>
              <boxGeometry args={[0.38, 0.44, 0.08]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.1, 0.15]}>
              <boxGeometry args={[0.26, 0.03, 0.03]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        ))}
        {waterSignTex && (
          <mesh position={[0, 2.6, 0.08]}>
            <planeGeometry args={[2.1, 0.34]} />
            <meshBasicMaterial map={waterSignTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>

      {/* Sisi Kanan Dalam: Layar Live Match 75" + Sofa Lounge IKEA + Coffee Table */}
      <group position={[1.35, 1.95, -2.78]}>
        <mesh>
          <boxGeometry args={[2.25, 1.32, 0.06]} />
          <meshStandardMaterial color="#0f172a" metalness={0.5} />
        </mesh>
        {tvTex && (
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[2.12, 1.2]} />
            <meshBasicMaterial map={tvTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        )}
      </group>
      <OrganicIkeaSofa2Seater position={[1.25, 0.022, 0.55]} rotationY={Math.PI} fabricColor="#dcd5c9" />
      <OvalWalnutCoffeeTable position={[1.25, 0.022, -0.75]} rotationY={0} rx={0.68} rz={0.4} />
      <PottedMonsteraPlant position={[-2.65, 0.022, 1.85]} />
      <PottedMonsteraPlant position={[2.75, 0.022, 1.85]} />
    </group>
  );
}

export function ConcourseAirportLounge({
  oakTex,
}: ConcourseAirportLoungeProps) {
  const subwayTex = useMemo(
    () => (typeof document !== "undefined" ? createSubwayTileTexture(6, 2) : null),
    [],
  );
  const tvTex = useMemo(
    () => (typeof document !== "undefined" ? createLiveBroadcastTvTexture() : null),
    [],
  );
  const menuCoffeeTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("EXPRESS COFFEE", [
            ["Kopi Susu Arena", "28K"],
            ["Iced Americano", "26K"],
            ["Cappuccino", "32K"],
            ["Cold Brew", "34K"],
          ])
        : null,
    [],
  );
  const menuSnackTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("BAKERY & SNACK", [
            ["Croissant Butter", "25K"],
            ["Club Sandwich", "35K"],
            ["Muffin Cokelat", "22K"],
            ["Hotdog Arena", "30K"],
          ])
        : null,
    [],
  );
  const menuDrinkTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createMenuBoardTexture("COLD DRINKS", [
            ["Air Mineral", "10K"],
            ["Isotonic Sport", "15K"],
            ["Iced Lemon Tea", "18K"],
            ["Matcha Latte", "32K"],
          ])
        : null,
    [],
  );
  const kioskHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("EXPRESS COFFEE & SNACK  ·  GRAB & GO", {
            width: 1024,
            height: 96,
            bg: "#0f172a",
            fg: "#fde68a",
            fontSize: 40,
            border: "#d97706",
          })
        : null,
    [],
  );
  const waterSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("FREE WATER REFILL", {
            width: 640,
            height: 96,
            bg: "#0f172a",
            fg: "#38bdf8",
            fontSize: 42,
            border: "#0284c7",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      subwayTex?.dispose();
      tvTex?.dispose();
      menuCoffeeTex?.dispose();
      menuSnackTex?.dispose();
      menuDrinkTex?.dispose();
      kioskHeaderTex?.dispose();
      waterSignTex?.dispose();
    };
  }, [subwayTex, tvTex, menuCoffeeTex, menuSnackTex, menuDrinkTex, kioskHeaderTex, waterSignTex]);

  const concourseStools = useMemo<InstancedBarStoolSpec[]>(() => {
    const bars: Array<{ pos: [number, number, number]; rotY: number }> = [
      { pos: [33.15, 0.014, -10.5], rotY: -Math.PI / 2 },
      { pos: [33.15, 0.014, 10.5], rotY: -Math.PI / 2 },
      { pos: [-33.15, 0.014, -10.5], rotY: Math.PI / 2 },
      { pos: [-33.15, 0.014, 10.5], rotY: Math.PI / 2 },
      { pos: [0, 0.014, -43.15], rotY: 0 },
    ];
    const stoolXs = [-2.2, -1.1, 0, 1.1, 2.2];
    const out: InstancedBarStoolSpec[] = [];
    for (const b of bars) {
      const c = Math.cos(b.rotY);
      const s = Math.sin(b.rotY);
      for (const lx of stoolXs) {
        const lz = 0.54;
        out.push({
          x: b.pos[0] + lx * c + lz * s,
          y: b.pos[1],
          z: b.pos[2] - lx * s + lz * c,
          rotY: b.rotY + Math.PI,
          seatHeight: 0.72,
          seatColor: "#eee8dd",
          baseColor: "#7a4e2f",
        });
      }
    }
    return out;
  }, []);

  return (
    <group>
      {/* ==================== 1. AIRPORT-STYLE WINDOW SEATING & CHARGING BARS ==================== */}
      <InstancedWalnutBarStools stools={concourseStools} />
      {/* SISI TIMUR (Curtain-Wall x = +33.88 -> 4.4m jalur jalan kaki bebas dari fasad x=+27.6!) */}
      <WindowChargingBar position={[33.15, 0.014, -10.5]} rotY={-Math.PI / 2} oakTex={oakTex} />
      <WindowChargingBar position={[33.15, 0.014, 10.5]} rotY={-Math.PI / 2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[32.45, 0.014, -22.5]} rotY={-Math.PI / 2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[32.45, 0.014, 0.0]} rotY={-Math.PI / 2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[32.45, 0.014, 22.5]} rotY={-Math.PI / 2} oakTex={oakTex} />
      <PottedMonsteraPlant position={[32.85, 0.014, -16.5]} />
      <PottedMonsteraPlant position={[32.85, 0.014, 16.5]} />

      {/* SISI BARAT (Curtain-Wall x = -33.88 — Steril dari Terowongan |z|<=2.6 & Portal Mushola z=+30.5..+34.5!) */}
      <WindowChargingBar position={[-33.15, 0.014, -10.5]} rotY={Math.PI / 2} oakTex={oakTex} />
      <WindowChargingBar position={[-33.15, 0.014, 10.5]} rotY={Math.PI / 2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[-32.45, 0.014, -22.5]} rotY={Math.PI / 2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[-32.45, 0.014, 21.5]} rotY={Math.PI / 2} oakTex={oakTex} />
      <PottedMonsteraPlant position={[-32.85, 0.014, -16.5]} />
      <PottedMonsteraPlant position={[-32.85, 0.014, 16.5]} />

      {/* SISI UTARA (Curtain-Wall z = -43.88) */}
      <WindowChargingBar position={[0, 0.014, -43.15]} rotY={0} length={7.2} oakTex={oakTex} />
      <AirportTandemWindowBench position={[-11.5, 0.014, -42.45]} rotY={0} oakTex={oakTex} />
      <AirportTandemWindowBench position={[11.5, 0.014, -42.45]} rotY={0} oakTex={oakTex} />

      {/* ==================== 2. WALK-IN 3D EXPRESS CAFE & SNACK SHOPS (6.8m x 6.0m) ==================== */}
      <WalkInExpressCafeShop
        xSign={1}
        centerZ={10.5}
        oakTex={oakTex}
        subwayTex={subwayTex}
        menuCoffeeTex={menuCoffeeTex}
        menuSnackTex={menuSnackTex}
        menuDrinkTex={menuDrinkTex}
        headerTex={kioskHeaderTex}
      />
      <WalkInExpressCafeShop
        xSign={-1}
        centerZ={10.5}
        oakTex={oakTex}
        subwayTex={subwayTex}
        menuCoffeeTex={menuCoffeeTex}
        menuSnackTex={menuSnackTex}
        menuDrinkTex={menuDrinkTex}
        headerTex={kioskHeaderTex}
      />

      {/* ==================== 3. WALK-IN HYDRATION & MATCHDAY LOUNGE ALCOVES (6.8m x 6.0m) ==================== */}
      <HydrationAndLoungeAlcove
        xSign={1}
        centerZ={3.5}
        oakTex={oakTex}
        waterSignTex={waterSignTex}
        tvTex={tvTex}
      />
      <HydrationAndLoungeAlcove
        xSign={-1}
        centerZ={17.5}
        oakTex={oakTex}
        waterSignTex={waterSignTex}
        tvTex={tvTex}
      />

      {/* ==================== 4. PENUTUP DINDING AKUSTIK BAY TRANSISI (Flush di |X| = 27.52m) ==================== */}
      {[
        { x: 27.52, z: 17.5, len: 6.95 },
        { x: 27.52, z: -17.5, len: 6.95 },
        { x: -27.52, z: -4.75, len: 4.5 },
        { x: -27.52, z: 4.75, len: 4.5 },
      ].map((w, wi) => (
        <group key={`tclose-${wi}`} position={[w.x, 1.74, w.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 3.48, w.len]} />
            <meshStandardMaterial color="#dad5cd" roughness={0.76} />
          </mesh>
          <mesh position={[Math.sign(w.x) * 0.14, 0, 0]}>
            <boxGeometry args={[0.04, 2.75, w.len - 1.0]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
          </mesh>
        </group>
      ))}
    </group>
  );
}