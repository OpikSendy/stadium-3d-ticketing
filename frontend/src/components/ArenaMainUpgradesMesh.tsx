"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createBroadcastMonitorTexture,
  createBrushedHeaderTexture,
  createSignTexture,
  createWasteBinLabelTexture,
} from "./ArenaTextures";
import { DualStreamWasteBin, SwivelOperatorChair } from "./OrganicFurnitureGeometry";

const TOP_CONCOURSE_H = 4.2;
const SKYBOX_ELEVATION_Y = 6.55; // 2.35m clear headroom di atas Ring Concourse +4.20m & 1.50m bersih di atas Baris 6!
const OUTER_WALL_Z = 34.6;

/**
 * 1. ELEVATED GLASS BROADCAST & COMMENTATOR SKYBOX (V8-2)
 * Melayang rapi pada elevasi y = +6.55m..+9.21m di atas Ring Concourse Barat (x = -22.65, z = -4.3..+4.3)
 * Ditopang 4 cantilever steel brackets pada dinding Barat + tangga akses kaca (+4.20m -> +6.55m)
 * Menghilangkan 100% tabrakan dengan kursi Baris 6 Blok B-2 sekaligus memberi sudut pandang siaran ideal!
 */
function BroadcastCommentatorBooth({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const fasciaTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("COMMENTATOR & BROADCAST SKYBOX", {
            width: 1024,
            height: 120,
            bg: "#0f172a",
            fg: "#f8fafc",
            fontSize: 52,
          })
        : null,
    [],
  );
  const onAirTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("ON AIR", {
            width: 256,
            height: 96,
            bg: "#b91c1c",
            fg: "#ffffff",
            fontSize: 54,
            border: "#fca5a5",
          })
        : null,
    [],
  );
  const accessSignTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createSignTexture("BROADCAST ACCESS", {
            width: 384,
            height: 84,
            bg: "#0f172a",
            fg: "#38bdf8",
            fontSize: 34,
            border: "#38bdf8",
          })
        : null,
    [],
  );
  const monCourtTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("court") : null),
    [],
  );
  const monTactTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("tactical") : null),
    [],
  );
  const monStatsTex = useMemo(
    () => (typeof document !== "undefined" ? createBroadcastMonitorTexture("stats") : null),
    [],
  );

  useEffect(() => {
    return () => {
      fasciaTex?.dispose();
      onAirTex?.dispose();
      accessSignTex?.dispose();
      monCourtTex?.dispose();
      monTactTex?.dispose();
      monStatsTex?.dispose();
    };
  }, [fasciaTex, onAirTex, accessSignTex, monCourtTex, monTactTex, monStatsTex]);

  const accessSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <group>
      {/* ==================== SKYBOX ELEVASI +6.55m (ZERO COLLISION DENGAN BARIS 6!) ==================== */}
      <group position={[-22.65, SKYBOX_ELEVATION_Y, 0]}>
        {/* Dek Lantai Raised Broadcast Skybox + Fascia Hitam Antrasit Melayang Elegan */}
        <mesh position={[0.05, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.48, 8.6]} />
          <meshStandardMaterial color="#181e28" metalness={0.42} roughness={0.44} />
        </mesh>
        {/* Strip LED Bawah Dek Skybox (Menerangi Ring Concourse Barat +4.20m di Bawahnya!) */}
        <mesh position={[0.12, -0.015, 0]}>
          <boxGeometry args={[0.14, 0.03, 7.8]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>

        {/* 4 Cantilever Structural Steel Brackets menopang Skybox ke Dinding Barat (Bebas Headroom Concourse!) */}
        {[-3.8, -1.3, 1.3, 3.8].map((zb, i) => (
          <group key={`sbrk-${i}`} position={[-1.18, -0.02, zb]}>
            {/* Balok Horizontal Bawah Dek */}
            <mesh position={[0.92, -0.08, 0]} castShadow>
              <boxGeometry args={[2.1, 0.16, 0.16]} />
              <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
            </mesh>
            {/* Strut Diagonal Baja dari Dinding Barat (y=-1.45) ke Bawah Dek (x=+1.55) */}
            <mesh position={[0.74, -0.78, 0]} rotation={[0, 0, 0.68]} castShadow>
              <boxGeometry args={[2.05, 0.14, 0.14]} />
              <meshStandardMaterial color="#334155" metalness={0.76} roughness={0.28} />
            </mesh>
            {/* Pelat Jangkar Dinding Barat */}
            <mesh position={[0, -0.72, 0]}>
              <boxGeometry args={[0.14, 1.68, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Plakat Fascia Depan "COMMENTATOR & BROADCAST SKYBOX" menghadap Lapangan (+X) */}
        {fasciaTex && (
          <mesh position={[1.37, 0.24, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[5.8, 0.34]} />
            <meshBasicMaterial map={fasciaTex} />
          </mesh>
        )}
        {/* Lampu Indikator ON AIR Merah di Fascia Atas Tengah */}
        {onAirTex && (
          <mesh position={[1.45, 2.58, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.92, 0.32]} />
            <meshBasicMaterial map={onAirTex} />
          </mesh>
        )}

        {/* Dinding Samping Utara (Full Window) & Selatan (Pintu Akses Tangga Broadcast) */}
        <group>
          <mesh position={[0.02, 0.85, -4.24]}>
            <boxGeometry args={[2.54, 0.85, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[0.02, 1.88, -4.24]}>
            <boxGeometry args={[2.46, 1.25, 0.04]} />
            <meshStandardMaterial
              color="#dbeafe"
              transparent
              opacity={0.18}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          {/* Sisi Selatan: Dinding + Pintu Kaca Akses Tangga Broadcast */}
          <mesh position={[0.56, 1.48, 4.24]}>
            <boxGeometry args={[1.46, 2.08, 0.14]} />
            <meshStandardMaterial color="#1f2735" roughness={0.5} />
          </mesh>
          <mesh position={[-0.64, 1.42, 4.24]}>
            <boxGeometry args={[0.88, 1.94, 0.04]} />
            <meshStandardMaterial
              color="#bae6fd"
              transparent
              opacity={0.26}
              roughness={0.06}
              metalness={0.22}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.28, 1.38, 4.29]}>
            <cylinderGeometry args={[0.014, 0.014, 0.44, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
          </mesh>
          {accessSignTex && (
            <mesh position={[-0.64, 2.48, 4.32]}>
              <planeGeometry args={[1.05, 0.24]} />
              <meshBasicMaterial map={accessSignTex} />
            </mesh>
          )}
        </group>

        {/* Dinding Belakang Akustik Slat Kayu Oak Hangat (x = -1.20 relatif -> flush dinding Barat!) */}
        <mesh position={[-1.2, 1.56, 0]}>
          <boxGeometry args={[0.14, 2.28, 8.5]} />
          <meshStandardMaterial color="#2a241e" roughness={0.78} />
        </mesh>
        {[-3.6, -2.8, -2.0, -1.2, -0.4, 0.4, 1.2, 2.0, 2.8, 3.6].map((zs, i) => (
          <mesh key={`bslat-${i}`} position={[-1.1, 1.56, zs]}>
            <boxGeometry args={[0.06, 2.18, 0.42]} />
            <meshStandardMaterial color="#b38452" roughness={0.62} />
          </mesh>
        ))}

        {/* Dinding Kaca Depan Miring 8° Anti-Silau + Mullion Aluminium Tipis */}
        <mesh position={[1.28, 1.55, 0]} rotation={[0, Math.PI / 2, 0.12]}>
          <planeGeometry args={[8.4, 2.08]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.16}
            roughness={0.05}
            metalness={0.26}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        {[-4.2, -2.1, 0.0, 2.1, 4.2].map((zm, i) => (
          <mesh key={`bmul-${i}`} position={[1.28, 1.55, zm]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.07, 2.12, 0.07]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
        ))}

        {/* Atap Kanopi Booth + Strip LED Interior Hangat (Terbuka saat Cutaway agar meja & kursi terlihat dari atas!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0.08, 2.66, 0]} castShadow>
              <boxGeometry args={[2.82, 0.18, 8.72]} />
              <meshStandardMaterial color="#181e28" metalness={0.48} roughness={0.38} />
            </mesh>
            <mesh position={[0.2, 2.55, 0]}>
              <boxGeometry args={[0.14, 0.04, 7.6]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          </group>
        )}

        {/* Meja Siaran Kayu Walnut Gelap (Menghadap Lapangan +X) */}
        <mesh position={[0.68, 1.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 0.07, 6.8]} />
          <meshStandardMaterial color="#4a3527" roughness={0.36} />
        </mesh>
        <mesh position={[0.8, 0.85, 0]}>
          <boxGeometry args={[0.42, 0.72, 6.4]} />
          <meshStandardMaterial color="#111827" roughness={0.58} />
        </mesh>

        {/* Audio Mixing Console Ber-Fader di Tengah Meja Siaran */}
        <group position={[0.64, 1.29, 0]}>
          <mesh rotation={[0, 0, 0.18]}>
            <boxGeometry args={[0.44, 0.08, 1.15]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.35} />
          </mesh>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((zf, i) => (
            <mesh key={`fdr-${i}`} position={[0.04, 0.055, zf]}>
              <boxGeometry args={[0.14, 0.025, 0.04]} />
              <meshBasicMaterial color={i === 2 ? "#ef4444" : "#34d399"} />
            </mesh>
          ))}
        </group>

        {/* 3 Monitor Preview Siaran Live (PGM Court, Tactical, Match Stats) */}
        {[
          { z: -1.85, tex: monCourtTex },
          { z: 0.0, tex: monStatsTex },
          { z: 1.85, tex: monTactTex },
        ].map((m, i) => (
          <group key={`bmon-${i}`} position={[0.88, 1.48, m.z]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[0.72, 0.42, 0.035]} />
              <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.3} />
            </mesh>
            {m.tex && (
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[0.66, 0.37]} />
                <meshBasicMaterial map={m.tex} />
              </mesh>
            )}
            <mesh position={[0, -0.22, -0.02]}>
              <boxGeometry args={[0.06, 0.14, 0.05]} />
              <meshStandardMaterial color="#334155" metalness={0.7} />
            </mesh>
          </group>
        ))}

        {/* 2 Boom Arm Microphones + Pop Filters & 2 Kursi Broadcast Ergonomis */}
        {[-1.35, 1.35].map((zc, i) => (
          <React.Fragment key={`comm-${i}`}>
            {/* Boom Mic Arm */}
            <group position={[0.66, 1.26, zc]}>
              <mesh position={[0.1, 0.18, 0]} rotation={[0, 0, 0.45]}>
                <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.04, 0.36, 0]} rotation={[0, 0, -0.7]}>
                <cylinderGeometry args={[0.012, 0.012, 0.32, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[-0.16, 0.44, 0]}>
                <sphereGeometry args={[0.042, 10, 8]} />
                <meshStandardMaterial color="#18181b" roughness={0.85} />
              </mesh>
            </group>
            {/* Kursi Broadcast Beroda 5 menghadap Lapangan (+X) */}
            <SwivelOperatorChair position={[-0.18, 0.48, zc]} rotationY={-Math.PI / 2} accentColor="#1e293b" />
          </React.Fragment>
        ))}
      </group>

      {/* ==================== TANGGA AKSES KACA BROADCAST (+4.20m CONCOURSE -> +6.55m SKYBOX) ==================== */}
      <group position={[-23.28, TOP_CONCOURSE_H, 0]}>
        {/* Bordes Atas Pintu Masuk Skybox (z = +4.24 .. +5.45, y = +2.35 relatif -> +6.55m world) */}
        <mesh position={[0, 2.38, 4.86]} castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.14, 1.26]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.42} />
        </mesh>
        {/* 12 Anak Tangga Baja Anti-Slip Naik dari Concourse Selatan (z = +8.45 -> +5.45) */}
        {accessSteps.map((stepIdx) => {
          const rise = 2.35 / accessSteps.length;
          const run = 3.0 / accessSteps.length;
          const sy = (stepIdx + 0.5) * rise;
          const sz = 8.45 - (stepIdx + 0.5) * run;
          return (
            <mesh key={`bst-${stepIdx}`} position={[0, sy, sz]} castShadow receiveShadow>
              <boxGeometry args={[1.08, 0.08, run + 0.04]} />
              <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
            </mesh>
          );
        })}
        {/* 2 Stringer Baja Miring Menopang Anak Tangga */}
        {[-0.48, 0.48].map((xs, i) => (
          <mesh key={`bstr-${i}`} position={[xs, 1.12, 6.95]} rotation={[-0.66, 0, 0]} castShadow>
            <boxGeometry args={[0.08, 0.18, 3.88]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        {/* Handrail Stainless + Kaca Pengaman Sisi Dalam Tangga (+X) */}
        <mesh position={[0.56, 2.1, 6.95]} rotation={[-0.66, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 3.92, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.88} roughness={0.18} />
        </mesh>
        <mesh position={[0.56, 1.65, 6.95]} rotation={[-0.66, 0, 0]}>
          <boxGeometry args={[0.03, 0.88, 3.82]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            depthWrite={false}
          />
        </mesh>
        {/* Guardrail Kaca Bordes Atas */}
        <mesh position={[0.56, 2.88, 4.86]}>
          <boxGeometry args={[0.03, 0.92, 1.24]} />
          <meshStandardMaterial
            color="#dbeafe"
            transparent
            opacity={0.22}
            roughness={0.06}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 2. EMPAT GERBANG MASUK PENONTON (SPECTATOR VOMITORY ENTRANCE PORTALS)
 * Bukaan portal masuk nyata berlampu emerald + pintu kaca ganda terbuka + vestibul gelap di 4 sudut concourse (+4.20m).
 */
function SpectatorVomitoryPortals({ isCutawayOverview }: { isCutawayOverview: boolean }) {
  const gateLabels = useMemo(() => {
    if (typeof document === "undefined") return [];
    const specs = [
      { label: "GATE A · VIP BARAT", xSign: -1 as const, zSign: -1 as const },
      { label: "GATE B · TIMUR", xSign: 1 as const, zSign: -1 as const },
      { label: "GATE C · SELATAN", xSign: 1 as const, zSign: 1 as const },
      { label: "GATE D · UTARA", xSign: -1 as const, zSign: 1 as const },
    ];
    return specs.map((s) => ({
      ...s,
      tex: createSignTexture(s.label, {
        width: 640,
        height: 112,
        bg: "#09111f",
        fg: "#f8fafc",
        fontSize: 52,
        border: "#10b981",
      }),
    }));
  }, []);

  useEffect(() => {
    return () => {
      gateLabels.forEach((g) => g.tex.dispose());
    };
  }, [gateLabels]);

  if (isCutawayOverview) return null;

  return (
    <group>
      {gateLabels.map((g, idx) => {
        // Sudut menghadap ke tengah lapangan (0, 0)
        const px = g.xSign * 22.15;
        const pz = g.zSign * 31.85;
        const faceYaw = Math.atan2(-px, -pz);
        return (
          <group key={`vomp-${idx}`} position={[px, TOP_CONCOURSE_H, pz]} rotation={[0, faceYaw, 0]}>
            {/* Ruang Vestibule Tercekung Bercahaya Hangat (Memperlihatkan Lorong Masuk Penonton & Pintu Kaca Terbuka!) */}
            <mesh position={[0, 1.38, -0.78]}>
              <boxGeometry args={[3.4, 2.76, 0.14]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.75} />
            </mesh>
            <mesh position={[-1.65, 1.38, -0.38]}>
              <boxGeometry args={[0.14, 2.76, 0.85]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            <mesh position={[1.65, 1.38, -0.38]}>
              <boxGeometry args={[0.14, 2.76, 0.85]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.78} />
            </mesh>
            <mesh position={[0, 2.66, -0.38]}>
              <boxGeometry args={[3.4, 0.14, 0.85]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.04, -0.38]}>
              <boxGeometry args={[3.4, 0.08, 0.85]} />
              <meshStandardMaterial color="#475569" roughness={0.65} />
            </mesh>
            {/* Bingkai Baja Matte Charcoal Portal Masuk */}
            <mesh position={[-1.78, 1.44, 0]}>
              <boxGeometry args={[0.24, 2.88, 0.34]} />
              <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
            </mesh>
            <mesh position={[1.78, 1.44, 0]}>
              <boxGeometry args={[0.24, 2.88, 0.34]} />
              <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
            </mesh>
            <mesh position={[0, 2.82, 0.04]}>
              <boxGeometry args={[3.8, 0.34, 0.42]} />
              <meshStandardMaterial color="#1e242e" metalness={0.55} roughness={0.38} />
            </mesh>
            {/* Strip LED Emerald Lintel + Cahaya Vestibule Hangat */}
            <mesh position={[0, 2.63, 0.16]}>
              <boxGeometry args={[3.32, 0.05, 0.06]} />
              <meshBasicMaterial color="#10b981" />
            </mesh>
            <mesh position={[0, 2.55, -0.45]}>
              <boxGeometry args={[2.2, 0.04, 0.25]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
            {/* 2 Daun Pintu Kaca Tempered Terbuka 80° ke Dalam + Handle Stainless */}
            {[-1, 1].map((ds, di) => (
              <group key={`gdoor-${di}`} position={[ds * 1.56, 1.24, -0.14]} rotation={[0, ds * -0.95, 0]}>
                <mesh position={[-ds * 0.52, 0, 0]}>
                  <boxGeometry args={[1.02, 2.44, 0.04]} />
                  <meshStandardMaterial
                    color="#bae6fd"
                    transparent
                    opacity={0.28}
                    roughness={0.06}
                    metalness={0.25}
                    depthWrite={false}
                  />
                </mesh>
                <mesh position={[-ds * 0.52, -0.05, 0.04]}>
                  <boxGeometry args={[0.82, 0.045, 0.04]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
                </mesh>
              </group>
            ))}
            {/* Plakat Gate Menyala Bersih di Atas Portal */}
            <mesh position={[0, 3.28, 0.14]}>
              <planeGeometry args={[2.85, 0.52]} />
              <meshBasicMaterial map={g.tex} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * 3. MAIN SPECTATOR ENTRANCE LOBBY + CANOPY + 4 E-TICKET QR TURNSTILES (Fasad Selatan z = +34.85)
 * Memberikan pintu masuk pengunjung utama yang jelas terlihat di Cutaway Overview maupun eksterior selatan!
 */
function MainSpectatorEntranceSouth() {
  const entranceHeaderTex = useMemo(
    () =>
      typeof document !== "undefined"
        ? createBrushedHeaderTexture("MAIN ENTRANCE · GATE LOBBY")
        : null,
    [],
  );

  useEffect(() => () => entranceHeaderTex?.dispose(), [entranceHeaderTex]);

  return (
    <group position={[0, 0, OUTER_WALL_Z + 0.36]}>
      {/* Karpet / Plinth Lantai Masuk Granit Gelap Depan Lobby */}
      <mesh position={[0, 0.03, 1.35]} receiveShadow>
        <boxGeometry args={[10.4, 0.08, 3.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} />
      </mesh>
      {/* Ruang Vestibule Masuk Terbuka Berpenerangan Hangat */}
      <mesh position={[0, 1.72, -0.15]}>
        <boxGeometry args={[7.4, 3.35, 0.24]} />
        <meshStandardMaterial color="#0f172a" roughness={0.75} />
      </mesh>
      <mesh position={[0, 3.22, 0.18]}>
        <boxGeometry args={[6.8, 0.06, 0.18]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Kanopi Arsitektural Cantilever + 2 Tiang Penyangga Baja */}
      <mesh position={[0, 3.68, 1.35]} castShadow receiveShadow>
        <boxGeometry args={[10.2, 0.36, 2.95]} />
        <meshStandardMaterial color="#1e242e" metalness={0.52} roughness={0.34} />
      </mesh>
      <mesh position={[0, 3.48, 2.75]}>
        <boxGeometry args={[9.8, 0.05, 0.05]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>
      {[-4.75, 4.75].map((xp, i) => (
        <mesh key={`canp-${i}`} position={[xp, 1.82, 2.58]} castShadow>
          <boxGeometry args={[0.24, 3.64, 0.24]} />
          <meshStandardMaterial color="#334155" metalness={0.68} roughness={0.32} />
        </mesh>
      ))}
      {entranceHeaderTex && (
        <mesh position={[0, 3.68, 2.84]}>
          <planeGeometry args={[6.4, 0.32]} />
          <meshStandardMaterial map={entranceHeaderTex} metalness={0.52} roughness={0.28} />
        </mesh>
      )}

      {/* 4 Unit Gerbang E-Ticket QR Turnstiles (Terhubung Visual dengan Gate Verifier!) */}
      {[-3.0, -1.0, 1.0, 3.0].map((xt, i) => (
        <group key={`turn-${i}`} position={[xt, 0.08, 1.1]}>
          {/* Bodi Stainless Turnstile */}
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.26, 0.96, 1.28]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.78} roughness={0.26} />
          </mesh>
          {/* Kaca Pemindai QR Atas + Indikator LED Hijau */}
          <mesh position={[0, 0.99, 0.42]}>
            <boxGeometry args={[0.18, 0.025, 0.22]} />
            <meshBasicMaterial color="#10b981" />
          </mesh>
          {/* Flap Kaca Akses Terbuka */}
          {i < 3 && (
            <mesh position={[0.42, 0.56, 0.05]}>
              <boxGeometry args={[0.56, 0.52, 0.03]} />
              <meshStandardMaterial
                color="#38bdf8"
                transparent
                opacity={0.32}
                roughness={0.08}
                depthWrite={false}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/**
 * 4. 12 UNIT TONG SAMPAH DUAL-STREAM STADION MODERN DI RING CONCOURSE ATAS (+4.20m)
 */
function StadiumConcourseWasteBins() {
  const labelTex = useMemo(
    () => (typeof document !== "undefined" ? createWasteBinLabelTexture() : null),
    [],
  );

  useEffect(() => () => labelTex?.dispose(), [labelTex]);

  const placements: Array<{ pos: [number, number, number]; rotY: number }> = [
    // Concourse Timur (x = +23.0, menghadap ke barat -X, dekat kepala tangga z = ±6.6 & sudut!)
    { pos: [23.0, TOP_CONCOURSE_H, -8.2], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, 8.2], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, -19.6], rotY: -Math.PI / 2 },
    { pos: [23.0, TOP_CONCOURSE_H, 19.6], rotY: -Math.PI / 2 },
    // Concourse Barat (x = -23.0, menghadap ke timur +X, bebas kaki Tangga Broadcast z = +8.45!)
    { pos: [-23.0, TOP_CONCOURSE_H, -9.4], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, 9.6], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, -19.6], rotY: Math.PI / 2 },
    { pos: [-23.0, TOP_CONCOURSE_H, 19.6], rotY: Math.PI / 2 },
    // Concourse Selatan (dekat kepala tangga tengah)
    { pos: [-2.4, TOP_CONCOURSE_H, 33.4], rotY: Math.PI },
    { pos: [2.4, TOP_CONCOURSE_H, 33.4], rotY: Math.PI },
    // Concourse Utara (dekat kepala tangga samping U-1 & U-2)
    { pos: [-4.6, TOP_CONCOURSE_H, -33.4], rotY: 0 },
    { pos: [4.6, TOP_CONCOURSE_H, -33.4], rotY: 0 },
  ];

  return (
    <group>
      {placements.map((p, idx) => (
        <DualStreamWasteBin
          key={`wbin-${idx}`}
          position={p.pos}
          rotationY={p.rotY}
          labelTex={labelTex}
        />
      ))}
    </group>
  );
}

/**
 * Orkestrator Upgrade Arena Utama v7:
 * Commentator Booth (Barat +4.20m) + 4 Spectator Vomitory Portals + South Main Entrance Lobby + 12 Dual-Stream Waste Bins.
 */
export function ArenaMainUpgradesMesh({
  isCutawayOverview = false,
}: {
  isCutawayOverview?: boolean;
}) {
  return (
    <group>
      <BroadcastCommentatorBooth isCutawayOverview={isCutawayOverview} />
      <SpectatorVomitoryPortals isCutawayOverview={isCutawayOverview} />
      <MainSpectatorEntranceSouth />
      <StadiumConcourseWasteBins />
    </group>
  );
}
