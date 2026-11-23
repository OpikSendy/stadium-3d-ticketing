"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createConcretePbrSet,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import type { ArenaZoneId } from "./ArenaCollisionBounds";

function GateBadge({
  text,
  position,
  rotation,
}: {
  text: string;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture(text, {
      width: 512,
      height: 112,
      bg: "#0f172a",
      fg: "#f8fafc",
      fontSize: 54,
      border: "#10b981",
    });
  }, [text]);

  useEffect(() => () => tex?.dispose(), [tex]);
  if (!tex) return null;

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[2.35, 0.52]} />
      <meshBasicMaterial map={tex} />
    </mesh>
  );
}

/**
 * Zona C — Lorong Pemain Utama "GARUDA ARENA" (y = 0.0m, belakang Gawang Utara, z: -44.2..-25.2)
 * dengan Glazed VIP Concourse Lounge bebas benturan di belakang dinding Utara (z: -44.0..-33.8),
 * beton board-formed + emblem "GARUDA ARENA", floor emerald cove LED, plafon linear slat + warm LED,
 * pintu kaca ganda frameless terbuka ke lapangan, dan 4 Vomitory Penonton elegan.
 */
export function ArenaCorridorsMesh({
  isDaylight,
  activeZone,
}: {
  isDaylight: boolean;
  activeZone: ArenaZoneId;
}) {
  const concretePbr = useMemo(
    () => (typeof document !== "undefined" ? createConcretePbrSet(true, 5, 2, "wall") : null),
    [],
  );
  const oakWoodTex = useMemo(
    () => (typeof document !== "undefined" ? createWoodPlankTexture("oak", 3, 2) : null),
    [],
  );
  const emblemTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createSignTexture("GARUDA ARENA", {
      width: 1024,
      height: 192,
      bg: "transparent",
      fg: "#1e242c",
      fontSize: 132,
    });
  }, []);

  useEffect(() => {
    return () => {
      concretePbr?.dispose();
      oakWoodTex?.dispose();
      emblemTex?.dispose();
    };
  }, [concretePbr, oakWoodTex, emblemTex]);

  const inTunnel = activeZone === "PLAYER_TUNNEL";

  // Plafon slat memanjang dari z = -43.8 hingga z = -25.6
  const slatZs: number[] = [];
  for (let z = -43.8; z <= -25.6; z += 0.36) {
    slatZs.push(Number(z.toFixed(2)));
  }

  const vomitories: Array<{
    label: string;
    xSign: -1 | 1;
    zSign: -1 | 1;
  }> = [
    { label: "PINTU VIP-A", xSign: -1, zSign: -1 },
    { label: "PINTU TIMUR-B", xSign: 1, zSign: -1 },
    { label: "PINTU SELATAN-C", xSign: 1, zSign: 1 },
    { label: "PINTU BARAT-D", xSign: -1, zSign: 1 },
  ];

  // Panjang total lorong: z = -44.2 .. -25.2 (19.0m, center z = -34.7)
  return (
    <group>
      {/* ==================== 1. LORONG PEMAIN UTAMA "GARUDA ARENA" (ZONA C1) ==================== */}
      <group>
        {/* Lantai Karet Sport Arang Gelap + Garis Pandu Tengah Putih */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -34.7]} receiveShadow>
          <planeGeometry args={[5.0, 19.2]} />
          <meshStandardMaterial color="#232a35" roughness={0.5} metalness={0.14} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.023, -34.5]}>
          <planeGeometry args={[0.14, 18.8]} />
          <meshBasicMaterial color="#f1f5f9" />
        </mesh>

        {/* Emerald Floor Cove LED Strips di Kaki Dinding Kiri & Kanan */}
        {[-2.38, 2.38].map((xLed, i) => (
          <group key={`fled-${i}`} position={[xLed, 0.036, -34.7]}>
            <mesh>
              <boxGeometry args={[0.07, 0.05, 18.8]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[xLed < 0 ? 0.2 : -0.2, -0.015, 0]}>
              <planeGeometry args={[0.42, 18.6]} />
              <meshBasicMaterial color="#10b981" transparent opacity={0.24} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Dinding Kanan Pandangan (-X = -2.56): Beton Board-Formed Utuh Sepanjang 19.2m */}
        <mesh position={[-2.56, 1.78, -34.7]} receiveShadow>
          <boxGeometry args={[0.24, 3.56, 19.2]} />
          <meshStandardMaterial
            color="#b7afa3"
            map={concretePbr?.map}
            roughnessMap={concretePbr?.roughnessMap}
            roughness={0.86}
          />
        </mesh>

        {/* Dinding Kiri Bagian Depan di Bawah Tribun U-2 (+X = +2.56, z = -33.8 .. -25.2) */}
        <mesh position={[2.56, 1.78, -29.5]} receiveShadow>
          <boxGeometry args={[0.24, 3.56, 8.6]} />
          <meshStandardMaterial
            color="#b7afa3"
            map={concretePbr?.map}
            roughnessMap={concretePbr?.roughnessMap}
            roughness={0.86}
          />
        </mesh>

        {/* Emblem Dinding 3D Brushed Dark Aluminum "GARUDA ARENA" (Tepat di sisi kanan kamera!) */}
        {emblemTex && (
          <group position={[-2.42, 1.98, -36.8]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0.025, -0.025, -0.012]}>
              <planeGeometry args={[5.4, 1.02]} />
              <meshBasicMaterial map={emblemTex} color="#090d16" transparent opacity={0.55} />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <planeGeometry args={[5.4, 1.02]} />
              <meshBasicMaterial map={emblemTex} transparent />
            </mesh>
          </group>
        )}

        {/* Dinding Belakang Penutup Lorong (z = -44.25) */}
        <mesh position={[0, 1.78, -44.25]} receiveShadow>
          <boxGeometry args={[5.4, 3.56, 0.28]} />
          <meshStandardMaterial color="#a9a196" map={concretePbr?.map} roughness={0.88} />
        </mesh>

        {/* Handrail Stainless Steel Kiri & Kanan Sepanjang Lorong */}
        {[-2.34, 2.34].map((xRail, ri) => (
          <group key={`rail-${ri}`}>
            <mesh position={[xRail, 0.98, -34.7]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.026, 0.026, 18.4, 10]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.18} />
            </mesh>
            {[-42.6, -39.6, -36.6, -33.6, -30.6, -27.6].map((zBr, bi) => (
              <mesh key={bi} position={[xRail + (xRail < 0 ? -0.06 : 0.06), 0.98, zBr]}>
                <boxGeometry args={[0.12, 0.03, 0.03]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.24} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Plafon Linear Acoustic Slat Gelap + Warm Ceiling Cove LED & Transverse Light Bars */}
        <mesh position={[0, 3.58, -34.7]}>
          <boxGeometry args={[5.2, 0.14, 19.2]} />
          <meshStandardMaterial color="#272c35" roughness={0.8} />
        </mesh>
        {slatZs.map((zs, idx) => (
          <mesh key={`slat-${idx}`} position={[0, 3.47, zs]}>
            <boxGeometry args={[4.76, 0.08, 0.11]} />
            <meshStandardMaterial color="#38404d" roughness={0.68} metalness={0.2} />
          </mesh>
        ))}
        {[-2.38, 2.38].map((xc, i) => (
          <mesh key={`cled-${i}`} position={[xc, 3.46, -34.7]}>
            <boxGeometry args={[0.08, 0.06, 18.8]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
        ))}
        {[-41.5, -38.5, -35.5, -32.5, -29.5, -26.8].map((zl, i) => (
          <mesh key={`tbar-${i}`} position={[0, 3.42, zl]}>
            <boxGeometry args={[3.4, 0.04, 0.08]} />
            <meshBasicMaterial color="#fffbeb" />
          </mesh>
        ))}

        {/* Pintu Kaca Ganda Frameless Terbuka di Mulut Lorong Menuju Lapangan (z = -25.4) */}
        <group position={[0, 0, -25.4]}>
          <mesh position={[0, 3.48, 0]}>
            <boxGeometry args={[5.0, 0.08, 0.12]} />
            <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.28} />
          </mesh>
          {[-1, 1].map((s, di) => (
            <group key={`door-${di}`}>
              <mesh position={[s * 1.95, 1.72, 0]}>
                <boxGeometry args={[1.05, 3.42, 0.04]} />
                <meshStandardMaterial
                  color="#cbd5e1"
                  transparent
                  opacity={0.2}
                  roughness={0.05}
                  metalness={0.25}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[s * 1.42, 1.72, 0.56]}>
                <boxGeometry args={[0.04, 3.38, 1.1]} />
                <meshStandardMaterial
                  color="#e2e8f0"
                  transparent
                  opacity={0.24}
                  roughness={0.05}
                  metalness={0.25}
                  depthWrite={false}
                />
              </mesh>
              <mesh position={[s * 1.38, 1.25, 0.92]}>
                <cylinderGeometry args={[0.016, 0.016, 0.72, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
              </mesh>
            </group>
          ))}
        </group>

        {/* ==================== GLAZED VIP CONCOURSE LOUNGE (SISI KIRI LORONG: +X = 2.5..8.8, z = -44.0..-33.8) ==================== */}
        <group>
          {/* Dinding Kaca Floor-to-Ceiling (rotasi tepat menghadap -X!) */}
          <mesh position={[2.48, 1.78, -38.9]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[10.2, 3.42]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.14}
              roughness={0.06}
              metalness={0.2}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          {[-44.0, -41.45, -38.9, -36.35, -33.8].map((zm, i) => (
            <mesh key={`mul-${i}`} position={[2.48, 1.78, zm]}>
              <boxGeometry args={[0.09, 3.52, 0.09]} />
              <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.32} />
            </mesh>
          ))}
          <mesh position={[2.48, 0.08, -38.9]}>
            <boxGeometry args={[0.12, 0.16, 10.2]} />
            <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.32} />
          </mesh>
          <mesh position={[2.48, 3.48, -38.9]}>
            <boxGeometry args={[0.12, 0.12, 10.2]} />
            <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.32} />
          </mesh>

          {/* Interior VIP Lounge Hangat (Kayu Oak + Batu Travertine + Sofa Modern — 0% Tumpukan Tribun!) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.65, 0.02, -38.9]}>
            <planeGeometry args={[6.3, 10.4]} />
            <meshStandardMaterial map={oakWoodTex || undefined} color="#d6b48a" roughness={0.48} />
          </mesh>
          <mesh position={[5.65, 3.46, -38.9]}>
            <boxGeometry args={[6.3, 0.12, 10.4]} />
            <meshStandardMaterial color="#e7dfd5" roughness={0.75} />
          </mesh>
          {/* Recessed Warm Ceiling Light Strips di VIP Lounge */}
          {[-41.5, -38.9, -36.3].map((zl, i) => (
            <mesh key={`vl-${i}`} position={[5.4, 3.38, zl]}>
              <boxGeometry args={[4.2, 0.04, 0.12]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
          {/* Dinding Kayu Oak Samping & Belakang VIP Lounge */}
          <mesh position={[8.75, 1.74, -38.9]}>
            <boxGeometry args={[0.2, 3.48, 10.4]} />
            <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.62} />
          </mesh>
          <mesh position={[5.65, 1.74, -44.1]}>
            <boxGeometry args={[6.3, 3.48, 0.2]} />
            <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.62} />
          </mesh>
          <mesh position={[5.65, 1.74, -33.75]}>
            <boxGeometry args={[6.3, 3.48, 0.2]} />
            <meshStandardMaterial map={oakWoodTex || undefined} color="#c59461" roughness={0.62} />
          </mesh>
          {/* Kolom Travertine & Sofa Lounge Modern + Meja Kopi + Lampu Hangat */}
          <mesh position={[5.8, 1.74, -37.2]}>
            <boxGeometry args={[0.92, 3.48, 1.1]} />
            <meshStandardMaterial color="#d4c7b4" roughness={0.85} />
          </mesh>
          <group position={[5.4, 0, -40.6]}>
            <mesh position={[0, 0.34, 0]}>
              <boxGeometry args={[1.15, 0.36, 2.3]} />
              <meshStandardMaterial color="#6b6359" roughness={0.78} />
            </mesh>
            <mesh position={[0.45, 0.68, 0]}>
              <boxGeometry args={[0.28, 0.62, 2.3]} />
              <meshStandardMaterial color="#5c554c" roughness={0.78} />
            </mesh>
            <mesh position={[-1.05, 0.26, 0]}>
              <boxGeometry args={[0.74, 0.08, 1.35]} />
              <meshStandardMaterial color="#1f2937" roughness={0.3} metalness={0.25} />
            </mesh>
            <mesh position={[0.2, 0.94, -1.55]}>
              <cylinderGeometry args={[0.18, 0.22, 0.38, 12]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        </group>

        {/* Koridor Penghubung Barat Menuju Sayap Back-of-House Locker & Sauna */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.5, 0.015, -39.0]}>
          <planeGeometry args={[24.0, 4.4]} />
          <meshStandardMaterial color="#232a35" roughness={0.65} />
        </mesh>

        {/* Point Light Interior Lorong & VIP Lounge (aktif saat berada di zona Lorong agar 60 FPS!) */}
        {inTunnel && (
          <>
            <pointLight position={[0, 3.05, -37.2]} intensity={34} distance={20} color="#fff7ed" />
            <pointLight position={[0, 3.05, -29.2]} intensity={24} distance={16} color="#fffbeb" />
            <pointLight position={[5.2, 2.95, -38.4]} intensity={42} distance={15} color="#fde68a" />
          </>
        )}
      </group>

      {/* ==================== 2. EMPAT VOMITORY PENONTON ELEGAN (ZONA C2) ==================== */}
      {vomitories.map((v, idx) => (
        <group key={`vom-${idx}`}>
          <group
            position={[v.xSign * 19.6, 3.05, v.zSign * 28.8]}
            rotation={[0, v.xSign * v.zSign * (Math.PI / 4), 0]}
          >
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[3.9, 2.7, 0.6]} />
              <meshStandardMaterial color="#1e293b" roughness={0.78} />
            </mesh>
            <mesh position={[0, -0.08, 0.31 * (v.zSign < 0 ? 1 : -1)]}>
              <planeGeometry args={[3.2, 2.28]} />
              <meshStandardMaterial
                color={isDaylight ? "#475569" : "#1e293b"}
                emissive="#f59e0b"
                emissiveIntensity={0.14}
                roughness={0.8}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[0, 1.08, 0.32 * (v.zSign < 0 ? 1 : -1)]}>
              <boxGeometry args={[3.2, 0.08, 0.08]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            <GateBadge
              text={v.label}
              position={[0, 1.56, 0.33 * (v.zSign < 0 ? 1 : -1)]}
              rotation={[0, v.zSign < 0 ? 0 : Math.PI, 0]}
            />
          </group>
        </group>
      ))}
    </group>
  );
}
