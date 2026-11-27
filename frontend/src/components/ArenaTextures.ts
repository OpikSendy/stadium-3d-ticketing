import * as THREE from "three";

export interface ScoreboardInfo {
  competition: string;
  homeCode: string;
  awayCode: string;
}

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic PRNG agar tekstur beton & vinyl konsisten bebas flicker
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: {
    srgb?: boolean;
    repeatX?: number;
    repeatY?: number;
    wrap?: boolean;
  } = {},
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (options.wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Beton arsitektural stadion asli: butiran agregat halus, sambungan panel bekisting,
 * lubang tie-rod tipis, dan peta bump/roughness agar jauh dari warna solid CAD.
 */
export function createConcretePbrSet(
  isDaylight: boolean,
  repeatX = 4,
  repeatY = 4,
  variant: "step" | "wall" = "step",
): PbrTextureSet {
  const rand = mulberry32(variant === "wall" ? 4109 : 9921);
  const size = 256;

  const baseLum =
    variant === "wall"
      ? isDaylight
        ? 176
        : 102
      : isDaylight
        ? 196
        : 136;

  // Simpan noise field untuk keselarasan diffuse + bump + roughness
  const grain = new Float32Array(size * size);
  for (let i = 0; i < grain.length; i++) {
    grain[i] = (rand() - 0.5) * 2;
  }

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          // Gelombang variasi tonal organik beton cor
          const wave =
            Math.sin((x / w) * Math.PI * 4) * Math.cos((y / h) * Math.PI * 4) * 5 +
            Math.sin(((x + y) / w) * Math.PI * 2) * 3.5;
          const micro = grain[i] * 9.5;
          const v = Math.max(20, Math.min(245, baseLum + wave + micro));
          const p = i * 4;
          // Sedikit cool-architectural tint
          data[p] = Math.round(v * 0.96);
          data[p + 1] = Math.round(v * 0.98);
          data[p + 2] = Math.round(Math.min(250, v * 1.02));
          data[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      // Sambungan panel bekisting beton arsitektural
      ctx.strokeStyle = isDaylight ? "rgba(71, 85, 105, 0.22)" : "rgba(15, 23, 42, 0.34)";
      ctx.lineWidth = 1.5;
      const step = variant === "wall" ? 128 : 64;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + 0.75, 0);
        ctx.lineTo(x + 0.75, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 128) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.75);
        ctx.lineTo(w, y + 0.75);
        ctx.stroke();
      }

      // Titik tie-rod bekisting khas dinding stadion modern
      if (variant === "wall") {
        ctx.fillStyle = isDaylight ? "rgba(51, 65, 85, 0.28)" : "rgba(15, 23, 42, 0.42)";
        for (let py = 32; py < h; py += 64) {
          for (let px = 32; px < w; px += 64) {
            ctx.beginPath();
            ctx.arc(px, py, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Noda halus aus & patina beton
      for (let s = 0; s < 16; s++) {
        const sx = rand() * w;
        const sy = rand() * h;
        const sr = 28 + rand() * 64;
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
        grad.addColorStop(0, "rgba(30, 41, 59, 0.045)");
        grad.addColorStop(1, "rgba(30, 41, 59, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );

  const bumpMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < w * h; i++) {
        const v = Math.max(0, Math.min(255, Math.round(128 + grain[i] * 38)));
        const p = i * 4;
        data[p] = v;
        data[p + 1] = v;
        data[p + 2] = v;
        data[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);

      // Alur celah panel tercekung
      ctx.strokeStyle = "rgba(40, 40, 40, 0.8)";
      ctx.lineWidth = 2;
      const step = variant === "wall" ? 256 : 128;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + 1, 0);
        ctx.lineTo(x + 1, h);
        ctx.stroke();
      }
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  const roughnessMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < w * h; i++) {
        // Rentang roughness realistis beton 0.72 - 0.94 (184 - 240)
        const v = Math.max(175, Math.min(248, Math.round(212 + grain[i] * 24)));
        const p = i * 4;
        data[p] = v;
        data[p + 1] = v;
        data[p + 2] = v;
        data[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Lantai Vinyl Futsal Pro (Taraflex/Gerflor-style): royal blue sporty dengan
 * garis las strip vinyl tipis dan peta roughness untuk pantulan lampu plafon realistis.
 */
export function createVinylCourtPbrSet(isDaylight: boolean): PbrTextureSet {
  const rand = mulberry32(2026);
  const size = 256;

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = isDaylight ? "#1963d4" : "#1555bd";
      ctx.fillRect(0, 0, w, h);

      // Variasi lembut antar roll vinyl
      for (let strip = 0; strip < 4; strip++) {
        const y0 = strip * (h / 4);
        ctx.fillStyle = strip % 2 === 0 ? "rgba(255,255,255,0.022)" : "rgba(10,25,60,0.025)";
        ctx.fillRect(0, y0, w, h / 4);
        ctx.fillStyle = "rgba(15, 35, 80, 0.14)";
        ctx.fillRect(0, y0, w, 1.5);
      }

      // Micro-grain anti-slip vinyl
      for (let i = 0; i < 6500; i++) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(10,24,64,0.04)";
        ctx.fillRect(x, y, 2, 2);
      }
    },
    { srgb: true, wrap: true, repeatX: 5, repeatY: 10 },
  );

  const roughnessMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      // Nilai roughness vinyl glossy pro: 0.22 - 0.36 (56 - 92) agar pantulan lampu plafon hidup!
      ctx.fillStyle = "rgb(74, 74, 74)";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3200; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const v = Math.round(58 + rand() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    },
    { srgb: false, wrap: true, repeatX: 5, repeatY: 10 },
  );

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Papan sponsor perimeter futsal pro Indonesia (realistis, zero AI-slop gibberish).
 */
export function createSponsorBoardTexture(): THREE.CanvasTexture {
  const panels = [
    { bg: "#ffffff", accent: "#059669", title: "GARUDA SPORT", sub: "OFFICIAL ARENA PARTNER", fg: "#0f172a" },
    { bg: "#0f172a", accent: "#f59e0b", title: "PRO FUTSAL LEAGUE", sub: "INDONESIA 2026", fg: "#ffffff" },
    { bg: "#1d4ed8", accent: "#ffffff", title: "BANK NUSANTARA", sub: "MITRA RESMI LIGA", fg: "#ffffff" },
    { bg: "#ffffff", accent: "#ea580c", title: "ORBIT APPAREL", sub: "MATCH BALL & KIT", fg: "#0f172a" },
    { bg: "#065f46", accent: "#34d399", title: "SEGAR MINERAL", sub: "OFFICIAL HYDRATION", fg: "#ffffff" },
    { bg: "#1e293b", accent: "#38bdf8", title: "INDONESIA FUTSAL", sub: "FAIR PLAY · RESPECT", fg: "#ffffff" },
  ];

  return makeTexture(
    2048,
    192,
    (ctx, w, h) => {
      const pw = w / panels.length;
      panels.forEach((p, idx) => {
        const x0 = idx * pw;
        ctx.fillStyle = p.bg;
        ctx.fillRect(x0, 0, pw, h);

        // Strip aksen atas & kiri
        ctx.fillStyle = p.accent;
        ctx.fillRect(x0, 0, pw, 14);
        ctx.fillRect(x0, 0, 12, h);

        // Pemisah panel
        ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
        ctx.fillRect(x0 + pw - 3, 0, 3, h);

        ctx.fillStyle = p.fg;
        ctx.font = '800 44px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.title, x0 + pw / 2 + 4, h * 0.44);

        ctx.fillStyle = p.fg === "#ffffff" ? "rgba(226, 232, 240, 0.85)" : "#475569";
        ctx.font = '700 20px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText(p.sub, x0 + pw / 2 + 4, h * 0.74);
      });
    },
    { srgb: true, wrap: true, repeatX: 1, repeatY: 1 },
  );
}

/**
 * Papan skor LED gantung tajam (1:1 Mockup Stage 1 & Stage 4: BTS 0 - 0 BSP).
 */
export function createScoreboardTexture(info: ScoreboardInfo): THREE.CanvasTexture {
  return makeTexture(1024, 420, (ctx, w, h) => {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    // Strip tipis sport emerald di puncak layar
    ctx.fillStyle = "#059669";
    ctx.fillRect(0, 0, w, 10);

    // Subtle LED horizontal scanlines
    ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
    for (let y = 16; y < h; y += 8) {
      ctx.fillRect(0, y, w, 2);
    }

    // Header kompetisi kecil & bersih
    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(info.competition.toUpperCase(), w / 2, 62);

    // Kode Tim Home (Putih tajam)
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 124px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(info.homeCode, w / 2 - 178, 224);

    // Skor Tengah (Amber Broadcast hangat persis mockup)
    ctx.fillStyle = "#f59e0b";
    ctx.font = '800 144px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("0 - 0", w / 2, 224);

    // Kode Tim Away
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 124px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(info.awayCode, w / 2 + 178, 224);

    // Footer waktu pertandingan
    ctx.fillStyle = "#10b981";
    ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("BABAK 1  ·  20:00", w / 2, 358);
  });
}

/**
 * Baked soft contact shadow oval di tangga beton bawah kaki tiap kursi lipat.
 * Memberikan rasa menapak realistis pada 0% biaya shadow-map runtime.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  return makeTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.48);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.48)");
    grad.addColorStop(0.55, "rgba(15, 23, 42, 0.24)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

/**
 * Baked Ambient Occlusion gradient strip untuk sudut dalam anak tangga beton tribun.
 */
export function createStairAoTexture(): THREE.CanvasTexture {
  return makeTexture(64, 128, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.36)");
    grad.addColorStop(0.45, "rgba(15, 23, 42, 0.12)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

/**
 * Tekstur garis merah-putih tiang gawang futsal FIFA.
 */
export function createGoalStripeTexture(): THREE.CanvasTexture {
  return makeTexture(64, 512, (ctx, w, h) => {
    const stripes = 12;
    const sh = h / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#dc2626";
      ctx.fillRect(0, i * sh, w, sh + 1);
    }
  });
}

/**
 * Tekstur anyaman jaring nilon gawang futsal heksagonal/belah ketupat realistis (transparan).
 */
export function createGoalNetTexture(repeatX = 12, repeatY = 8): THREE.CanvasTexture {
  return makeTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(248, 250, 252, 0.94)";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";

      // Pola anyaman belah ketupat/nilon presisi yang seamless saat di-tile
      const step = 32;
      for (let x = -w; x <= w * 2; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x - h, h);
        ctx.stroke();
      }

      // Simpul tali kecil di setiap persilangan
      ctx.fillStyle = "rgba(255, 255, 255, 0.98)";
      for (let y = 0; y <= h; y += step / 2) {
        for (let x = 0; x <= w; x += step / 2) {
          if ((Math.round(x / (step / 2)) + Math.round(y / (step / 2))) % 2 === 0) {
            ctx.beginPath();
            ctx.arc(x, y, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Papan digital dinding Area Teknis (Team Fouls & Shot Clock) di antara 2 dugout.
 */
export function createFoulBoardTexture(): THREE.CanvasTexture {
  return makeTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#0b1120";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("TEAM FOULS & CLOCK", w / 2, 56);

    // Skor & Clock Tengah
    ctx.fillStyle = "#111827";
    ctx.fillRect(36, 86, w - 72, 134);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 86, w - 72, 134);

    ctx.fillStyle = "#f59e0b";
    ctx.font = '800 94px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText("18:42", w / 2, 184);

    // Kotak Pelanggaran Home vs Away
    const drawTeam = (x: number, label: string, fouls: number, color: string) => {
      ctx.fillStyle = "#111827";
      ctx.fillRect(x, 248, 206, 224);
      ctx.fillStyle = color;
      ctx.fillRect(x, 248, 206, 10);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = '800 42px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillText(label, x + 103, 306);

      ctx.fillStyle = "#ef4444";
      ctx.font = '800 92px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillText(String(fouls), x + 103, 404);

      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i < fouls ? "#ef4444" : "#1e293b";
        ctx.beginPath();
        ctx.arc(x + 38 + i * 32, 448, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawTeam(36, "BTS", 2, "#059669");
    drawTeam(270, "BSP", 3, "#3b82f6");
  });
}

/**
 * Tekstur kayu arsitektural (Oak hangat Home, Dark Walnut Away, & Cedar Nordik Sauna).
 */
export function createWoodPlankTexture(
  tone: "oak" | "walnut" | "cedar",
  repeatX = 2,
  repeatY = 2,
): THREE.CanvasTexture {
  const rand = mulberry32(tone === "oak" ? 4109 : tone === "walnut" ? 5519 : 7723);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      const base =
        tone === "oak"
          ? [188, 142, 88]
          : tone === "walnut"
            ? [84, 58, 42]
            : [204, 132, 68];
      ctx.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`;
      ctx.fillRect(0, 0, w, h);

      const plankCount = tone === "cedar" ? 8 : 4;
      const pw = w / plankCount;
      for (let i = 0; i < plankCount; i++) {
        const x0 = i * pw;
        const delta = (rand() - 0.5) * 16;
        const r = Math.min(255, Math.max(0, base[0] + delta));
        const g = Math.min(255, Math.max(0, base[1] + delta * 0.8));
        const b = Math.min(255, Math.max(0, base[2] + delta * 0.6));
        ctx.fillStyle = `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
        ctx.fillRect(x0, 0, pw, h);

        for (let s = 0; s < 18; s++) {
          const sx = x0 + rand() * pw;
          ctx.fillStyle =
            rand() > 0.5
              ? tone === "walnut"
                ? "rgba(22, 14, 10, 0.18)"
                : "rgba(74, 38, 12, 0.08)"
              : "rgba(255, 232, 198, 0.06)";
          ctx.fillRect(sx, 0, 1.5, h);
        }

        ctx.fillStyle = tone === "walnut" ? "rgba(15, 10, 8, 0.55)" : "rgba(45, 24, 10, 0.36)";
        ctx.fillRect(x0, 0, 1.6, h);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Plakat Header Brushed Aluminum untuk Portal Mix Zone (GARUDA ARENA, HOME · BINTANG TIMUR, AWAY · BLACK STEEL).
 */
export function createBrushedHeaderTexture(text: string): THREE.CanvasTexture {
  return makeTexture(1024, 160, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, "#cfd6de");
    grad.addColorStop(0.35, "#e8edf3");
    grad.addColorStop(0.65, "#d8dfe7");
    grad.addColorStop(1, "#c5cdd6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Serat brushed aluminum halus horizontal
    ctx.fillStyle = "rgba(15, 23, 42, 0.035)";
    for (let y = 0; y < h; y += 4) {
      ctx.fillRect(0, y, w, 1);
    }

    // Bevel garis bawah tipis
    ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
    ctx.fillRect(0, h - 4, w, 4);

    ctx.fillStyle = "#111827";
    ctx.font = '800 76px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}

/**
 * Tekstur ubin batu slate gelap format besar (Ruang Ganti, Shower & Recovery Spa).
 */
export function createSlateTileTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const rand = mulberry32(8831);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#333a44";
      ctx.fillRect(0, 0, w, h);
      const cols = 2;
      const rows = 2;
      const tw = w / cols;
      const th = h / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const shade = 48 + Math.round((rand() - 0.5) * 10);
          ctx.fillStyle = `rgb(${shade},${shade + 4},${shade + 9})`;
          ctx.fillRect(c * tw + 2, r * th + 2, tw - 4, th - 4);
        }
      }

      // Micro-grain batu alam slate
      for (let i = 0; i < 4200; i++) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.032)" : "rgba(0,0,0,0.06)";
        ctx.fillRect(x, y, 2, 2);
      }

      // Garis nat antar batu slate
      ctx.strokeStyle = "rgba(15, 20, 28, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tw, 0);
      ctx.lineTo(tw, h);
      ctx.moveTo(0, th);
      ctx.lineTo(w, th);
      ctx.stroke();
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Layar Taktik Futsal 75" (Ruang Meeting Pemain) — skema formasi 1-2-1 & panah pergerakan.
 */
export function createTacticalBoardTexture(): THREE.CanvasTexture {
  return makeTexture(1024, 576, (ctx, w, h) => {
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);

    // Lapangan futsal kontras tinggi di layar taktik 75"
    const padX = 72;
    const padY = 58;
    const cw = w - padX * 2;
    const ch = h - padY * 2;

    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(padX, padY, cw, ch);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.strokeRect(padX, padY, cw, ch);

    // Garis tengah & lingkaran
    ctx.beginPath();
    ctx.moveTo(w / 2, padY);
    ctx.lineTo(w / 2, padY + ch);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 74, 0, Math.PI * 2);
    ctx.stroke();

    // Area penalti kiri & kanan
    ctx.beginPath();
    ctx.arc(padX, h / 2, 138, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(padX + cw, h / 2, 138, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.stroke();

    // Panah rotasi formasi taktik futsal 1-2-1 kontras tinggi
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 5.5;
    const drawCurveArrow = (x1: number, y1: number, cx: number, cy: number, x2: number, y2: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.stroke();
      const ang = Math.atan2(y2 - cy, x2 - cx);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 16 * Math.cos(ang - 0.45), y2 - 16 * Math.sin(ang - 0.45));
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 16 * Math.cos(ang + 0.45), y2 - 16 * Math.sin(ang + 0.45));
      ctx.stroke();
    };
    drawCurveArrow(360, 170, 490, 118, 635, 175);
    drawCurveArrow(640, 398, 510, 456, 365, 398);
    drawCurveArrow(240, 290, 320, 220, 415, 250);
    drawCurveArrow(605, 265, 710, 235, 790, 285);

    // Titik pemain Home (emerald) & Away (navy)
    const drawDot = (x: number, y: number, color: string, label: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, y + 1);
    };
    drawDot(245, 288, "#dc2626", "1");
    drawDot(390, 188, "#dc2626", "10");
    drawDot(390, 388, "#dc2626", "18");
    drawDot(555, 288, "#dc2626", "11");
    drawDot(755, 288, "#1e3a8a", "9");
    drawDot(665, 200, "#1e3a8a", "7");
    drawDot(665, 376, "#1e3a8a", "4");
  });
}

/**
 * Tekstur jersey futsal tergantung di loker (Home Merah-Putih / Away Navy-Putih).
 */
export function createJerseyTexture(numberText: string, variant: "home" | "away"): THREE.CanvasTexture {
  const main = variant === "home" ? "#b91c1c" : "#1d4ed8";
  const side = "#f8fafc";
  return makeTexture(256, 320, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Badan jersey
    ctx.fillStyle = main;
    ctx.fillRect(42, 34, 172, 264);
    // Lengan kiri-kanan
    ctx.fillRect(8, 44, 42, 92);
    ctx.fillRect(206, 44, 42, 92);
    // Panel samping putih sporty (sesuai concept render!)
    ctx.fillStyle = side;
    ctx.fillRect(42, 118, 22, 180);
    ctx.fillRect(192, 118, 22, 180);
    // Kerah leher V-neck
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(96, 34);
    ctx.lineTo(128, 66);
    ctx.lineTo(160, 34);
    ctx.closePath();
    ctx.fill();
    // Nomor punggung/dada tajam
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 96px "Barlow Condensed", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(numberText, w / 2, 176);
  });
}

/**
 * Label signage arsitektur (TIMUR/BARAT/UTARA/SELATAN, BLOK T-1..S-2, B1..B6).
 */
export function createSignTexture(
  text: string,
  options: {
    width?: number;
    height?: number;
    bg?: string;
    fg?: string;
    fontSize?: number;
    border?: string;
  } = {},
): THREE.CanvasTexture {
  const {
    width = 512,
    height = 128,
    bg = "transparent",
    fg = "#0f172a",
    fontSize = 76,
    border,
  } = options;

  return makeTexture(width, height, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    if (bg !== "transparent") {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }
    ctx.fillStyle = fg;
    ctx.font = `800 ${fontSize}px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, w / 2, h / 2 + 2);
  });
}


/**
 * Papan Skor LED Futsal Wall-Mounted Ultrathin (Dinding Ujung Utara & Selatan, standar FIFA/PFL).
 */
export function createFutsalWallScoreboardTexture(info: ScoreboardInfo): THREE.CanvasTexture {
  return makeTexture(1280, 288, (ctx, w, h) => {
    ctx.fillStyle = "#090e1a";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#10b981";
    ctx.fillRect(0, 0, w, 8);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, h - 6, w, 6);

    ctx.fillStyle = "rgba(255,255,255,0.025)";
    for (let y = 12; y < h - 8; y += 6) ctx.fillRect(0, y, w, 2);

    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${info.competition.toUpperCase()}  ·  INDONESIA FUTSAL ARENA`, w / 2, 42);

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(62, 86, 14, 134);
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 108px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(info.homeCode, 96, 158);
    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("FOULS: 2", 98, 232);

    ctx.fillStyle = "#111827";
    ctx.fillRect(w / 2 - 220, 78, 440, 174);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.strokeRect(w / 2 - 220, 78, 440, 174);

    ctx.fillStyle = "#f59e0b";
    ctx.font = '800 116px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("0 - 0", w / 2, 148);

    ctx.fillStyle = "#34d399";
    ctx.font = '800 38px "Barlow Condensed", monospace';
    ctx.fillText("18:45  ·  BABAK 1", w / 2, 224);

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(w - 76, 86, 14, 134);
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 108px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(info.awayCode, w - 96, 158);
    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("FOULS: 3", w - 98, 232);
  });
}

