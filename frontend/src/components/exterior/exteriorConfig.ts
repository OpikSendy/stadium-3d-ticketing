import * as THREE from "three";

export interface CarSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
  bodyType: "sedan" | "suv" | "mpv";
  lightsOn?: boolean;
}

export interface MotoSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
}

export interface WheelStopSpec {
  x: number;
  z: number;
  rotY: number;
}

export function exteriorPrng(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRoundedRectShapeAt(
  cx: number,
  cy: number,
  hw: number,
  hl: number,
  rad: number,
): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(cx - hw + rad, cy - hl);
  s.lineTo(cx + hw - rad, cy - hl);
  s.quadraticCurveTo(cx + hw, cy - hl, cx + hw, cy - hl + rad);
  s.lineTo(cx + hw, cy + hl - rad);
  s.quadraticCurveTo(cx + hw, cy + hl, cx + hw - rad, cy + hl);
  s.lineTo(cx - hw + rad, cy + hl);
  s.quadraticCurveTo(cx - hw, cy + hl, cx - hw, cy + hl - rad);
  s.lineTo(cx - hw, cy - hl + rad);
  s.quadraticCurveTo(cx - hw, cy - hl, cx - hw + rad, cy - hl);
  return s;
}

export function makeRoundedRectHoleAt(
  cx: number,
  cy: number,
  hw: number,
  hl: number,
  rad: number,
): THREE.Path {
  const p = new THREE.Path();
  p.moveTo(cx - hw + rad, cy - hl);
  p.quadraticCurveTo(cx - hw, cy - hl, cx - hw, cy - hl + rad);
  p.lineTo(cx - hw, cy + hl - rad);
  p.quadraticCurveTo(cx - hw, cy + hl, cx - hw + rad, cy + hl);
  p.lineTo(cx + hw - rad, cy + hl);
  p.quadraticCurveTo(cx + hw, cy + hl, cx + hw, cy + hl - rad);
  p.lineTo(cx + hw, cy - hl + rad);
  p.quadraticCurveTo(cx + hw, cy - hl, cx + hw - rad, cy - hl);
  p.lineTo(cx - hw + rad, cy - hl);
  return p;
}

export const CAR_PARK_BAY_ZS = [
  -24.5, -21.1, -17.7, -14.3, -10.9, -7.5, 7.5, 10.9, 14.3, 17.7, 21.1, 24.5,
];

export const CAR_PARK_BAY_LINE_ZS = [
  -26.2, -22.8, -19.4, -16.0, -12.6, -9.2, -5.8,
  5.8, 9.2, 12.6, 16.0, 19.4, 22.8, 26.2,
];

export const CAR_PARK_COLS: Array<{ x: number; rotY: number; stopOffsetX: number }> = [
  { x: 45.2, rotY: Math.PI / 2, stopOffsetX: -1.85 },
  { x: 57.8, rotY: -Math.PI / 2, stopOffsetX: 1.85 },
  { x: 63.8, rotY: Math.PI / 2, stopOffsetX: -1.85 },
  { x: 76.3, rotY: -Math.PI / 2, stopOffsetX: 1.85 },
];

// 4 Slot Disabilitas terdekat promenade timur (X = +45.2)
export const DISABLED_CAR_BAY_ZS = [-10.9, -7.5, 7.5, 10.9];

export const SOUTH_PLAZA_BOLLARD_XS = [
  -28.5, -25.5, -22.5, -19.5, -16.5, -13.5, -10.5, -7.5, -4.5, -2.4, 2.4, 4.5, 7.5, 10.5,
  13.5, 16.5, 19.5, 22.5, 25.5, 28.5,
];

export function buildCarWheelStops(): WheelStopSpec[] {
  const stops: WheelStopSpec[] = [];
  for (const col of CAR_PARK_COLS) {
    for (const z of CAR_PARK_BAY_ZS) {
      stops.push({
        x: col.x + col.stopOffsetX,
        z,
        rotY: Math.PI / 2,
      });
    }
  }
  return stops;
}

/**
 * Okupansi organik ~82% (~39 mobil dari 48 slot) dengan variasi posisi, sudut parkir,
 * dan menyisakan beberapa slot kosong termasuk 2 slot disabilitas agar marka biru terlihat jelas.
 */
