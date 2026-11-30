"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  createFoulBoardTexture,
  createGoalNetTexture,
  createGoalStripeTexture,
  createSponsorBoardTexture,
  createVinylCourtPbrSet,
} from "./ArenaTextures";

/**
 * Membangun geometri panel jaring samping trapesium miring agar menempel presisi
 * mengikuti rangka stanchion belakang gawang (atas 0.85m, bawah 1.18m).
 */
function buildSideNetGeometry(backDir: number): THREE.BufferGeometry {
  const topD = backDir * 0.85;
  const botD = backDir * 1.16;
  const h = 2.02;
  const y0 = 0.03;

  const positions = new Float32Array([
    0, y0, 0,
    0, y0, botD,
    0, h, topD,
    0, h, 0,
  ]);
  const uvs = new Float32Array([
    0, 0,
    0.42, 0,
    0.32, 0.72,
    0, 0.72,
  ]);
  const indices = [0, 1, 2, 0, 2, 3];

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Membangun 1 rangka stanchion baja melengkung belakang gawang futsal FIFA.
 */
function buildGoalStanchionGeometry(backDir: number): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 2.02, 0),
    new THREE.Vector3(0, 2.02, backDir * 0.58),
    new THREE.Vector3(0, 1.94, backDir * 0.84),
    new THREE.Vector3(0, 1.25, backDir * 0.99),
    new THREE.Vector3(0, 0.25, backDir * 1.15),
    new THREE.Vector3(0, 0.04, backDir * 1.16),
    new THREE.Vector3(0, 0.04, 0),
  ]);
  return new THREE.TubeGeometry(curve, 24, 0.024, 8, false);
}

