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
