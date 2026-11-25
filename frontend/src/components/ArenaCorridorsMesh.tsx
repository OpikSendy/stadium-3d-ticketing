"use client";

import React, { useEffect, useMemo } from "react";
import {
  createConcretePbrSet,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";

/**
 * V12 Stage 2A — West Player Arrival Corridor, Mix Zone Hub, Sterile NW Service Corridor,
 * Flat Under-Stand Tunnel (x = -34.0..-26.4m) & -4.2° Sloped Player Ramp (x = -26.4..-14.8m).
 * Seluruh koordinat sinkron 1:1 dengan IndoorArenaMesh.tsx (OUTER_WALL_X = 34.0m) & ArenaCollisionBounds.ts.
 */
export function ArenaCorridorsMesh({
  activeZone,
  isCutawayOverview = false,
}: {
  isDaylight: boolean;
  activeZone: ArenaZoneId;
  isCutawayOverview?: boolean;
}) {
  const concretePbr = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(true, 5, 2, "wall") : null),
    [],
  );
  const oakTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 2, 2) : null),
    [],
  );
  const walnutTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("walnut", 2, 2) : null),
    [],
  );
  const playerPortalSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("GARUDA ARENA  ·  PLAYER ENTRANCE", {
            width: 1024,
            height: 112,
            bg: "#dcd7cf",
            fg: "#292524",
            fontSize: 40,
          })
        : null,
    [],
  );
  const homeHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LOCKER HOME  ·  BINTANG TIMUR", {
            width: 896,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 40,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const awayHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("LOCKER AWAY  ·  BLACK STEEL", {
            width: 896,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 40,
            border: "#6b462b",
          })
        : null,
    [],
  );
  const mixZoneBackdropTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("MIX ZONE  ·  MEDIA & PLAYERS", {
            width: 896,
            height: 128,
            bg: "#e5e0d8",
            fg: "#292524",
            fontSize: 42,
            border: "#a87c51",
          })
        : null,
    [],
  );
  const securityHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("SECURITY, REFEREE & CCTV", {
            width: 820,
            height: 112,
            bg: "#ded9d1",
            fg: "#292524",
            fontSize: 40,
            border: "#64748b",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      oakTex?.dispose();
      walnutTex?.dispose();
      playerPortalSignTex?.dispose();
      homeHeaderTex?.dispose();
      awayHeaderTex?.dispose();
      mixZoneBackdropTex?.dispose();
      securityHeaderTex?.dispose();
    };
  }, [
    concretePbr,
    oakTex,
    walnutTex,
    playerPortalSignTex,
    homeHeaderTex,
    awayHeaderTex,
    mixZoneBackdropTex,
    securityHeaderTex,
  ]);

  const inTunnelOrMix = activeZone === "PLAYER_TUNNEL";

  // Kisi kayu vertikal sepanjang terowongan datar & ramp menurun (x = -33.6 .. -15.1)
  const ribXs = useMemo(() => {
    const arr: number[] = [];
    for (let x = -33.6; x <= -15.1; x += 0.44) {
      arr.push(Number(x.toFixed(2)));
    }
    return arr;
  }, []);

  // Kisi kayu oak memanjang di plafon lorong kedatangan (z = -3.15 .. +3.15)
  const corridorCeilingSlatZs = useMemo(() => {
    const arr: number[] = [];
    for (let z = -3.15; z <= 3.16; z += 0.35) {
      arr.push(Number(z.toFixed(2)));
    }
    return arr;
  }, []);

  // Sudut ramp menurun tepat -4.19° dari flat tunnel (x=-26.4, y=+0.85m) ke tepi lapangan (x=-14.8, y=0.00m)
  const rampSlopeZ = -Math.atan2(0.85, 11.6);
  const rampLength = Math.hypot(11.6, 0.85);

  return (
    <group>
      {/* ==================== 1. UNDER-STAND FLAT PLAYER TUNNEL (x = -34.0 .. -26.4m, y = +0.85m, |z| <= 2.25m) ==================== */}
      <group>
        {/* Plinth beton penopang terowongan datar di bawah elevasi +0.85m agar tertutup rapat dari West Promenade */}
        <mesh position={[-30.2, 0.425, 0]} receiveShadow>
          <boxGeometry args={[7.65, 0.85, 4.66]} />
          <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {/* Lantai batu travertine terowongan datar (+0.862m, >= 12mm di atas +0.85m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30.2, 0.862, 0]} receiveShadow>
          <planeGeometry args={[7.62, 4.36]} />
          <meshStandardMaterial color="#d8d3c9" roughness={0.62} />
        </mesh>
        {[-2.04, 2.04].map((zl, li) => (
          <mesh key={`ftcove-${li}`} position={[-30.2, 0.885, zl]}>
            <boxGeometry args={[7.5, 0.035, 0.05]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        ))}
        {[-1.98, 1.98].map((zr, ri) => (
          <mesh key={`fthr-${ri}`} position={[-30.2, 1.81, zr]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 7.4, 10]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
          </mesh>
        ))}
        {/* Dinding terowongan datar kiri & kanan (y = 0 .. 4.30m) */}
        {[-2.24, 2.24].map((zw, wi) => (
          <mesh key={`ftw-${wi}`} position={[-30.2, 2.15, zw]} castShadow receiveShadow>
            <boxGeometry args={[7.65, 4.3, 0.22]} />
            <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.78} />
          </mesh>
        ))}
        {!isCutawayOverview && (
          <group>
            <mesh position={[-30.2, 4.22, 0]}>
              <boxGeometry args={[7.65, 0.14, 4.66]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.54} />
            </mesh>
            {[-32.7, -30.2, -27.7].map((lx, li) => (
              <mesh key={`ftdl-${li}`} position={[lx, 4.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.11, 12]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
          </group>
        )}
      </group>

      {/* ==================== 2. WEST MIDFIELD SLOPED -4.2° PLAYER RAMP (x = -26.4 .. -14.8m, y = +0.85 -> 0.00m) ==================== */}
      <group>
        <group position={[-20.6, 0.425, 0]} rotation={[0, 0, rampSlopeZ]}>
          <mesh position={[0, -0.09, 0]} receiveShadow>
            <boxGeometry args={[rampLength + 0.1, 0.18, 4.36]} />
            <meshStandardMaterial color="#d6d3cd" map={concretePbr?.map} roughness={0.68} />
          </mesh>
          {[-2.04, 2.04].map((zl, li) => (
            <mesh key={`rcove-${li}`} position={[0, 0.02, zl]}>
              <boxGeometry args={[rampLength - 0.25, 0.035, 0.05]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
          {[-1.98, 1.98].map((zr, ri) => (
            <mesh key={`rhr-${ri}`} position={[0, 0.96, zr]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, rampLength - 0.45, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.84} roughness={0.22} />
            </mesh>
          ))}
        </group>

        {/* Wedge beton di bawah ramp agar solid tanpa rongga */}
        <mesh position={[-23.5, 0.22, 0]}>
          <boxGeometry args={[5.8, 0.44, 4.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
        </mesh>

        {/* Dinding terowongan ramp (z = ±2.24, x = -26.4 .. -14.85) */}
        {[-2.24, 2.24].map((zw, wi) => (
          <mesh key={`ptw-${wi}`} position={[-20.62, 1.88, zw]} receiveShadow>
            <boxGeometry args={[11.6, 3.76, 0.22]} />
            <meshStandardMaterial color="#d4d0c8" map={concretePbr?.map} roughness={0.78} />
          </mesh>
        ))}

        {/* Kisi kayu oak vertikal di seluruh panjang terowongan + plafon kayu ramp */}
        {!isCutawayOverview && (
          <mesh position={[-20.6, 3.72, 0]}>
            <boxGeometry args={[11.65, 0.14, 4.48]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.54} />
          </mesh>
        )}
        {ribXs.map((rx, ri) => {
          const isFlat = rx <= -26.4;
          const h = isFlat ? 3.28 : 3.55;
          const cy = isFlat ? 2.52 : 1.82;
          return (
            <React.Fragment key={`prib-${ri}`}>
              <mesh position={[rx, cy, -2.09]}>
                <boxGeometry args={[0.14, h, 0.06]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
              </mesh>
              <mesh position={[rx, cy, 2.09]}>
                <boxGeometry args={[0.14, h, 0.06]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.52} />
              </mesh>
            </React.Fragment>
          );
        })}
        {!isCutawayOverview &&
          [-24.6, -22.0, -19.4, -16.8].map((lx, li) => (
            <mesh key={`ptdl-${li}`} position={[lx, 3.63, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.11, 12]} />
              <meshBasicMaterial color="#fffbeb" />
            </mesh>
          ))}

        {/* Bingkai Portal Gate Pemain di Apron Lapangan (x = -14.84m) */}
        <group position={[-14.84, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          {[-2.36, 2.36].map((xp, pi) => (
            <mesh key={`ppier-${pi}`} position={[xp, 1.82, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 3.64, 0.42]} />
              <meshStandardMaterial color="#d8d4cc" map={concretePbr?.map} roughness={0.76} />
            </mesh>
          ))}
          <mesh position={[0, 3.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.1, 0.36, 0.44]} />
            <meshStandardMaterial color="#d8d4cc" map={concretePbr?.map} roughness={0.76} />
          </mesh>
          {[-2.12, 2.12].map((xr, ri) => (
            <mesh key={`prev-${ri}`} position={[xr, 1.66, -0.02]}>
              <boxGeometry args={[0.1, 3.32, 0.38]} />
              <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 3.27, -0.02]}>
            <boxGeometry args={[4.34, 0.08, 0.38]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a67b51" roughness={0.5} />
          </mesh>
          {playerPortalSignTex && (
            <mesh position={[0, 3.48, 0.23]}>
              <planeGeometry args={[3.8, 0.28]} />
              <meshBasicMaterial map={playerPortalSignTex} />
            </mesh>
          )}
        </group>

        {/* Pagar pengaman tepi bukaan ramp di antara baris 1-4 Barat */}
        {[-2.38, 2.38].map((zg, gi) => (
          <group key={`pnotchr-${gi}`} position={[-17.1, 3.68, zg]}>
            <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 4.5, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
            {[-2.1, 0, 2.1].map((xp, pi) => (
              <mesh key={`pnp-${pi}`} position={[xp, 0.2, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.44, 8]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ==================== 3. WEST ARRIVAL CORRIDOR (6.8m), MIX ZONE & STERILE NW SERVICE CORRIDOR (y = +0.85m) ==================== */}
      <group position={[0, 0.85, 0]}>
        {/* 3A. STRAIGHT 6.8m-WIDE PLAYER ARRIVAL CORRIDOR (x = -51.5 .. -41.5m, z = -3.4 .. +3.4m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-46.5, 0.014, 0]} receiveShadow>
          <planeGeometry args={[10.0, 6.8]} />
          <meshStandardMaterial color="#d8d2c7" roughness={0.56} metalness={0.04} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-46.5, 0.025, 0]}>
          <planeGeometry args={[9.9, 0.16]} />
          <meshStandardMaterial color="#a69886" roughness={0.62} />
        </mesh>

        {/* Pintu Kaca Ganda Berbingkai Bronze di Ujung Bus Drop-Off (x = -51.5m, z = -3.4 .. +3.4m) */}
        <group position={[-51.5, 0, 0]}>
          {/* Kusen atas & bawah bronze gelap */}
          <mesh position={[0, 2.86, 0]}>
            <boxGeometry args={[0.12, 0.1, 6.8]} />
            <meshStandardMaterial color="#4a3928" metalness={0.62} roughness={0.34} />
          </mesh>
          <mesh position={[0, 3.25, 0]}>
            <boxGeometry args={[0.04, 0.72, 6.68]} />
            <meshStandardMaterial
              color="#e2e8f0"
              transparent
              opacity={0.22}
              roughness={0.06}
              metalness={0.18}
              depthWrite={false}
            />
          </mesh>
          {/* Mullion bronze vertikal & panel kaca samping tetap (|z| = 1.9 .. 3.4m) */}
          {[-3.34, -1.9, 1.9, 3.34].map((zm, mi) => (
            <mesh key={`bmul-${mi}`} position={[0, 1.82, zm]}>
              <boxGeometry args={[0.11, 3.64, 0.09]} />
              <meshStandardMaterial color="#4a3928" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
          {[-2.62, 2.62].map((zs, si) => (
            <mesh key={`bsl-${si}`} position={[0, 1.4, zs]}>
              <boxGeometry args={[0.036, 2.8, 1.36]} />
              <meshStandardMaterial
                color="#dbeafe"
                transparent
                opacity={0.22}
                roughness={0.05}
                metalness={0.2}
                depthWrite={false}
              />
            </mesh>
          ))}
          {/* Daun Pintu Kaca Ganda Terbuka Lebar ke Dalam (Walkable 3.8m penuh!) + Gagang Stainless */}
          {[-1, 1].map((zDir, di) => (
            <group key={`bdoor-${di}`} position={[0.08, 0, zDir * 1.86]} rotation={[0, zDir * -1.32, 0]}>
              <mesh position={[0, 1.4, -zDir * 0.62]}>
                <boxGeometry args={[0.038, 2.76, 1.24]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.26}
                  roughness={0.05}
                  metalness={0.22}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 2.76, -zDir * 0.62]}>
                <boxGeometry args={[0.052, 0.05, 1.26]} />
                <meshStandardMaterial color="#4a3928" metalness={0.65} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.05, -zDir * 0.62]}>
                <boxGeometry args={[0.052, 0.06, 1.26]} />
                <meshStandardMaterial color="#4a3928" metalness={0.65} roughness={0.32} />
              </mesh>
              {/* Gagang tarik stainless vertikal */}
              <mesh position={[-0.06, 1.18, -zDir * 1.08]}>
                <cylinderGeometry args={[0.016, 0.016, 0.72, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.18} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Plafon Kisi Kayu Oak + Linear 3000K Light Bars di Atas Lorong Kedatangan (x = -51.5 .. -41.5m) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[-46.5, 3.62, 0]}>
              <boxGeometry args={[10.0, 0.14, 6.9]} />
              <meshStandardMaterial color="#382c22" roughness={0.78} />
            </mesh>
            {corridorCeilingSlatZs.map((zs, i) => (
              <mesh key={`cslat-${i}`} position={[-46.5, 3.51, zs]}>
                <boxGeometry args={[9.86, 0.08, 0.11]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.54} />
              </mesh>
            ))}
            {[-50.2, -48.3, -46.4, -44.5, -42.6].map((lx, li) => (
              <mesh key={`clight-${li}`} position={[lx, 3.46, 0]}>
                <boxGeometry args={[0.1, 0.03, 5.4]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            ))}
          </group>
        )}

        {/* Dinding Travertine Sisi Selatan (z = +3.4m) & Utara (z = -3.4m) dengan Bukaan Simetris Locker (x = -44.2..-40.8m) */}
        {[-1, 1].map((zSign) => {
          const zWall = zSign * 3.4;
          const isHome = zSign > 0;
          const signTex = isHome ? homeHeaderTex : awayHeaderTex;
          return (
            <group key={`cwall-${zSign}`}>
              {/* Segmen Barat (x = -51.5 .. -44.2, panjang 7.3m) */}
              <mesh position={[-47.85, 1.82, zWall]} castShadow receiveShadow>
                <boxGeometry args={[7.3, 3.64, 0.24]} />
                <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
              </mesh>
              {/* Lintel Atas Portal Locker (x = -44.2 .. -40.8, y = 2.86 .. 3.64m) */}
              <mesh position={[-42.5, 3.25, zWall]} receiveShadow>
                <boxGeometry args={[3.4, 0.78, 0.24]} />
                <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
              </mesh>
              {/* Kusen Kayu Walnut/Oak Lebar Membingkai Portal Locker Home & Away */}
              {[-44.15, -40.85].map((xp, pi) => (
                <mesh key={`pfrm-${pi}`} position={[xp, 1.43, zWall]}>
                  <boxGeometry args={[0.14, 2.86, 0.32]} />
                  <meshStandardMaterial
                    map={(isHome ? oakTex : walnutTex) || undefined}
                    color={isHome ? "#96683d" : "#6b462b"}
                    roughness={0.5}
                  />
                </mesh>
              ))}
              <mesh position={[-42.5, 2.82, zWall]}>
                <boxGeometry args={[3.44, 0.12, 0.32]} />
                <meshStandardMaterial
                  map={(isHome ? oakTex : walnutTex) || undefined}
                  color={isHome ? "#96683d" : "#6b462b"}
                  roughness={0.5}
                />
              </mesh>
              {signTex && (
                <mesh
                  position={[-42.5, 3.16, zWall - zSign * 0.14]}
                  rotation={[0, isHome ? Math.PI : 0, 0]}
                >
                  <planeGeometry args={[3.2, 0.38]} />
                  <meshBasicMaterial map={signTex} />
                </mesh>
              )}

              {/* Vestibule Penghubung Portal ke Ruang Locker (x = -44.5 .. -40.5, |z| = 3.4 .. 6.95m) */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-42.5, 0.015, zSign * 5.175]} receiveShadow>
                <planeGeometry args={[3.9, 3.55]} />
                <meshStandardMaterial color="#d4cec3" roughness={0.58} />
              </mesh>
              <mesh position={[-44.5, 1.82, zSign * 5.175]} receiveShadow>
                <boxGeometry args={[0.24, 3.64, 3.55]} />
                <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
              </mesh>
              <mesh position={[-40.5, 1.82, zSign * 5.175]} receiveShadow>
                <boxGeometry args={[0.24, 3.64, 3.55]} />
                <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.78} />
              </mesh>
              {!isCutawayOverview && (
                <mesh position={[-42.5, 3.5, zSign * 5.175]} rotation={[Math.PI / 2, 0, 0]}>
                  <circleGeometry args={[0.11, 12]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
              )}
            </group>
          );
        })}

        {/* 3B. PARTISI KACA PEMISAH KORIDOR & MIX ZONE (x = -41.5m, |z| <= 2.4m Terbuka Lebar!) */}
        <group position={[-41.5, 0, 0]}>
          {[-2.9, 2.9].map((zs, i) => (
            <React.Fragment key={`mzg-${i}`}>
              <mesh position={[0, 1.44, zs]}>
                <boxGeometry args={[0.04, 2.88, 1.0]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={0.22}
                  roughness={0.05}
                  metalness={0.18}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[0, 1.82, zs - Math.sign(zs) * 0.5]}>
                <boxGeometry args={[0.09, 3.64, 0.08]} />
                <meshStandardMaterial color="#292524" metalness={0.65} roughness={0.32} />
              </mesh>
            </React.Fragment>
          ))}
          <mesh position={[0, 3.26, 0]}>
            <boxGeometry args={[0.04, 0.76, 6.8]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.2}
              roughness={0.05}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0, 2.88, 0]}>
            <boxGeometry args={[0.1, 0.08, 6.8]} />
            <meshStandardMaterial color="#292524" metalness={0.65} roughness={0.32} />
          </mesh>
        </group>

        {/* 3C. MIX ZONE HUB (x = -41.5 .. -34.0m, z = -6.2 .. +6.2m, y = +0.85m) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-37.75, 0.015, 0]} receiveShadow>
          <planeGeometry args={[7.5, 12.4]} />
          <meshStandardMaterial color="#cfcabe" roughness={0.54} metalness={0.06} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-37.75, 0.026, 0]}>
          <planeGeometry args={[7.4, 0.16]} />
          <meshStandardMaterial color="#8c7a6b" roughness={0.6} />
        </mesh>

        {!isCutawayOverview && (
          <group>
            <mesh position={[-37.75, 3.62, 0]}>
              <boxGeometry args={[7.5, 0.14, 12.4]} />
              <meshStandardMaterial color="#e5e0d8" roughness={0.78} />
            </mesh>
            {[-4.4, 4.4].map((zc, ci) => (
              <mesh key={`mzcove-${ci}`} position={[-37.75, 3.52, zc]}>
                <boxGeometry args={[6.9, 0.05, 0.08]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            ))}
          </group>
        )}

        {/* Dinding Timur Mix Zone (x = -34.06m) mengapit gerbang West Portal stadion (|z| < 2.25m terbuka!) */}
        {[-4.3, 4.3].map((zm, wi) => (
          <mesh key={`mze-${wi}`} position={[-34.08, 1.82, zm]} receiveShadow>
            <boxGeometry args={[0.24, 3.64, 4.0]} />
            <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
          </mesh>
        ))}
        {playerPortalSignTex && (
          <mesh position={[-34.22, 3.1, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[4.1, 0.42]} />
            <meshBasicMaterial map={playerPortalSignTex} />
          </mesh>
        )}

        {/* Dinding Barat Mix Zone mengapit koridor 6.8m (x = -41.48, |z| = 3.4..6.2m) */}
        {[-4.8, 4.8].map((zm, wi) => (
          <mesh key={`mzw-${wi}`} position={[-41.48, 1.82, zm]} receiveShadow>
            <boxGeometry args={[0.24, 3.64, 2.8]} />
            <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
          </mesh>
        ))}

        {/* Dinding Selatan Mix Zone (z = +6.2m) + Panel Backdrop Media Wawancara */}
        <mesh position={[-37.75, 1.82, 6.2]} receiveShadow>
          <boxGeometry args={[7.5, 3.64, 0.24]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {mixZoneBackdropTex && (
          <mesh position={[-37.75, 1.75, 6.04]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[4.8, 1.45]} />
            <meshBasicMaterial map={mixZoneBackdropTex} />
          </mesh>
        )}

        {/* Dinding Utara Mix Zone (z = -6.2m) dengan Pintu Steril ke Lorong Servis Security NW (x = -35.5..-34.1) */}
        <mesh position={[-38.55, 1.82, -6.2]} receiveShadow>
          <boxGeometry args={[5.9, 3.64, 0.24]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        <mesh position={[-34.8, 3.16, -6.2]}>
          <boxGeometry args={[1.6, 0.96, 0.24]} />
          <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
        </mesh>
        {[-35.52, -34.12].map((xp, i) => (
          <mesh key={`secf-${i}`} position={[xp, 1.34, -6.2]}>
            <boxGeometry args={[0.1, 2.68, 0.28]} />
            <meshStandardMaterial map={oakTex || undefined} color="#8c6239" roughness={0.5} />
          </mesh>
        ))}
        {securityHeaderTex && (
          <mesh position={[-34.82, 3.0, -6.04]}>
            <planeGeometry args={[1.55, 0.28]} />
            <meshBasicMaterial map={securityHeaderTex} />
          </mesh>
        )}

        {/* 3D. STERILE NORTH-WEST SERVICE CORRIDOR (Mix Zone -> NW Security & CCTV Center) */}
        <group>
          {/* Lantai Selasar Servis Utara-Selatan (x = -35.5..-34.1, z = -25.8..-6.2) & Belokan Barat (x = -42.5..-35.5, z = -25.8..-23.9) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-34.8, 0.014, -16.0]} receiveShadow>
            <planeGeometry args={[1.4, 19.6]} />
            <meshStandardMaterial color="#d1ccc2" roughness={0.62} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-39.0, 0.014, -24.85]} receiveShadow>
            <planeGeometry args={[7.0, 1.9]} />
            <meshStandardMaterial color="#d1ccc2" roughness={0.62} />
          </mesh>
          {/* Dinding pembatas selasar servis agar Away Locker & Away Gym tetap privat dan steril */}
          <mesh position={[-35.5, 1.82, -15.0]} receiveShadow>
            <boxGeometry args={[0.2, 3.64, 17.6]} />
            <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
          </mesh>
          <mesh position={[-34.1, 1.82, -16.0]} receiveShadow>
            <boxGeometry args={[0.2, 3.64, 19.8]} />
            <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
          </mesh>
          <mesh position={[-39.0, 1.82, -23.85]} receiveShadow>
            <boxGeometry args={[7.0, 3.64, 0.2]} />
            <meshStandardMaterial color="#d4cfc7" map={concretePbr?.map} roughness={0.82} />
          </mesh>
          <mesh position={[-38.3, 1.82, -25.85]} receiveShadow>
            <boxGeometry args={[8.4, 3.64, 0.22]} />
            <meshStandardMaterial color="#dad5cd" map={concretePbr?.map} roughness={0.8} />
          </mesh>
          {!isCutawayOverview &&
            [-9.5, -14.5, -19.5, -24.5].map((zl, i) => (
              <mesh key={`svcdl-${i}`} position={[-34.8, 3.5, zl]} rotation={[Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.1, 10]} />
                <meshBasicMaterial color="#fffbeb" />
              </mesh>
            ))}
        </group>

        {inTunnelOrMix && (
          <>
            <pointLight position={[-46.5, 3.0, 0]} intensity={34} distance={20} color="#fff7ed" />
            <pointLight position={[-37.8, 3.0, 0]} intensity={32} distance={18} color="#fff7ed" />
            <pointLight position={[-28.0, 2.8, 0]} intensity={24} distance={16} color="#fffbeb" />
          </>
        )}
      </group>
    </group>
  );
}
