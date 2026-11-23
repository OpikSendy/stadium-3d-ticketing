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
  capacity: 320,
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

// Geometri Lapangan Futsal Indoor (20m x 40m) dengan 320 Kursi Lipat Ergonomis
export function generateSugbkGeometry(): { blocks: BlockSpec[]; seats: SeatSpec[] } {
  const blocks: BlockSpec[] = [];
  const seats: SeatSpec[] = [];

  const ROWS = 4;
  const COLS = 10;
  const ROW_DEPTH = 1.05;
  const ROW_RISE = 0.56;
  const SEAT_SPACING = 0.86;

  const standConfigs: Array<{
    standCode: "EAST" | "WEST" | "NORTH" | "SOUTH";
    standLabel: string;
    prefix: string;
    gate: string;
    tier: string;
    price: number;
  }> = [
    { standCode: "EAST", standLabel: "Tribun Timur", prefix: "T", gate: "PINTU TIMUR-B", tier: "Kursi Lipat Ergonomis", price: 85_000 },
    { standCode: "WEST", standLabel: "Tribun Barat VIP", prefix: "B", gate: "PINTU VIP-A", tier: "Kursi Lipat VIP", price: 120_000 },
    { standCode: "NORTH", standLabel: "Tribun Utara", prefix: "U", gate: "PINTU UTARA-C", tier: "Kursi Lipat Gawang", price: 60_000 },
    { standCode: "SOUTH", standLabel: "Tribun Selatan", prefix: "S", gate: "PINTU SELATAN-D", tier: "Kursi Lipat Gawang", price: 60_000 },
  ];

  for (const cfg of standConfigs) {
    const isEastWest = cfg.standCode === "EAST" || cfg.standCode === "WEST";
    const blockCount = 2;

    for (let b = 0; b < blockCount; b++) {
      const blockCode = `${cfg.prefix}-${b + 1}`;
      const blockId = `blk-${blockCode.toLowerCase()}`;

      const span = isEastWest ? 23 : 18.5;
      const step = span / blockCount;
      const alongCenter = -span / 2 + step * (b + 0.5);
      const baseDist = isEastWest ? 13.6 : 23.4;
      const midDist = baseDist + ((ROWS - 1) / 2) * ROW_DEPTH;
      const midY = 1.15 + ((ROWS - 1) / 2) * ROW_RISE;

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

      const blockWidth = (COLS - 1) * SEAT_SPACING;
      for (let r = 0; r < ROWS; r++) {
        const dist = baseDist + r * ROW_DEPTH;
        const posY = 1.15 + r * ROW_RISE;

        for (let c = 0; c < COLS; c++) {
          const offsetAlong = alongCenter - blockWidth / 2 + c * SEAT_SPACING;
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
