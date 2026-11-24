import * as THREE from "three";

/**
 * Menyatukan normal vertex pada posisi 3D yang identik (kuantisasi 1mm)
 * sehingga ExtrudeGeometry bersegmen ringan tampil 100% mulus bebas facet tanpa menambah poligon.
 */
function smoothSharedVertexNormals(geom: THREE.BufferGeometry): void {
  geom.computeVertexNormals();
  const pos = geom.getAttribute("position");
  const norm = geom.getAttribute("normal");
  if (!pos || !norm) return;

  const accum = new Map<string, [number, number, number]>();
  const keys = new Array<string>(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const k = `${Math.round(pos.getX(i) * 1000)},${Math.round(pos.getY(i) * 1000)},${Math.round(pos.getZ(i) * 1000)}`;
    keys[i] = k;
    const prev = accum.get(k);
    if (prev) {
      prev[0] += norm.getX(i);
      prev[1] += norm.getY(i);
      prev[2] += norm.getZ(i);
    } else {
      accum.set(k, [norm.getX(i), norm.getY(i), norm.getZ(i)]);
    }
  }

  for (const v of accum.values()) {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    v[0] /= len;
    v[1] /= len;
    v[2] /= len;
  }

  for (let i = 0; i < pos.count; i++) {
    const n = accum.get(keys[i]);
    if (n) {
      norm.setXYZ(i, n[0], n[1], n[2]);
    }
  }
  norm.needsUpdate = true;
}

function mergeNonIndexedGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = geometries.map((raw) => {
    const g = raw.index ? raw.toNonIndexed() : raw.clone();
    if (!g.getAttribute("normal")) {
      g.computeVertexNormals();
    }
    return g;
  });

  let totalVertices = 0;
  for (const g of nonIndexed) {
    totalVertices += g.getAttribute("position").count;
  }

  const positions = new Float32Array(totalVertices * 3);
  const normals = new Float32Array(totalVertices * 3);

  let offset = 0;
  for (const g of nonIndexed) {
    const posAttr = g.getAttribute("position");
    const normAttr = g.getAttribute("normal");
    for (let i = 0; i < posAttr.count; i++) {
      const idx = (offset + i) * 3;
      positions[idx] = posAttr.getX(i);
      positions[idx + 1] = posAttr.getY(i);
      positions[idx + 2] = posAttr.getZ(i);
      normals[idx] = normAttr.getX(i);
      normals[idx + 1] = normAttr.getY(i);
      normals[idx + 2] = normAttr.getZ(i);
    }
    offset += posAttr.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  merged.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  merged.computeBoundingSphere();
  return merged;
}

function createRoundedTrapezoidShape(
  bottomHalfW: number,
  topHalfW: number,
  height: number,
  radius: number,
): THREE.Shape {
  const s = new THREE.Shape();
  const h2 = height / 2;
  const r = Math.min(radius, bottomHalfW * 0.42, topHalfW * 0.42, height * 0.35);

  s.moveTo(-bottomHalfW + r, -h2);
  s.lineTo(bottomHalfW - r, -h2);
  s.quadraticCurveTo(bottomHalfW, -h2, bottomHalfW, -h2 + r);
  s.lineTo(topHalfW, h2 - r);
  s.quadraticCurveTo(topHalfW, h2, topHalfW - r, h2);
  s.lineTo(-topHalfW + r, h2);
  s.quadraticCurveTo(-topHalfW, h2, -topHalfW, h2 - r);
  s.lineTo(-bottomHalfW, -h2 + r);
  s.quadraticCurveTo(-bottomHalfW, -h2, -bottomHalfW + r, -h2);
  return s;
}

/**
 * Sandaran punggung polimer injeksi berkontur halus (smoothed normals, cupped lumbar shell).
 */
export function createSculptedBackrestGeometry(): THREE.BufferGeometry {
  const shape = createRoundedTrapezoidShape(0.228, 0.246, 0.47, 0.088);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.016,
    curveSegments: 6,
  });

  geom.center();

  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / 0.25;
    const ny = y / 0.24;
    z += 0.04 * nx * nx;
    z += 0.015 * Math.exp(-Math.pow((ny + 0.25) / 0.55, 2));
    pos.setZ(i, z);
  }

  smoothSharedVertexNormals(geom);
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Dudukan lipat waterfall-edge dengan origin di poros engsel belakang (0, 0, 0)
 * membentang ke depan (+Z = 0.00 s/d +0.46m).
 */