/**
 * Label Dual-Stream Tong Sampah Stadion (ORGANIK + DAUR ULANG).
 */
export function createWasteBinLabelTexture(): THREE.CanvasTexture {
  return makeTexture(512, 240, (ctx, w, h) => {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#065f46";
    ctx.fillRect(10, 10, w / 2 - 16, h - 20);
    ctx.fillStyle = "#34d399";
    ctx.fillRect(10, 10, w / 2 - 16, 18);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 34px "Barlow Condensed", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ORGANIK", w * 0.25, h * 0.48);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("Sisa Makanan & Kertas", w * 0.25, h * 0.74);

    ctx.fillStyle = "#1e3a8a";
    ctx.fillRect(w / 2 + 6, 10, w / 2 - 16, h - 20);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(w / 2 + 6, 10, w / 2 - 16, 18);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 34px "Barlow Condensed", sans-serif';
    ctx.fillText("DAUR ULANG", w * 0.75, h * 0.48);
    ctx.fillStyle = "#bae6fd";
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText("Botol Plastik & Kaleng", w * 0.75, h * 0.74);
  });
}

/**
 * Layar Preview Monitor di Ruang Komentator & Siaran TV (WIDE COURT / TACTICAL / STATS).
 */
export function createBroadcastMonitorTexture(
  variant: "court" | "tactical" | "stats",
): THREE.CanvasTexture {
  return makeTexture(512, 288, (ctx, w, h) => {
    ctx.fillStyle = "#09111f";
    ctx.fillRect(0, 0, w, h);

    if (variant === "court") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(16, 40, w - 32, h - 56);
      ctx.fillStyle = "#1d63dc";
      ctx.fillRect(62, 66, w - 124, h - 108);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(62, 66, w - 124, h - 108);
      ctx.beginPath();
      ctx.moveTo(w / 2, 66);
      ctx.lineTo(w / 2, h - 42);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 12, 28, 0, Math.PI * 2);
      ctx.stroke();
    } else if (variant === "tactical") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(16, 40, w - 32, h - 56);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(52, 62, w - 104, h - 102);
      const pts: Array<[number, number, string]> = [
        [120, 145, "#ef4444"],
        [195, 105, "#ef4444"],
        [205, 188, "#ef4444"],
        [280, 148, "#ef4444"],
        [345, 118, "#3b82f6"],
        [345, 178, "#3b82f6"],
        [405, 145, "#3b82f6"],
      ];
      pts.forEach(([px, py, col]) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(16, 40, w - 32, h - 56);
      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText("LIVE MATCH STATS · BTS vs BSP", 32, 74);
      const rows: Array<[string, string, number]> = [
        ["POSSESSION", "54%  |  46%", 0.54],
        ["SHOTS ON TARGET", "8  |  6", 0.58],
        ["PASS ACCURACY", "89%  |  85%", 0.62],
        ["TEAM FOULS", "2  |  3", 0.4],
      ];
      rows.forEach(([lbl, val, ratio], i) => {
        const y = 112 + i * 40;
        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 14px monospace";
        ctx.fillText(lbl, 32, y);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(val, 352, y);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(32, y + 8, 448, 8);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(32, y + 8, 448 * ratio, 8);
      });
    }

    ctx.fillStyle = "rgba(2, 6, 23, 0.85)";
    ctx.fillRect(16, 12, w - 32, 26);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(32, 25, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 13px monospace";
    ctx.fillText(
      variant === "court"
        ? "PGM · CAM-1 MAIN WIDE"
        : variant === "tactical"
          ? "PVW · TACTICAL OVERHEAD"
          : "DATA · BROADCAST TELEMETRY",
      46,
      29,
    );
  });
}