function ProFutsalGoal({
  position,
  backDir,
  stripeTex,
  netTex,
}: {
  position: [number, number, number];
  backDir: -1 | 1;
  stripeTex: THREE.CanvasTexture | null;
  netTex: THREE.CanvasTexture | null;
}) {
  const stanchionGeom = useMemo(() => buildGoalStanchionGeometry(backDir), [backDir]);
  const sideNetGeom = useMemo(() => buildSideNetGeometry(backDir), [backDir]);

  useEffect(() => {
    return () => {
      stanchionGeom.dispose();
      sideNetGeom.dispose();
    };
  }, [stanchionGeom, sideNetGeom]);

  const rearSlopeLen = Math.hypot(2.0, 0.31);
  const rearSlopeAngle = Math.atan2(0.31, 2.0) * (backDir === -1 ? 1 : -1);

  return (
    <group position={position}>
      {/* Tiang Depan Merah-Putih (Profil 8cm FIFA 3m x 2m) */}
      <mesh position={[-1.54, 1.02, 0]} castShadow>
        <boxGeometry args={[0.082, 2.04, 0.082]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.28} metalness={0.18} />
      </mesh>
      <mesh position={[1.54, 1.02, 0]} castShadow>
        <boxGeometry args={[0.082, 2.04, 0.082]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.28} metalness={0.18} />
      </mesh>
      <mesh position={[0, 2.04, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <boxGeometry args={[0.082, 3.162, 0.082]} />
        <meshStandardMaterial map={stripeTex || undefined} roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Rangka Stanchion Baja Melengkung Kiri & Kanan */}
      <mesh geometry={stanchionGeom} position={[-1.52, 0, 0]}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.28} />
      </mesh>
      <mesh geometry={stanchionGeom} position={[1.52, 0, 0]}>
        <meshStandardMaterial color="#cbd5e1" metalness={0.68} roughness={0.28} />
      </mesh>

      {/* Batang Pemberat Bawah & Spreader Atas Belakang */}
      <mesh position={[0, 0.04, backDir * 1.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.026, 0.026, 3.06, 10]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.98, backDir * 0.82]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 3.06, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.32} />
      </mesh>

      {/* Jaring Nilon Heksagonal Transparan Realistis (Atap, Belakang Miring, & Kiri-Kanan) */}
      {netTex && (
        <group>
          {/* Atap Jaring */}
          <mesh position={[0, 2.01, backDir * 0.425]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.04, 0.85]} />
            <meshStandardMaterial
              map={netTex}
              transparent
              alphaTest={0.12}
              roughness={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Jaring Belakang Miring */}
          <mesh position={[0, 1.02, backDir * 1.005]} rotation={[rearSlopeAngle, 0, 0]}>
            <planeGeometry args={[3.04, rearSlopeLen]} />
            <meshStandardMaterial
              map={netTex}
              transparent
              alphaTest={0.12}
              roughness={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Jaring Samping Kiri & Kanan Trapesium */}
          <mesh geometry={sideNetGeom} position={[-1.515, 0, 0]}>
            <meshStandardMaterial
              map={netTex}
              transparent
              alphaTest={0.12}
              roughness={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={sideNetGeom} position={[1.515, 0, 0]}>
            <meshStandardMaterial
              map={netTex}
              transparent
              alphaTest={0.12}
              roughness={0.7}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Kanopi Melengkung Transparan Dugout + 7 Kursi Bucket Racing Sport (Menghadap ke Lapangan +X).
 */
function TeamDugoutShelter({
  position,
  accentColor,
  seatCenterColor,
}: {
  position: [number, number, number];
  accentColor: string;
  seatCenterColor: string;
}) {
  const { archRibGeom, glassShellGeom } = useMemo(() => {
    // Profil lengkung dugout dari belakang bawah (-0.68, 0) naik dan melengkung ke depan atas (+0.68, 2.15)
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.02, 0),
      new THREE.Vector3(-0.68, 1.38, 0),
      new THREE.Vector3(-0.46, 1.98, 0),
      new THREE.Vector3(0.12, 2.22, 0),
      new THREE.Vector3(0.68, 2.16, 0),
    ]);
    const archRibGeom = new THREE.TubeGeometry(ribCurve, 20, 0.028, 8, false);

    // Lembaran kaca polikarbonat melengkung mengikuti profil rib sepanjang 5.4m (sumbu Z)
    const pts = ribCurve.getPoints(16);
    const halfL = 2.72;
    const verts: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      verts.push(pts[i].x, pts[i].y, -halfL);
      verts.push(pts[i].x, pts[i].y, halfL);
      if (i < pts.length - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, c, b, b, c, d);
      }
    }
    const glassShellGeom = new THREE.BufferGeometry();
    glassShellGeom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    glassShellGeom.setIndex(indices);
    glassShellGeom.computeVertexNormals();
    return { archRibGeom, glassShellGeom };
  }, []);

  useEffect(() => {
    return () => {
      archRibGeom.dispose();
      glassShellGeom.dispose();
    };
  }, [archRibGeom, glassShellGeom]);

  const ribZs = [-2.72, -1.36, 0, 1.36, 2.72];
  const seatZs = [-2.16, -1.44, -0.72, 0, 0.72, 1.44, 2.16];

  return (
    <group position={position}>
      {/* Alas Karet & Rangka Bawah Baja Dugout */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[1.42, 0.06, 5.56]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} metalness={0.2} />
      </mesh>
      {/* Rel Penopang Kursi Memanjang */}
      <mesh position={[-0.08, 0.24, 0]}>
        <boxGeometry args={[0.14, 0.08, 5.1]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.3} />
      </mesh>
      {[-2.2, 0, 2.2].map((zLeg, i) => (
        <mesh key={i} position={[-0.08, 0.13, zLeg]}>
          <boxGeometry args={[0.42, 0.22, 0.08]} />
          <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.32} />
        </mesh>
      ))}

      {/* 5 Rib Rangka Lengkungan Dugout */}
      {ribZs.map((zPos, i) => (
        <mesh key={i} geometry={archRibGeom} position={[0, 0, zPos]}>
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
        </mesh>
      ))}

      {/* Batang Horizontal Atas & Bibir Depan Kanopi */}
      <mesh position={[0.68, 2.16, 0]}>
        <boxGeometry args={[0.055, 0.055, 5.48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[-0.68, 1.38, 0]}>
        <boxGeometry args={[0.055, 0.055, 5.48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Tiang Vertikal Depan Ujung Kiri & Kanan */}
      {[-2.72, 2.72].map((zEnd, i) => (
        <React.Fragment key={i}>
          <mesh position={[0.68, 1.09, zEnd]}>
            <boxGeometry args={[0.048, 2.16, 0.048]} />
            <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
          </mesh>
          {/* Kaca Samping Ujung Dugout */}
          <mesh position={[0, 1.06, zEnd]}>
            <planeGeometry args={[1.34, 2.08]} />
            <meshStandardMaterial
              color="#cbd5e1"
              transparent
              opacity={0.18}
              roughness={0.08}
              metalness={0.2}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </React.Fragment>
      ))}

      {/* Kanopi Kaca/Polikarbonat Bening Melengkung */}
      <mesh geometry={glassShellGeom}>
        <meshStandardMaterial
          color="#e2e8f0"
          transparent
          opacity={0.24}
          roughness={0.08}
          metalness={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 7 Kursi Bucket Sport Ergonomis (Two-Tone Bolster + Headrest) */}
      {seatZs.map((zs, idx) => (
        <group key={`dseat-${idx}`} position={[-0.02, 0.34, zs]}>
          {/* Alas Dudukan Berkontur */}
          <mesh position={[0.08, 0.05, 0]}>
            <boxGeometry args={[0.48, 0.09, 0.5]} />
            <meshStandardMaterial color={seatCenterColor} roughness={0.55} />
          </mesh>
          {/* Bolster Samping Dudukan */}
          <mesh position={[0.08, 0.09, -0.23]}>
            <boxGeometry args={[0.48, 0.1, 0.07]} />
            <meshStandardMaterial color={accentColor} roughness={0.48} />
          </mesh>
          <mesh position={[0.08, 0.09, 0.23]}>
            <boxGeometry args={[0.48, 0.1, 0.07]} />
            <meshStandardMaterial color={accentColor} roughness={0.48} />
          </mesh>
          {/* Sandaran Punggung Tinggi Miring */}
          <group position={[-0.14, 0.44, 0]} rotation={[0, 0, 0.15]}>
            <mesh>
              <boxGeometry args={[0.1, 0.72, 0.46]} />
              <meshStandardMaterial color={seatCenterColor} roughness={0.52} />
            </mesh>
            {/* Bolster Bahu Kiri & Kanan */}
            <mesh position={[0.04, 0.02, -0.22]}>
              <boxGeometry args={[0.13, 0.68, 0.08]} />
              <meshStandardMaterial color={accentColor} roughness={0.45} />
            </mesh>
            <mesh position={[0.04, 0.02, 0.22]}>
              <boxGeometry args={[0.13, 0.68, 0.08]} />
              <meshStandardMaterial color={accentColor} roughness={0.45} />
            </mesh>
            {/* Headrest Racing meruncing dengan lubang sabuk */}
            <mesh position={[-0.01, 0.48, 0]}>
              <boxGeometry args={[0.09, 0.26, 0.26]} />
              <meshStandardMaterial color={accentColor} roughness={0.42} />
            </mesh>
            <mesh position={[0.036, 0.44, 0]}>
              <boxGeometry args={[0.02, 0.07, 0.11]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Meja Wasit Ketiga & Timekeeper (2 Monitor + 2 Kursi Operator + Papan Foul Dinding).
 */
function OfficialTimekeeperDesk({
  deskX,
  pitWallX,
  foulTex,
}: {
  deskX: number;
  pitWallX: number;
  foulTex: THREE.CanvasTexture | null;
}) {
  return (
    <group>
      {/* V11-1: Digeser rapi ke z = -4.15 di samping Gate Pemain Barat (z = -2.35..+2.35) agar jalur walk-out tengah 100% bebas! */}
      <group position={[deskX, 0, -4.15]}>
        {/* Meja Konsol Slate Gelap */}
        <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 0.84, 1.92]} />
          <meshStandardMaterial color="#334155" roughness={0.52} metalness={0.22} />
        </mesh>
        {/* Top Table Lip Tipis */}
        <mesh position={[0.02, 0.85, 0]}>
          <boxGeometry args={[0.92, 0.05, 2.02]} />
          <meshStandardMaterial color="#1e293b" roughness={0.38} metalness={0.3} />
        </mesh>
        {/* 2 Monitor Widescreen Timekeeper & Broadcast */}
        {[-0.55, 0.55].map((zm, i) => (
          <group key={`mon-${i}`} position={[0.06, 1.06, zm]} rotation={[0, -0.14 * (i === 0 ? -1 : 1), 0]}>
            <mesh position={[0, -0.14, 0]}>
              <boxGeometry args={[0.05, 0.16, 0.08]} />
              <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.04, 0.34, 0.56]} />
              <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.3} />
            </mesh>
            {/* Layar Monitor Menghadap Petugas (-X) */}
            <mesh position={[-0.022, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.51, 0.29]} />
              <meshBasicMaterial color={i === 0 ? "#0ea5e9" : "#10b981"} />
            </mesh>
          </group>
        ))}

        {/* 2 Kursi Operator di Belakang Meja */}
        {[-0.62, 0.62].map((zc, i) => (
          <group key={`och-${i}`} position={[-0.62, 0, zc]}>
            <mesh position={[0, 0.45, 0]}>
              <boxGeometry args={[0.42, 0.06, 0.42]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            <mesh position={[-0.19, 0.68, 0]}>
              <boxGeometry args={[0.05, 0.42, 0.4]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            {[-0.16, 0.16].map((lx) =>
              [-0.16, 0.16].map((lz) => (
                <mesh key={`${lx}-${lz}`} position={[lx, 0.22, lz]}>
                  <cylinderGeometry args={[0.014, 0.014, 0.44, 6]} />
                  <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
                </mesh>
              )),
            )}
          </group>
        ))}
      </group>

      {/* Papan Digital Team Fouls & Shot Clock mengapit rapi di luar Gate Pemain Barat (z = ±3.85) */}
      {foulTex &&
        [-3.85, 3.85].map((zf, fi) => (
          <group key={`foulb-${fi}`} position={[-pitWallX + 0.06, 1.12, zf]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.22, 0.98, 0.08]} />
              <meshStandardMaterial color="#27272a" metalness={0.45} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0, 0.044]}>
              <planeGeometry args={[1.12, 0.88]} />
              <meshBasicMaterial map={foulTex} />
            </mesh>
          </group>
        ))}
    </group>
  );
}