export function createSculptedCushionGeometry(): THREE.BufferGeometry {
  const wRear = 0.226;
  const wFront = 0.24;
  const len = 0.45;
  const r = 0.072;

  const s = new THREE.Shape();
  s.moveTo(-wRear + r, 0);
  s.lineTo(wRear - r, 0);
  s.quadraticCurveTo(wRear, 0, wRear, r);
  s.lineTo(wFront, len - r);
  s.quadraticCurveTo(wFront, len, wFront - r, len);
  s.lineTo(-wFront + r, len);
  s.quadraticCurveTo(-wFront, len, -wFront, len - r);
  s.lineTo(-wRear, r);
  s.quadraticCurveTo(-wRear, 0, -wRear + r, 0);

  const geom = new THREE.ExtrudeGeometry(s, {
    depth: 0.038,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.016,
    curveSegments: 6,
  });

  geom.rotateX(Math.PI / 2);
  geom.translate(0, 0.024, 0.008);

  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / 0.245;
    const nz = THREE.MathUtils.clamp(z / 0.46, 0, 1);

    y += 0.014 * nx * nx * Math.sin(nz * Math.PI);
    if (nz > 0.72) {
      const t = (nz - 0.72) / 0.28;
      y -= 0.03 * t * t;
    }
    pos.setY(i, y);
  }

  smoothSharedVertexNormals(geom);
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Rangka kaki pipa baja melengkung A-Frame + tapak baut tangga beton (y = -0.43)
 * + stanchion penopang armrest solid + braket punggung sandaran (0% komponen melayang!).
 */
export function createCurvedMetalFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sideX = 0.258;

  for (const sign of [-1, 1]) {
    const x = sign * sideX;

    // Kaki pipa belakang melengkung dari tapak tangga naik ke penopang sandaran
    const rearCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.422, -0.2),
      new THREE.Vector3(x, -0.22, -0.165),
      new THREE.Vector3(x, -0.01, -0.112),
      new THREE.Vector3(x, 0.145, -0.155),
      new THREE.Vector3(x * 0.92, 0.29, -0.202),
    ]);
    parts.push(new THREE.TubeGeometry(rearCurve, 10, 0.016, 6, false));

    // Kaki pipa depan melengkung A-frame masuk ke poros engsel
    const frontCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.422, 0.165),
      new THREE.Vector3(x, -0.23, 0.12),
      new THREE.Vector3(x, -0.07, 0.015),
      new THREE.Vector3(x, -0.01, -0.11),
    ]);
    parts.push(new THREE.TubeGeometry(frontCurve, 8, 0.016, 6, false));

    // Stanchion Penopang Belakang Armrest: menyambung langsung dari drum engsel ke bagian belakang armrest
    const armRearPost = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.258, 0.015, -0.112),
      new THREE.Vector3(sign * 0.264, 0.1, -0.114),
      new THREE.Vector3(sign * 0.268, 0.175, -0.105),
    ]);
    parts.push(new THREE.TubeGeometry(armRearPost, 6, 0.0135, 6, false));

    // Stanchion Penopang Depan Armrest: menyambung miring dari lengkungan kaki depan naik ke bawah armrest depan
    const armFrontPost = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sign * 0.258, -0.04, -0.02),
      new THREE.Vector3(sign * 0.265, 0.08, 0.065),
      new THREE.Vector3(sign * 0.268, 0.205, 0.14),
    ]);
    parts.push(new THREE.TubeGeometry(armFrontPost, 6, 0.0125, 6, false));

    // Pelat baut lantai arsitektural menempel presisi di beton y = -0.423 (persegi kokoh + baut)
    const footPlate = new THREE.BoxGeometry(0.074, 0.016, 0.415);
    footPlate.translate(x, -0.422, -0.018);
    parts.push(footPlate);

    const boltRear = new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6);
    boltRear.translate(x, -0.415, -0.195);
    parts.push(boltRear);

    const boltFront = new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6);
    boltFront.translate(x, -0.415, 0.16);
    parts.push(boltFront);
  }

  // Palang penguat bawah poros engsel
  const crossBar = new THREE.CylinderGeometry(0.014, 0.014, sideX * 2, 6);
  crossBar.rotateZ(Math.PI / 2);
  crossBar.translate(0, -0.055, -0.12);
  parts.push(crossBar);

  // Braket tulang punggung belakang (Rear Steel Backrest Spine Bracket) mengikat backrest secara fisik ke kaki belakang
  const backCross = new THREE.CylinderGeometry(0.012, 0.012, sideX * 1.84, 6);
  backCross.rotateZ(Math.PI / 2);
  backCross.translate(0, 0.285, -0.205);
  parts.push(backCross);

  const spineCenter = new THREE.BoxGeometry(0.056, 0.22, 0.018);
  spineCenter.rotateX(-0.17);
  spineCenter.translate(0, 0.24, -0.205);
  parts.push(spineCenter);

  return mergeNonIndexedGeometries(parts);
}