/**
 * Tekstur karpet tenun wol (Woven Wool Area Rug) untuk VIP Lounge & Security Break Zone.
 */
export function createWovenRugTexture(tone: "oatmeal" | "slate" = "oatmeal"): THREE.CanvasTexture {
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = tone === "oatmeal" ? "#cdc6bc" : "#3a424f";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 4) {
        ctx.fillStyle = y % 8 === 0 ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.07)";
        ctx.fillRect(0, y, w, 2);
      }
      for (let x = 0; x < w; x += 6) {
        ctx.fillStyle = "rgba(255,255,255,0.04)";
        ctx.fillRect(x, 0, 2, h);
      }
    },
    { srgb: true, wrap: true, repeatX: 5, repeatY: 5 },
  );
}

/**
 * Layar TV OLED 65" Siaran Langsung Futsal di VIP Hospitality Lounge.
 */
export function createLiveBroadcastTvTexture(): THREE.CanvasTexture {
  return makeTexture(640, 360, (ctx, w, h) => {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1963d4";
    ctx.beginPath();
    ctx.moveTo(40, 110);
    ctx.lineTo(w - 40, 110);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.fillRect(0, 0, w, 110);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 24; c++) {
        ctx.fillStyle = (r + c) % 4 === 0 ? "#64748b" : "#2563eb";
        ctx.fillRect(14 + c * 26, 20 + r * 20, 18, 12);
      }
    }

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, 110);
    ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w / 2, 232, 68, 36, 0, 0, Math.PI * 2);
    ctx.stroke();

    const drawPlayer = (px: number, py: number, jersey: string) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(px - 8, py + 24, 6, 24);
      ctx.fillRect(px + 2, py + 24, 6, 24);
      ctx.fillStyle = jersey;
      ctx.fillRect(px - 12, py - 8, 24, 34);
      ctx.fillStyle = "#e2b99b";
      ctx.beginPath();
      ctx.arc(px, py - 18, 9, 0, Math.PI * 2);
      ctx.fill();
    };
    drawPlayer(248, 214, "#dc2626");
    drawPlayer(365, 224, "#f8fafc");
    drawPlayer(165, 184, "#dc2626");
    drawPlayer(455, 190, "#f8fafc");
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(312, 256, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(9, 14, 26, 0.9)";
    ctx.fillRect(18, 16, 276, 38);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(18, 16, 52, 38);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIVE", 44, 36);
    ctx.fillText("BTS  0 - 0  BSP   18:45", 184, 36);
  });
}

