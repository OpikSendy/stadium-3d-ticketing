"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createLiveBroadcastTvTexture,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import {
  CafeTablewareProps,
  FineDiningPlaceSetting,
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
} from "./OrganicFurnitureGeometry";
import { OUTER_WALL_X, TOP_CONCOURSE_H } from "./IndoorArenaMesh";
import { ArchitecturalDoor3D } from "./shared/ArchitecturalDoors";
import {
  InstancedBarStoolSpec,
  InstancedChairSpec,
  InstancedTeakRattanChairs,
  InstancedWalnutBarStools,
} from "./shared/InstancedFurniture";

const SKY_VIP_Y = 8.2;

/**
 * V12 East Sky-Lounge VIP Bar & Resto (36.0m x 9.2m at y = +8.20m, z = -18.0 .. +18.0m):
 * - Indoor AC dining/bar zone (5.8m: x = +27.6 .. +33.4m, back wall >= 0.30m inside OUTER_WALL_X - 0.30)
 * - 3.40m cantilevered viewing balcony (x = +24.2 .. +27.6m) clearing Row 9 (+5.70m) & parapet (+7.10m)
 * - Private access stairs from TOP_CONCOURSE_H (+6.20m) up to +8.20m
 */
export function ArenaSkyVipRestoMesh({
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
  const walnutTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("walnut", 2, 2) : null),
    [],
  );
  const tvTex = useMemo(
    () => (typeof document !== "undefined" ? createLiveBroadcastTvTexture() : null),
    [],
  );
  const skyClubSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA SKY-LOUNGE  ·  VIP BAR & RESTO", {
            width: 1152,
            height: 112,
            bg: "#e5e0d6",
            fg: "#292524",
            fontSize: 40,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const acDisplayTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("AC CLIMATE  ·  20.0°C COOL", {
            width: 384,
            height: 76,
            bg: "#1e293b",
            fg: "#e0f2fe",
            fontSize: 30,
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      oakTex?.dispose();
      walnutTex?.dispose();
      tvTex?.dispose();
      skyClubSignTex?.dispose();
      acDisplayTex?.dispose();
    };
  }, [oakTex, walnutTex, tvTex, skyClubSignTex, acDisplayTex]);

  const ceilingSlatXs = useMemo(() => {
    const arr: number[] = [];
    for (let lx = 0.08; lx <= 5.68; lx += 0.18) {
      arr.push(Number(lx.toFixed(2)));
    }
    return arr;
  }, []);

  const balconyStoolZs = useMemo(
    () => [-14.0, -11.4, -8.8, -6.2, -3.6, -1.2, 1.2, 3.6, 6.2, 8.8, 11.4, 14.0],
    [],
  );
  const balconyTableZs = useMemo(() => [-9.5, -3.5, 3.5, 9.5], []);
  const diningTableZs = useMemo(() => [-9.2, -5.6, -2.0, 1.6, 5.2, 8.8], []);
  const stairSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const indoorWidth = 5.8;
  const balconyWidth = 3.4;
  const backWallX = Math.min(indoorWidth - 0.05, OUTER_WALL_X - 0.3 - 0.08 - 27.6); // 5.75m -> x_world = +33.35m (>= 0.35m clearance inside OUTER_WALL_X - 0.30)

  const skyVipChairs = useMemo<InstancedChairSpec[]>(() => {
    const out: InstancedChairSpec[] = [];
    // 8 Kursi Kafe Balkon
    for (const zt of balconyTableZs) {
      out.push(
        { x: -1.45, y: 0.036, z: zt - 0.64, rotY: 0, scale: 0.94, woodTint: "#b5804f", cushionColor: "#efe8dc" },
        { x: -1.45, y: 0.036, z: zt + 0.64, rotY: Math.PI, scale: 0.94, woodTint: "#b5804f", cushionColor: "#efe8dc" },
      );
    }
    // 24 Kursi Fine-Dining Indoor
    for (const zt of diningTableZs) {
      for (const cx of [-0.46, 0.46]) {
        out.push(
          { x: 2.85 + cx, y: 0, z: zt - 0.76, rotY: 0, scale: 1.0, woodTint: "#b5804f", cushionColor: "#f5f2eb" },
          { x: 2.85 + cx, y: 0, z: zt + 0.76, rotY: Math.PI, scale: 1.0, woodTint: "#b5804f", cushionColor: "#f5f2eb" },
        );
      }
    }
    return out;
  }, [balconyTableZs, diningTableZs]);

  const skyVipStools = useMemo<InstancedBarStoolSpec[]>(() => {
    const out: InstancedBarStoolSpec[] = [];
    // 12 Bar Stools Drink-Rail Balkon
    for (const zs of balconyStoolZs) {
      out.push({
        x: -balconyWidth + 0.76,
        y: 0.036,
        z: zs,
        rotY: -Math.PI / 2,
        seatHeight: 0.74,
        seatColor: "#eee8dd",
        baseColor: "#7a4e2f",
      });
    }
    // 5 Bar Stools Marble Bar Utara (grup bar di [3.35, 0, -15.2])
    for (const sx of [-1.3, -0.65, 0.0, 0.65, 1.3]) {
      out.push({
        x: 3.35 + sx,
        y: 0,
        z: -15.2 + 0.68,
        rotY: Math.PI,
        seatHeight: 0.74,
        seatColor: "#eee8dd",
        baseColor: "#7a4e2f",
      });
    }
    return out;
  }, [balconyStoolZs, balconyWidth]);

  return (
    <group>
      {/* ==================== UTAMA: SKY-LOUNGE VIP BAR & RESTO TIMUR (36.0m x 9.2m at +8.20m) ==================== */}
      <group position={[27.6, SKY_VIP_Y, 0]}>
        <InstancedTeakRattanChairs chairs={skyVipChairs} />
        <InstancedWalnutBarStools stools={skyVipStools} />
        {/* 1. PLAT STRUKTUR LANTAI TRAVERTINE INDOOR (x_local: 0..+5.80 -> world +27.60..+33.40, z = -18.0..+18.0) */}
        <mesh position={[indoorWidth / 2, -0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[indoorWidth, 0.3, 36.0]} />
          <meshStandardMaterial color="#e8e2d7" roughness={0.34} metalness={0.05} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[indoorWidth / 2, 0.012, 0]} receiveShadow>
          <planeGeometry args={[indoorWidth - 0.1, 35.8]} />
          <meshStandardMaterial color="#ece6db" roughness={0.28} metalness={0.06} />
        </mesh>

        {/* 8 Baja Cantilever Brackets Menopang Sky-Lounge di Atas Concourse +6.20m */}
        {[-16.0, -11.4, -6.8, -2.2, 2.2, 6.8, 11.4, 16.0].map((zb, bi) => (
          <group key={`sbrk-${bi}`} position={[backWallX - 0.15, -0.3, zb]}>
            <mesh position={[-2.4, -0.09, 0]}>
              <boxGeometry args={[5.2, 0.18, 0.22]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.35} />
            </mesh>
            <mesh position={[-1.0, -0.78, 0]} rotation={[0, 0, -0.64]}>
              <boxGeometry args={[2.3, 0.15, 0.18]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* 2. BALKON NONTON TERBUKA KANTILEVER 3.40m (x_local: -3.40..0.00 -> world +24.20..+27.60m) */}
        <group>
          <mesh position={[-balconyWidth / 2, -0.13, 0]} castShadow receiveShadow>
            <boxGeometry args={[balconyWidth, 0.26, 35.8]} />
            <meshStandardMaterial color="#f1efe9" roughness={0.42} />
          </mesh>
          <mesh position={[-balconyWidth / 2, 0.018, 0]} receiveShadow>
            <boxGeometry args={[balconyWidth - 0.08, 0.036, 35.5]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
          </mesh>
          <mesh position={[-balconyWidth + 0.08, -0.265, 0]}>
            <boxGeometry args={[0.07, 0.025, 34.8]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {skyClubSignTex && (
            <mesh position={[-balconyWidth - 0.015, -0.13, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[7.2, 0.24]} />
              <meshBasicMaterial map={skyClubSignTex} />
            </mesh>
          )}

          {/* Pagar Kaca Bening Frameless Depan & Samping Balkon + Drink-Rail Walnut */}
          <mesh position={[-balconyWidth + 0.06, 0.54, 0]}>
            <boxGeometry args={[0.03, 1.06, 35.5]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.22}
              roughness={0.05}
              metalness={0.2}
              depthWrite={false}
            />
          </mesh>
          {[-17.75, 17.75].map((zs, si) => (
            <mesh key={`bsg-${si}`} position={[-balconyWidth / 2, 0.54, zs]}>
              <boxGeometry args={[balconyWidth, 1.06, 0.03]} />
              <meshStandardMaterial
                color="#e0f2fe"
                transparent
                opacity={0.22}
                roughness={0.05}
                metalness={0.2}
                depthWrite={false}
              />
            </mesh>
          ))}
          <mesh position={[-balconyWidth + 0.2, 1.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.055, 35.56]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#6b462b" roughness={0.38} />
          </mesh>

          {/* Gelas Minuman di Drink-Rail Balkon (12 Bar Stools di-render via InstancedWalnutBarStools) */}
          {balconyStoolZs.map((zs, si) =>
            si % 2 === 0 ? (
              <mesh key={`bstool-cup-${si}`} position={[-balconyWidth + 0.3, 1.126, zs + 0.06]}>
                <cylinderGeometry args={[0.036, 0.03, 0.075, 10]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.22} />
              </mesh>
            ) : null,
          )}

          {/* 4 Set Meja Cafe Outdoor di Atas Dek Balkon Luas 3.40m */}
          {balconyTableZs.map((zt, ti) => (
            <group key={`btab-${ti}`} position={[-1.45, 0.036, zt]}>
              <mesh position={[0, 0.37, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.72, 8]} />
                <meshStandardMaterial color="#27272a" metalness={0.65} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.74, 0]} castShadow>
                <cylinderGeometry args={[0.42, 0.42, 0.04, 16]} />
                <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.4} />
              </mesh>
              <CafeTablewareProps position={[0, 0.76, 0]} seed={ti} />
            </group>
          ))}
        </group>

        {/* 3. PARTISI DINDING KACA AKUSTIK RUANG BER-AC + 2 PINTU GESER KE BALKON (x_local = 0.0) */}
        <group>
          <mesh position={[0, 3.04, 0]}>
            <boxGeometry args={[0.1, 0.12, 35.8]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.35} />
          </mesh>
          {[
            { zc: -12.6, len: 10.6 },
            { zc: 0.0, len: 9.6 },
            { zc: 12.6, len: 10.6 },
          ].map((gseg, gi) => (
            <mesh key={`acgl-${gi}`} position={[0, 1.52, gseg.zc]}>
              <boxGeometry args={[0.04, 2.98, gseg.len]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.2}
                roughness={0.05}
                metalness={0.24}
                depthWrite={false}
              />
            </mesh>
          ))}
          {[-17.8, -14.2, -10.8, -7.4, -4.8, -1.6, 1.6, 4.8, 7.4, 10.8, 14.2, 17.8].map((zm, mi) => (
            <mesh key={`acmul-${mi}`} position={[0, 1.54, zm]}>
              <boxGeometry args={[0.07, 3.02, 0.06]} />
              <meshStandardMaterial color="#27272a" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
          {/* V15: 2 Pintu Geser Kaca Balkon AC (z = ±6.05, lebar 2.50m, auto-slide saat didekati!) */}
          {[-6.05, 6.05].map((zd, di) => (
            <ArchitecturalDoor3D
              key={`vipbal-d-${di}`}
              position={[0, 0.012, zd]}
              rotY={Math.PI / 2}
              width={2.5}
              height={2.96}
              variant="sliding_glass_vip"
              frameDepth={0.14}
              triggerDistance={3.6}
            />
          ))}
        </group>

        {/* 4. DINDING DALAM KAYU WALNUT HANGAT (x_local=5.75 -> world +33.35m, >= 0.35m inside OUTER_WALL_X - 0.30!) */}
        <mesh position={[backWallX, 1.56, 0]} receiveShadow>
          <boxGeometry args={[0.1, 3.12, 35.8]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        <mesh position={[backWallX / 2, 1.56, -17.92]} receiveShadow>
          <boxGeometry args={[backWallX, 3.12, 0.12]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        {/* Dinding Selatan + Lintel Atas + Pintu Masuk VIP Ganda Aksen Emas (x = 4.175, lebar 1.35m) */}
        <mesh position={[1.75, 1.56, 17.92]} receiveShadow>
          <boxGeometry args={[3.5, 3.12, 0.14]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        <mesh position={[5.3, 1.56, 17.92]} receiveShadow>
          <boxGeometry args={[0.9, 3.12, 0.14]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        <mesh position={[4.175, 2.81, 17.92]} receiveShadow>
          <boxGeometry args={[1.38, 0.62, 0.14]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        <ArchitecturalDoor3D
          position={[4.175, 0.012, 17.92]}
          rotY={0}
          width={1.35}
          height={2.5}
          variant="team_suite_double"
          oakTex={walnutTex}
          accentColor="#d97706"
          frameDepth={0.18}
          triggerDistance={3.4}
        />

        {/* 3 Layar Thermostat AC ("AC CLIMATE · 20.0°C COOL") */}
        {acDisplayTex &&
          [-9.5, 0.0, 9.5].map((za, ai) => (
            <mesh key={`acd-${ai}`} position={[backWallX - 0.06, 2.24, za]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.92, 0.19]} />
              <meshBasicMaterial map={acDisplayTex} />
            </mesh>
          ))}

        {/* 5. PLAFON AKUSTIK KISI KAYU + 8 LINEAR SLOT AC DIFFUSERS (Terbuka saat Cutaway) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[1.2, 3.16, 0]}>
              <boxGeometry args={[9.2, 0.18, 36.0]} />
              <meshStandardMaterial color="#27272a" roughness={0.6} />
            </mesh>
            {ceilingSlatXs.map((sx, si) => (
              <mesh key={`vcs-${si}`} position={[sx, 3.0, 0]}>
                <boxGeometry args={[0.07, 0.08, 35.6]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9c6d43" roughness={0.54} />
              </mesh>
            ))}
            {[-14.0, -10.0, -6.0, -2.0, 2.0, 6.0, 10.0, 14.0].map((zac, ai) => (
              <group key={`acslot-${ai}`} position={[2.2, 2.97, zac]}>
                <mesh>
                  <boxGeometry args={[0.26, 0.03, 2.1]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.4} roughness={0.35} />
                </mesh>
                {[-0.06, 0, 0.06].map((vx, vi) => (
                  <mesh key={`vane-${vi}`} position={[vx, -0.014, 0]}>
                    <boxGeometry args={[0.022, 0.01, 1.96]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        )}

        {/* 6. ZONA BAR & COFFEE COUNTER MEWAH DI UJUNG UTARA (z = -15.2m, menghadap +Z) */}
        <group position={[3.35, 0, -15.2]}>
          <mesh position={[0, 1.65, -2.42]}>
            <boxGeometry args={[3.2, 1.48, 0.06]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.26} />
          </mesh>
          {[1.68, 2.12].map((sy, si) => (
            <group key={`bshelf-${si}`} position={[0, sy, -2.3]}>
              <mesh>
                <boxGeometry args={[2.9, 0.04, 0.24]} />
                <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.03, -0.06]}>
                <boxGeometry args={[2.8, 0.02, 0.03]} />
                <meshBasicMaterial color="#fde68a" />
              </mesh>
              {[-1.1, -0.74, -0.38, 0.0, 0.38, 0.74, 1.1].map((bx, bi) => (
                <mesh key={`btl-${bi}`} position={[bx, 0.14, 0]}>
                  <cylinderGeometry args={[0.034, 0.038, 0.22, 8]} />
                  <meshStandardMaterial
                    color={bi % 3 === 0 ? "#b45309" : bi % 3 === 1 ? "#15803d" : "#92400e"}
                    roughness={0.18}
                    metalness={0.15}
                  />
                </mesh>
              ))}
            </group>
          ))}

          <IlluminatedGlassFridge position={[-1.45, 0, -2.0]} rotationY={0} height={1.26} />
          <IlluminatedGlassFridge position={[1.45, 0, -2.0]} rotationY={0} height={1.26} />
          <mesh position={[0, 0.48, -2.0]}>
            <boxGeometry args={[1.9, 0.96, 0.62]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#5c3d24" roughness={0.48} />
          </mesh>
          <mesh position={[-0.2, 1.14, -1.96]}>
            <boxGeometry args={[0.64, 0.38, 0.38]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh position={[0.38, 1.18, -1.96]}>
            <cylinderGeometry args={[0.075, 0.085, 0.44, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.25} />
          </mesh>

          {/* Meja Depan Waterfall Marmer Calacatta + Panel Kayu Walnut + Cove LED Bawah + 5 Barstools */}
          <mesh position={[0, 0.52, -0.1]} castShadow receiveShadow>
            <boxGeometry args={[3.4, 1.04, 0.66]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#6b462b" roughness={0.46} />
          </mesh>
          <mesh position={[0, 1.07, -0.07]} castShadow>
            <boxGeometry args={[3.58, 0.08, 0.82]} />
            <meshStandardMaterial color="#f8f6f1" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.98, 0.32]}>
            <boxGeometry args={[3.35, 0.025, 0.03]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        </group>

        {/* 7. 6 SET MEJA MAKAN RESTORAN FINE-DINING + LAMPU GANTUNG PH HANGAT */}
        {diningTableZs.map((zt, ti) => (
          <group key={`dtab-${ti}`} position={[2.85, 0, zt]}>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.52, 0.04, 0.52]} />
              <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.72, 10]} />
              <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 0.045, 0.96]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.4} />
            </mesh>

            <FineDiningPlaceSetting position={[0, 0.775, 0]} />

            {!isCutawayOverview && (
              <group position={[0, 2.08, 0]}>
                <mesh position={[0, 0.45, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.9, 6]} />
                  <meshStandardMaterial color="#27272a" />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <coneGeometry args={[0.28, 0.12, 18, 1, true]} />
                  <meshStandardMaterial color="#f5f2eb" roughness={0.3} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.02, 0]}>
                  <coneGeometry args={[0.18, 0.075, 16, 1, true]} />
                  <meshStandardMaterial color="#fef3c7" roughness={0.3} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.03, 0]}>
                  <sphereGeometry args={[0.048, 10, 8]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
              </group>
            )}
          </group>
        ))}

        {/* 8. SUDUT LOUNGE SOFA VIP + TV 65" LIVE MATCH DI SELATAN (z = +13.8) */}
        <group position={[3.35, 0, 13.8]}>
          <OrganicIkeaSofa2Seater
            position={[0.75, 0, 0]}
            rotationY={-Math.PI / 2}
            fabricColor="#e4ddd2"
            pillowColors={["#78716c", "#a8a29e"]}
          />
          <OvalWalnutCoffeeTable position={[-0.45, 0, 0]} rotationY={Math.PI / 2} rx={0.68} rz={0.4} />
          <group position={[2.28, 1.56, -2.1]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.65, 0.96, 0.05]} />
              <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.32} />
            </mesh>
            {tvTex && (
              <mesh position={[0, 0, 0.032]}>
                <planeGeometry args={[1.56, 0.88]} />
                <meshBasicMaterial map={tvTex} />
              </mesh>
            )}
          </group>
        </group>

        {/* Proximity Dynamic Lights Khusus Sky-Lounge VIP Bar & Resto (Maks 3 PointLight -> 60 FPS!) */}
        {lightsActive && (
          <>
            <pointLight position={[2.8, 2.55, -13.5]} intensity={36} distance={20} color="#fff7ed" />
            <pointLight position={[2.6, 2.55, 0.0]} intensity={36} distance={22} color="#fffbeb" />
            <pointLight position={[2.6, 2.55, 13.5]} intensity={32} distance={20} color="#fff7ed" />
          </>
        )}
      </group>

      {/* ==================== TANGGA AKSES PRIVAT SKY-LOUNGE VIP (+6.20m -> +8.20m, V16 Full Structural) ==================== */}
      <group position={[31.8, TOP_CONCOURSE_H, 18.0]}>
        {/* Upper Landing Slab (+2.00m) + 2 Kolom Baja Penopang ke Lantai Concourse */}
        <mesh position={[0, 1.91, 0.65]} castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.18, 1.32]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 2.01, 0.65]} receiveShadow>
          <boxGeometry args={[1.54, 0.03, 1.24]} />
          <meshStandardMaterial map={oakTex || undefined} color="#b08254" roughness={0.48} />
        </mesh>
        {[-0.72, 0.72].map((cx, ci) => (
          <mesh key={`skcol-${ci}`} position={[cx, 0.94, 1.22]} castShadow>
            <boxGeometry args={[0.1, 1.88, 0.1]} />
            <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.3} />
          </mesh>
        ))}

        {/* Twin Dark-Steel Stringer Beams Menopang 10 Anak Tangga (angle = atan2(2.0, 3.0) = 0.588 rad) */}
        {[-0.74, 0.74].map((sx, si) => (
          <group key={`skstr-${si}`} position={[sx, 0, 0]}>
            <mesh position={[0, 0.96, 2.8]} rotation={[0.588, 0, 0]} castShadow>
              <boxGeometry args={[0.09, 0.24, 3.66]} />
              <meshStandardMaterial color="#1e293b" metalness={0.74} roughness={0.3} />
            </mesh>
            {/* Panel Kaca Tempered Samping Tangga */}
            <mesh position={[0, 1.48, 2.8]} rotation={[0.588, 0, 0]}>
              <boxGeometry args={[0.028, 0.88, 3.6]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.24}
                roughness={0.05}
                metalness={0.22}
                depthWrite={false}
              />
            </mesh>
            {/* Stainless Handrail Sejajar Sudut Tangga (box/tube along Z -> rotX = +0.588 rad!) */}
            <mesh position={[0, 1.96, 2.8]} rotation={[0.588, 0, 0]}>
              <boxGeometry args={[0.048, 0.045, 3.68]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* Handrail & Kaca Datar di Sisi Upper Landing (+2.00m) */}
            <mesh position={[0, 2.48, 0.65]}>
              <boxGeometry args={[0.028, 0.9, 1.28]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.24}
                roughness={0.05}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 2.95, 0.65]}>
              <boxGeometry args={[0.048, 0.045, 1.32]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
            </mesh>
            {/* 3 Tiang Post Penopang Handrail */}
            <mesh position={[0, 2.48, 1.28]}>
              <cylinderGeometry args={[0.02, 0.02, 0.96, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[0, 1.48, 2.8]}>
              <cylinderGeometry args={[0.02, 0.02, 0.96, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.5, 4.28]}>
              <cylinderGeometry args={[0.02, 0.02, 0.96, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.2} />
            </mesh>
          </group>
        ))}

        {/* 10 Anak Tangga Kayu Oak + Under-Tread LED Hangat */}
        {stairSteps.map((k) => {
          const rise = 2.0 / stairSteps.length;
          const run = 3.0 / stairSteps.length;
          const yTop = 2.0 - (k + 0.5) * rise;
          const zPos = 1.3 + (k + 0.5) * run;
          return (
            <group key={`skst-${k}`}>
              <mesh position={[0, yTop, zPos]} castShadow receiveShadow>
                <boxGeometry args={[1.44, 0.09, run + 0.03]} />
                <meshStandardMaterial map={oakTex || undefined} color="#b08254" roughness={0.5} />
              </mesh>
              <mesh position={[0, yTop - 0.042, zPos + run * 0.45]}>
                <boxGeometry args={[1.34, 0.018, 0.02]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
