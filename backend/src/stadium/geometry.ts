export interface BlockSpec {
  id: string;
  venueId: string;
  standCode: "EAST" | "WEST" | "NORTH" | "SOUTH";
  standLabel: string;
  blockCode: string;
  tier: string;
  gate: string;
  basePriceIdr: number;
  centerX: number;
  centerY: number;
  centerZ: number;
}

export interface SeatSpec {
  id: string;
  blockId: string;
  rowNo: number;
  seatNo: number;
  posX: number;
  posY: number;
  posZ: number;
}

export interface MatchSpec {
  id: string;
  venueId: string;
  competition: string;
  homeCode: string;
  homeTeam: string;
  awayCode: string;
  awayTeam: string;
  kickoffAt: string;
  status: "OPEN";
}

export const VENUE_SUGBK = {
  id: "venue-futsal-arena",
  slug: "indonesia-futsal-arena",
  name: "Indonesia Futsal Arena",
  city: "Jakarta",
  capacity: 1178,
};

export const SEED_MATCHES: MatchSpec[] = [
  {
    id: "match-pfl-final",
    venueId: VENUE_SUGBK.id,
    competition: "Final Pro Futsal League",
    homeCode: "BTS",
    homeTeam: "Bintang Timur",
    awayCode: "BSP",
    awayTeam: "Black Steel",
    kickoffAt: "2026-12-12T19:00:00+07:00",
    status: "OPEN",
  },
  {
    id: "match-aff-futsal",
    venueId: VENUE_SUGBK.id,
    competition: "Final ASEAN Futsal Championship",
    homeCode: "IDN",
    homeTeam: "Timnas Indonesia",
    awayCode: "THA",
    awayTeam: "Timnas Thailand",
    kickoffAt: "2026-12-19T16:30:00+07:00",
    status: "OPEN",
  },
];