/**
 * 6 Feed Kamera CCTV Live Prosedural untuk Security & CCTV Command Center.
 */
export function createCctvFeedTexture(
  camId: string,
  title: string,
  type: "court" | "tunnel" | "gates" | "stands" | "vip" | "telemetry",
): THREE.CanvasTexture {
  return makeTexture(640, 360, (ctx, w, h) => {
    ctx.fillStyle = "#09111f";
    ctx.fillRect(0, 0, w, h);

    if (type === "court") {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(24, 48, 592, 275);
      ctx.fillStyle = "#1d63dc";
      ctx.fillRect(92, 85, 456, 210);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.strokeRect(92, 85, 456, 210);
      ctx.beginPath();
      ctx.moveTo(320, 85);
      ctx.lineTo(320, 295);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(320, 190, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(92, 190, 56, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(548, 190, 56, Math.PI / 2, Math.PI * 1.5);
      ctx.stroke();
    } else if (type === "tunnel") {
      ctx.fillStyle = "#334155";
      ctx.fillRect(24, 48, 592, 275);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(140, 323);
      ctx.lineTo(255, 145);
      ctx.lineTo(385, 145);
      ctx.lineTo(500, 323);
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(320, 323);
      ctx.lineTo(320, 150);
      ctx.stroke();
      ctx.fillStyle = "#b45309";
      ctx.fillRect(40, 95, 120, 180);
      ctx.fillRect(480, 95, 120, 180);
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(265, 165, 110, 60);
    } else if (type === "gates") {
      ctx.fillStyle = "#243040";
      ctx.fillRect(24, 48, 592, 275);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = "#475569";
        ctx.fillRect(95 + i * 125, 160, 56, 130);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(108 + i * 125, 174, 30, 12);
      }
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(190, 72, 260, 38);
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 20px monospace";
      ctx.fillText("GATE B · OPEN · QR OK", 208, 98);
    } else if (type === "stands") {
      ctx.fillStyle = "#273447";
      ctx.fillRect(24, 48, 592, 275);
      for (let r = 0; r < 6; r++) {
        for (let s = 0; s < 16; s++) {
          ctx.fillStyle = (r + s) % 5 === 0 ? "#64748b" : "#2563eb";
          ctx.fillRect(58 + s * 33, 95 + r * 34, 22, 20);
        }
      }
    } else if (type === "vip") {
      ctx.fillStyle = "#3b2d22";
      ctx.fillRect(24, 48, 592, 275);
      ctx.fillStyle = "#c8a986";
      ctx.fillRect(85, 195, 220, 82);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(390, 96, 175, 102);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(402, 108, 151, 78);
    } else {
      ctx.fillStyle = "#0b1526";
      ctx.fillRect(24, 48, 592, 275);
      ctx.fillStyle = "#10b981";
      ctx.font = "bold 20px monospace";
      ctx.fillText("ACCESS CONTROL · ALL GATES NOMINAL", 48, 96);
      const rows: Array<[string, string, string]> = [
        ["GATE A (VIP BARAT)", "ONLINE · 142 PAX", "#34d399"],
        ["GATE B (TIMUR)", "ONLINE · 218 PAX", "#34d399"],
        ["GATE C (SELATAN)", "ONLINE · 164 PAX", "#34d399"],
        ["GATE D (UTARA)", "ONLINE · 119 PAX", "#34d399"],
        ["MIX ZONE RFID", "LOCKED · AUTH OK", "#38bdf8"],
        ["FIRE & SMOKE", "0 ALERTS · 21.4°C", "#34d399"],
      ];
      rows.forEach(([k, v, col], idx) => {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "18px monospace";
        ctx.fillText(k, 48, 140 + idx * 30);
        ctx.fillStyle = col;
        ctx.fillText(v, 360, 140 + idx * 30);
      });
    }

    ctx.fillStyle = "rgba(2,6,23,0.78)";
    ctx.fillRect(24, 20, 592, 32);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(42, 36, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`REC  ${camId} · ${title}`, 58, 42);
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("1080P · 60FPS · LIVE", 435, 42);
  });
}

export function createServerRackTexture(): THREE.CanvasTexture {
  return makeTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#090d14";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const y = 16 + i * 30;
      ctx.fillStyle = "#161f2e";
      ctx.fillRect(14, y, 228, 24);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(22, y + 5, 130, 14);
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle =
          k === 0
            ? "#10b981"
            : k === 1
              ? "#38bdf8"
              : i % 4 === 0 && k === 2
                ? "#f59e0b"
                : "#22c55e";
        ctx.fillRect(170 + k * 13, y + 9, 7, 6);
      }
    }
  });
}

