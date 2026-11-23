import * as THREE from "three";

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
  const r = Math.min(radius, bottomHalfW * 0.4, topHalfW * 0.4, height * 0.35);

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
 * Sandaran punggung polimer injeksi berkontur ergonomis (cupped shell + beveled rim).
 * Origin di pusat sandaran, siap diposisikan pada (0, +0.30, -0.19) dengan tilt -10°.
 */
export function createSculptedBackrestGeometry(): THREE.BufferGeometry {
  const shape = createRoundedTrapezoidShape(0.245, 0.265, 0.48, 0.085);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.014,
    bevelThickness: 0.015,
    curveSegments: 6,
  });

  geom.center();

  // Lengkungan ergonomis (cupped wrap di sisi X + kontur lumbar halus di Y)
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / 0.27;
    const ny = y / 0.25;
    // Sisi kiri & kanan melengkung ke depan memeluk punggung penonton
    z += 0.042 * nx * nx;
    // Dukungan lumbar lembut di area punggung bawah
    z += 0.016 * Math.exp(-Math.pow((ny + 0.28) / 0.55, 2));

    pos.setZ(i, z);
  }

  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Dudukan lipat waterfall-edge dengan origin tepat di poros engsel belakang (0, 0, 0)
 * dan membentang ke depan (+Z = 0.00 s/d +0.47m) agar rotasi X (-1.28 rad -> +0.03 rad) presisi.
 */
export function createSculptedCushionGeometry(): THREE.BufferGeometry {
  // Buat bentuk di bidang X-Y (Y menjadi +Z setelah rotasi +90° sumbu X)
  const wRear = 0.245;
  const wFront = 0.258;
  const len = 0.46;
  const r = 0.07;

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
    depth: 0.04,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.016,
    curveSegments: 6,
  });

  // Rotasi agar bentuk datar di bidang X-Z dan memanjang ke +Z (depan kursi)
  geom.rotateX(Math.PI / 2);
  geom.translate(0, 0.024, 0.008);

  // Kontur cekung dudukan + bibir depan waterfall-edge melengkung ke bawah
  const pos = geom.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    let y = pos.getY(i);
    const z = pos.getZ(i);

    const nx = x / 0.26;
    const nz = THREE.MathUtils.clamp(z / 0.47, 0, 1);

    // Sedikit cekung di tengah dudukan
    y += 0.016 * nx * nx * Math.sin(nz * Math.PI);
    // Bibir depan melengkung turun (waterfall front edge)
    if (nz > 0.72) {
      const t = (nz - 0.72) / 0.28;
      y -= 0.032 * t * t;
    }

    pos.setY(i, y);
  }

  geom.computeVertexNormals();
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Rangka kaki pipa baja melengkung A-Frame, tapak baut lantai tangga beton (y = -0.43),
 * drum engsel samping, serta palang penguat bawah.
 */
export function createCurvedMetalFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sideX = 0.278;

  for (const sign of [-1, 1]) {
    const x = sign * sideX;

    // 1. Kaki pipa belakang melengkung dari tapak tangga beton naik ke penopang sandaran
    const rearCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.422, -0.21),
      new THREE.Vector3(x, -0.22, -0.17),
      new THREE.Vector3(x, -0.01, -0.115),
      new THREE.Vector3(x, 0.14, -0.155),
      new THREE.Vector3(x * 0.94, 0.27, -0.195),
    ]);
    parts.push(new THREE.TubeGeometry(rearCurve, 9, 0.0155, 5, false));

    // 2. Kaki pipa depan melengkung A-frame dari tapak depan masuk ke poros engsel
    const frontCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -0.422, 0.17),
      new THREE.Vector3(x, -0.23, 0.125),
      new THREE.Vector3(x, -0.07, 0.015),
      new THREE.Vector3(x, -0.01, -0.11),
    ]);
    parts.push(new THREE.TubeGeometry(frontCurve, 7, 0.0155, 5, false));

    // 3. Tapak baut lantai (belakang & depan) menempel rata di tangga beton y = -0.43
    const footRear = new THREE.CylinderGeometry(0.036, 0.04, 0.012, 6);
    footRear.translate(x, -0.424, -0.21);
    parts.push(footRear);

    const footFront = new THREE.CylinderGeometry(0.036, 0.04, 0.012, 6);
    footFront.translate(x, -0.424, 0.17);
    parts.push(footFront);

    // 4. Drum poros engsel samping (pivot duduk lipat)
    const hingeDrum = new THREE.CylinderGeometry(0.04, 0.04, 0.044, 8);
    hingeDrum.rotateZ(Math.PI / 2);
    hingeDrum.translate(sign * 0.266, -0.008, -0.112);
    parts.push(hingeDrum);

    // 5. Braket lengan penghubung poros engsel ke sisi dudukan
    const hingeArm = new THREE.BoxGeometry(0.022, 0.042, 0.11);
    hingeArm.translate(sign * 0.258, -0.008, -0.06);
    parts.push(hingeArm);
  }

  // 6. Palang baja penghubung kiri-kanan di bawah poros engsel
  const crossBar = new THREE.CylinderGeometry(0.014, 0.014, sideX * 2, 6);
  crossBar.rotateZ(Math.PI / 2);
  crossBar.translate(0, -0.055, -0.125);
  parts.push(crossBar);

  return mergeNonIndexedGeometries(parts);
}

/**
 * Sepasang sandaran tangan (armrests) melengkung ergonomis warna matte elastomer gelap.
 * Tetap terlihat alami di tepi kiri-kanan bawah saat duduk di mode POV.
 */
export function createCurvedArmrestsGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const sideX = 0.286;

  for (const sign of [-1, 1]) {
    const x = sign * sideX;

    // Lengkung sandaran tangan utama (sejajar sumbu X agar bebas distorsi di pangkal belakang)
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0.16, -0.155),
      new THREE.Vector3(x, 0.215, -0.055),
      new THREE.Vector3(x, 0.232, 0.085),
      new THREE.Vector3(x, 0.205, 0.235),
      new THREE.Vector3(x, 0.18, 0.275),
    ]);
    const tube = new THREE.TubeGeometry(armCurve, 10, 0.021, 6, false);
    const pos = tube.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const dx = px - x;
      pos.setX(i, x + dx * 1.15);
    }
    tube.computeVertexNormals();
    parts.push(tube);

    // Ujung penutup membulat depan & belakang armrest
    const frontCap = new THREE.SphereGeometry(0.022, 6, 5);
    frontCap.scale(1.15, 0.88, 1.0);
    frontCap.translate(x, 0.18, 0.275);
    parts.push(frontCap);

    const rearCap = new THREE.SphereGeometry(0.022, 6, 5);
    rearCap.scale(1.15, 0.88, 1.0);
    rearCap.translate(x, 0.16, -0.155);
    parts.push(rearCap);
  }

  return mergeNonIndexedGeometries(parts);
}

export interface SculptedChairGeometries {
  backrest: THREE.BufferGeometry;
  cushion: THREE.BufferGeometry;
  frame: THREE.BufferGeometry;
  armrests: THREE.BufferGeometry;
  dispose: () => void;
}

export function buildSculptedChairGeometries(): SculptedChairGeometries {
  const backrest = createSculptedBackrestGeometry();
  const cushion = createSculptedCushionGeometry();
  const frame = createCurvedMetalFrameGeometry();
  const armrests = createCurvedArmrestsGeometry();
  return {
    backrest,
    cushion,
    frame,
    armrests,
    dispose: () => {
      backrest.dispose();
      cushion.dispose();
      frame.dispose();
      armrests.dispose();
    },
  };
}