export function buildOrganicParkedCars(): CarSpec[] {
  const rand = exteriorPrng(202601);
  const palette = [
    "#f8fafc",
    "#e2e8f0",
    "#cbd5e1",
    "#94a3b8",
    "#475569",
    "#334155",
    "#1e293b",
    "#1e3a8a",
    "#7f1d1d",
    "#0f172a",
  ];
  const types: Array<"sedan" | "suv" | "mpv"> = ["sedan", "suv", "mpv"];
  const list: CarSpec[] = [];

  CAR_PARK_COLS.forEach((col, colIdx) => {
    CAR_PARK_BAY_ZS.forEach((z, rowIdx) => {
      const r = rand();
      // Biarkan 2 dari 4 slot disabilitas kosong agar marka biru kursi roda terlihat natural
      const isDisabledBay = colIdx === 0 && DISABLED_CAR_BAY_ZS.includes(z);
      if (isDisabledBay && (z === -7.5 || z === 7.5)) return;
      // ~17% slot biasa kosong secara deterministik
      if (!isDisabledBay && r < 0.17) return;

      const jitterX = (rand() - 0.5) * 0.28;
      const jitterZ = (rand() - 0.5) * 0.24;
      const jitterRot = (rand() - 0.5) * 0.085; // ±2.4 derajat
      // ~25% mobil parkir mundur / arah sebaliknya
      const flipDir = rand() < 0.25 ? Math.PI : 0;

      list.push({
        x: Number((col.x + jitterX).toFixed(2)),
        z: Number((z + jitterZ).toFixed(2)),
        rotY: col.rotY + flipDir + jitterRot,
        color: palette[Math.floor(rand() * palette.length)],
        bodyType: types[(colIdx + rowIdx + Math.floor(rand() * 3)) % 3],
        lightsOn: rand() < 0.16,
      });
    });
  });

  return list;
}

/**
 * Okupansi organik ~84% (~37 motor dari 44 ruang) dengan sedikit variasi sudut standar miring.
 */
export function buildOrganicParkedMotos(): MotoSpec[] {
  const rand = exteriorPrng(202602);
  const motoColors = [
    "#111827",
    "#f8fafc",
    "#334155",
    "#991b1b",
    "#1e3a8a",
    "#475569",
    "#d6d3d1",
    "#065f46",
  ];
  const list: MotoSpec[] = [];

  for (let i = 0; i < 20; i++) {
    const baseX = -62.2 + i * 1.18;
    if (rand() >= 0.15) {
      list.push({
        x: Number((baseX + (rand() - 0.5) * 0.1).toFixed(2)),
        z: Number((53.4 + (rand() - 0.5) * 0.14).toFixed(2)),
        rotY: (rand() - 0.5) * 0.14,
        color: motoColors[Math.floor(rand() * motoColors.length)],
      });
    }
    if (rand() >= 0.16) {
      list.push({
        x: Number((baseX + (rand() - 0.5) * 0.1).toFixed(2)),
        z: Number((58.6 + (rand() - 0.5) * 0.14).toFixed(2)),
        rotY: Math.PI + (rand() - 0.5) * 0.14,
        color: motoColors[Math.floor(rand() * motoColors.length)],
      });
    }
  }

  return list;
}

export function buildRingRoadDashes(): Array<{ x: number; z: number; rotY: number }> {
  const cx = 5.0;
  const cz = 8.0;
  const hw = 81.0;
  const hl = 66.0;
  const r = 18.0;
  const dashes: Array<{ x: number; z: number; rotY: number }> = [];

  for (let x = -56; x <= 66; x += 5.8) {
    // Sisakan celah bersih di Zebra Cross Utara (X = 0)
    if (Math.abs(x) > 3.6) {
      dashes.push({ x, z: -58.0, rotY: Math.PI / 2 });
    }
    // Sisakan celah bersih di pertigaan Boulevard (X = 0) & Zebra Cross Selatan (X = -14.5)
    if (Math.abs(x) > 6.5 && Math.abs(x + 14.5) > 3.2) {
      dashes.push({ x, z: 74.0, rotY: Math.PI / 2 });
    }
  }
  for (let z = -38; z <= 54; z += 5.8) {
    // Sisakan celah bersih di Zebra Cross Barat & Timur (Z = 0)
    if (Math.abs(z) > 3.6) {
      dashes.push({ x: -76.0, z, rotY: 0 });
      dashes.push({ x: 86.0, z, rotY: 0 });
    }
  }

  const corners = [
    { ccx: cx + hw - r, ccz: cz + hl - r, a0: 0 },
    { ccx: cx - hw + r, ccz: cz + hl - r, a0: Math.PI / 2 },
    { ccx: cx - hw + r, ccz: cz - hl + r, a0: Math.PI },
    { ccx: cx + hw - r, ccz: cz - hl + r, a0: Math.PI * 1.5 },
  ];
  for (const c of corners) {
    for (let i = 1; i <= 4; i++) {
      const ang = c.a0 + (i / 5) * (Math.PI / 2);
      dashes.push({
        x: c.ccx + r * Math.cos(ang),
        z: c.ccz + r * Math.sin(ang),
        rotY: -ang,
      });
    }
  }

  // Main Boulevard Selatan (Z = +84.5 .. +108.5)
  for (let z = 84.5; z <= 108.5; z += 5.4) {
    dashes.push({ x: 0, z, rotY: 0 });
  }

  // Garis pemisah lajur Jalan Raya Arteri 4-Lajur (Z = +116.0 dan Z = +124.0)
  for (let x = -310; x <= 310; x += 7.5) {
    if (Math.abs(x) > 7.5) {
      dashes.push({ x, z: 116.0, rotY: Math.PI / 2 });
    }
    dashes.push({ x, z: 124.0, rotY: Math.PI / 2 });
  }

  return dashes;
}