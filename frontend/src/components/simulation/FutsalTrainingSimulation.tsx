"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { HumanRig3D, HumanRigHandle, applyHumanPose } from "./HumanRig3D";

interface FutsalTrainingSimulationProps {
  simulationActive?: boolean;
}

function TrainingCone({ position, color = "#f97316" }: { position: [number, number, number]; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <cylinderGeometry args={[0.14, 0.15, 0.03, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.14, 0]} castShadow>
        <coneGeometry args={[0.11, 0.25, 12]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
    </group>
  );
}

function FutsalBall3D({
  ballRef,
  shadowRef,
  accentColor = "#2563eb",
}: {
  ballRef: React.RefObject<THREE.Group | null>;
  shadowRef: React.RefObject<THREE.Mesh | null>;
  accentColor?: string;
}) {
  return (
    <group>
      <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 0]}>
        <circleGeometry args={[0.13, 12]} />
        <meshBasicMaterial color="#090d16" transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <group ref={ballRef} position={[0, 0.13, 0]}>
        <mesh castShadow>
          <icosahedronGeometry args={[0.11, 2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.32} />
        </mesh>
        <mesh rotation={[0.5, 0.4, 0.2]}>
          <torusGeometry args={[0.106, 0.014, 6, 16]} />
          <meshStandardMaterial color={accentColor} roughness={0.4} />
        </mesh>
        <mesh rotation={[-0.6, 1.2, 0.8]}>
          <torusGeometry args={[0.106, 0.014, 6, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.45} />
        </mesh>
      </group>
    </group>
  );
}

// Koordinat Drill Passing Segitiga Utara (Home BTS)
const BTS_TRIANGLE: Array<[number, number]> = [
  [0.0, -6.2],
  [5.0, -12.6],
  [-5.0, -12.6],
];

// Titik Slalom & Finishing Selatan (Away BSP)
const BSP_SLALOM_CONES: Array<[number, number]> = [
  [-2.6, 4.4],
  [-1.3, 6.8],
  [-2.6, 9.2],
  [-1.2, 11.4],
];

const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _tan = new THREE.Vector3();

/**
 * V18 Fase 3 — Simulasi Latihan Futsal Hidup di Lapangan (Sedang / Santai · 60 FPS):
 * - 4 Pemain Home BTS (Utara: Passing Segitiga + Kiper Shuffle)
 * - 4 Pemain Away BSP (Selatan: Slalom Dribbling -> Shooting -> Kiper Dive + Feeder)
 * - 1 Pelatih BTS (Technical Area Barat) + 2 Pemain Cadangan Duduk di Dugout Barat
 */
export function FutsalTrainingSimulation({
  simulationActive = true,
}: FutsalTrainingSimulationProps) {
  // Refs Home BTS (Utara)
  const btsPasserRefs = useRef<Array<HumanRigHandle | null>>([null, null, null]);
  const btsGkRef = useRef<HumanRigHandle | null>(null);
  const northBallRef = useRef<THREE.Group | null>(null);
  const northBallShadowRef = useRef<THREE.Mesh | null>(null);

  // Refs Away BSP (Selatan)
  const bspRunnerRefs = useRef<Array<HumanRigHandle | null>>([null, null]);
  const bspFeederRef = useRef<HumanRigHandle | null>(null);
  const bspGkRef = useRef<HumanRigHandle | null>(null);
  const southBallRef = useRef<THREE.Group | null>(null);
  const southBallShadowRef = useRef<THREE.Mesh | null>(null);

  // Refs Pelatih & Cadangan Dugout
  const coachRef = useRef<HumanRigHandle | null>(null);
  const subHomeRef = useRef<HumanRigHandle | null>(null);
  const subAwayRef = useRef<HumanRigHandle | null>(null);

  // Kurva siklus penuh 1 penendang BSP (slalom dribble -> shoot di z=13.2 -> jog balik lewat sayap timur -> antre)
  const bspLoopCurve = useMemo(() => {
    const pts = [
      new THREE.Vector3(-2.4, 0.02, 2.8), // Start antrean
      new THREE.Vector3(-3.3, 0.02, 4.5), // Lewat kiri cone 1
      new THREE.Vector3(-0.6, 0.02, 6.8), // Lewat kanan cone 2
      new THREE.Vector3(-3.3, 0.02, 9.2), // Lewat kiri cone 3
      new THREE.Vector3(-0.5, 0.02, 11.4), // Lewat kanan cone 4
      new THREE.Vector3(-0.4, 0.02, 13.0), // Titik tendang (u ~ 0.34)
      new THREE.Vector3(2.8, 0.02, 13.4), // Follow-through ke sayap timur
      new THREE.Vector3(5.6, 0.02, 10.2), // Jogging balik
      new THREE.Vector3(5.6, 0.02, 5.2),
      new THREE.Vector3(2.2, 0.02, 2.6),
    ];
    return new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.5);
  }, []);

  useFrame(({ clock }) => {
    if (!simulationActive) return;
    const t = clock.elapsedTime;

    // =========================================================================
    // 1. SETENGAH LAPANGAN UTARA: HOME BTS PASSING TRIANGLE + KIPER SHUFFLE
    // =========================================================================
    const passDur = 2.35; // 1 umpan per 2.35 detik (tempo santai & jelas terbaca)
    const totalCycle = passDur * 3;
    const localT = t % totalCycle;
    const legIdx = Math.floor(localT / passDur); // 0 -> 1 -> 2 -> 0
    const nextIdx = (legIdx + 1) % 3;
    const legU = (localT % passDur) / passDur; // 0..1

    const fromPt = BTS_TRIANGLE[legIdx];
    const toPt = BTS_TRIANGLE[nextIdx];

    // Bola diam sejenak di kaki pengumpan (0..0.22), lalu meluncur & berputar ke penerima (0.22..0.92)
    const travelU = THREE.MathUtils.clamp((legU - 0.22) / 0.7, 0, 1);
    const smoothBallU = travelU * (2 - travelU); // ease-out gesekan lantai vinyl
    const nBallX = THREE.MathUtils.lerp(fromPt[0], toPt[0], smoothBallU);
    const nBallZ = THREE.MathUtils.lerp(fromPt[1], toPt[1], smoothBallU);
    const nBallHop = Math.sin(travelU * Math.PI) * 0.24;

    if (northBallRef.current) {
      northBallRef.current.position.set(nBallX, 0.13 + nBallHop, nBallZ);
      if (travelU > 0 && travelU < 1) {
        northBallRef.current.rotation.x += 0.24;
        northBallRef.current.rotation.z -= 0.14;
      }
    }
    if (northBallShadowRef.current) {
      northBallShadowRef.current.position.set(nBallX, 0.028, nBallZ);
      const sc = 1 - nBallHop * 0.65;
      northBallShadowRef.current.scale.set(sc, sc, 1);
    }

    // Update 3 Pemain BTS (gerak step-in saat mengumpan + animasi kick + jogging ringan saat menunggu)
    for (let i = 0; i < 3; i++) {
      const rig = btsPasserRefs.current[i];
      if (!rig || !rig.root) continue;
      const base = BTS_TRIANGLE[i];
      const swayX = Math.sin(t * 1.4 + i * 2.1) * 0.32;
      const swayZ = Math.cos(t * 1.2 + i * 1.7) * 0.24;
      const px = base[0] + swayX;
      const pz = base[1] + swayZ;
      rig.root.position.set(px, 0.02, pz);

      // Menoleh selalu mengikuti arah bola (atau target umpan saat sedang menendang)
      const lookX = i === legIdx && legU < 0.35 ? toPt[0] : nBallX;
      const lookZ = i === legIdx && legU < 0.35 ? toPt[1] : nBallZ;
      rig.root.rotation.y = Math.atan2(lookX - px, lookZ - pz);

      if (i === legIdx && legU < 0.36) {
        applyHumanPose(rig, "kick", legU / 0.36, 1);
      } else {
        applyHumanPose(rig, "jog", t * 5.2 + i * 1.9, 0.42);
      }
    }

    // Kiper BTS (Utara, z = -18.7) mengikuti arah X bola dengan gerak siap-siaga
    if (btsGkRef.current && btsGkRef.current.root) {
      const gkX = THREE.MathUtils.clamp(nBallX * 0.24, -1.15, 1.15);
      btsGkRef.current.root.position.set(gkX, 0.02, -18.7);
      btsGkRef.current.root.rotation.y = Math.atan2(nBallX - gkX, nBallZ - -18.7);
      applyHumanPose(btsGkRef.current, "gk_ready", t * 4.2, 1);
    }

    // =========================================================================
    // 2. SETENGAH LAPANGAN SELATAN: AWAY BSP SLALOM DRIBBLING -> SHOOTING -> GK DIVE
    // =========================================================================
    const loopDur = 13.0; // 2 penendang bergantian (masing-masing jeda 6.5 detik!)
    const shootU = 0.35; // titik u di kurva saat penendang sampai di puncak busur penalti
    let activeShooterIdx = 0;
    let activeU = 0;

    for (let i = 0; i < 2; i++) {
      const rig = bspRunnerRefs.current[i];
      const u = ((t / loopDur) + i * 0.5) % 1;
      if (u < 0.5) {
        activeShooterIdx = i;
        activeU = u;
      }

      if (!rig || !rig.root) continue;
      bspLoopCurve.getPointAt(u, _vA);
      bspLoopCurve.getTangentAt(u, _tan);

      rig.root.position.copy(_vA);

      if (u >= shootU - 0.035 && u <= shootU + 0.035) {
        // Menghadap gawang Selatan (0, +20) & melakukan animasi tendangan
        rig.root.rotation.y = Math.atan2(0 - _vA.x, 19.8 - _vA.z);
        const kickPhase = (u - (shootU - 0.035)) / 0.07;
        applyHumanPose(rig, "kick", kickPhase, 1);
      } else {
        rig.root.rotation.y = Math.atan2(_tan.x, _tan.z);
        const isDribbling = u < shootU - 0.035;
        applyHumanPose(rig, "jog", t * (isDribbling ? 8.2 : 6.0) + i * 3.1, isDribbling ? 0.85 : 0.6);
      }
    }

    // Bola Selatan mengikuti penendang aktif -> melesat ke sudut gawang -> ditepis kiper -> kembali ke feeder
    const shotSide = activeShooterIdx === 0 ? 1 : -1; // bergantian pojok kanan/kiri gawang
    const shotTargetX = shotSide * 0.98;
    let sBallX = -2.4;
    let sBallY = 0.13;
    let sBallZ = 2.8;
    let gkDiveAmount = 0;

    if (activeU < shootU) {
      // Sedang digiring di depan kaki penendang aktif
      bspLoopCurve.getPointAt(activeU, _vA);
      bspLoopCurve.getTangentAt(activeU, _tan);
      const tapOffset = 0.48 + Math.abs(Math.sin(t * 7.5)) * 0.22;
      sBallX = _vA.x + _tan.x * tapOffset;
      sBallZ = _vA.z + _tan.z * tapOffset;
      sBallY = 0.13;
    } else if (activeU < shootU + 0.065) {
      // Bola meluncur cepat melengkung ke sudut gawang Selatan!
      const f = (activeU - shootU) / 0.065;
      bspLoopCurve.getPointAt(shootU, _vB);
      sBallX = THREE.MathUtils.lerp(_vB.x, shotTargetX, f);
      sBallZ = THREE.MathUtils.lerp(_vB.z + 0.35, 18.85, f);
      sBallY = 0.13 + Math.sin(f * Math.PI) * 0.72;
      gkDiveAmount = THREE.MathUtils.smoothstep(f, 0.25, 1.0);
    } else if (activeU < shootU + 0.11) {
      // Bola memantul keluar setelah ditepis kiper menuju feeder (x=2.4, z=5.8)
      const f = (activeU - (shootU + 0.065)) / 0.045;
      sBallX = THREE.MathUtils.lerp(shotTargetX, 2.4, f);
      sBallZ = THREE.MathUtils.lerp(18.85, 6.2, f);
      sBallY = 0.13 + Math.sin(f * Math.PI) * 0.95;
      gkDiveAmount = 1 - f;
    } else {
      // Feeder mengumpan bola mulus ke titik start slalom (-2.4, 2.8) untuk penendang berikutnya
      const f = THREE.MathUtils.clamp((activeU - (shootU + 0.11)) / 0.04, 0, 1);
      sBallX = THREE.MathUtils.lerp(2.4, -2.4, f);
      sBallZ = THREE.MathUtils.lerp(6.2, 2.8, f);
      sBallY = 0.13 + Math.sin(f * Math.PI) * 0.18;
    }

    if (southBallRef.current) {
      southBallRef.current.position.set(sBallX, sBallY, sBallZ);
      southBallRef.current.rotation.x += 0.22;
      southBallRef.current.rotation.z += 0.12;
    }
    if (southBallShadowRef.current) {
      southBallShadowRef.current.position.set(sBallX, 0.028, sBallZ);
      const sc = Math.max(0.45, 1 - (sBallY - 0.13) * 0.55);
      southBallShadowRef.current.scale.set(sc, sc, 1);
    }

    // Pemain Feeder BSP (x=2.6, z=6.0) mengamati bola & mengumpan balik ke titik start
    if (bspFeederRef.current && bspFeederRef.current.root) {
      bspFeederRef.current.root.position.set(2.6, 0.02, 6.0);
      bspFeederRef.current.root.rotation.y = Math.atan2(sBallX - 2.6, sBallZ - 6.0);
      if (activeU >= shootU + 0.105 && activeU <= shootU + 0.145) {
        applyHumanPose(bspFeederRef.current, "kick", (activeU - (shootU + 0.105)) / 0.04, 0.85);
      } else {
        applyHumanPose(bspFeederRef.current, "idle_stand", t * 1.6, 1);
      }
    }

    // Kiper BSP (Selatan, z = +18.85, menghadap -Z) tracking & diving menepis tembakan!
    if (bspGkRef.current && bspGkRef.current.root) {
      const baseTrackX = THREE.MathUtils.clamp(sBallX * 0.25, -0.85, 0.85);
      const gkX = THREE.MathUtils.lerp(baseTrackX, shotTargetX * 0.82, gkDiveAmount);
      bspGkRef.current.root.position.set(gkX, 0.02, 18.85);
      bspGkRef.current.root.rotation.y = Math.PI; // Menghadap Utara (-Z) ke lapangan

      if (gkDiveAmount > 0.06) {
        // Saat menghadap -Z, lokal +X kiper menunjuk ke world -X, sehingga shotSide > 0 (+X world) adalah dive KANAN kiper!
        applyHumanPose(
          bspGkRef.current,
          shotSide > 0 ? "gk_dive_right" : "gk_dive_left",
          0,
          gkDiveAmount,
        );
      } else {
        applyHumanPose(bspGkRef.current, "gk_ready", t * 4.5 + 1.1, 1);
      }
    }

    // =========================================================================
    // 3. PELATIH (TECHNICAL AREA BARAT) & 2 PEMAIN CADANGAN DUDUK DI DUGOUT
    // =========================================================================
    if (coachRef.current && coachRef.current.root) {
      const paceZ = 8.4 + Math.sin(t * 0.45) * 1.65;
      const paceVel = Math.cos(t * 0.45);
      coachRef.current.root.position.set(-11.55, 0.015, paceZ);
      coachRef.current.root.rotation.y = Math.PI / 2 - paceVel * 0.28;
      applyHumanPose(coachRef.current, "coach_observe", t * 2.6, Math.min(1, Math.abs(paceVel) + 0.15));
    }

    if (subHomeRef.current) {
      applyHumanPose(subHomeRef.current, "sit_talk", t * 1.3, 1);
    }
    if (subAwayRef.current) {
      applyHumanPose(subAwayRef.current, "sit_idle", t * 1.1 + 2.0, 1);
    }
  });

  if (!simulationActive) return null;

  return (
    <group>
      {/* ==================== TRAINING CONES (UTARA & SELATAN) ==================== */}
      {BTS_TRIANGLE.map(([cx, cz], ci) => (
        <TrainingCone key={`bcone-${ci}`} position={[cx, 0.02, cz]} color="#f97316" />
      ))}
      {BSP_SLALOM_CONES.map(([cx, cz], ci) => (
        <TrainingCone key={`scone-${ci}`} position={[cx, 0.02, cz]} color="#facc15" />
      ))}

      {/* ==================== 2 BOLA FUTSAL 3D BERGERAK ==================== */}
      <FutsalBall3D ballRef={northBallRef} shadowRef={northBallShadowRef} accentColor="#dc2626" />
      <FutsalBall3D ballRef={southBallRef} shadowRef={southBallShadowRef} accentColor="#2563eb" />

      {/* ==================== TIM HOME BTS (UTARA: 3 PASSER + 1 KIPER) ==================== */}
      {[0, 1, 2].map((idx) => (
        <HumanRig3D
          key={`bts-p-${idx}`}
          ref={(el) => {
            btsPasserRefs.current[idx] = el;
          }}
          position={[BTS_TRIANGLE[idx][0], 0.02, BTS_TRIANGLE[idx][1]]}
          skinColor={idx === 1 ? "#c68e66" : "#d9a984"}
          hairColor={idx === 2 ? "#2b2119" : "#18181b"}
          topColor="#dc2626"
          topAccentColor="#fef3c7"
          bottomColor="#111827"
          sockColor="#dc2626"
          shoeColor="#f8fafc"
        />
      ))}
      <HumanRig3D
        ref={btsGkRef}
        position={[0, 0.02, -18.7]}
        topColor="#84cc16"
        topAccentColor="#0f172a"
        bottomColor="#0f172a"
        sockColor="#84cc16"
        shoeColor="#f8fafc"
        shortSleeves={false}
        glovesColor="#ffffff"
      />

      {/* ==================== TIM AWAY BSP (SELATAN: 2 RUNNER + 1 FEEDER + 1 KIPER) ==================== */}
      {[0, 1].map((idx) => (
        <HumanRig3D
          key={`bsp-r-${idx}`}
          ref={(el) => {
            bspRunnerRefs.current[idx] = el;
          }}
          position={[-2.4, 0.02, 2.8]}
          skinColor={idx === 0 ? "#c68e66" : "#b87f58"}
          hairColor="#111827"
          topColor="#1d4ed8"
          topAccentColor="#eab308"
          bottomColor="#0f172a"
          sockColor="#1d4ed8"
          shoeColor="#38bdf8"
        />
      ))}
      <HumanRig3D
        ref={bspFeederRef}
        position={[2.6, 0.02, 6.0]}
        skinColor="#d9a984"
        topColor="#1d4ed8"
        topAccentColor="#f8fafc"
        bottomColor="#0f172a"
        sockColor="#1d4ed8"
        shoeColor="#f8fafc"
      />
      <HumanRig3D
        ref={bspGkRef}
        position={[0, 0.02, 18.85]}
        rotationY={Math.PI}
        topColor="#f97316"
        topAccentColor="#111827"
        bottomColor="#0f172a"
        sockColor="#f97316"
        shoeColor="#18181b"
        shortSleeves={false}
        glovesColor="#0f172a"
      />

      {/* ==================== PELATIH (TECHNICAL AREA) & 2 CADANGAN DUDUK DI DUGOUT ==================== */}
      <HumanRig3D
        ref={coachRef}
        position={[-11.55, 0.015, 8.4]}
        rotationY={Math.PI / 2}
        topColor="#1e293b"
        topAccentColor="#dc2626"
        bottomColor="#334155"
        shoeColor="#0f172a"
        shortSleeves={false}
        shorts={false}
        handProp="clipboard"
      />

      {/* Pemain Cadangan Duduk di Home Dugout BTS (x=-13.72, z=8.5 - 0.72 = 7.78) */}
      <HumanRig3D
        ref={subHomeRef}
        position={[-13.72, 0.06, 7.78]}
        rotationY={Math.PI / 2}
        topColor="#dc2626"
        topAccentColor="#fef3c7"
        bottomColor="#111827"
        sockColor="#dc2626"
        shoeColor="#f8fafc"
        showContactShadow={false}
      />

      {/* Pemain Cadangan Duduk di Away Dugout BSP (x=-13.72, z=-8.5 - 0.72 = -9.22) */}
      <HumanRig3D
        ref={subAwayRef}
        position={[-13.72, 0.06, -9.22]}
        rotationY={Math.PI / 2}
        skinColor="#b87f58"
        topColor="#1d4ed8"
        topAccentColor="#f8fafc"
        bottomColor="#0f172a"
        sockColor="#1d4ed8"
        shoeColor="#f8fafc"
        showContactShadow={false}
      />
    </group>
  );
}