export function createShiftRosterTexture(): THREE.CanvasTexture {
  return makeTexture(512, 340, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("24H SECURITY SHIFT ROSTER · MATCHDAY", 28, 46);
    const shifts: Array<[string, string, string]> = [
      ["SHIFT PAGI  (07-15)", "Alamsyah S. · Bagus W.", "#34d399"],
      ["SHIFT SORE  (15-23)", "Rangga P. · I Made S. [AKTIF]", "#38bdf8"],
      ["SHIFT MALAM (23-07)", "Satjan L. · F. Xaverius", "#94a3b8"],
      ["GATE PATROL", "Unit Alpha-1 · Alpha-2", "#fbbf24"],
    ];
    shifts.forEach(([k, v, col], i) => {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(28, 72 + i * 58, 456, 46);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "bold 15px monospace";
      ctx.fillText(k, 42, 100 + i * 58);
      ctx.fillStyle = col;
      ctx.font = "15px sans-serif";
      ctx.fillText(v, 230, 100 + i * 58);
    });
  });
}

export function createEvacMapTexture(): THREE.CanvasTexture {
  return makeTexture(512, 384, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("STADIUM EVACUATION & CCTV ZONING", 44, 54);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 128, 376, 205);
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3;
    ctx.strokeRect(156, 168, 200, 125);
    ctx.strokeStyle = "#38bdf8";
    ctx.strokeRect(68, 76, 376, 48);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(256, 98, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#34d399";
    ctx.font = "bold 14px monospace";
    ctx.fillText("YOU ARE HERE · COMMAND HUB", 142, 352);
  });
}

/**
 * ============================================================================
 * V13 EXTERIOR PROCEDURAL PBR TEXTURES (Aspal, Paving Plaza, Rumput, Kanstin)
 * ============================================================================
 */

export function createAsphaltPbrSet(
  isDaylight: boolean,
  repeatX = 8,
  repeatY = 8,
): PbrTextureSet {
  const rand = mulberry32(1301);
  const size = 256;
  const baseLum = isDaylight ? 50 : 28;

  const grain = new Float32Array(size * size);
  for (let i = 0; i < grain.length; i++) {
    grain[i] = (rand() - 0.5) * 2;
  }

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const blotch =
            Math.sin((x / w) * Math.PI * 2) * Math.cos((y / h) * Math.PI * 2) * 3.5;
          const micro = grain[i] * 11;
          const v = Math.max(12, Math.min(110, baseLum + blotch + micro));
          const p = i * 4;
          data[p] = Math.round(v * 0.94);
          data[p + 1] = Math.round(v * 0.98);
          data[p + 2] = Math.round(v * 1.08);
          data[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      // Agregat batu kerikil halus khas aspal hotmix
      for (let k = 0; k < 1200; k++) {
        const x = rand() * w;
        const y = rand() * h;
        const bright = rand() > 0.45;
        ctx.fillStyle = bright
          ? isDaylight
            ? "rgba(203, 213, 225, 0.14)"
            : "rgba(148, 163, 184, 0.08)"
          : "rgba(2, 6, 23, 0.24)";
        ctx.fillRect(x, y, 1.8, 1.8);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );

  const bumpMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < w * h; i++) {
        const v = Math.max(0, Math.min(255, Math.round(128 + grain[i] * 54)));
        const p = i * 4;
        data[p] = v;
        data[p + 1] = v;
        data[p + 2] = v;
        data[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  const roughnessMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < w * h; i++) {
        const v = Math.max(195, Math.min(248, Math.round(224 + grain[i] * 20)));
        const p = i * 4;
        data[p] = v;
        data[p + 1] = v;
        data[p + 2] = v;
        data[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Tekstur Paving Block / Batu Andesit Travertine untuk Plaza & Apron Stadion.
 */
export function createPlazaPavingPbrSet(
  isDaylight: boolean,
  repeatX = 12,
  repeatY = 12,
): PbrTextureSet {
  const rand = mulberry32(1307);
  const size = 256;
  const cols = 4;
  const rows = 4;
  const tw = size / cols;
  const th = size / rows;

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = isDaylight ? "#cfc9be" : "#646d7a";
      ctx.fillRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        const offsetX = r % 2 === 0 ? 0 : tw / 2;
        for (let c = -1; c <= cols; c++) {
          const x0 = c * tw + offsetX;
          const y0 = r * th;
          const delta = Math.round((rand() - 0.5) * 14);
          if (isDaylight) {
            ctx.fillStyle = `rgb(${220 + delta}, ${215 + delta}, ${205 + delta})`;
          } else {
            ctx.fillStyle = `rgb(${128 + delta}, ${136 + delta}, ${148 + delta})`;
          }
          ctx.fillRect(x0 + 1.5, y0 + 1.5, tw - 3, th - 3);
        }
      }

      // Micro-grain batu alam
      for (let i = 0; i < 3000; i++) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(30,41,59,0.06)";
        ctx.fillRect(x, y, 2, 2);
      }

      // Garis nat antar blok paving
      ctx.strokeStyle = isDaylight ? "rgba(71, 85, 105, 0.28)" : "rgba(15, 23, 42, 0.45)";
      ctx.lineWidth = 2;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * th);
        ctx.lineTo(w, r * th);
        ctx.stroke();
      }
      for (let r = 0; r < rows; r++) {
        const offsetX = r % 2 === 0 ? 0 : tw / 2;
        for (let c = 0; c <= cols; c++) {
          const x = (c * tw + offsetX) % w;
          ctx.beginPath();
          ctx.moveTo(x, r * th);
          ctx.lineTo(x, (r + 1) * th);
          ctx.stroke();
        }
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );

  const bumpMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = "rgb(155, 155, 155)";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgb(60, 60, 60)";
      ctx.lineWidth = 3;
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * th);
        ctx.lineTo(w, r * th);
        ctx.stroke();
      }
      for (let r = 0; r < rows; r++) {
        const offsetX = r % 2 === 0 ? 0 : tw / 2;
        for (let c = 0; c <= cols; c++) {
          const x = (c * tw + offsetX) % w;
          ctx.beginPath();
          ctx.moveTo(x, r * th);
          ctx.lineTo(x, (r + 1) * th);
          ctx.stroke();
        }
      }
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

