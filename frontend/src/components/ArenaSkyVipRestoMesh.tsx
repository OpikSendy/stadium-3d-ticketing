"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  createLiveBroadcastTvTexture,
  createSignTexture,
  createWoodPlankTexture,
} from "./ArenaTextures";
import {
  CognacCurvedArmchair,
  IlluminatedGlassFridge,
  OrganicIkeaSofa2Seater,
  OvalWalnutCoffeeTable,
} from "./OrganicFurnitureGeometry";

const TOP_CONCOURSE_H = 4.2;
const SKY_VIP_Y = 6.55; // Sejajar proporsional dengan Commentator Skybox Barat (+6.55m), 2.35m bebas di atas Concourse Timur!

/**
 * V11-3: ELEVATED AC SKY-LOUNGE VIP BAR & RESTO + CANTILEVERED VIEWING BALCONY (TRIBUN TIMUR +6.55m)
 * - Bentang z = -12.8 .. +12.8m (25.6m tepat di garis tengah lapangan menghadap Bench & Gate Pemain Barat!)
 * - Ruang Dalam Full-AC (x = +21.10 .. +24.12m):
 *   - Plafon kisi kayu oak + 5 Linear Slot AC Diffusers + 2 Wall AC Thermostat Displays ("20°C COOL")
 *   - Lantai Travertine Stone hangat + Dinding Kaca Akustik Tinggi Penuh + Pintu Kaca Geser ke Balkon
 *   - Long Marble & Walnut Bar Counter + Rak Botol Backlit + Mesin Espresso + Grinder + 2 Kulkas Kaca + 4 Barstools
 *   - 4 Meja Makan Fine-Dining (piring porselen, gelas kristal, 16 kursi makan empuk, lampu gantung PH hangat)
 *   - Sudut Lounge Sofa Organik + TV 55" Live Match
 * - Balkon Nonton Terbuka Kantilever (x = +19.55 .. +21.10m):
 *   - Fascia putih arsitektural + dek kayu oak + pagar kaca frameless + meja minum kayu walnut + 8 kursi high-stool!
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
    for (let lx = 0.05; lx <= 2.95; lx += 0.14) {
      arr.push(Number(lx.toFixed(2)));
    }
    return arr;
  }, []);

  const balconyStoolZs = [-9.6, -7.2, -4.8, -2.4, 2.4, 4.8, 7.2, 9.6];
  const diningTableZs = [-5.8, -2.0, 1.8, 5.6];
  const stairSteps = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <group>
      {/* ==================== UTAMA: SKY-LOUNGE VIP BAR & RESTO DI ATAS TRIBUN TIMUR (+6.55m) ==================== */}
      <group position={[21.1, SKY_VIP_Y, 0]}>
        {/* 1. PLAT STRUKTUR LANTAI TRAVERTINE INDOOR (x_local: 0..+3.02 -> world +21.10..+24.12, panjang 25.6m) */}
        <mesh position={[1.51, -0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.04, 0.28, 25.6]} />
          <meshStandardMaterial color="#e8e2d7" roughness={0.34} metalness={0.05} />
        </mesh>
        {/* Karpet Permukaan Lantai Batu Travertine Terang */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.51, 0.008, 0]} receiveShadow>
          <planeGeometry args={[2.98, 25.4]} />
          <meshStandardMaterial color="#ece6db" roughness={0.28} metalness={0.06} />
        </mesh>

        {/* 6 Baja Cantilever Brackets Menopang Sky-Lounge ke Kolom Dinding Timur (Concourse +4.20m tetap lega!) */}
        {[-11.0, -6.6, -2.2, 2.2, 6.6, 11.0].map((zb, bi) => (
          <group key={`sbrk-${bi}`} position={[2.75, -0.28, zb]}>
            <mesh position={[-1.2, -0.08, 0]}>
              <boxGeometry args={[2.6, 0.18, 0.2]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.35} />
            </mesh>
            <mesh position={[-0.7, -0.78, 0]} rotation={[0, 0, -0.68]}>
              <boxGeometry args={[2.1, 0.14, 0.16]} />
              <meshStandardMaterial color="#475569" metalness={0.62} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* 2. BALKON NONTON TERBUKA KANTILEVER (x_local: -1.55..0.00 -> world +19.55..+21.10m, 1:1 Mockup Sky-Lounge!) */}
        <group>
          {/* Fascia Putih Arsitektural Bersih Mengelilingi Dek Balkon */}
          <mesh position={[-0.78, -0.13, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.56, 0.26, 25.4]} />
            <meshStandardMaterial color="#f1efe9" roughness={0.42} />
          </mesh>
          {/* Lantai Dek Kayu Oak Eksterior Balkon */}
          <mesh position={[-0.76, 0.015, 0]} receiveShadow>
            <boxGeometry args={[1.48, 0.03, 25.1]} />
            <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.46} />
          </mesh>
          {/* Strip Cahaya Hangat Halus di Bawah Bibir Balkon */}
          <mesh position={[-1.48, -0.265, 0]}>
            <boxGeometry args={[0.06, 0.025, 24.6]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {/* Plakat Kalem Batu-Kayu di Fascia Depan Tengah Balkon */}
          {skyClubSignTex && (
            <mesh position={[-1.57, -0.13, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[5.4, 0.24]} />
              <meshBasicMaterial map={skyClubSignTex} />
            </mesh>
          )}

          {/* Pagar Kaca Bening Frameless Depan & Samping Balkon + Meja Tumpu Minum Kayu Walnut (Drink-Rail!) */}
          <mesh position={[-1.5, 0.54, 0]}>
            <boxGeometry args={[0.03, 1.06, 25.1]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.22}
              roughness={0.05}
              metalness={0.2}
              depthWrite={false}
            />
          </mesh>
          {[-12.55, 12.55].map((zs, si) => (
            <mesh key={`bsg-${si}`} position={[-0.75, 0.54, zs]}>
              <boxGeometry args={[1.5, 1.06, 0.03]} />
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
          {/* Meja Kayu Walnut Panjang Tempat Menaruh Kopi & Minuman di Tepi Balkon */}
          <mesh position={[-1.36, 1.06, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.32, 0.055, 25.16]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#6b462b" roughness={0.38} />
          </mesh>

          {/* 8 Kursi High-Stool Kulit Cognac Nyaman Menghadap Tengah Lapangan + Cangkir Kopi di Drink-Rail */}
          {balconyStoolZs.map((zs, si) => (
            <group key={`bstool-${si}`} position={[-0.92, 0.03, zs]}>
              {/* 4 Kaki Kayu/Baja Ramping + Footrest */}
              {[
                [-0.14, -0.14],
                [0.14, -0.14],
                [-0.14, 0.14],
                [0.14, 0.14],
              ].map(([lx, lz], li) => (
                <mesh key={`bsl-${li}`} position={[lx, 0.36, lz]}>
                  <cylinderGeometry args={[0.016, 0.012, 0.72, 8]} />
                  <meshStandardMaterial color="#4a3322" roughness={0.5} />
                </mesh>
              ))}
              <mesh position={[-0.14, 0.24, 0]}>
                <boxGeometry args={[0.02, 0.02, 0.28]} />
                <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
              </mesh>
              {/* Dudukan & Sandaran Rendah Melengkung menghadap -X (Lapangan!) */}
              <mesh position={[0, 0.74, 0]} castShadow>
                <boxGeometry args={[0.38, 0.07, 0.4]} />
                <meshStandardMaterial color="#9c6644" roughness={0.48} />
              </mesh>
              <mesh position={[0.16, 0.92, 0]} castShadow>
                <boxGeometry args={[0.07, 0.32, 0.38]} />
                <meshStandardMaterial color="#9c6644" roughness={0.48} />
              </mesh>
              {/* Cangkir Kopi / Gelas di Meja Drink-Rail Depannya */}
              {si % 2 === 0 && (
                <mesh position={[-0.42, 1.09, 0.06]}>
                  <cylinderGeometry args={[0.036, 0.03, 0.075, 10]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.22} />
                </mesh>
              )}
            </group>
          ))}
        </group>

        {/* 3. PARTISI DINDING KACA AKUSTIK RUANG BER-AC + PINTU KACA GESER KE BALKON (x_local = 0.0) */}
        <group>
          {/* Bingkai Atas & Bawah Kaca Akustik */}
          <mesh position={[0, 3.02, 0]}>
            <boxGeometry args={[0.1, 0.12, 25.4]} />
            <meshStandardMaterial color="#27272a" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Panel Kaca Akustik (menyisakan 2 pintu geser terbuka selebar 2.0m di z = -4.2 & z = +4.2!) */}
          {[
            { zc: -8.9, len: 7.4 },
            { zc: 0.0, len: 6.4 },
            { zc: 8.9, len: 7.4 },
          ].map((gseg, gi) => (
            <mesh key={`acgl-${gi}`} position={[0, 1.5, gseg.zc]}>
              <boxGeometry args={[0.04, 2.96, gseg.len]} />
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
          {/* Mullion Vertikal Matte Dark-Bronze */}
          {[-12.6, -9.8, -7.4, -5.2, -3.2, -0.8, 0.8, 3.2, 5.2, 7.4, 9.8, 12.6].map((zm, mi) => (
            <mesh key={`acmul-${mi}`} position={[0, 1.52, zm]}>
              <boxGeometry args={[0.07, 3.0, 0.06]} />
              <meshStandardMaterial color="#27272a" metalness={0.62} roughness={0.34} />
            </mesh>
          ))}
        </group>

        {/* 4. DINDING DALAM KAYU WALNUT HANGAT (x_local=2.42 -> world 23.52m tepat di depan dinding stadion 23.60m!) */}
        <mesh position={[2.42, 1.55, 0]} receiveShadow>
          <boxGeometry args={[0.08, 3.1, 25.4]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        <mesh position={[1.22, 1.55, -12.68]} receiveShadow>
          <boxGeometry args={[2.46, 3.1, 0.1]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        {/* Dinding Selatan menyisakan pintu masuk VIP selebar 1.15m di dekat belakang */}
        <mesh position={[0.65, 1.55, 12.68]} receiveShadow>
          <boxGeometry args={[1.32, 3.1, 0.1]} />
          <meshStandardMaterial map={walnutTex || undefined} color="#7c5333" roughness={0.54} />
        </mesh>
        {/* 2 Layar Thermostat Pengatur Suhu Ruangan Ber-AC ("AC CLIMATE · 20.0°C COOL") */}
        {acDisplayTex &&
          [-6.2, 6.2].map((za, ai) => (
            <mesh key={`acd-${ai}`} position={[2.36, 2.22, za]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.88, 0.18]} />
              <meshBasicMaterial map={acDisplayTex} />
            </mesh>
          ))}

        {/* 5. PLAFON AKUSTIK KISI KAYU + 5 LINEAR SLOT AC DIFFUSERS (Terbuka saat Stage-1 Cutaway agar interior tampak!) */}
        {!isCutawayOverview && (
          <group>
            <mesh position={[0.8, 3.14, 0]}>
              <boxGeometry args={[4.68, 0.16, 25.6]} />
              <meshStandardMaterial color="#27272a" roughness={0.6} />
            </mesh>
            {ceilingSlatXs.map((sx, si) => (
              <mesh key={`vcs-${si}`} position={[sx, 2.98, 0]}>
                <boxGeometry args={[0.06, 0.08, 25.2]} />
                <meshStandardMaterial map={oakTex || undefined} color="#9c6d43" roughness={0.54} />
              </mesh>
            ))}
            {/* 5 Kisi Linear Slot Air-Conditioning Diffusers Putih-Hitam di Plafon (1:1 Mockup Item 1!) */}
            {[-9.0, -4.5, 0.0, 4.5, 9.0].map((zac, ai) => (
              <group key={`acslot-${ai}`} position={[0.58, 2.95, zac]}>
                <mesh>
                  <boxGeometry args={[0.24, 0.03, 1.85]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.4} roughness={0.35} />
                </mesh>
                {[-0.06, 0, 0.06].map((vx, vi) => (
                  <mesh key={`vane-${vi}`} position={[vx, -0.014, 0]}>
                    <boxGeometry args={[0.022, 0.01, 1.74]} />
                    <meshStandardMaterial color="#0f172a" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        )}

        {/* 6. ZONA BAR & COFFEE COUNTER MEWAH DI UJUNG UTARA (z = -10.85, menghadap +Z persis Mockup Item 1!) */}
        <group position={[1.52, 0, -10.95]}>
          {/* Ceruk Backsplash Marmer Putih + 2 Rak Botol Backlit Hangat di Dinding Belakang (z_rel = -1.62) */}
          <mesh position={[0, 1.65, -1.62]}>
            <boxGeometry args={[2.1, 1.45, 0.06]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.26} />
          </mesh>
          {[1.68, 2.1].map((sy, si) => (
            <group key={`bshelf-${si}`} position={[0, sy, -1.52]}>
              <mesh>
                <boxGeometry args={[1.95, 0.04, 0.22]} />
                <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.03, -0.06]}>
                <boxGeometry args={[1.88, 0.02, 0.03]} />
                <meshBasicMaterial color="#fde68a" />
              </mesh>
              {/* Deretan Botol Kaca Minuman Premium */}
              {[-0.75, -0.5, -0.25, 0.0, 0.25, 0.5, 0.75].map((bx, bi) => (
                <mesh key={`btl-${bi}`} position={[bx, 0.14, 0]}>
                  <cylinderGeometry args={[0.032, 0.036, 0.22, 8]} />
                  <meshStandardMaterial
                    color={bi % 3 === 0 ? "#b45309" : bi % 3 === 1 ? "#15803d" : "#92400e"}
                    roughness={0.18}
                    metalness={0.15}
                  />
                </mesh>
              ))}
            </group>
          ))}

          {/* 2 Kulkas Kaca Minuman Dingin Mengapit Kiri & Kanan Backbar + Mesin Espresso & Grinder di Tengah */}
          <IlluminatedGlassFridge position={[-1.08, 0, -1.35]} rotationY={0} height={1.24} />
          <IlluminatedGlassFridge position={[1.08, 0, -1.35]} rotationY={0} height={1.24} />
          <mesh position={[0, 0.48, -1.35]}>
            <boxGeometry args={[1.45, 0.96, 0.58]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#5c3d24" roughness={0.48} />
          </mesh>
          <mesh position={[-0.18, 1.14, -1.32]}>
            <boxGeometry args={[0.56, 0.36, 0.36]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.18} />
          </mesh>
          <mesh position={[0.32, 1.18, -1.32]}>
            <cylinderGeometry args={[0.07, 0.08, 0.42, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.25} />
          </mesh>

          {/* Meja Depan Waterfall Marmer Calacatta + Panel Kayu Walnut + Cove LED Bawah + 4 Barstools */}
          <mesh position={[0, 0.52, 0.15]} castShadow receiveShadow>
            <boxGeometry args={[2.52, 1.04, 0.62]} />
            <meshStandardMaterial map={walnutTex || undefined} color="#6b462b" roughness={0.46} />
          </mesh>
          <mesh position={[0, 1.07, 0.18]} castShadow>
            <boxGeometry args={[2.68, 0.08, 0.78]} />
            <meshStandardMaterial color="#f8f6f1" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.98, 0.55]}>
            <boxGeometry args={[2.5, 0.025, 0.03]} />
            <meshBasicMaterial color="#fef3c7" />
          </mesh>
          {[-0.9, -0.3, 0.3, 0.9].map((sx, si) => (
            <group key={`ibst-${si}`} position={[sx, 0, 0.82]}>
              <mesh position={[0, 0.35, 0]}>
                <cylinderGeometry args={[0.02, 0.024, 0.7, 8]} />
                <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.72, 0]} castShadow>
                <boxGeometry args={[0.38, 0.07, 0.38]} />
                <meshStandardMaterial color="#8c5432" roughness={0.48} />
              </mesh>
              <mesh position={[0, 0.9, 0.16]} castShadow>
                <boxGeometry args={[0.36, 0.3, 0.07]} />
                <meshStandardMaterial color="#8c5432" roughness={0.48} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 7. 4 SET MEJA MAKAN RESTORAN FINE-DINING + PIRING/GELAS + LAMPU GANTUNG PH HANGAT */}
        {diningTableZs.map((zt, ti) => (
          <group key={`dtab-${ti}`} position={[1.38, 0, zt]}>
            {/* Tiang Pedestal Hitam & Daun Meja Kayu Oak Hangat */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.48, 0.04, 0.48]} />
              <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.38, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.72, 10]} />
              <meshStandardMaterial color="#18181b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 0.045, 0.88]} />
              <meshStandardMaterial map={oakTex || undefined} color="#b58352" roughness={0.4} />
            </mesh>

            {/* 4 Set Piring Porselen Putih & Gelas Kristal di Atas Meja */}
            {[
              [-0.36, -0.22],
              [0.36, -0.22],
              [-0.36, 0.22],
              [0.36, 0.22],
            ].map(([px, pz], pi) => (
              <React.Fragment key={`pset-${pi}`}>
                <mesh position={[px, 0.782, pz]}>
                  <cylinderGeometry args={[0.12, 0.1, 0.018, 14]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.18} />
                </mesh>
                <mesh position={[px + (px > 0 ? -0.16 : 0.16), 0.835, pz * 0.65]}>
                  <cylinderGeometry args={[0.028, 0.022, 0.11, 10]} />
                  <meshStandardMaterial color="#e0f2fe" transparent opacity={0.55} roughness={0.08} />
                </mesh>
              </React.Fragment>
            ))}

            {/* 4 Kursi Makan Empuk Krem-Taupe Mengelilingi Meja */}
            {[-0.38, 0.38].map((cx, ci) => (
              <React.Fragment key={`dch-${ci}`}>
                <CognacCurvedArmchair
                  position={[cx, 0, -0.68]}
                  rotationY={0}
                  leatherColor="#cbbba8"
                />
                <CognacCurvedArmchair
                  position={[cx, 0, 0.68]}
                  rotationY={Math.PI}
                  leatherColor="#cbbba8"
                />
              </React.Fragment>
            ))}

            {/* Lampu Gantung Restoran Berlapis Bergaya Skandinavia (Pendant Lamp) */}
            {!isCutawayOverview && (
              <group position={[0, 2.08, 0]}>
                <mesh position={[0, 0.45, 0]}>
                  <cylinderGeometry args={[0.008, 0.008, 0.9, 6]} />
                  <meshStandardMaterial color="#27272a" />
                </mesh>
                <mesh position={[0, 0.04, 0]}>
                  <coneGeometry args={[0.26, 0.11, 18, 1, true]} />
                  <meshStandardMaterial color="#f5f2eb" roughness={0.3} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.02, 0]}>
                  <coneGeometry args={[0.17, 0.07, 16, 1, true]} />
                  <meshStandardMaterial color="#fef3c7" roughness={0.3} side={THREE.DoubleSide} />
                </mesh>
                <mesh position={[0, -0.03, 0]}>
                  <sphereGeometry args={[0.045, 10, 8]} />
                  <meshBasicMaterial color="#fffbeb" />
                </mesh>
              </group>
            )}
          </group>
        ))}

        {/* 8. SUDUT LOUNGE SOFA VIP + TV 55" LIVE MATCH DI SELATAN (z = +9.8) */}
        <group position={[1.55, 0, 9.85]}>
          <OrganicIkeaSofa2Seater
            position={[0.42, 0, 0]}
            rotationY={-Math.PI / 2}
            fabricColor="#e4ddd2"
            pillowColors={["#78716c", "#a8a29e"]}
          />
          <OvalWalnutCoffeeTable position={[-0.58, 0, 0]} rotationY={Math.PI / 2} rx={0.58} rz={0.34} />
          <group position={[1.34, 1.52, -2.1]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <boxGeometry args={[1.48, 0.86, 0.05]} />
              <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.32} />
            </mesh>
            {tvTex && (
              <mesh position={[0, 0, 0.032]}>
                <planeGeometry args={[1.4, 0.78]} />
                <meshBasicMaterial map={tvTex} />
              </mesh>
            )}
          </group>
        </group>

        {/* Proximity Dynamic Lights Khusus Sky-Lounge VIP Bar & Resto (Maks 3 PointLight -> 60 FPS!) */}
        {lightsActive && (
          <>
            <pointLight position={[1.4, 2.55, -9.5]} intensity={32} distance={16} color="#fff7ed" />
            <pointLight position={[1.2, 2.55, 0.0]} intensity={32} distance={18} color="#fffbeb" />
            <pointLight position={[1.2, 2.55, 9.2]} intensity={28} distance={16} color="#fff7ed" />
          </>
        )}
      </group>

      {/* ==================== TANGGA AKSES PRIVAT SKY-LOUNGE VIP DARI CONCOURSE TIMUR (+4.20m -> +6.55m) ==================== */}
      <group position={[22.95, TOP_CONCOURSE_H, 12.8]}>
        {/* Bordes Atas Pintu Masuk Sky-Lounge (+6.55m) */}
        <mesh position={[0, 2.26, 0.65]} receiveShadow>
          <boxGeometry args={[1.55, 0.18, 1.3]} />
          <meshStandardMaterial color="#d6d3cd" roughness={0.68} />
        </mesh>
        {stairSteps.map((k) => {
          const rise = 2.35 / stairSteps.length;
          const run = 3.24 / stairSteps.length;
          const yTop = 2.35 - (k + 0.5) * rise;
          const zPos = 1.3 + (k + 0.5) * run;
          return (
            <group key={`skst-${k}`}>
              <mesh position={[0, yTop, zPos]} castShadow receiveShadow>
                <boxGeometry args={[1.42, 0.11, run + 0.03]} />
                <meshStandardMaterial map={oakTex || undefined} color="#b08254" roughness={0.5} />
              </mesh>
              <mesh position={[0, yTop - 0.045, zPos + run * 0.45]}>
                <boxGeometry args={[1.3, 0.018, 0.02]} />
                <meshBasicMaterial color="#fef3c7" />
              </mesh>
            </group>
          );
        })}
        <mesh position={[-0.68, 2.1, 2.9]} rotation={[0.63, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 4.05, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}
