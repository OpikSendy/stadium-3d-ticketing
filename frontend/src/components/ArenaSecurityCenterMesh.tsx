"use client";

import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  createEvacMapTexture,
  createServerRackTexture,
  createShiftRosterTexture,
  createWovenRugTexture,
} from "./ArenaTextures";
import {
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
  PottedMonsteraPlant,
  SwivelOperatorChair,
  getCurvedConsoleArcGeometry,
} from "./OrganicFurnitureGeometry";
import { ArchitecturalDoor3D } from "./shared/ArchitecturalDoors";
import {
  CCTV_FEED_SPECS,
  CctvCameraId,
  getCctvLiveTexture,
  triggerCctvMonitorSelect,
} from "./shared/StadiumCctvNetwork";

function createCctvHudOverlayTexture(camId: string, title: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 288;
  const g = c.getContext("2d");
  if (g) {
    g.clearRect(0, 0, 512, 288);
    // Bar atas semi-transparan
    g.fillStyle = "rgba(9, 13, 22, 0.56)";
    g.fillRect(0, 0, 512, 42);
    // Titik merah REC + kode kamera
    g.fillStyle = "#ef4444";
    g.beginPath();
    g.arc(22, 21, 7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f8fafc";
    g.font = "bold 18px monospace";
    g.fillText(`${camId} · ${title}`, 38, 27);
    g.fillStyle = "#34d399";
    g.font = "bold 15px monospace";
    g.fillText("LIVE", 454, 26);

    // Bracket sudut viewfinder
    g.strokeStyle = "rgba(52, 211, 153, 0.72)";
    g.lineWidth = 3;
    const m = 12;
    const l = 22;
    g.beginPath();
    g.moveTo(m, 52 + l);
    g.lineTo(m, 52);
    g.lineTo(m + l, 52);
    g.moveTo(512 - m - l, 52);
    g.lineTo(512 - m, 52);
    g.lineTo(512 - m, 52 + l);
    g.moveTo(m, 288 - m - l);
    g.lineTo(m, 288 - m);
    g.lineTo(m + l, 288 - m);
    g.moveTo(512 - m - l, 288 - m);
    g.lineTo(512 - m, 288 - m);
    g.lineTo(512 - m, 288 - m - l);
    g.stroke();

    // Hint klik halus di bawah
    g.fillStyle = "rgba(15, 23, 42, 0.55)";
    g.fillRect(354, 254, 146, 22);
    g.fillStyle = "#e2e8f0";
    g.font = "bold 12px sans-serif";
    g.fillText("KLIK PANTAU POV", 365, 269);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * V12 Stage 2A — Relocated Security, Referee & CCTV Command Center + 24H Staff Break Lounge
 * Sayap Barat-Utara Steril (NW Wing: x = -51.5 .. -42.5m, z = -30.5 .. -23.8m, elevasi +0.85m).
 * Terhubung via Pintu RFID Kaca Timur (x = -42.5m, z = -25.9 .. -23.9m) ke Selasar Servis Mix Zone.
 */
export function ArenaSecurityCenterMesh({
  slateTex,
  isCutawayOverview,
  lightsActive,
}: {
  slateTex: THREE.CanvasTexture | null;
  isCutawayOverview: boolean;
  lightsActive: boolean;
}) {
  const [hoveredCam, setHoveredCam] = useState<CctvCameraId | null>(null);

  const camFeeds = useMemo(() => {
    if (typeof document === "undefined") return [];
    return CCTV_FEED_SPECS.map((s) => ({
      ...s,
      liveTex: getCctvLiveTexture(s.id),
      overlayTex: createCctvHudOverlayTexture(s.id, s.title),
    }));
  }, []);

  const rackTex = useMemo(
    () => (typeof document !== "undefined" ? createServerRackTexture() : null),
    [],
  );
  const shiftTex = useMemo(
    () => (typeof document !== "undefined" ? createShiftRosterTexture() : null),
    [],
  );
  const evacTex = useMemo(
    () => (typeof document !== "undefined" ? createEvacMapTexture() : null),
    [],
  );
  const rugTex = useMemo(
    () => (typeof document !== "undefined" ? createWovenRugTexture("slate") : null),
    [],
  );

  const consoleBase = useMemo(
    () => getCurvedConsoleArcGeometry(3.05, 3.72, Math.PI * 0.27, Math.PI * 0.73, 0.72),
    [],
  );
  const consoleTop = useMemo(
    () => getCurvedConsoleArcGeometry(2.86, 3.84, Math.PI * 0.26, Math.PI * 0.74, 0.06),
    [],
  );
  const consoleRiser = useMemo(
    () => getCurvedConsoleArcGeometry(3.54, 3.86, Math.PI * 0.27, Math.PI * 0.73, 0.22),
    [],
  );

  useEffect(() => {
    return () => {
      camFeeds.forEach((c) => c.overlayTex.dispose());
      rackTex?.dispose();
      shiftTex?.dispose();
      evacTex?.dispose();
      rugTex?.dispose();
    };
  }, [camFeeds, rackTex, shiftTex, evacTex, rugTex]);

  const opAngles = [Math.PI * 0.34, Math.PI * 0.45, Math.PI * 0.55, Math.PI * 0.66];

  // Center world: x = -47.0 (-51.5..-42.5, width 9.0m), z = -27.15 (-30.5..-23.8, depth 6.7m)
  return (
    <group position={[-47.0, 0, -27.15]}>
      {/* Lantai Slate Gelap Antistatik Command Center */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]} receiveShadow>
        <planeGeometry args={[9.0, 6.7]} />
        <meshStandardMaterial map={slateTex || undefined} color="#2c3542" roughness={0.48} metalness={0.12} />
      </mesh>

      {/* Plafon Slate + Recessed Architectural Warm-Neutral Strips (Terbuka saat Cutaway!) */}
      {!isCutawayOverview && (
        <group>
          <mesh position={[0, 3.6, 0]}>
            <boxGeometry args={[9.15, 0.14, 6.85]} />
            <meshStandardMaterial color="#252c38" roughness={0.82} />
          </mesh>
          {[-1.7, 0.4, 2.2].map((zs, i) => (
            <mesh key={`scl-${i}`} position={[0, 3.51, zs]}>
              <boxGeometry args={[7.4, 0.04, 0.12]} />
              <meshBasicMaterial color="#fef3c7" />
            </mesh>
          ))}
        </group>
      )}
      <mesh position={[0.4, 3.4, -3.22]}>
        <boxGeometry args={[7.6, 0.04, 0.05]} />
        <meshBasicMaterial color="#fef3c7" />
      </mesh>

      {/* Dinding Perimeter Ruang Security NW (Travertine Luar / Slate Dalam) */}
      {/* Dinding Utara (z = -3.35 -> world -30.5) */}
      <mesh position={[0, 1.82, -3.35]} castShadow receiveShadow>
        <boxGeometry args={[9.25, 3.64, 0.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#343f4f" roughness={0.72} />
      </mesh>
      {/* Dinding Barat (x = -4.5 -> world -51.5) */}
      <mesh position={[-4.5, 1.82, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.22, 3.64, 6.9]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.78} />
      </mesh>
      {/* Dinding Selatan (z = +3.35 -> world -23.8) */}
      <mesh position={[0, 1.82, 3.35]} receiveShadow>
        <boxGeometry args={[9.25, 3.64, 0.2]} />
        <meshStandardMaterial map={slateTex || undefined} color="#343f4f" roughness={0.72} />
      </mesh>
      {/* Dinding Timur (x = +4.5 -> world -42.5) dengan Bukaan Pintu Kaca RFID ke Selasar Servis (z_l = +1.25..+3.25) */}
      <mesh position={[4.5, 1.82, -1.05]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 3.64, 4.6]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.78} />
      </mesh>
      <mesh position={[4.5, 3.16, 2.25]}>
        <boxGeometry args={[0.2, 0.96, 2.0]} />
        <meshStandardMaterial color="#dad5cd" roughness={0.78} />
      </mesh>
      {/* V15: Pintu Ganda Baja RFID Command Center (0% celah + RFID Reader Merah->Hijau) */}
      <ArchitecturalDoor3D
        position={[4.5, 0.016, 2.25]}
        rotY={Math.PI / 2}
        width={1.96}
        height={2.68}
        variant="security_rfid_steel"
        isDouble={true}
        frameDepth={0.24}
        triggerDistance={3.6}
      />

      {/* Aksen Slat Kayu Oak Hangat di Dinding Barat Break Zone */}
      {[-2.8, -2.4, -2.0, -1.6, -1.2, -0.8, -0.4, 0.0, 0.4, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8].map(
        (zs, i) => (
          <mesh key={`sslat-${i}`} position={[-4.36, 1.66, zs]}>
            <boxGeometry args={[0.05, 3.3, 0.12]} />
            <meshStandardMaterial color="#a67b51" roughness={0.58} />
          </mesh>
        ),
      )}

      {/* ==================== ZONA A: 6-SCREEN CCTV VIDEO WALL + 2-TIER CURVED CONSOLE + 3 SERVER RACKS ==================== */}
      <mesh position={[0.65, 2.08, -3.21]}>
        <boxGeometry args={[6.15, 2.42, 0.12]} />
        <meshStandardMaterial color="#090d16" roughness={0.4} metalness={0.5} />
      </mesh>
      {camFeeds.map((cam, ci) => {
        const angle = -cam.col * 0.08;
        const x = 0.65 + cam.col * 1.94;
        const z = -3.09 + Math.abs(cam.col) * 0.1;
        const y = cam.row === 1 ? 2.62 : 1.52;
        const isHov = hoveredCam === cam.id;
        return (
          <group
            key={`cam-${ci}`}
            position={[x, y, z]}
            rotation={[0, angle, 0]}
            onClick={(e) => {
              e.stopPropagation();
              triggerCctvMonitorSelect(cam.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredCam(cam.id);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              setHoveredCam((cur) => (cur === cam.id ? null : cur));
              document.body.style.cursor = "auto";
            }}
          >
            <mesh>
              <boxGeometry args={[1.84, 1.02, 0.06]} />
              <meshStandardMaterial
                color={isHov ? "#10b981" : "#0f172a"}
                emissive={isHov ? "#059669" : "#000000"}
                emissiveIntensity={isHov ? 0.5 : 0}
                metalness={0.6}
                roughness={0.3}
              />
            </mesh>
            {/* Live 3D RenderTarget Feed */}
            {cam.liveTex && (
              <mesh position={[0, 0, 0.034]}>
                <planeGeometry args={[1.76, 0.94]} />
                <meshBasicMaterial map={cam.liveTex} />
              </mesh>
            )}
            {/* Overlay HUD NVR Transparan */}
            <mesh position={[0, 0, 0.039]}>
              <planeGeometry args={[1.76, 0.94]} />
              <meshBasicMaterial map={cam.overlayTex} transparent depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* 2-Tier Curved Operator Console Desk (Walnut + Matte Charcoal) */}
      <group position={[0.65, 0, 2.05]}>
        <mesh geometry={consoleBase} position={[0, 0.02, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1e2532" roughness={0.55} metalness={0.22} />
        </mesh>
        <mesh geometry={consoleTop} position={[0, 0.74, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#5c4230" roughness={0.38} />
        </mesh>
        <mesh geometry={consoleRiser} position={[0, 0.8, 0]}>
          <meshStandardMaterial color="#111827" roughness={0.45} />
        </mesh>
      </group>

      {/* 4 Operator Workstations & 4 Kursi Swivel Mesh */}
      {opAngles.map((ang, idx) => {
        const wx = 0.65 + Math.cos(ang) * 3.34;
        const wz = 2.05 - Math.sin(ang) * 3.34;
        const cx = 0.65 + Math.cos(ang) * 2.54;
        const cz = 2.05 - Math.sin(ang) * 2.54;
        const rotY = ang - Math.PI / 2;
        return (
          <React.Fragment key={`opws-${idx}`}>
            <group position={[wx, 0.8, wz]} rotation={[0, rotY, 0]}>
              {[-0.24, 0.24].map((mx, mi) => (
                <group key={`dm-${mi}`} position={[mx, 0.26, -0.18]} rotation={[0, mi === 0 ? 0.14 : -0.14, 0]}>
                  <mesh>
                    <boxGeometry args={[0.42, 0.25, 0.024]} />
                    <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
                  </mesh>
                  {camFeeds.length > 0 && (() => {
                    const feed = camFeeds[(idx + mi * 3) % camFeeds.length];
                    return (
                      <mesh
                        position={[0, 0, 0.015]}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerCctvMonitorSelect(feed.id);
                        }}
                      >
                        <planeGeometry args={[0.38, 0.21]} />
                        <meshBasicMaterial map={feed.liveTex || feed.overlayTex} />
                      </mesh>
                    );
                  })()}
                  <mesh position={[0, -0.15, -0.02]}>
                    <boxGeometry args={[0.042, 0.18, 0.04]} />
                    <meshStandardMaterial color="#334155" metalness={0.7} />
                  </mesh>
                </group>
              ))}
              <mesh position={[-0.08, 0.02, 0.1]}>
                <boxGeometry args={[0.34, 0.02, 0.12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              </mesh>
              <mesh position={[0.23, 0.03, 0.1]}>
                <boxGeometry args={[0.13, 0.04, 0.13]} />
                <meshStandardMaterial color="#1e293b" roughness={0.35} />
              </mesh>
              <mesh position={[0.23, 0.09, 0.1]}>
                <cylinderGeometry args={[0.014, 0.02, 0.1, 8]} />
                <meshStandardMaterial color="#0f172a" metalness={0.6} />
              </mesh>
            </group>
            <SwivelOperatorChair position={[cx, 0, cz]} rotationY={rotY} accentColor="#1f2937" />
          </React.Fragment>
        );
      })}

      {/* 3 Lemari Server Rack 42U + Peta Evakuasi + APAR Merah 3D (Dinding Barat x_l = -3.95) */}
      {[-2.65, -1.62, -0.58].map((zr, ri) => (
        <group key={`srk-${ri}`} position={[-3.9, 1.15, zr]}>
          <mesh castShadow>
            <boxGeometry args={[0.84, 2.3, 0.86]} />
            <meshStandardMaterial color="#0f172a" metalness={0.55} roughness={0.35} />
          </mesh>
          {rackTex && (
            <mesh position={[0.43, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.76, 2.12]} />
              <meshBasicMaterial map={rackTex} />
            </mesh>
          )}
        </group>
      ))}
      {evacTex && (
        <group position={[-4.315, 1.78, 0.68]} rotation={[0, Math.PI / 2, 0]}>
          {/* Bingkai papan menempel rapi di depan kisi kayu (ujung slat di x = -4.335) */}
          <mesh castShadow>
            <boxGeometry args={[1.64, 1.24, 0.036]} />
            <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[1.55, 1.16]} />
            <meshBasicMaterial map={evacTex} polygonOffset polygonOffsetFactor={-2} />
          </mesh>
        </group>
      )}
      <group position={[-4.02, 0, 1.65]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.52, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.59, 0]}>
          <cylinderGeometry args={[0.03, 0.085, 0.1, 14]} />
          <meshStandardMaterial color="#dc2626" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[0.05, 0.08, 0.14]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>

      {/* ==================== ZONA B (BARAT-SELATAN): 24H STAFF BREAK LOUNGE, PANTRY & LOCKERS ==================== */}
      <mesh position={[-2.55, 0.028, 1.92]} receiveShadow>
        <boxGeometry args={[2.75, 0.02, 2.25]} />
        <meshStandardMaterial map={rugTex || undefined} color="#3a4351" roughness={0.92} />
      </mesh>
      <OrganicIkeaSofa2Seater
        position={[-2.65, 0.028, 2.65]}
        rotationY={Math.PI}
        fabricColor="#d5ccc0"
        pillowColors={["#475569", "#6b7f72"]}
      />
      <OvalWalnutCoffeeTable position={[-2.45, 0.028, 1.52]} rotationY={0} rx={0.72} rz={0.4} />
      <PottedMonsteraPlant position={[-3.95, 0.028, 2.75]} />

      {/* Staff Pantry Counter di Dinding Selatan (x_l = -0.25, z_l = +2.85) */}
      <group position={[-0.25, 0, 2.85]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.92, 0.64]} />
          <meshStandardMaterial color="#272f3d" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[1.7, 0.06, 0.68]} />
          <meshStandardMaterial color="#dcd8d0" roughness={0.32} />
        </mesh>
        <mesh position={[-0.4, 1.15, -0.04]} castShadow>
          <boxGeometry args={[0.36, 0.36, 0.32]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.02, 1.08, -0.04]}>
          <cylinderGeometry args={[0.075, 0.095, 0.22, 12]} />
          <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.25} />
        </mesh>
        <mesh position={[0.42, 1.19, -0.04]}>
          <boxGeometry args={[0.34, 0.44, 0.34]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
        </mesh>
        <mesh position={[0.42, 1.58, -0.04]}>
          <cylinderGeometry args={[0.13, 0.13, 0.36, 14]} />
          <meshStandardMaterial color="#93c5fd" transparent opacity={0.55} roughness={0.1} />
        </mesh>
      </group>

      {/* Papan Jadwal Shift 24 Jam (Nama Staf Indonesia Autentik) di Atas Pantry */}
      {shiftTex && (
        <mesh position={[-0.25, 2.02, 3.22]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.55, 1.04]} />
          <meshBasicMaterial map={shiftTex} />
        </mesh>
      )}

      {/* Kulkas Minuman & Snack + 2 Loker Sekuriti */}
      <IlluminatedGlassFridge position={[1.1, 0, 2.88]} rotationY={Math.PI} height={1.84} />
      {[1.85, 2.45].map((xl, li) => (
        <group key={`seclkr-${li}`} position={[xl, 1.05, 2.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.54, 2.1, 0.52]} />
            <meshStandardMaterial color="#1f2937" metalness={0.45} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.85, -0.27]}>
            <boxGeometry args={[0.42, 0.04, 0.02]} />
            <meshBasicMaterial color={li === 0 ? "#10b981" : "#f59e0b"} />
          </mesh>
          <mesh position={[-0.18, 0.08, -0.28]}>
            <boxGeometry args={[0.03, 0.18, 0.04]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} />
          </mesh>
        </group>
      ))}

      {lightsActive && (
        <>
          <pointLight position={[0.5, 3.05, -0.6]} intensity={32} distance={16} color="#fff7ed" />
          <pointLight position={[-2.6, 2.95, 1.4]} intensity={26} distance={14} color="#fef3c7" />
        </>
      )}
    </group>
  );
}