/**
 * Tekstur Rumput Kompleks Olahraga dengan pola mowing stripes lembut & variasi organik.
 */
export function createCampusTurfPbrSet(
  isDaylight: boolean,
  repeatX = 14,
  repeatY = 14,
): PbrTextureSet {
  const rand = mulberry32(1319);
  const size = 256;

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = isDaylight ? "#5b8942" : "#21361b";
      ctx.fillRect(0, 0, w, h);

      // Mowing stripes sangat halus agar tetap natural dari sudut tinggi
      const stripeH = h / 4;
      for (let s = 0; s < 4; s++) {
        ctx.fillStyle =
          s % 2 === 0
            ? isDaylight
              ? "rgba(255, 255, 255, 0.016)"
              : "rgba(255, 255, 255, 0.01)"
            : "rgba(15, 35, 10, 0.018)";
        ctx.fillRect(0, s * stripeH, w, stripeH);
      }

      // Organic tonal blotches (menghilangkan pola kotak berulang)
      for (let b = 0; b < 18; b++) {
        const bx = rand() * w;
        const by = rand() * h;
        const br = 24 + rand() * 52;
        const grad = ctx.createRadialGradient(bx, by, 2, bx, by, br);
        grad.addColorStop(
          0,
          rand() > 0.5
            ? isDaylight
              ? "rgba(125, 172, 82, 0.08)"
              : "rgba(45, 78, 36, 0.08)"
            : "rgba(28, 52, 20, 0.07)",
        );
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(bx - br, by - br, br * 2, br * 2);
      }

      // Micro-grain helai rumput halus
      for (let i = 0; i < 4800; i++) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillStyle =
          rand() > 0.5
            ? isDaylight
              ? "rgba(134, 185, 86, 0.1)"
              : "rgba(54, 92, 42, 0.1)"
            : isDaylight
              ? "rgba(42, 74, 28, 0.1)"
              : "rgba(12, 24, 10, 0.16)";
        ctx.fillRect(x, y, 2, 2);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );

  return {
    map,
    dispose: () => {
      map.dispose();
    },
  };
}

/**
 * Tekstur Kanstin Hitam-Putih khas kompleks stadion Indonesia (GBK / Indonesia Arena).
 */
export function createCurbStripeTexture(repeatX = 10): THREE.CanvasTexture {
  const rand = mulberry32(1327);
  return makeTexture(
    256,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, 0, w / 2, h);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(w / 2, 0, w / 2, h);

      // Patina debu jalan tipis di tepi bawah kanstin
      const grad = ctx.createLinearGradient(0, h * 0.55, 0, h);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0.28)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, h * 0.55, w, h * 0.45);

      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)";
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY: 1 },
  );
}

/**
 * Tekstur Speed Bump (Polisi Tidur) Kuning-Hitam reflektif.
 */
export function createSpeedBumpTexture(repeatX = 6): THREE.CanvasTexture {
  return makeTexture(
    128,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, w / 2, h);
      ctx.fillStyle = "#111827";
      ctx.fillRect(w / 2, 0, w / 2, h);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(0, 0, w, 8);
    },
    { srgb: true, wrap: true, repeatX, repeatY: 1 },
  );
}

/**
 * Baked soft contact shadow persegi-membulat khusus kolong mobil, motor & bus.
 */
export function createVehicleContactShadowTexture(): THREE.CanvasTexture {
  return makeTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, 2);
    const grad = ctx.createRadialGradient(0, 0, 14, 0, 0, w * 0.48);
    grad.addColorStop(0, "rgba(2, 6, 23, 0.62)");
    grad.addColorStop(0.62, "rgba(2, 6, 23, 0.34)");
    grad.addColorStop(1, "rgba(2, 6, 23, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, w * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
}

/**
 * Tekstur pendaran cahaya lampu jalan / bollard di permukaan aspal untuk Mode Malam (0 PointLight cost).
 */
export function createNightLightPoolTexture(): THREE.CanvasTexture {
  return makeTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w * 0.5);
    grad.addColorStop(0, "rgba(254, 240, 138, 0.42)");
    grad.addColorStop(0.45, "rgba(253, 224, 71, 0.16)");
    grad.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
}

/**
 * Marka Slot Parkir Disabilitas (Biru + Simbol Kursi Roda Internasional) di aspal P1.
 */
export function createDisabledBayTexture(): THREE.CanvasTexture {
  return makeTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Simbol Kursi Roda Internasional
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.arc(118, 285, 44, 0.35, Math.PI * 1.65);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(126, 184, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(124, 208);
    ctx.lineTo(124, 260);
    ctx.lineTo(172, 260);
    ctx.lineTo(190, 306);
    ctx.stroke();
  });
}

/**
 * Marka Zona Drop-Off Penonton (Kuning arsiran + teks DROP-OFF ONLY).
 */
export function createDropOffZoneTexture(): THREE.CanvasTexture {
  return makeTexture(1024, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Arsiran diagonal ujung kiri & kanan
    ctx.strokeStyle = "rgba(250, 204, 21, 0.72)";
    ctx.lineWidth = 8;
    for (let x = -40; x < 230; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, h - 10);
      ctx.lineTo(x + 70, 10);
      ctx.stroke();
    }
    for (let x = w - 230; x < w + 40; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, h - 10);
      ctx.lineTo(x + 70, 10);
      ctx.stroke();
    }

    ctx.fillStyle = "#facc15";
    ctx.font = '800 58px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DROP-OFF  ·  PENONTON", w / 2, h / 2 + 2);
  });
}

/**
 * ============================================================================
 * V13 FASE 3 — SIGNAGE FASAD, TOTEM MATCHDAY, PYLON & PAGAR PERIMETER
 * ============================================================================
 */

/**
 * Tekstur Kisi Besi Vertikal Pagar Perimeter (transparan dengan alphaTest agar ringan & castShadow).
 */
export function createPerimeterFenceTexture(repeatX = 12): THREE.CanvasTexture {
  return makeTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#1e293b";
      // Rel horizontal atas & bawah
      ctx.fillRect(0, 6, w, 10);
      ctx.fillRect(0, h - 14, w, 10);
      // Kisi vertikal rapat
      for (let x = 6; x < w; x += 16) {
        ctx.fillRect(x, 6, 6, h - 16);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY: 1 },
  );
}