export function ArenaCourtAndDugout({
  isDaylight,
  pitWallX,
  pitWallZ,
  simulationActive = true,
}: {
  isDaylight: boolean;
  pitWallX: number;
  pitWallZ: number;
  simulationActive?: boolean;
}) {
  const vinylCourt = useMemo(
    () => (typeof document !== "undefined" ? createVinylCourtPbrSet(isDaylight) : null),
    [isDaylight],
  );
  const stripeTex = useMemo(
    () => (typeof document !== "undefined" ? createGoalStripeTexture() : null),
    [],
  );
  const netTex = useMemo(
    () => (typeof document !== "undefined" ? createGoalNetTexture(10, 7) : null),
    [],
  );
  const sponsorTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const t = createSponsorBoardTexture();
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  }, []);
  const foulTex = useMemo(
    () => (typeof document !== "undefined" ? createFoulBoardTexture() : null),
    [],
  );

  useFrame((_, rawDelta) => {
    if (!simulationActive || !sponsorTex) return;
    sponsorTex.offset.x = (sponsorTex.offset.x + Math.min(rawDelta, 0.05) * 0.075) % 1;
  });

  useEffect(() => {
    return () => {
      vinylCourt?.dispose();
      stripeTex?.dispose();
      netTex?.dispose();
      sponsorTex?.dispose();
      foulTex?.dispose();
    };
  }, [vinylCourt, stripeTex, netTex, sponsorTex, foulTex]);

  // Posisi dugout otomatis menempel proporsional di depan dinding pit Barat
  const dugoutX = -pitWallX + 1.02;
  const deskX = -pitWallX + 1.55;
  const apronW = pitWallX * 2 + 0.4;
  const apronL = pitWallZ * 2 + 0.4;

  // Garis putus-putus Technical Area di depan kedua bench
  const techDashZs = [-11.0, -10.0, -9.0, -8.0, -7.0, -6.0, 6.0, 7.0, 8.0, 9.0, 10.0, 11.0];

  return (
    <group>
      {/* Lantai Run-Off Matte Charcoal-Slate Pro (Sama persis Concept Render 1!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[apronW, apronL]} />
        <meshStandardMaterial
          color={isDaylight ? "#3b4352" : "#222938"}
          roughness={0.58}
          metalness={0.08}
          envMapIntensity={1.1}
        />
      </mesh>

      {/* Lapangan Futsal Vinyl Pro FIFA (20m x 40m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[20, 40]} />
        <meshStandardMaterial
          color="#ffffff"
          map={vinylCourt?.map}
          roughnessMap={vinylCourt?.roughnessMap}
          roughness={0.28}
          metalness={0.14}
          envMapIntensity={1.75}
        />
      </mesh>

      {/* ==================== GARIS LAPANGAN FUTSAL RESMI FIFA ==================== */}
      {/* Lingkaran Tengah (r = 3.0m), Titik Tengah & Garis Tengah */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 0]}>
        <ringGeometry args={[2.91, 3.03, 64]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <circleGeometry args={[0.16, 24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 0]}>
        <planeGeometry args={[20, 0.12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* 4 Garis Tepi Perimeter Lapangan (20m x 40m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.94, 0.027, 0]}>
        <planeGeometry args={[0.12, 40]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.94, 0.027, 0]}>
        <planeGeometry args={[0.12, 40]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, -19.94]}>
        <planeGeometry args={[20, 0.12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 19.94]}>
        <planeGeometry args={[20, 0.12]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* AREA PENALTI FIFA DUAL QUARTER-CIRCLE 6m — UTARA (z = -19.94) */}
      <group>
        {/* Busur Seperempat Lingkaran Tiang Kiri (-1.58) & Tiang Kanan (+1.58) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.58, 0.027, -19.94]}>
          <ringGeometry args={[5.9, 6.02, 36, 1, Math.PI, Math.PI / 2]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.58, 0.027, -19.94]}>
          <ringGeometry args={[5.9, 6.02, 36, 1, Math.PI * 1.5, Math.PI / 2]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
        {/* Garis Datar Penghubung 3.16m di Puncak 6m */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, -13.98]}>
          <planeGeometry args={[3.22, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Titik Penalti 6m & Double Penalty 10m + Garis Bantu 5m */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, -13.98]}>
          <circleGeometry args={[0.14, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, -10.0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {[-1.65, 1.65].map((tx, i) => (
          <mesh key={`n-tick-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.028, -10.0]}>
            <planeGeometry args={[0.38, 0.08]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
        {/* Garis Bantu Luar 5m Sudut Utara */}
        {[-10.42, 10.42].map((cx, i) => (
          <mesh key={`nc-out-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.028, -15.0]}>
            <planeGeometry args={[0.42, 0.09]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>

      {/* AREA PENALTI FIFA DUAL QUARTER-CIRCLE 6m — SELATAN (z = +19.94) */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.58, 0.027, 19.94]}>
          <ringGeometry args={[5.9, 6.02, 36, 1, Math.PI / 2, Math.PI / 2]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.58, 0.027, 19.94]}>
          <ringGeometry args={[5.9, 6.02, 36, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.027, 13.98]}>
          <planeGeometry args={[3.22, 0.12]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, 13.98]}>
          <circleGeometry args={[0.14, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.029, 10.0]}>
          <circleGeometry args={[0.13, 20]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {[-1.65, 1.65].map((tx, i) => (
          <mesh key={`s-tick-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[tx, 0.028, 10.0]}>
            <planeGeometry args={[0.38, 0.08]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
        {[-10.42, 10.42].map((cx, i) => (
          <mesh key={`sc-out-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.028, 15.0]}>
            <planeGeometry args={[0.42, 0.09]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        ))}
      </group>

      {/* 4 Busur Sudut (Corner Arcs FIFA) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.94, 0.028, -19.94]}>
        <ringGeometry args={[0.32, 0.42, 16, 1, Math.PI * 1.5, Math.PI / 2]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.94, 0.028, -19.94]}>
        <ringGeometry args={[0.32, 0.42, 16, 1, Math.PI, Math.PI / 2]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9.94, 0.028, 19.94]}>
        <ringGeometry args={[0.32, 0.42, 16, 1, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.94, 0.028, 19.94]}>
        <ringGeometry args={[0.32, 0.42, 16, 1, Math.PI / 2, Math.PI / 2]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>

      {/* 4 Marka Zona Pergantian Pemain 5m (Substitution Zone Ticks) di Sisi Barat */}
      {[-10.0, -5.0, 5.0, 10.0].map((zSub, i) => (
        <mesh key={`sub-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-9.94, 0.029, zSub]}>
          <planeGeometry args={[0.84, 0.1]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      ))}

      {/* Garis Putus-Putus Technical Area di Depan Kedua Bench */}
      {techDashZs.map((zd, i) => (
        <mesh key={`td-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-11.15, 0.018, zd]}>
          <planeGeometry args={[0.09, 0.56]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      ))}
      {[-11.55, -5.45, 5.45, 11.55].map((zb, i) => (
        <mesh key={`tcap-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[-11.78, 0.018, zb]}>
          <planeGeometry args={[1.3, 0.09]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      ))}

      {/* 2 Gawang Futsal Pro Berjaring Nilon Realistis */}
      <ProFutsalGoal position={[0, 0, -20.0]} backDir={-1} stripeTex={stripeTex} netTex={netTex} />
      <ProFutsalGoal position={[0, 0, 20.0]} backDir={1} stripeTex={stripeTex} netTex={netTex} />

      {/* 2 Team Dugout Shelters (Away BSP z=-8.5 & Home BTS z=+8.5 sinkron 1:1 dengan Suite Barat!) + Official Timekeeper Desk */}
      <TeamDugoutShelter
        position={[dugoutX, 0, -8.5]}
        accentColor="#1d4ed8"
        seatCenterColor="#cbd5e1"
      />
      <TeamDugoutShelter
        position={[dugoutX, 0, 8.5]}
        accentColor="#991b1b"
        seatCenterColor="#e2e8f0"
      />
      <OfficialTimekeeperDesk deskX={deskX} pitWallX={pitWallX} foulTex={foulTex} />

      {/* Papan Sponsor LED Perimeter Sisi Timur (Di depan dinding pit Timur) */}
      {sponsorTex && (
        <>
          {[-10.2, 10.2].map((zOff, idx) => (
            <group key={`sp-e-${idx}`} position={[pitWallX - 0.55, 0.44, zOff]} rotation={[0, -Math.PI / 2, 0]}>
              <mesh>
                <boxGeometry args={[16.2, 0.84, 0.14]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.48} />
              </mesh>
              <mesh position={[0, 0, 0.08]}>
                <planeGeometry args={[16.0, 0.78]} />
                <meshStandardMaterial
                  map={sponsorTex}
                  emissive="#ffffff"
                  emissiveMap={sponsorTex}
                  emissiveIntensity={isDaylight ? 0.16 : 0.42}
                  roughness={0.28}
                />
              </mesh>
            </group>
          ))}
        </>
      )}
    </group>
  );
}