// Geometri Lapangan Futsal Indoor V12 (20m x 40m) dengan 1.186 Kursi Lipat Ergonomis (9 Baris):
// - Timur (42m): 3 Blok x 9 Baris x 13 Kursi (T-1..T-3, 351 kursi) + 2 tangga aisle 2.20m (z = ±6.60m)
// - Barat (42m): 3 Blok x 9 Baris x 13 Kursi minus 20 kursi bukaan terowongan pemain (B-1..B-3, 331 kursi)
// - Utara & Selatan (29.6m): masing-masing 2 Blok x 9 Baris x 14 Kursi (U-1..U-2 & S-1..S-2, 252 + 252 kursi)
// Sinkron presisi 1:1 dengan IndoorArenaMesh.tsx V12:
// BASE_STEP_H=1.70, FRONT_TREAD=1.45 (68cm legroom Baris 1!), ROW_DEPTH=1.05, ROW_RISE=0.50, TOP_CONCOURSE_H=6.20
export function generateSugbkGeometry(): { blocks: BlockSpec[]; seats: SeatSpec[] } {
  const blocks: BlockSpec[] = [];
  const seats: SeatSpec[] = [];

  const ROWS = 9;
  const ROW_DEPTH = 1.05;
  const ROW_RISE = 0.5;
  const BASE_SEAT_Y = 2.13; // 1.70m top dinding retaining pit tribun + 0.43m tinggi kaki kursi lipat

  const standConfigs: Array<{
    standCode: "EAST" | "WEST" | "NORTH" | "SOUTH";
    standLabel: string;
    prefix: string;
    gate: string;
    tier: string;
    price: number;
    cols: number;
    seatSpacing: number;
    alongCenters: number[];
  }> = [
    {
      standCode: "EAST",
      standLabel: "Tribun Timur",
      prefix: "T",
      gate: "GATE B · TIMUR",
      tier: "Kursi Lipat Ergonomis",
      price: 85_000,
      cols: 13,
      seatSpacing: 0.82,
      alongCenters: [-13.2, 0.0, 13.2],
    },
    {
      standCode: "WEST",
      standLabel: "Tribun Barat",
      prefix: "B",
      gate: "GATE A · VIP BARAT",
      tier: "Kursi Lipat VIP",
      price: 95_000,
      cols: 13,
      seatSpacing: 0.82,
      alongCenters: [-13.2, 0.0, 13.2],
    },
    {
      standCode: "NORTH",
      standLabel: "Tribun Utara",
      prefix: "U",
      gate: "GATE A/B · UTARA",
      tier: "Kursi Lipat Gawang",
      price: 65_000,
      cols: 14,
      seatSpacing: 0.78,
      alongCenters: [-7.0, 7.0],
    },
    {
      standCode: "SOUTH",
      standLabel: "Tribun Selatan",
      prefix: "S",
      gate: "GATE C · SELATAN",
      tier: "Kursi Lipat Gawang",
      price: 65_000,
      cols: 14,
      seatSpacing: 0.78,
      alongCenters: [-7.0, 7.0],
    },
  ];

  for (const cfg of standConfigs) {
    const isEastWest = cfg.standCode === "EAST" || cfg.standCode === "WEST";
    const COLS = cfg.cols;
    const seatSpacing = cfg.seatSpacing;
    // Baris 1 mundur ke 15.88m / 26.28m -> ruang jalan & legroom depan bersih 68cm ke kaca balustrade!
    const baseDist = isEastWest ? 15.88 : 26.28;

    for (let b = 0; b < cfg.alongCenters.length; b++) {
      const blockCode = `${cfg.prefix}-${b + 1}`;
      const blockId = `blk-${blockCode.toLowerCase()}`;
      const alongCenter = cfg.alongCenters[b];

      const midDist = baseDist + ((ROWS - 1) / 2) * ROW_DEPTH;
      const midY = BASE_SEAT_Y + ((ROWS - 1) / 2) * ROW_RISE;

      let centerX = 0;
      let centerZ = 0;
      if (cfg.standCode === "EAST") {
        centerX = midDist;
        centerZ = alongCenter;
      } else if (cfg.standCode === "WEST") {
        centerX = -midDist;
        centerZ = alongCenter;
      } else if (cfg.standCode === "NORTH") {
        centerX = alongCenter;
        centerZ = -midDist;
      } else {
        centerX = alongCenter;
        centerZ = midDist;
      }

      blocks.push({
        id: blockId,
        venueId: VENUE_SUGBK.id,
        standCode: cfg.standCode,
        standLabel: cfg.standLabel,
        blockCode,
        tier: cfg.tier,
        gate: cfg.gate,
        basePriceIdr: cfg.price,
        centerX: Number(centerX.toFixed(2)),
        centerY: Number(midY.toFixed(2)),
        centerZ: Number(centerZ.toFixed(2)),
      });

      const blockWidth = (COLS - 1) * seatSpacing;
      for (let r = 0; r < ROWS; r++) {
        const dist = baseDist + r * ROW_DEPTH;
        const posY = BASE_SEAT_Y + r * ROW_RISE;

        for (let c = 0; c < COLS; c++) {
          // V14: Bukaan West Midfield Player Vomitory (BLOK B-2 Baris 1-4, kolom c=3..9 -> 64cm clearance dari dinding terowongan!)
          if (cfg.standCode === "WEST" && b === 1 && r < 4 && c >= 3 && c <= 9) {
            continue;
          }
          const offsetAlong = alongCenter - blockWidth / 2 + c * seatSpacing;
          let posX = 0;
          let posZ = 0;
          if (cfg.standCode === "EAST") {
            posX = dist;
            posZ = offsetAlong;
          } else if (cfg.standCode === "WEST") {
            posX = -dist;
            posZ = offsetAlong;
          } else if (cfg.standCode === "NORTH") {
            posX = offsetAlong;
            posZ = -dist;
          } else {
            posX = offsetAlong;
            posZ = dist;
          }

          seats.push({
            id: `${blockId}-r${r + 1}-s${c + 1}`,
            blockId,
            rowNo: r + 1,
            seatNo: c + 1,
            posX: Number(posX.toFixed(2)),
            posY: Number(posY.toFixed(2)),
            posZ: Number(posZ.toFixed(2)),
          });
        }
      }
    }
  }

  return { blocks, seats };
}