/**
 * Signage Portal Gerbang Utama Selatan (GARUDAFUTSAL · INDONESIA FUTSAL ARENA).
 */
export function createMainPortalSignTexture(): THREE.CanvasTexture {
  return makeTexture(1536, 224, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);

    // Strip aksen emerald & emas arsitektural
    ctx.fillStyle = "#059669";
    ctx.fillRect(0, 0, w, 14);
    ctx.fillStyle = "#d97706";
    ctx.fillRect(0, h - 10, w, 10);

    // Garis frame tipis
    ctx.strokeStyle = "rgba(226, 232, 240, 0.25)";
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 22, w - 28, h - 42);

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 92px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("GARUDAFUTSAL ARENA", w / 2, h * 0.44);

    ctx.fillStyle = "#34d399";
    ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("INDONESIA FUTSAL ARENA  ·  MAIN ENTRANCE", w / 2, h * 0.78);
  });
}

/**
 * Pylon Landmark Vertikal di Persimpangan Jalan Raya Arteri Selatan.
 */
export function createPylonSignTexture(): THREE.CanvasTexture {
  return makeTexture(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);

    // Header Emerald Brand Block
    ctx.fillStyle = "#059669";
    ctx.fillRect(0, 0, w, 240);
    ctx.fillStyle = "#d97706";
    ctx.fillRect(0, 240, w, 14);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 76px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText("GARUDAFUTSAL", w / 2, 102);
    ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = "#d1fae5";
    ctx.fillText("INDONESIA FUTSAL ARENA", w / 2, 178);

    // Blok Arah Parkir & Gate
    const items: Array<{ badge: string; title: string; dir: string; accent: string }> = [
      { badge: "GATE A–D", title: "ARENA UTAMA", dir: "↑ LURUS", accent: "#10b981" },
      { badge: "P1", title: "PARKIR MOBIL", dir: "BELOK KANAN →", accent: "#38bdf8" },
      { badge: "P2", title: "PARKIR MOTOR", dir: "← BELOK KIRI", accent: "#f59e0b" },
      { badge: "VIP", title: "DROP-OFF & BUS", dir: "↑ RING ROAD", accent: "#a78bfa" },
    ];

    items.forEach((it, idx) => {
      const y0 = 296 + idx * 168;
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(28, y0, w - 56, 140);
      ctx.fillStyle = it.accent;
      ctx.fillRect(28, y0, 14, 140);

      ctx.textAlign = "left";
      ctx.fillStyle = it.accent;
      ctx.font = '800 32px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillText(it.badge, 62, y0 + 40);

      ctx.fillStyle = "#f8fafc";
      ctx.font = '800 44px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillText(it.title, 62, y0 + 88);

      ctx.textAlign = "right";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(it.dir, w - 48, y0 + 114);
    });
  });
}

/**
 * Layar LED Matchday Totem Vertikal di South Forecourt (sinkron dinamis dengan dropdown match).
 */
export function createMatchdayTotemTexture(info: ScoreboardInfo): THREE.CanvasTexture {
  return makeTexture(512, 896, (ctx, w, h) => {
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, 0, w, h);

    // Strip header emerald & scanlines halus
    ctx.fillStyle = "#059669";
    ctx.fillRect(0, 0, w, 18);
    ctx.fillStyle = "rgba(255,255,255,0.025)";
    for (let y = 24; y < h; y += 8) ctx.fillRect(0, y, w, 2);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Badge MATCHDAY
    ctx.fillStyle = "#d97706";
    ctx.fillRect(106, 56, 300, 52);
    ctx.fillStyle = "#090d16";
    ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("MATCHDAY LIVE", w / 2, 83);

    // Kompetisi
    ctx.fillStyle = "#94a3b8";
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(info.competition.toUpperCase(), w / 2, 160);

    // Home vs Away Box
    ctx.fillStyle = "#111827";
    ctx.fillRect(36, 210, w - 72, 340);
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 210, w - 72, 340);

    ctx.fillStyle = "#dc2626";
    ctx.fillRect(52, 232, 16, 118);
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 108px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText(info.homeCode, w / 2, 294);

    ctx.fillStyle = "#f59e0b";
    ctx.font = '800 48px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText("VS", w / 2, 380);

    ctx.fillStyle = "#2563eb";
    ctx.fillRect(52, 412, 16, 118);
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 108px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText(info.awayCode, w / 2, 472);

    // Info Gate & Verifier
    ctx.fillStyle = "#10b981";
    ctx.font = '800 38px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText("OPEN GATE  ·  18:00 WIB", w / 2, 628);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(36, 682, w - 72, 162);
    ctx.fillStyle = "#f8fafc";
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("SIAPKAN QR E-TICKET ANDA", w / 2, 734);
    ctx.fillStyle = "#34d399";
    ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("GATE A–D  ·  VIP LOUNGE", w / 2, 788);
  });
}

/**
 * Totem Wayfinding Zona Eksterior (P1 Mobil, P2 Motor, Gate Timur/Utara, Bus Tim).
 */
export function createWayfindingTotemTexture(
  code: string,
  title: string,
  subtitle: string,
  accent = "#10b981",
): THREE.CanvasTexture {
  return makeTexture(384, 640, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, 170);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 94px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText(code, w / 2, 92);

    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 44px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText(title, w / 2, 268);

    ctx.fillStyle = "#334155";
    ctx.fillRect(42, 326, w - 84, 4);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, w / 2, 412);

    ctx.fillStyle = accent;
    ctx.font = '800 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText("GARUDAFUTSAL", w / 2, 560);
  });
}

/**
 * Header Portal Gate Stadion V14 (Badge Huruf A/B/C/D + Nama Tribun + Rute Blok).
 */
export function createGateHeaderTexture(
  letter: string,
  title: string,
  subtitle: string,
  accent = "#059669",
): THREE.CanvasTexture {
  return makeTexture(1024, 192, (ctx, w, h) => {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);

    // Strip aksen atas & bawah
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, 10);
    ctx.fillStyle = "#334155";
    ctx.fillRect(0, h - 6, w, 6);

    // Kotak Badge Huruf Gate Besar di Kiri
    ctx.fillStyle = accent;
    ctx.fillRect(20, 22, 148, 148);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '800 108px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.fillText(letter, 94, 98);

    // Teks Utama Gate & Rute Blok di Kanan
    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = '800 72px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
    ctx.fillText(title, 198, 76);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(subtitle, 200, 138);
  });
}

/**
 * ============================================================================
 * V14 FASE 2 — TEKSTUR NATURAL LOBBY, CONCOURSE, F&B, MUSHOLA & RESTROOMS
 * ============================================================================
 */

/**
 * Lantai Terrazzo Krem-Hangat arsitektural (chip batu alam halus + kilap satin lembut).
 */