/**
 * Drum engsel samping & braket lengan berwarna metallic brushed silver (ciri khas kursi lipat stadion di Mockup!).
 */
export function createSideHingesGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];

  for (const sign of [-1, 1]) {
    const hingeDrum = new THREE.CylinderGeometry(0.04, 0.04, 0.046, 10);
    hingeDrum.rotateZ(Math.PI / 2);
    hingeDrum.translate(sign * 0.252, -0.008, -0.112);
    parts.push(hingeDrum);

    const hingeCap = new THREE.CylinderGeometry(0.022, 0.022, 0.056, 8);
    hingeCap.rotateZ(Math.PI / 2);
    hingeCap.translate(sign * 0.252, -0.008, -0.112);
    parts.push(hingeCap);

    const hingeBracket = new THREE.BoxGeometry(0.024, 0.042, 0.115);
    hingeBracket.translate(sign * 0.242, -0.008, -0.055);
    parts.push(hingeBracket);
  }

  return mergeNonIndexedGeometries(parts);
}

/**
 * Sepasang sandaran tangan (armrests) melengkung mulus berwarna matte elastomer gelap.
 */
export function createCurvedArmrestsGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sideX = 0.268;

  for (const sign of [-1, 1]) {
    const x = sign * sideX;

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0.175, -0.115),
      new THREE.Vector3(x, 0.218, -0.03),
      new THREE.Vector3(x, 0.232, 0.09),
      new THREE.Vector3(x, 0.205, 0.23),
      new THREE.Vector3(x, 0.18, 0.27),
    ]);
    const tube = new THREE.TubeGeometry(armCurve, 10, 0.021, 6, false);
    const pos = tube.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const dx = pos.getX(i) - x;
      pos.setX(i, x + dx * 1.15);
    }
    tube.computeVertexNormals();
    parts.push(tube);

    const frontCap = new THREE.SphereGeometry(0.022, 6, 5);
    frontCap.scale(1.15, 0.88, 1.0);
    frontCap.translate(x, 0.18, 0.27);
    parts.push(frontCap);

    const rearCap = new THREE.SphereGeometry(0.022, 6, 5);
    rearCap.scale(1.15, 0.88, 1.0);
    rearCap.translate(x, 0.175, -0.115);
    parts.push(rearCap);
  }

  return mergeNonIndexedGeometries(parts);
}

export interface SculptedChairGeometries {
  backrest: THREE.BufferGeometry;
  cushion: THREE.BufferGeometry;
  frame: THREE.BufferGeometry;
  hinges: THREE.BufferGeometry;
  armrests: THREE.BufferGeometry;
  shadowPlane: THREE.BufferGeometry;
  dispose: () => void;
}

export function buildSculptedChairGeometries(): SculptedChairGeometries {
  const backrest = createSculptedBackrestGeometry();
  const cushion = createSculptedCushionGeometry();
  const frame = createCurvedMetalFrameGeometry();
  const hinges = createSideHingesGeometry();
  const armrests = createCurvedArmrestsGeometry();
  const shadowPlane = new THREE.PlaneGeometry(0.68, 0.56);
  shadowPlane.rotateX(-Math.PI / 2);
  shadowPlane.translate(0, -0.424, -0.02);

  return {
    backrest,
    cushion,
    frame,
    hinges,
    armrests,
    shadowPlane,
    dispose: () => {
      backrest.dispose();
      cushion.dispose();
      frame.dispose();
      hinges.dispose();
      armrests.dispose();
      shadowPlane.dispose();
    },
  };
}
