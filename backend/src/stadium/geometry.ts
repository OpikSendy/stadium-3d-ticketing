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
  capacity: 576,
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

// Geometri Lapangan Futsal Indoor v6 (20m x 40m) dengan 576 Kursi Lipat Ergonomis (6 Baris x 12 Kursi per Blok)
// Sinkron presisi 1:1 dengan IndoorArenaMesh.tsx v6:
// BASE_STEP_H=1.70, FRONT_TREAD=1.45 (68cm legroom Baris 1!), ROW_DEPTH=1.05, ROW_RISE=0.50
export function generateSugbkGeometry(): { blocks: BlockSpec[]; seats: SeatSpec[] } {
  const blocks: BlockSpec[] = [];
  const seats: SeatSpec[] = [];

  const ROWS = 6;
  const COLS = 12;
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
  }> = [
    { standCode: "EAST", standLabel: "Tribun Timur", prefix: "T", gate: "PINTU TIMUR-B", tier: "Kursi Lipat Ergonomis", price: 85_000 },
    { standCode: "WEST", standLabel: "Tribun Barat", prefix: "B", gate: "PINTU VIP-A", tier: "Kursi Lipat VIP", price: 95_000 },
    { standCode: "NORTH", standLabel: "Tribun Utara", prefix: "U", gate: "PINTU UTARA-C", tier: "Kursi Lipat Gawang", price: 65_000 },
    { standCode: "SOUTH", standLabel: "Tribun Selatan", prefix: "S", gate: "PINTU SELATAN-D", tier: "Kursi Lipat Gawang", price: 65_000 },
  ];

  for (const cfg of standConfigs) {
    const isEastWest = cfg.standCode === "EAST" || cfg.standCode === "WEST";
    const blockCount = 2;
    const seatSpacing = isEastWest ? 0.78 : 0.76;
    // Baris 1 mundur ke 15.88m / 26.28m -> ruang jalan & legroom depan bersih 68cm ke kaca balustrade!
    const baseDist = isEastWest ? 15.88 : 26.28;

    for (let b = 0; b < blockCount; b++) {
      const blockCode = `${cfg.prefix}-${b + 1}`;
      const blockId = `blk-${blockCode.toLowerCase()}`;

      // Utara +/-7.85m memberi tangga samping & side guardrail aman 1.17m di kiri-kanan portal Lorong Pemain
      const alongCenter = isEastWest
        ? b === 0
          ? -6.35
          : 6.35
        : cfg.standCode === "NORTH"
          ? b === 0
            ? -7.85
            : 7.85
          : b === 0
            ? -6.2
            : 6.2;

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