export function createTerrazzoPbrSet(
  isDaylight: boolean,
  repeatX = 12,
  repeatY = 12,
): PbrTextureSet {
  const rand = mulberry32(1401);
  const size = 256;

  const map = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = isDaylight ? "#e7e2d8" : "#787d86";
      ctx.fillRect(0, 0, w, h);

      // Garis nat sambungan pelat terrazzo besar (2x2 grid)
      ctx.strokeStyle = isDaylight ? "rgba(120, 113, 108, 0.22)" : "rgba(15, 23, 42, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Chip agregat terrazzo (travertine, abu-batu, amber hangat, putih kuarsa)
      const chipPalette = isDaylight
        ? ["#d6cfc2", "#b8afa2", "#c8a986", "#9ca3af", "#f5f2eb", "#8b7b6b"]
        : ["#5b616b", "#6e747e", "#877663", "#475569", "#94a3b8"];

      for (let i = 0; i < 620; i++) {
        const cx = rand() * w;
        const cy = rand() * h;
        const r = 1.4 + rand() * 3.8;
        ctx.fillStyle = chipPalette[Math.floor(rand() * chipPalette.length)];
        ctx.beginPath();
        ctx.moveTo(cx + r, cy);
        for (let k = 1; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2;
          const rr = r * (0.65 + rand() * 0.5);
          ctx.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.fill();
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );

  const roughnessMap = makeTexture(
    size,
    size,
    (ctx, w, h) => {
      ctx.fillStyle = "rgb(92, 92, 92)"; // Satin terrazzo ~0.36 roughness
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const v = Math.round(76 + rand() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(rand() * w, rand() * h, 3, 3);
      }
    },
    { srgb: false, wrap: true, repeatX, repeatY },
  );

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Keramik Subway Tile krem hangat untuk backsplash booth F&B & Coffee Bar.
 */
export function createSubwayTileTexture(repeatX = 4, repeatY = 2): THREE.CanvasTexture {
  const rand = mulberry32(1409);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#d6d1c8";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const cols = 4;
      const tw = w / cols;
      const th = h / rows;

      for (let r = 0; r < rows; r++) {
        const offX = r % 2 === 0 ? 0 : tw / 2;
        for (let c = -1; c <= cols; c++) {
          const shade = 242 + Math.round((rand() - 0.5) * 10);
          ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
          ctx.fillRect(c * tw + offX + 2, r * th + 2, tw - 4, th - 4);
        }
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Ubin Keramik Natural Format Besar (Abu-Krem Hangat) untuk Toilet Arena & Mushola.
 */
export function createRestroomTileTexture(repeatX = 4, repeatY = 4): THREE.CanvasTexture {
  const rand = mulberry32(1417);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#c9c4ba";
      ctx.fillRect(0, 0, w, h);
      const cols = 2;
      const rows = 2;
      const tw = w / cols;
      const th = h / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const base = 224 + Math.round((rand() - 0.5) * 8);
          ctx.fillStyle = `rgb(${base}, ${base - 3}, ${base - 8})`;
          ctx.fillRect(c * tw + 2, r * th + 2, tw - 4, th - 4);
        }
      }

      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(30,41,59,0.04)";
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Batu Andesit Anti-Selip Gelap untuk Tempat Wudhu & Area Basah (siap pakai Fase 3).
 */
export function createWetStoneTileTexture(repeatX = 5, repeatY = 3): THREE.CanvasTexture {
  const rand = mulberry32(1423);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#475569";
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const v = 88 + Math.round((rand() - 0.5) * 14);
          ctx.fillStyle = `rgb(${v}, ${v + 4}, ${v + 8})`;
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
      for (let i = 0; i < 3200; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.08)";
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Karpet Shaf Masjid Menerus Natural (Hijau-Sage Elegan + Garis Shaf Emas-Krem — siap pakai Fase 3).
 */
export function createMosqueCarpetTexture(repeatX = 4, repeatY = 5): THREE.CanvasTexture {
  const rand = mulberry32(1429);
  return makeTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#2f5946";
      ctx.fillRect(0, 0, w, h);

      // Tekstur tenun karpet lembut
      for (let i = 0; i < 5000; i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(10,30,20,0.06)";
        ctx.fillRect(rand() * w, rand() * h, 2, 2);
      }

      // Garis pembatas shaf krem-emas hangat
      ctx.fillStyle = "#d9c298";
      ctx.fillRect(0, 12, w, 8);
      ctx.fillStyle = "#b59663";
      ctx.fillRect(0, 22, w, 3);
      ctx.fillRect(0, 7, w, 3);

      // Motif lengkung mihrab tipis di setiap shaf
      ctx.strokeStyle = "rgba(217, 194, 152, 0.34)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(24, h - 18);
      ctx.lineTo(24, 92);
      ctx.quadraticCurveTo(w / 2, 34, w - 24, 92);
      ctx.lineTo(w - 24, h - 18);
      ctx.stroke();
    },
    { srgb: true, wrap: true, repeatX, repeatY },
  );
}

/**
 * Papan Menu F&B Hangat (Shared antara Express Kiosks Fase 2 & Garuda Food Hall Fase 4).
 */
export function createMenuBoardTexture(
  title: string,
  items: Array<[string, string]>,
): THREE.CanvasTexture {
  return makeTexture(384, 420, (ctx, w, h) => {
    ctx.fillStyle = "#1c1917";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#a87c51";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    ctx.fillStyle = "#f59e0b";
    ctx.font = '800 44px "Barlow Condensed", system-ui, sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(title, 28, 64);

    ctx.fillStyle = "#a87c51";
    ctx.fillRect(28, 82, 328, 3);

    items.forEach(([name, price], i) => {
      const y = 138 + i * 68;
      ctx.fillStyle = "#f5f2eb";
      ctx.font = '600 30px "Barlow Condensed", system-ui, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(name, 28, y);

      ctx.fillStyle = "#fde68a";
      ctx.font = '700 30px "Barlow Condensed", system-ui, sans-serif';
      ctx.textAlign = "right";
      ctx.fillText(price, 356, y);
    });
  });
}

/**
 * Layar Digital Jadwal Sholat & Penunjuk Arah Kiblat untuk Mihrab Paviliun Mushola.
 */
export function createPrayerScheduleTexture(): THREE.CanvasTexture {
  return makeTexture(640, 320, (ctx, w, h) => {
    ctx.fillStyle = "#091310";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#b59663";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    ctx.fillStyle = "#065f46";
    ctx.fillRect(14, 14, w - 28, 66);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fef3c7";
    ctx.font = '800 34px "Barlow Condensed", system-ui, sans-serif';
    ctx.fillText("MUSHOLA GARUDA ARENA  ·  ARAH KIBLAT (295°)", w / 2, 48);

    // Jam Digital Utama
    ctx.fillStyle = "#34d399";
    ctx.font = '800 76px "Barlow Condensed", monospace';
    ctx.fillText("18:15 WIB", w / 2, 142);

    // 5 Waktu Sholat
    const times: Array<[string, string]> = [
      ["SUBUH", "04:12"],
      ["DZUHUR", "11:44"],
      ["ASHAR", "15:06"],
      ["MAGHRIB", "17:58"],
      ["ISYA", "19:12"],
    ];
    const bw = (w - 48) / 5;
    times.forEach(([name, time], idx) => {
      const x0 = 24 + idx * bw;
      const isNext = idx === 3;
      ctx.fillStyle = isNext ? "#065f46" : "#11221c";
      ctx.fillRect(x0 + 4, 204, bw - 8, 92);
      ctx.strokeStyle = isNext ? "#34d399" : "#1e3a30";
      ctx.lineWidth = 2;
      ctx.strokeRect(x0 + 4, 204, bw - 8, 92);

      ctx.fillStyle = isNext ? "#fef3c7" : "#94a3b8";
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(name, x0 + bw / 2, 232);

      ctx.fillStyle = "#ffffff";
      ctx.font = '800 32px "Barlow Condensed", monospace';
      ctx.fillText(time, x0 + bw / 2, 270);
    });
  });
}