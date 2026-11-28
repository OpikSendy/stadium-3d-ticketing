"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createRestroomTileTexture,
  createSignTexture,
} from "../ArenaTextures";
import {
  RealisticToilet3D,
  RealisticUrinal3D,
  RealisticVanityRow,
  JetHandDryer3D,
  PedalWasteBin3D,
} from "../shared/RealisticSanitaryware";

interface ConcourseRestroomsProps {
  oakTex: THREE.CanvasTexture | null;
}

/**
 * 1 Ruang Toilet Walk-In 3D Penuh (6.8m Lebar x 6.0m Dalam, |X| = 21.6..27.6m).
 */
function WalkInRestroomBay({
  xSign,
  centerZ,
  mode,
  oakTex,
  tileTex,
  signTex,
}: {
  xSign: -1 | 1;
  centerZ: number;
  mode: "men" | "women";
  oakTex: THREE.CanvasTexture | null;
  tileTex: THREE.CanvasTexture | null;
  signTex: THREE.CanvasTexture | null;
}) {
  const rotY = xSign > 0 ? Math.PI / 2 : -Math.PI / 2;
  const worldX = xSign * 24.6;

  return (
    <group position={[worldX, 0, centerZ]} rotation={[0, rotY, 0]}>
      {/* Lantai & Dinding Keramik Natural + Plafon Terang 3.48m */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]} receiveShadow>
        <planeGeometry args={[6.8, 5.98]} />
        <meshStandardMaterial map={tileTex || undefined} color="#ece8e0" roughness={0.44} />
      </mesh>
      <mesh position={[0, 1.74, -2.92]} receiveShadow>
        <boxGeometry args={[6.84, 3.48, 0.18]} />
        <meshStandardMaterial map={tileTex || undefined} color="#e8e3da" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.48, 0]}>
        <boxGeometry args={[6.9, 0.12, 6.04]} />
        <meshStandardMaterial color="#ebe6dd" roughness={0.74} />
      </mesh>
      {/* 2 Baris Lampu Plafon LED Hangat di Dalam Toilet */}
      <mesh position={[0, 3.4, -1.2]}>
        <boxGeometry args={[5.4, 0.03, 0.16]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>
      <mesh position={[0, 3.4, 1.4]}>
        <boxGeometry args={[5.4, 0.03, 0.16]} />
        <meshBasicMaterial color="#fffbeb" />
      </mesh>
      {[-3.42, 3.42].map((sx, si) => (
        <mesh key={`rdiv-${si}`} position={[sx, 1.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 3.48, 6.04]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.76} />
        </mesh>
      ))}

      {/* FASAD DEPAN TRAVERTINE (localZ = +2.92m) + PORTAL MASUK LEBAR 2.1m DI TENGAH BAY */}
      {[-2.25, 2.25].map((fx, fi) => (
        <mesh key={`rfr-${fi}`} position={[fx, 1.74, 2.92]} castShadow receiveShadow>
          <boxGeometry args={[2.32, 3.48, 0.24]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.76} />
        </mesh>
      ))}
      <mesh position={[0, 3.06, 2.92]} receiveShadow>
        <boxGeometry args={[2.22, 0.84, 0.24]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.76} />
      </mesh>
      {/* Kusen Kayu Oak Pintu Masuk + Header Signage */}
      {[-1.06, 1.06].map((kx, ki) => (
        <mesh key={`rk-${ki}`} position={[kx, 1.32, 2.92]}>
          <boxGeometry args={[0.1, 2.64, 0.3]} />
          <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
        </mesh>
      ))}
      <mesh position={[0, 2.66, 2.92]}>
        <boxGeometry args={[2.24, 0.1, 0.3]} />
        <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
      </mesh>
      {signTex && (
        <mesh position={[0, 3.08, 3.07]}>
          <planeGeometry args={[3.2, 0.48]} />
          <meshBasicMaterial map={signTex} polygonOffset polygonOffsetFactor={-4} />
        </mesh>
      )}

      {/* PRIVACY SCREEN BERKISI KAYU OAK (localZ = +1.75m â€” Menghalangi pandangan langsung tapi terasa lega & hangat) */}
      <group position={[0, 0, 1.75]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 2.5, 0.14]} />
          <meshStandardMaterial color="#dad5cd" roughness={0.74} />
        </mesh>
        {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((lx, li) => (
          <mesh key={`pslat-${li}`} position={[lx, 1.35, 0.09]}>
            <boxGeometry args={[0.08, 2.4, 0.05]} />
            <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* ZONA WASTAFEL V18 RealisticVanityRow (Di Sisi Kanan Dalam, localX = +2.98m, menghadap -X!) */}
      <RealisticVanityRow position={[2.98, 0.02, 0.72]} rotationY={-Math.PI / 2} count={3} spacing={0.86} />
      {/* Jet Hand Dryer Dinding */}
      <JetHandDryer3D position={[2.98, 0.0, 2.5]} rotationY={-Math.PI / 2} />
      {/* Pedal Waste Bin */}
      <PedalWasteBin3D position={[2.62, 0.0, 2.72]} />

      {/* ==================== KUBIKEL & URINOIR 3D BERUKURAN NYATA (localZ = -2.8..-1.2 -> Lorong Tengah 2.1m!) ==================== */}
      {mode === "men" ? (
        <group>
          {/* 3 Bilik Kubikel Phenolic Oak + Kloset 3D di Dinding Belakang */}
          {[-2.45, -1.25, -0.05].map((cx, ci) => (
            <group key={`mcub-${ci}`} position={[cx, 0, -2.02]}>
              <RealisticToilet3D position={[0, 0.02, -0.48]} />
              {/* Pintu Kubikel Raised 16cm dari lantai (Realistis!) */}
              <mesh position={[0, 1.22, 0.78]} castShadow>
                <boxGeometry args={[1.08, 2.1, 0.05]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
              </mesh>
              {/* Handle & Indikator Kunci Stainless */}
              <mesh position={[0.42, 1.06, 0.82]}>
                <boxGeometry args={[0.08, 0.14, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
              {/* Sekat Samping Kubikel + Kaki Pedestal Stainless */}
              <mesh position={[0.58, 1.22, 0]}>
                <boxGeometry args={[0.05, 2.1, 1.62]} />
                <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
              </mesh>
              <mesh position={[0.58, 0.09, 0.72]}>
                <cylinderGeometry args={[0.02, 0.02, 0.18, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} />
              </mesh>
            </group>
          ))}
          {/* 4 Urinoir Porselen 3D + Sekat Kaca Frosted di Dinding Samping Kiri (localX = -3.26m) */}
          {[-0.6, 0.25, 1.1, 1.95].map((uz, ui) => (
            <React.Fragment key={`mur-${ui}`}>
              <RealisticUrinal3D position={[-3.26, 0, uz]} rotationY={Math.PI / 2} />
              {ui < 3 && (
                <mesh position={[-3.02, 1.08, uz + 0.425]}>
                  <boxGeometry args={[0.48, 0.96, 0.035]} />
                  <meshStandardMaterial
                    color="#dbeafe"
                    transparent
                    opacity={0.45}
                    roughness={0.25}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </React.Fragment>
          ))}
        </group>
      ) : (
        <group>
          {/* 4 Bilik Kubikel Wanita di Dinding Belakang */}
          {[-2.45, -1.25, -0.05, 1.15].map((cx, ci) => (
            <group key={`wcub-${ci}`} position={[cx, 0, -2.02]}>
              <RealisticToilet3D position={[0, 0.02, -0.48]} />
              <mesh position={[0, 1.22, 0.78]} castShadow>
                <boxGeometry args={[1.08, 2.1, 0.05]} />
                <meshStandardMaterial map={oakTex || undefined} color="#a87c51" roughness={0.48} />
              </mesh>
              <mesh position={[0.42, 1.06, 0.82]}>
                <boxGeometry args={[0.08, 0.14, 0.03]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
              </mesh>
              <mesh position={[0.58, 1.22, 0]}>
                <boxGeometry args={[0.05, 2.1, 1.62]} />
                <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
              </mesh>
              <mesh position={[0.58, 0.09, 0.72]}>
                <cylinderGeometry args={[0.02, 0.02, 0.18, 8]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.88} />
              </mesh>
            </group>
          ))}
          {/* 1 Bilik Luas Ramah Disabilitas di Sisi Kiri (localX = -2.35, localZ = +0.65) */}
          <group position={[-2.35, 0, 0.75]} rotation={[0, Math.PI / 2, 0]}>
            <RealisticToilet3D position={[0, 0.02, -0.58]} />
            {/* Grab Bars Stainless Kiri & Kanan */}
            {[-0.42, 0.42].map((gx, gi) => (
              <mesh key={`gb-${gi}`} position={[gx, 0.74, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 0.72, 8]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
              </mesh>
            ))}
            <mesh position={[0, 1.22, 0.88]} castShadow>
              <boxGeometry args={[1.65, 2.1, 0.05]} />
              <meshStandardMaterial color="#1d4ed8" roughness={0.42} />
            </mesh>
            <mesh position={[0.88, 1.22, 0]}>
              <boxGeometry args={[0.05, 2.1, 1.8]} />
              <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
            </mesh>
            <mesh position={[-0.88, 1.22, 0]}>
              <boxGeometry args={[0.05, 2.1, 1.8]} />
              <meshStandardMaterial color="#d4cfc7" roughness={0.58} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}

export function ConcourseRestrooms({ oakTex }: ConcourseRestroomsProps) {
  const tileTex = useMemo(
    () => (typeof document !== "undefined" ? createRestroomTileTexture(5, 4) : null),
    [],
  );
  const womenEastTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET WANITA  Â·  DIFABEL", {
            width: 640,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#ec4899",
          })
        : null,
    [],
  );
  const menEastTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET PRIA  Â·  TIMUR", {
            width: 640,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#38bdf8",
          })
        : null,
    [],
  );
  const womenWestTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET WANITA  Â·  DIFABEL", {
            width: 640,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#ec4899",
          })
        : null,
    [],
  );
  const menWestTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("TOILET PRIA  Â·  BARAT", {
            width: 640,
            height: 96,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 38,
            border: "#38bdf8",
          })
        : null,
    [],
  );

  useEffect(() => {
    return () => {
      tileTex?.dispose();
      womenEastTex?.dispose();
      menEastTex?.dispose();
      womenWestTex?.dispose();
      menWestTex?.dispose();
    };
  }, [tileTex, womenEastTex, menEastTex, womenWestTex, menWestTex]);

  return (
    <group>
      {/* 2 BAY TOILET PENUH SISI TIMUR (6.8m x 6.0m masing-masing) */}
      <WalkInRestroomBay
        xSign={1}
        centerZ={-3.5}
        mode="women"
        oakTex={oakTex}
        tileTex={tileTex}
        signTex={womenEastTex}
      />
      <WalkInRestroomBay
        xSign={1}
        centerZ={-10.5}
        mode="men"
        oakTex={oakTex}
        tileTex={tileTex}
        signTex={menEastTex}
      />

      {/* 2 BAY TOILET PENUH SISI BARAT (6.8m x 6.0m masing-masing â€” setara Timur!) */}
      <WalkInRestroomBay
        xSign={-1}
        centerZ={-10.5}
        mode="women"
        oakTex={oakTex}
        tileTex={tileTex}
        signTex={womenWestTex}
      />
      <WalkInRestroomBay
        xSign={-1}
        centerZ={-17.5}
        mode="men"
        oakTex={oakTex}
        tileTex={tileTex}
        signTex={menWestTex}
      />
    </group>
  );
}
