"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Grid,
  Link2,
  Moon,
  Layers,
  QrCode,
  ShieldCheck,
  Sun,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  API_BASE,
  BlockSummary,
  MAX_SEATS_PER_ORDER,
  MatchItem,
  SeatItem,
  StandSummary,
  TicketData,
  checkoutApi,
  fetchAllSeats,
  fetchAvailability,
  fetchMatches,
  formatCountdown,
  formatRupiah,
  syncMyHoldsApi,
} from "@/lib/api";
import { HoveredSeatInfo } from "@/components/FoldingChairsMesh";
import { StadiumScene3D, StageMode } from "@/components/StadiumScene3D";
import { ArenaMiniMap } from "@/components/ArenaMiniMap";
import { ArenaZoneId, CameraTelemetry, RoofViewMode } from "@/components/ArenaCollisionBounds";
import { TicketModal } from "@/components/TicketModal";
import {
  CCTV_FEED_SPECS,
  CctvCameraId,
  subscribeCctvMonitorSelect,
} from "@/components/shared/StadiumCctvNetwork";

const ZONE_META: Record<ArenaZoneId, { title: string; subtitle: string; querySlug: string }> = {
  MAIN_ARENA: {
    title: "Arena Utama",
    subtitle: "Indonesia Futsal Arena V17 · Interior Penuh 1.178 Kursi · Smart Altitude Roof Cutaway",
    querySlug: "",
  },
  SKY_VIP_RESTO: {
    title: "Garuda Sky-Lounge · AC VIP Bar, Resto & Balkon (+8.20m)",
    subtitle: "Tribun Timur · 36m × 9.2m (Indoor AC 5.8m + Balkon Kantilever 3.4m) · Marble Bar & Fine-Dining",
    querySlug: "sky-vip",
  },
  EXTERIOR_CAMPUS: {
    title: "Kampus Eksterior V15 · Gerbang Selatan, Boulevard & Gatehouse",
    subtitle: "3 Gatehouse Parkir Berkanopi, Dual Bus Gatehouse, Pylon Arteri 4-Lajur, Palem Raja & Walking Area Terpadu",
    querySlug: "exterior",
  },
  EXTERIOR_CAR_PARK: {
    title: "Parkir Mobil Timur (P1) · 48 Slot, Disabilitas & Floodlights",
    subtitle: "Okupansi Organik, 4 Slot Disabilitas Biru, Wheel Stops, Koridor Pejalan Kaki & 2 High-Mast Lamp",
    querySlug: "parking-car",
  },
  EXTERIOR_MOTO_PARK: {
    title: "Parkir Motor Barat-Daya (P2) · 40 Slot Kanopi Lengkung",
    subtitle: "Kanopi Baja-Polikarbonat 25m, Loket Terpusat, Speed Bump & Jalur Pedestrian ke South Forecourt",
    querySlug: "parking-moto",
  },
  EXTERIOR_BUS_BAY: {
    title: "Zona Steril Bus Tim Barat · Dual Bus Gatehouse & Fasad BOH",
    subtitle: "2 Official Team Coach (BTS & BSP), Portal Loket Masuk/Keluar, Porte-Cochère & Kisi Fasad Kayu Oak",
    querySlug: "bus-bay",
  },
  MAIN_LOBBY: {
    title: "Main Lobby · Atrium Selatan & Smart QR Speed-Gates",
    subtitle: "Lantai Terrazzo, 7× QR Turnstiles Kaca, Box Office, Garuda Store & Lorong Garuda Food Hall",
    querySlug: "lobby",
  },
  WEST_PROMENADE: {
    title: "Grand Concourse Barat · Airport Seating, Kafe 3D & Lorong Mushola",
    subtitle: "Bangku Bandara & Window Charging Bar, Express Cafe 6m, Lounge, 2 Toilet 3D & Akses Paviliun Mushola",
    querySlug: "west-promenade",
  },
  MUSHOLA_PAVILION: {
    title: "Paviliun Mushola Mandiri · Ruang Sholat, Wudhu & Toilet Terpisah",
    subtitle: "Bangunan Ibadah 13m × 15m Terhubung Lorong Kaca · Mihrab Kiblat Barat, Wudhu & Toilet Pria/Wanita/Difabel",
    querySlug: "mushola",
  },
  FNB_PAVILION: {
    title: "Garuda Food & Coffee Hall (30m × 20m) · 4 Tenant & Patio Outdoor",
    subtitle: "Roastery Coffee, Nusantara Kitchen, Arena Burger & Gelato Bar · Terhubung Lorong Kaca South Atrium",
    querySlug: "food-hall",
  },
  UNDERSTAND_CORRIDOR: {
    title: "Grand Concourse Timur · Airport Seating, Kafe 3D & Restrooms",
    subtitle: "Bangku Bandara & Window Charging Bar, Express Cafe 6m, Hydration Lounge & 2 Toilet 3D (Pria/Wanita/Difabel)",
    querySlug: "understand",
  },
  COMMENTATOR_BOOTH: {
    title: "Broadcast & Commentator Suite · Skybox Barat (+8.20m)",
    subtitle: "Suite 18m × 4.4m di Atas Ramp Pemain · Meja Komentator, Replay Director & Tribun Media",
    querySlug: "commentator",
  },
  PLAYER_TUNNEL: {
    title: "Lorong Lurus Bus-ke-Locker (6.8m) & Ramp Pemain Barat",
    subtitle: "Akses Lurus x=-51.5..-41.5m ke Home BTS & Away BSP · Mix Zone & Ramp Menurun (-4.2°)",
    querySlug: "tunnel",
  },
  SECURITY_CENTER: {
    title: "Security, Referee & CCTV Command Center (Sayap NW)",
    subtitle: "Relokasi Steril NW (x=-51.5..-42.5m) · 6-Screen Live CCTV, Server 42U & Shift Roster",
    querySlug: "security",
  },
  HOME_LOCKER: {
    title: "Suite Home (BTS) · L-Shape Locker & Briefing",
    subtitle: "Bintang Timur · Sayap Barat-Selatan · 13-Unit Loker Oak, Layar 75\" & Akses ke Gym/Spa",
    querySlug: "home-locker",
  },
  HOME_GYM: {
    title: "Suite Home (BTS) · Physio, Massage & Mini-Gym",
    subtitle: "2 Meja Pijat, Troli Medis, 2 Spin Bike, Dumbbell Rack, Weight Bench & Cermin",
    querySlug: "home-gym",
  },
  HOME_SPA: {
    title: "Suite Home (BTS) · 5-Zone Wellness Spa & Sauna",
    subtitle: "3 Unit Rain Shower, Bak Hydrotherapy 8°C, Sauna 3-Tier & Cool-Down Lounge",
    querySlug: "home-sauna",
  },
  AWAY_LOCKER: {
    title: "Suite Away (BSP) · L-Shape Locker & Briefing",
    subtitle: "Black Steel · Sayap Barat-Utara · 13-Unit Loker Walnut, Layar 75\" & Akses ke Gym/Spa",
    querySlug: "away-locker",
  },
  AWAY_GYM: {
    title: "Suite Away (BSP) · Physio, Massage & Mini-Gym",
    subtitle: "2 Meja Pijat, Troli Medis, 2 Spin Bike, Dumbbell Rack, Weight Bench & Cermin",
    querySlug: "away-gym",
  },
  AWAY_SPA: {
    title: "Suite Away (BSP) · 5-Zone Wellness Spa & Sauna",
    subtitle: "3 Unit Rain Shower, Bak Hydrotherapy 8°C, Sauna 3-Tier & Cool-Down Lounge",
    querySlug: "away-sauna",
  },
};

const STAND_SUBTITLE: Record<string, string> = {
  EAST: "Sisi Lapangan Timur",
  WEST: "Sisi Lapangan VIP Barat",
  NORTH: "Belakang Gawang Utara",
  SOUTH: "Belakang Gawang Selatan",
};

function getBlockGateWayfinding(blockCode?: string | null): {
  routeText: string;
  gateLabel: string;
  targetZone: ArenaZoneId;
} {
  const code = (blockCode || "").toUpperCase();
  if (code === "T-1" || code === "T-2" || code === "U-2") {
    return {
      routeText: "Main Entrance → Checkpoint QR → Lorong Timur → Tangga Gate B (+6.20m)",
      gateLabel: "Gate B",
      targetZone: "UNDERSTAND_CORRIDOR",
    };
  }
  if (code === "T-3" || code === "S-2") {
    return {
      routeText: "Main Entrance → Checkpoint QR → Lorong Timur → Tangga Gate C (+6.20m)",
      gateLabel: "Gate C",
      targetZone: "UNDERSTAND_CORRIDOR",
    };
  }
  if (code === "B-1" || code === "B-2" || code === "U-1") {
    return {
      routeText: "Main Entrance → Checkpoint QR → Lorong Barat → Tangga Gate A (+6.20m)",
      gateLabel: "Gate A",
      targetZone: "WEST_PROMENADE",
    };
  }
  return {
    routeText: "Main Entrance → Checkpoint QR → Lorong Barat → Tangga Gate D (+6.20m)",
    gateLabel: "Gate D",
    targetZone: "WEST_PROMENADE",
  };
}

const STAGE_ORDER: StageMode[] = ["OVERVIEW", "STAND", "BLOCK", "POV"];

function makeIdempotencyKey(): string {
  return `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function GarudaFutsalSportPage() {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [activeMatch, setActiveMatch] = useState<MatchItem | null>(null);
  const [stands, setStands] = useState<StandSummary[]>([]);
  const [blocks, setBlocks] = useState<BlockSummary[]>([]);
  const [seats, setSeats] = useState<SeatItem[]>([]);

  const [stageMode, setStageMode] = useState<StageMode>("OVERVIEW");
  const [activeZone, setActiveZone] = useState<ArenaZoneId>("MAIN_ARENA");
  const [selectedStand, setSelectedStand] = useState<string | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockSummary | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<SeatItem[]>([]);
  const [povSeatId, setPovSeatId] = useState<string | null>(null);
  const [cameraSnapTick, setCameraSnapTick] = useState<number>(0);
  const [holdExpiresAt, setHoldExpiresAt] = useState<string | null>(null);
  const [remainingSec, setRemainingSec] = useState<number>(0);

  const [isDaylight, setIsDaylight] = useState<boolean>(true);
  const [roofMode, setRoofMode] = useState<RoofViewMode>("AUTO");
  const [simulationActive, setSimulationActive] = useState<boolean>(true);
  const [activeCctvId, setActiveCctvId] = useState<CctvCameraId | null>(null);
  const [cctvTimeText, setCctvTimeText] = useState<string>("");

  useEffect(() => {
    return subscribeCctvMonitorSelect((camId) => {
      setActiveCctvId(camId);
    });
  }, []);

  useEffect(() => {
    if (activeZone !== "SECURITY_CENTER" && activeCctvId) {
      setActiveCctvId(null);
    }
  }, [activeZone, activeCctvId]);

  useEffect(() => {
    if (!activeCctvId) return;
    const fmt = () => {
      const now = new Date();
      setCctvTimeText(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }) + " WIB",
      );
    };
    fmt();
    const id = window.setInterval(fmt, 1000);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveCctvId(null);
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const idx = CCTV_FEED_SPECS.findIndex((c) => c.id === activeCctvId);
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const next = CCTV_FEED_SPECS[(idx + dir + CCTV_FEED_SPECS.length) % CCTV_FEED_SPECS.length];
        setActiveCctvId(next.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [activeCctvId]);
  const [seatGridOpen, setSeatGridOpen] = useState<boolean>(false);
  const [hoveredInfo, setHoveredInfo] = useState<HoveredSeatInfo | null>(null);
  const [shareToast, setShareToast] = useState<string>("");
  const [infoMsg, setInfoMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  const [buyerName, setBuyerName] = useState<string>("Rangga Pratama");
  const [buyerEmail, setBuyerEmail] = useState<string>("rangga.pratama@example.id");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [issuedOrder, setIssuedOrder] = useState<{ tickets: TicketData[]; totalIdr: number } | null>(null);

  const mySessionHashRef = useRef<string>("");
  const syncSeqRef = useRef<number>(0);
  const hydratedRef = useRef<boolean>(false);
  const checkoutIdemKeyRef = useRef<string>(makeIdempotencyKey());
  const selectedSeatsRef = useRef<SeatItem[]>([]);
  const cameraTelemetryRef = useRef<CameraTelemetry>({
    x: 0.0,
    y: 11.4,
    z: 33.8,
    yawRad: Math.PI,
    zone: "MAIN_ARENA",
  });

  useEffect(() => {
    selectedSeatsRef.current = selectedSeats;
  }, [selectedSeats]);

  const blockById = useMemo(() => {
    const m = new Map<string, BlockSummary>();
    for (const b of blocks) m.set(b.id, b);
    return m;
  }, [blocks]);

  const seatById = useMemo(() => {
    const m = new Map<string, SeatItem>();
    for (const s of seats) m.set(s.id, s);
    return m;
  }, [seats]);

  const loadMatchData = useCallback(
    async (match: MatchItem, opts: { restoreUrl?: boolean } = {}) => {
      setErrorMsg("");
      try {
        const [avail, seatRes] = await Promise.all([
          fetchAvailability(match.id),
          fetchAllSeats(match.id),
        ]);
        mySessionHashRef.current = seatRes.mySessionHash;
        setStands(avail.stands);
        setBlocks(avail.blocks);
        setSeats(seatRes.seats);

        // Pulihkan otomatis seluruh kursi yang masih di-hold oleh sesi ini (tahan F5 refresh!)
        const recoveredHolds = seatRes.seats.filter((s) => s.status === "HELD" && s.heldByMe);
        if (recoveredHolds.length > 0) {
          setSelectedSeats(recoveredHolds);
          const soonestExp = recoveredHolds
            .map((s) => s.expiresAt)
            .filter(Boolean)
            .sort()[0];
          setHoldExpiresAt(soonestExp || null);
        } else {
          setSelectedSeats([]);
          setHoldExpiresAt(null);
        }

        // Pulihkan posisi navigasi dari URL Deep-Link (?zone=... atau ?stand=...&block=...&seat=...&view=...)
        if (opts.restoreUrl && typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const qZone = params.get("zone")?.toLowerCase() || "";
          const qStand = params.get("stand")?.toUpperCase() || "";
          const qBlock = params.get("block")?.toLowerCase() || "";
          const qSeat = params.get("seat")?.toLowerCase() || "";
          const qView = params.get("view")?.toLowerCase() || "";

          if (qZone === "tunnel" || qZone === "player-gate") {
            setActiveZone("PLAYER_TUNNEL");
            setCameraSnapTick((t) => t + 1);
          } else if (
            qZone === "sky-vip" ||
            qZone === "vip" ||
            qZone === "vip-corner" ||
            qZone === "vip-west" ||
            qZone === "vip-east"
          ) {
            setActiveZone("SKY_VIP_RESTO");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "exterior" || qZone === "parking" || qZone === "campus") {
            setActiveZone("EXTERIOR_CAMPUS");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "parking-car") {
            setActiveZone("EXTERIOR_CAR_PARK");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "parking-moto") {
            setActiveZone("EXTERIOR_MOTO_PARK");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "bus-bay") {
            setActiveZone("EXTERIOR_BUS_BAY");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "lobby") {
            setActiveZone("MAIN_LOBBY");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "west-promenade") {
            setActiveZone("WEST_PROMENADE");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "understand") {
            setActiveZone("UNDERSTAND_CORRIDOR");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "commentator") {
            setActiveZone("COMMENTATOR_BOOTH");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "security" || qZone === "cctv") {
            setActiveZone("SECURITY_CENTER");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "home-locker" || qZone === "locker") {
            setActiveZone("HOME_LOCKER");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "home-gym") {
            setActiveZone("HOME_GYM");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "home-sauna" || qZone === "sauna") {
            setActiveZone("HOME_SPA");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "mushola" || qZone === "mushola-pavilion") {
            setActiveZone("MUSHOLA_PAVILION");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "food-hall" || qZone === "fnb") {
          setActiveZone("FNB_PAVILION");
          setCameraSnapTick((t) => t + 1);
          } else if (qZone === "away-locker") {
            setActiveZone("AWAY_LOCKER");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "away-gym") {
            setActiveZone("AWAY_GYM");
            setCameraSnapTick((t) => t + 1);
          } else if (qZone === "away-sauna") {
            setActiveZone("AWAY_SPA");
            setCameraSnapTick((t) => t + 1);
          }

          const matchedBlock = qBlock
            ? avail.blocks.find(
                (b) => b.blockCode.toLowerCase() === qBlock || b.id.toLowerCase() === qBlock,
              ) || null
            : null;

          const matchedSeat = qSeat
            ? seatRes.seats.find(
                (s) =>
                  s.id.toLowerCase() === qSeat ||
                  (matchedBlock && s.blockId === matchedBlock.id && `r${s.rowNo}-s${s.seatNo}` === qSeat),
              ) || null
            : null;

          if (matchedSeat) {
            const seatBlock =
              matchedBlock || avail.blocks.find((b) => b.id === matchedSeat.blockId) || null;
            if (seatBlock) {
              setSelectedStand(seatBlock.standCode);
              setSelectedBlock(seatBlock);
            }
            setPovSeatId(matchedSeat.id);
            setStageMode(qView === "pov" ? "POV" : "BLOCK");
            setCameraSnapTick((t) => t + 1);
          } else if (matchedBlock) {
            setSelectedStand(matchedBlock.standCode);
            setSelectedBlock(matchedBlock);
            setStageMode("BLOCK");
            setCameraSnapTick((t) => t + 1);
          } else if (qStand && avail.stands.some((st) => st.standCode === qStand)) {
            setSelectedStand(qStand);
            setStageMode("STAND");
            setCameraSnapTick((t) => t + 1);
          } else if (recoveredHolds.length > 0) {
            const firstBlk = avail.blocks.find((b) => b.id === recoveredHolds[0].blockId) || null;
            if (firstBlk) {
              setSelectedStand(firstBlk.standCode);
              setSelectedBlock(firstBlk);
              setPovSeatId(recoveredHolds[0].id);
            }
          }
        }
        hydratedRef.current = true;
      } catch (e: any) {
        setErrorMsg(e.message || "Gagal memuat data arena futsal.");
      }
    },
    [],
  );

  useEffect(() => {
    fetchMatches()
      .then((list) => {
        setMatches(list);
        if (list.length > 0) {
          const qMatch =
            typeof window !== "undefined"
              ? new URLSearchParams(window.location.search).get("match")
              : null;
          const initialMatch = list.find((m) => m.id === qMatch) || list[0];
          setActiveMatch(initialMatch);
          loadMatchData(initialMatch, { restoreUrl: true });
        }
      })
      .catch((e) => {
        setErrorMsg(e.message || "Gagal terhubung ke server tiket.");
      });
  }, [loadMatchData]);

  // Real-time pembaruan status kursi via SSE (aman menjaga flag heldByMe lewat holderHash!)
  useEffect(() => {
    if (!activeMatch) return;
    const es = new EventSource(`${API_BASE}/api/matches/${activeMatch.id}/seats/stream`);
    es.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (!msg.seatId || !msg.status) return;
        const isMine = Boolean(
          msg.holderHash && mySessionHashRef.current && msg.holderHash === mySessionHashRef.current,
        );

        setSeats((prev) =>
          prev.map((s) =>
            s.id === msg.seatId
              ? {
                  ...s,
                  status: msg.status,
                  heldByMe: msg.status === "HELD" ? isMine : false,
                  expiresAt: msg.status === "HELD" ? msg.expiresAt : undefined,
                }
              : s,
          ),
        );

        // Jika kursi yang sedang kita pegang kedaluwarsa (FREE) atau terjual dari luar, bersihkan otomatis
        if (msg.status === "FREE" || msg.status === "SOLD") {
          const wasSelected = selectedSeatsRef.current.some((s) => s.id === msg.seatId);
          if (wasSelected) {
            setSelectedSeats((curr) => {
              const next = curr.filter((s) => s.id !== msg.seatId);
              if (next.length === 0) setHoldExpiresAt(null);
              return next;
            });
            if (msg.status === "FREE") {
              setInfoMsg("Masa tahan salah satu kursi telah habis dan dikembalikan ke tersedia.");
            }
          }
        }
      } catch {}
    };
    return () => es.close();
  }, [activeMatch]);

  // Live Hold Countdown Timer berbasis waktu kedaluwarsa resmi server
  useEffect(() => {
    if (!holdExpiresAt || selectedSeats.length === 0) {
      setRemainingSec(0);
      return;
    }
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(holdExpiresAt).getTime() - Date.now()) / 1000));
      setRemainingSec(diff);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [holdExpiresAt, selectedSeats.length]);

  const activeStandObj = useMemo(
    () => stands.find((s) => s.standCode === selectedStand) || null,
    [stands, selectedStand],
  );

  const blocksInSelectedStand = useMemo(
    () => (selectedStand ? blocks.filter((b) => b.standCode === selectedStand) : []),
    [blocks, selectedStand],
  );

  const activeBlockObj = useMemo(() => {
    if (selectedBlock) return selectedBlock;
    if (povSeatId) {
      const s = seatById.get(povSeatId);
      if (s) return blockById.get(s.blockId) || null;
    }
    if (selectedSeats.length > 0) {
      return blockById.get(selectedSeats[0].blockId) || null;
    }
    return null;
  }, [selectedBlock, povSeatId, selectedSeats, seatById, blockById]);

  const activePovSeat = useMemo(() => {
    if (povSeatId) {
      const fromSelected = selectedSeats.find((s) => s.id === povSeatId);
      if (fromSelected) return fromSelected;
      const fromAll = seatById.get(povSeatId);
      if (fromAll) return fromAll;
    }
    return selectedSeats[selectedSeats.length - 1] || null;
  }, [povSeatId, selectedSeats, seatById]);

  const seatsInActiveBlock = useMemo(
    () => (activeBlockObj ? seats.filter((s) => s.blockId === activeBlockObj.id) : []),
    [seats, activeBlockObj],
  );

  const rowNumbersInActiveBlock = useMemo(
    () => Array.from(new Set(seatsInActiveBlock.map((s) => s.rowNo))).sort((a, b) => a - b),
    [seatsInActiveBlock],
  );

  const totalPriceIdr = useMemo(
    () =>
      selectedSeats.reduce((sum, s) => {
        const blk = blockById.get(s.blockId);
        return sum + (blk?.basePriceIdr || 85_000);
      }, 0),
    [selectedSeats, blockById],
  );

  // Sinkronisasi otomatis URL Deep-Link (?match=...&zone=... atau &stand=...&block=...&seat=...&view=...)
  useEffect(() => {
    if (!hydratedRef.current || !activeMatch || typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("match", activeMatch.id);
    if (activeZone !== "MAIN_ARENA") {
      params.set("zone", ZONE_META[activeZone].querySlug);
    } else if (stageMode === "STAND" && selectedStand) {
      params.set("stand", selectedStand.toLowerCase());
    } else if (stageMode === "BLOCK" && activeBlockObj) {
      params.set("block", activeBlockObj.blockCode.toLowerCase());
      if (activePovSeat && activePovSeat.blockId === activeBlockObj.id) {
        params.set("seat", `r${activePovSeat.rowNo}-s${activePovSeat.seatNo}`);
      }
    } else if (stageMode === "POV" && activePovSeat) {
      const blk = blockById.get(activePovSeat.blockId);
      if (blk) params.set("block", blk.blockCode.toLowerCase());
      params.set("seat", `r${activePovSeat.rowNo}-s${activePovSeat.seatNo}`);
      params.set("view", "pov");
    }
    const nextSearch = `?${params.toString()}`;
    if (window.location.search !== nextSearch) {
      window.history.replaceState(null, "", `${window.location.pathname}${nextSearch}`);
    }
  }, [activeMatch, activeZone, stageMode, selectedStand, activeBlockObj, activePovSeat, blockById]);

  // Sinkronisasi atomik 0..4 kursi ke backend (PUT /my-holds) dengan proteksi race-sequence
  const commitSeatSelection = useCallback(
    async (nextSeats: SeatItem[], prevSeats: SeatItem[]) => {
      if (!activeMatch) return;
      const seq = ++syncSeqRef.current;
      setSelectedSeats(nextSeats);
      checkoutIdemKeyRef.current = makeIdempotencyKey();

      try {
        const res = await syncMyHoldsApi(
          activeMatch.id,
          nextSeats.map((s) => s.id),
        );
        if (seq !== syncSeqRef.current) return;
        mySessionHashRef.current = res.holderHash || mySessionHashRef.current;

        const holdBySeat = new Map(res.holds.map((h) => [h.seatId, h]));
        const releasedSet = new Set(res.releasedSeatIds);

        setSeats((curr) =>
          curr.map((s) => {
            const h = holdBySeat.get(s.id);
            if (h) {
              return { ...s, status: "HELD", heldByMe: true, holdId: h.id, expiresAt: h.expiresAt };
            }
            if (releasedSet.has(s.id)) {
              return { ...s, status: "FREE", heldByMe: false, holdId: undefined, expiresAt: undefined };
            }
            return s;
          }),
        );

        const hydratedNext = nextSeats.map((s) => {
          const h = holdBySeat.get(s.id);
          return h
            ? { ...s, status: "HELD" as const, heldByMe: true, holdId: h.id, expiresAt: h.expiresAt }
            : s;
        });
        setSelectedSeats(hydratedNext);
        setHoldExpiresAt(res.holds[0]?.expiresAt || null);
      } catch (e: any) {
        if (seq !== syncSeqRef.current) return;
        // Rollback mulus (kursi gagal akan otomatis animasi menutup kembali!)
        setSelectedSeats(prevSeats);
        setErrorMsg(e.message || "Gagal mengunci kursi.");
        await loadMatchData(activeMatch, { restoreUrl: false });
      }
    },
    [activeMatch, loadMatchData],
  );

  function handleSelectZone(zone: ArenaZoneId) {
    setErrorMsg("");
    setInfoMsg("");
    setHoveredInfo(null);
    setSeatGridOpen(false);
    if (zone === "MAIN_ARENA" && (activeZone !== "MAIN_ARENA" || stageMode === "POV")) {
      setStageMode("OVERVIEW");
    }
    setActiveZone(zone);
  }

  function handleSelectStand(standCode: string) {
    setActiveZone("MAIN_ARENA");
    setErrorMsg("");
    setInfoMsg("");
    setHoveredInfo(null);
    setSelectedStand(standCode);
    setSelectedBlock(null);
    setSeatGridOpen(false);
    setStageMode("STAND");
  }

  function handleSelectBlock(block: BlockSummary) {
    setErrorMsg("");
    setInfoMsg("");
    setHoveredInfo(null);
    setSelectedStand(block.standCode);
    setSelectedBlock(block);
    setSeatGridOpen(false);
    setStageMode("BLOCK");
  }

  /**
   * Default langsung 1–4 kursi tanpa mode toggle:
   * - Klik kursi biru  -> buka dudukan & tambahkan ke pilihan (jika sudah 4, geser FIFO kursi paling awal -> menutup mulus!)
   * - Klik kursi oranye -> tutup dudukan (animasi 0° -> -73.5°) & lepas hold atomik!
   */
  async function handleSelectSeat(rawSeat: SeatItem) {
    if (!activeMatch) return;
    const seat = seatById.get(rawSeat.id) || rawSeat;
    const isAlreadySelected = selectedSeats.some((s) => s.id === seat.id);

    if (!isAlreadySelected && seat.status === "SOLD") {
      setErrorMsg("Kursi tersebut sudah terjual. Pilih kursi berwarna biru.");
      return;
    }
    if (!isAlreadySelected && seat.status === "HELD" && !seat.heldByMe) {
      setErrorMsg("Kursi sedang ditahan penonton lain. Pilih kursi biru lainnya.");
      return;
    }

    setErrorMsg("");
    setInfoMsg("");
    const blk = blockById.get(seat.blockId) || null;
    if (blk) {
      setSelectedStand(blk.standCode);
      setSelectedBlock(blk);
    }

    if (stageMode === "OVERVIEW" || stageMode === "STAND") {
      setStageMode("BLOCK");
    }

    const prevSeats = selectedSeats;
    let nextSeats: SeatItem[];

    if (isAlreadySelected) {
      nextSeats = prevSeats.filter((s) => s.id !== seat.id);
      if (povSeatId === seat.id) {
        setPovSeatId(nextSeats[nextSeats.length - 1]?.id || null);
      }
    } else if (prevSeats.length >= MAX_SEATS_PER_ORDER) {
      // Sudah 4 kursi -> geser kursi paling awal (memicu animasi tutup mulus) & buka kursi baru
      nextSeats = [...prevSeats.slice(1), seat];
      setPovSeatId(seat.id);
      setInfoMsg(`Maksimal ${MAX_SEATS_PER_ORDER} kursi per pesanan — kursi terawal diganti otomatis.`);
    } else {
      nextSeats = [...prevSeats, seat];
      setPovSeatId(seat.id);
    }

    await commitSeatSelection(nextSeats, prevSeats);
  }

  async function handleRemoveSeatChip(seatId: string) {
    const prevSeats = selectedSeats;
    const nextSeats = prevSeats.filter((s) => s.id !== seatId);
    if (povSeatId === seatId) {
      setPovSeatId(nextSeats[nextSeats.length - 1]?.id || null);
    }
    await commitSeatSelection(nextSeats, prevSeats);
  }

  function handleEnterPov(targetSeat?: SeatItem) {
    const seat = targetSeat || activePovSeat || selectedSeats[0];
    if (!seat) return;
    const blk = blockById.get(seat.blockId);
    if (blk) {
      setSelectedStand(blk.standCode);
      setSelectedBlock(blk);
    }
    setPovSeatId(seat.id);
    setHoveredInfo(null);
    setSeatGridOpen(false);
    setStageMode("POV");
  }

  function handleExitPov() {
    setStageMode("BLOCK");
  }

  async function handleStepPovSeat(direction: number) {
    // Jika user memilih 2-4 kursi grup, panah < > berpindah duduk di antara kursi grupnya
    if (selectedSeats.length > 1 && activePovSeat) {
      const idx = selectedSeats.findIndex((s) => s.id === activePovSeat.id);
      const nextIdx = (idx + direction + selectedSeats.length) % selectedSeats.length;
      const nextSeat = selectedSeats[nextIdx];
      const blk = blockById.get(nextSeat.blockId);
      if (blk) {
        setSelectedStand(blk.standCode);
        setSelectedBlock(blk);
      }
      setPovSeatId(nextSeat.id);
      return;
    }

    // Jika solo (1 kursi), panah < > langsung atomic-switch ke kursi sebelah yang tersedia
    if (!activePovSeat || !activeBlockObj) return;
    const sameRowAvailable = seatsInActiveBlock.filter(
      (s) =>
        s.rowNo === activePovSeat.rowNo &&
        (s.status === "FREE" || s.heldByMe || s.id === activePovSeat.id),
    );
    const idx = sameRowAvailable.findIndex((s) => s.id === activePovSeat.id);
    const next = sameRowAvailable[idx + direction];
    if (next && next.id !== activePovSeat.id) {
      setPovSeatId(next.id);
      await commitSeatSelection([next], selectedSeats);
    }
  }

  async function handleSharePovLink() {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const shortQuery = window.location.search;
    try {
      await navigator.clipboard.writeText(url);
    } catch {}
    setShareToast(shortQuery || "?view=pov");
    window.setTimeout(() => setShareToast(""), 3500);
  }

  function handleJumpStage(target: StageMode) {
    setHoveredInfo(null);
    if (target === "OVERVIEW") {
      setStageMode("OVERVIEW");
      setSeatGridOpen(false);
      return;
    }
    if (target === "STAND" && selectedStand) {
      setStageMode("STAND");
      setSeatGridOpen(false);
      return;
    }
    if (target === "BLOCK" && activeBlockObj) {
      setSelectedBlock(activeBlockObj);
      setStageMode("BLOCK");
      return;
    }
    if (target === "POV" && (activePovSeat || selectedSeats.length > 0)) {
      handleEnterPov();
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMatch || selectedSeats.length === 0) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      const seatIds = selectedSeats.map((s) => s.id);
      // Pastikan seluruh kursi terkunci di server sebelum checkout
      await syncMyHoldsApi(activeMatch.id, seatIds);
      const res = await checkoutApi({
        matchId: activeMatch.id,
        seatIds,
        buyerName,
        buyerEmail,
        idempotencyKey: checkoutIdemKeyRef.current,
      });
      setIssuedOrder({ tickets: res.tickets, totalIdr: res.totalIdr });
      setCheckoutOpen(false);
      setSelectedSeats([]);
      setHoldExpiresAt(null);
      checkoutIdemKeyRef.current = makeIdempotencyKey();
      loadMatchData(activeMatch, { restoreUrl: false });
    } catch (err: any) {
      setErrorMsg(err.message || "Checkout gagal.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentStageIdx = STAGE_ORDER.indexOf(stageMode);
  const isCountdownUrgent = remainingSec > 0 && remainingSec <= 60;

  const scoreboardInfo = useMemo(
    () => ({
      competition: activeMatch?.competition || "Final Pro Futsal League",
      homeCode: activeMatch?.homeCode || "BTS",
      awayCode: activeMatch?.awayCode || "BSP",
    }),
    [activeMatch],
  );

  // Info tooltip hover 3D di Stage 3
  const hoverTooltipData = useMemo(() => {
    if (stageMode !== "BLOCK" || !hoveredInfo) return null;
    const seat = seatById.get(hoveredInfo.seat.id) || hoveredInfo.seat;
    const blk = blockById.get(seat.blockId);
    const isSel = selectedSeats.some((s) => s.id === seat.id);
    const isSold = seat.status === "SOLD";
    const isOtherHeld = seat.status === "HELD" && !seat.heldByMe;
    return {
      seat,
      blockCode: blk?.blockCode || "",
      priceIdr: blk?.basePriceIdr || 85_000,
      isSel,
      isSold,
      isOtherHeld,
      x: hoveredInfo.x,
      y: hoveredInfo.y,
    };
  }, [stageMode, hoveredInfo, seatById, blockById, selectedSeats]);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-[#d8e2ee] text-slate-900">
      {/* 1 FULL-BLEED 3D ARENA CANVAS (100vw x 100vh) */}
      <StadiumScene3D
        seats={seats}
        blocks={blocks}
        stageMode={stageMode}
        activeZone={activeZone}
        roofMode={roofMode}
        simulationActive={simulationActive}
        activeCctvId={activeCctvId}
        selectedStand={selectedStand}
        selectedBlock={activeBlockObj}
        selectedSeats={selectedSeats}
        povSeat={activePovSeat}
        cameraSnapTick={cameraSnapTick}
        isDaylight={isDaylight}
        scoreboard={scoreboardInfo}
        onSelectSeat={handleSelectSeat}
        onHoverSeat={setHoveredInfo}
        onZoneWalkChange={setActiveZone}
        cameraTelemetryRef={cameraTelemetryRef}
      />

      {/* INTERACTIVE COLLAPSIBLE ARCHITECTURAL MINI-MAP HUD (Pojok Kiri Bawah) */}
      <ArenaMiniMap
        activeZone={activeZone}
        onSelectZone={handleSelectZone}
        cameraTelemetryRef={cameraTelemetryRef}
        hidden={(activeZone === "MAIN_ARENA" && stageMode === "POV") || Boolean(activeCctvId)}
      />

      {/* 3D HOVER FLOATING TOOLTIP (Stage 3 Only — zero pointer blocking) */}
      {hoverTooltipData && (
        <div
          data-testid="seat-hover-tooltip"
          style={{
            left: Math.min(
              typeof window !== "undefined" ? window.innerWidth - 220 : 1200,
              Math.max(16, hoverTooltipData.x + 14),
            ),
            top: Math.max(76, hoverTooltipData.y - 64),
          }}
          className="pointer-events-none fixed z-30 rounded-xl bg-white/96 backdrop-blur-md border border-slate-900/80 px-3 py-2 shadow-[0_12px_28px_rgba(15,23,42,0.22)] flex items-center gap-2.5"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              hoverTooltipData.isSel
                ? "bg-[#ea580c]"
                : hoverTooltipData.isSold
                  ? "bg-[#64748b]"
                  : hoverTooltipData.isOtherHeld
                    ? "bg-[#d97706]"
                    : "bg-[#1d4ed8]"
            }`}
          />
          <div className="leading-tight">
            <div className="text-xs font-extrabold text-slate-900 tabular-nums">
              B{hoverTooltipData.seat.rowNo} · K{hoverTooltipData.seat.seatNo} ·{" "}
              {hoverTooltipData.isSel
                ? "Dipilih"
                : hoverTooltipData.isSold
                  ? "Terjual"
                  : hoverTooltipData.isOtherHeld
                    ? "Ditahan"
                    : "Tersedia"}
            </div>
            <div className="text-[11px] font-semibold text-slate-600 tabular-nums mt-0.5">
              {hoverTooltipData.isSold || hoverTooltipData.isOtherHeld
                ? `Blok ${hoverTooltipData.blockCode}`
                : `${formatRupiah(hoverTooltipData.priceIdr)} · ${hoverTooltipData.isSel ? "Klik untuk lepas" : "Klik untuk pilih"}`}
            </div>
          </div>
        </div>
      )}

      {/* Error & Info Toast */}
      {errorMsg && (
        <div
          role="alert"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 rounded-xl bg-red-600 text-white px-4 py-2 text-xs font-semibold shadow-xl flex items-center gap-2"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            aria-label="Tutup pesan"
            className="p-0.5 rounded hover:bg-white/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {infoMsg && !errorMsg && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-40 rounded-full bg-slate-900/90 text-white px-4 py-1.5 text-xs font-semibold shadow-xl flex items-center gap-2"
        >
          <span>{infoMsg}</span>
          <button
            type="button"
            onClick={() => setInfoMsg("")}
            aria-label="Tutup info"
            className="p-0.5 rounded hover:bg-white/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ==================== V19 LIVE CCTV NVR POV OVERLAY ==================== */}
      {activeCctvId && (() => {
        const curSpec = CCTV_FEED_SPECS.find((c) => c.id === activeCctvId) || CCTV_FEED_SPECS[0];
        const curIdx = CCTV_FEED_SPECS.findIndex((c) => c.id === curSpec.id);
        const stepCam = (dir: number) => {
          const next = CCTV_FEED_SPECS[(curIdx + dir + CCTV_FEED_SPECS.length) % CCTV_FEED_SPECS.length];
          setActiveCctvId(next.id);
        };
        return (
          <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-5">
            {/* Bingkai Viewfinder Keamanan Halus */}
            <div className="pointer-events-none fixed inset-3 border border-emerald-400/25 rounded-xl" />

            {/* Bar Atas NVR: REC ● + Lokasi Kamera + Jam WIB + Tombol Kembali */}
            <div className="flex items-start justify-between gap-3">
              <div className="pointer-events-auto rounded-2xl bg-slate-950/82 backdrop-blur-md border border-emerald-500/40 px-4 py-2.5 text-white shadow-2xl">
                <div className="flex items-center gap-2 font-mono text-xs font-extrabold tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-red-400">REC</span>
                  <span className="text-emerald-400">{curSpec.id}</span>
                  <span className="text-slate-200">· {curSpec.title}</span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-300">
                  <span>{curSpec.locationLabel}</span>
                  <span className="text-slate-500">|</span>
                  <span className="text-emerald-300 tabular-nums">{cctvTimeText}</span>
                </div>
              </div>

              <button
                type="button"
                data-testid="btn-exit-cctv-pov"
                onClick={() => setActiveCctvId(null)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-slate-950/88 hover:bg-slate-900 border border-white/25 px-4 py-2 text-xs font-bold text-white shadow-xl transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Kembali ke Ruang CCTV</span>
              </button>
            </div>

            {/* Bar Bawah Switcher CAM-01 .. CAM-06 + Hint PTZ */}
            <div className="flex flex-col items-center gap-2">
              <div className="rounded-full bg-slate-950/70 backdrop-blur-sm px-3.5 py-1 text-[11px] font-mono text-emerald-200/95">
                Geser layar untuk Pan/Tilt PTZ · Panah Kiri/Kanan ganti kamera · ESC keluar
              </div>
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 rounded-full bg-slate-950/86 backdrop-blur-md border border-white/15 p-1.5 shadow-2xl">
                <button
                  type="button"
                  aria-label="Kamera Sebelumnya"
                  onClick={() => stepCam(-1)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {CCTV_FEED_SPECS.map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    data-testid={`cctv-switch-${cam.id.toLowerCase()}`}
                    onClick={() => setActiveCctvId(cam.id)}
                    className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                      activeCctvId === cam.id
                        ? "bg-[#059669] text-white shadow-sm"
                        : "bg-white/10 text-slate-200 hover:bg-white/20"
                    }`}
                  >
                    {cam.id}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Kamera Berikutnya"
                  onClick={() => stepCam(1)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== TOP BAR (PROGRESSIVE PER STAGE / ZONE) ==================== */}
      {!activeCctvId && (activeZone !== "MAIN_ARENA" ? (
        <header className="pointer-events-none fixed top-4 left-4 right-4 z-20 flex items-start justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 pl-2 pr-4 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.14)]">
            <button
              type="button"
              data-testid="btn-back-main-arena"
              onClick={() => handleSelectZone("MAIN_ARENA")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Arena Utama</span>
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <div>
              <div className="font-display text-base font-extrabold tracking-wide text-slate-900 uppercase leading-none">
                {ZONE_META[activeZone].title}
              </div>
              <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                {ZONE_META[activeZone].subtitle}
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* Tombol Toggle Simulasi V18 (Lalu Lintas, Palang Parkir, Latihan Futsal & NPC) */}
            <button
              type="button"
              data-testid="toggle-simulation"
              onClick={() => setSimulationActive((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-[0_8px_24px_rgba(15,23,42,0.10)] backdrop-blur-md transition cursor-pointer ${
                simulationActive
                  ? "bg-white/95 border-emerald-200/90 text-slate-800 hover:border-[#059669]"
                  : "bg-slate-100/95 border-slate-200/90 text-slate-500 hover:text-slate-800"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  simulationActive ? "bg-[#10b981] animate-pulse" : "bg-slate-400"
                }`}
              />
              <Users className="w-3.5 h-3.5 text-slate-600" />
              <span>Simulasi: {simulationActive ? "Hidup" : "Mati"}</span>
            </button>

            {/* Kontrol Atap V17: Auto (Otomatis Ketinggian) · Buka (Maket) · Tutup (Full Interior) */}
            <div
              className="hidden sm:flex items-center gap-0.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
              data-testid="toggle-roof-mode"
            >
              <span className="pl-2 pr-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-[#059669]" />
                Atap
              </span>
              {(
                [
                  { id: "AUTO", label: "Auto" },
                  { id: "OPEN", label: "Buka" },
                  { id: "CLOSED", label: "Tutup" },
                ] as Array<{ id: RoofViewMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`roof-mode-${opt.id.toLowerCase()}`}
                  onClick={() => setRoofMode(opt.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    roofMode === opt.id
                      ? "bg-[#0f172a] text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              className="flex items-center rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
              data-testid="toggle-day-night"
            >
              <button
                type="button"
                aria-label="Mode Siang"
                onClick={() => setIsDaylight(true)}
                className={`p-1.5 rounded-full transition cursor-pointer ${
                  isDaylight ? "bg-[#0f172a] text-white" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Mode Malam"
                onClick={() => setIsDaylight(false)}
                className={`p-1.5 rounded-full transition cursor-pointer ${
                  !isDaylight ? "bg-[#0f172a] text-white" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Moon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      ) : stageMode !== "POV" ? (
        <header className="pointer-events-none fixed top-4 left-4 right-4 z-20 flex items-start justify-between gap-3">
          {/* TOP-LEFT */}
          <div className="pointer-events-auto">
            {stageMode === "OVERVIEW" && (
              <div className="flex items-stretch rounded-2xl bg-white/88 backdrop-blur-xl border border-white/95 shadow-[0_12px_32px_rgba(15,23,42,0.10)] overflow-hidden">
                <div className="w-1.5 bg-[#059669]" />
                <div className="px-4 py-2.5 flex items-center gap-3">
                  <div className="flex items-baseline gap-2">
                    <h1 className="font-display text-xl font-extrabold tracking-wide text-slate-900 leading-none uppercase">
                      GARUDAFUTSAL
                    </h1>
                    <span className="hidden sm:inline text-xs font-semibold text-slate-500">
                      · Indonesia Futsal Arena
                    </span>
                  </div>
                  {matches.length > 1 && (
                    <select
                      aria-label="Pilih Pertandingan"
                      value={activeMatch?.id || ""}
                      onChange={(e) => {
                        const next = matches.find((m) => m.id === e.target.value);
                        if (next) {
                          setActiveMatch(next);
                          setSelectedStand(null);
                          setSelectedBlock(null);
                          setSelectedSeats([]);
                          setPovSeatId(null);
                          setStageMode("OVERVIEW");
                          loadMatchData(next, { restoreUrl: false });
                        }
                      }}
                      className="rounded-full bg-slate-100/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 outline-none cursor-pointer"
                    >
                      {matches.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.homeCode} vs {m.awayCode}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            )}

            {stageMode === "STAND" && activeStandObj && (
              <div className="flex items-center gap-2.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 pl-2 pr-4 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.10)]">
                <button
                  type="button"
                  data-testid="btn-back-overview"
                  onClick={() => setStageMode("OVERVIEW")}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-800 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Semua Tribun</span>
                </button>
                <div className="h-4 w-px bg-slate-200" />
                <div className="text-xs font-bold text-slate-900">
                  {activeStandObj.standLabel}
                  <span className="text-slate-500 font-semibold">
                    {" "}
                    · {STAND_SUBTITLE[activeStandObj.standCode] || "Arena Futsal"}
                  </span>
                </div>
              </div>
            )}

            {stageMode === "BLOCK" && activeBlockObj && (
              <div className="flex items-center gap-2.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 pl-2 pr-4 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.10)]">
                <button
                  type="button"
                  data-testid="btn-back-stand"
                  onClick={() => {
                    setSeatGridOpen(false);
                    setHoveredInfo(null);
                    setStageMode("STAND");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 text-xs font-bold text-slate-800 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{activeBlockObj.standLabel}</span>
                </button>
                <div className="h-4 w-px bg-slate-200" />
                <div className="font-display text-base font-extrabold tracking-wide text-slate-900 uppercase">
                  Blok {activeBlockObj.blockCode}
                </div>
              </div>
            )}
          </div>

          {/* TOP-CENTER: 4-Step Sport Progress Track */}
          <nav
            aria-label="Tahapan Pilih Kursi"
            className="pointer-events-auto hidden md:flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-2 py-1.5 shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
          >
            {[
              { mode: "OVERVIEW" as StageMode, num: 1, label: "Tribun" },
              { mode: "STAND" as StageMode, num: 2, label: "Blok" },
              { mode: "BLOCK" as StageMode, num: 3, label: "Kursi" },
              { mode: "POV" as StageMode, num: 4, label: "Duduk" },
            ].map((step, idx) => {
              const isActive = stageMode === step.mode;
              const isDone = idx < currentStageIdx;
              const canClick =
                step.mode === "OVERVIEW" ||
                (step.mode === "STAND" && Boolean(selectedStand)) ||
                (step.mode === "BLOCK" && Boolean(activeBlockObj)) ||
                (step.mode === "POV" && Boolean(activePovSeat || selectedSeats.length > 0));

              return (
                <button
                  key={step.mode}
                  type="button"
                  disabled={!canClick}
                  onClick={() => handleJumpStage(step.mode)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${
                    isActive
                      ? "bg-[#059669] text-white shadow-sm"
                      : isDone
                        ? "text-slate-800 hover:bg-slate-100 cursor-pointer"
                        : canClick
                          ? "text-slate-600 hover:bg-slate-100 cursor-pointer"
                          : "text-slate-400 cursor-default"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white"
                        : isDone
                          ? "bg-[#059669] text-white"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isDone ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : step.num}
                  </span>
                  <span>{step.label}</span>
                </button>
              );
            })}
          </nav>

          {/* TOP-RIGHT */}
          <div className="pointer-events-auto flex items-center gap-2">
            {stageMode === "OVERVIEW" && (
              <Link
                href="/verify"
                data-testid="link-gate-verifier"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 hover:border-[#059669] px-3.5 py-2 text-xs font-bold text-slate-800 shadow-[0_8px_24px_rgba(15,23,42,0.10)] transition"
              >
                <QrCode className="w-3.5 h-3.5 text-[#059669]" />
                <span>Gate Verifier</span>
              </Link>
            )}

            {stageMode === "BLOCK" && (
              <>
                <div className="hidden sm:flex items-center gap-3 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-3.5 py-2 shadow-[0_8px_24px_rgba(15,23,42,0.10)] text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1d4ed8]" />
                    Tersedia
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#64748b]" />
                    Terjual
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" />
                    Dipilih
                  </span>
                </div>
                <button
                  type="button"
                  data-testid="btn-toggle-seat-grid"
                  onClick={() => setSeatGridOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold border shadow-[0_8px_24px_rgba(15,23,42,0.10)] transition cursor-pointer ${
                    seatGridOpen
                      ? "bg-[#0f172a] text-white border-[#0f172a]"
                      : "bg-white/95 text-slate-800 border-slate-200/90 hover:bg-white"
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Nomor Kursi</span>
                </button>
              </>
            )}

            {/* Tombol Toggle Simulasi V18 (Lalu Lintas, Palang Parkir, Latihan Futsal & NPC) */}
            <button
              type="button"
              data-testid="toggle-simulation"
              onClick={() => setSimulationActive((v) => !v)}
              className={`pointer-events-auto hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-[0_8px_24px_rgba(15,23,42,0.10)] backdrop-blur-md transition cursor-pointer ${
                simulationActive
                  ? "bg-white/95 border-emerald-200/90 text-slate-800 hover:border-[#059669]"
                  : "bg-slate-100/95 border-slate-200/90 text-slate-500 hover:text-slate-800"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  simulationActive ? "bg-[#10b981] animate-pulse" : "bg-slate-400"
                }`}
              />
              <Users className="w-3.5 h-3.5 text-slate-600" />
              <span>Simulasi: {simulationActive ? "Hidup" : "Mati"}</span>
            </button>

            {/* Kontrol Atap V17: Auto (Otomatis Ketinggian) · Buka (Maket) · Tutup (Full Interior) */}
            <div
              className="pointer-events-auto hidden sm:flex items-center gap-0.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
              data-testid="toggle-roof-mode"
            >
              <span className="pl-2 pr-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-[#059669]" />
                Atap
              </span>
              {(
                [
                  { id: "AUTO", label: "Auto" },
                  { id: "OPEN", label: "Buka" },
                  { id: "CLOSED", label: "Tutup" },
                ] as Array<{ id: RoofViewMode; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`roof-mode-${opt.id.toLowerCase()}`}
                  onClick={() => setRoofMode(opt.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    roofMode === opt.id
                      ? "bg-[#0f172a] text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              className="flex items-center rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1 shadow-[0_8px_24px_rgba(15,23,42,0.10)]"
              data-testid="toggle-day-night"
            >
              <button
                type="button"
                aria-label="Mode Siang"
                onClick={() => setIsDaylight(true)}
                className={`p-1.5 rounded-full transition cursor-pointer ${
                  isDaylight ? "bg-[#0f172a] text-white" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Sun className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Mode Malam"
                onClick={() => setIsDaylight(false)}
                className={`p-1.5 rounded-full transition cursor-pointer ${
                  !isDaylight ? "bg-[#0f172a] text-white" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Moon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>
      ) : (
        /* STAGE 4 (POV): ULTRA-MINIMAL MULTI-SEAT SWITCHER + SHAREABLE DEEP-LINK PILL */
        <header className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          <div
            className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.18)]"
            data-testid="pov-active-badge"
          >
            <button
              type="button"
              data-testid="pov-prev-seat"
              aria-label="Kursi Sebelumnya"
              onClick={() => handleStepPovSeat(-1)}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {selectedSeats.length > 1 ? (
              <div className="flex items-center gap-1 px-1">
                {activeBlockObj && (
                  <span className="text-xs font-extrabold text-slate-500 mr-1 hidden sm:inline">
                    Blok {activeBlockObj.blockCode}
                  </span>
                )}
                {selectedSeats.map((s) => {
                  const isCurrent = activePovSeat?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      data-testid={`pov-chip-r${s.rowNo}-s${s.seatNo}`}
                      onClick={() => handleEnterPov(s)}
                      className={`rounded-full px-2.5 py-1 font-display text-xs font-extrabold tracking-wide tabular-nums transition cursor-pointer ${
                        isCurrent
                          ? "bg-[#ea580c] text-white shadow-sm"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      B{s.rowNo} · K{s.seatNo}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="px-2 text-xs sm:text-sm font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
                {activeBlockObj && activePovSeat
                  ? `Blok ${activeBlockObj.blockCode} · Baris ${activePovSeat.rowNo}, Kursi ${activePovSeat.seatNo}`
                  : "POV Kursi"}
              </div>
            )}

            <button
              type="button"
              data-testid="pov-next-seat"
              aria-label="Kursi Berikutnya"
              onClick={() => handleStepPovSeat(1)}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="h-4 w-px bg-slate-200 mx-0.5" />

            <button
              type="button"
              data-testid="btn-share-pov"
              onClick={handleSharePovLink}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] hover:bg-slate-800 text-white px-3 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Bagikan POV</span>
            </button>
          </div>

          {shareToast ? (
            <div
              data-testid="share-pov-toast"
              className="rounded-full bg-[#065f46] text-emerald-50 border border-emerald-400/40 px-3.5 py-1 text-[11px] font-bold shadow-lg flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5 text-emerald-300" />
              <span>Link POV tersalin · {shareToast}</span>
            </div>
          ) : (
            <div className="rounded-full bg-slate-900/65 backdrop-blur-sm px-3 py-0.5 text-[11px] font-semibold text-white/95">
              Geser layar untuk menoleh 360°
            </div>
          )}
        </header>
      ))}

      {/* OPTIONAL QUICK SEAT NUMBER POPOVER (Stage 3 Only — 9 Baris x 13..14 Kursi Dinamis) */}
      {stageMode === "BLOCK" && seatGridOpen && activeBlockObj && (
        <aside
          data-testid="seat-grid-picker"
          className="fixed top-20 right-4 z-30 w-[440px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white/96 backdrop-blur-xl border border-slate-200 p-4 shadow-[0_16px_44px_rgba(15,23,42,0.16)]"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="font-display text-base font-extrabold uppercase text-slate-900 leading-none">
                Peta Kursi · Blok {activeBlockObj.blockCode}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pilih 1 s/d {MAX_SEATS_PER_ORDER} kursi · Baris 1 (depan) s/d Baris{" "}
                {rowNumbersInActiveBlock.length || 9}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeatGridOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5">
            {rowNumbersInActiveBlock.map((rowNo) => {
              const rowSeats = seatsInActiveBlock.filter((s) => s.rowNo === rowNo);
              return (
                <div key={rowNo} className="flex items-center gap-1.5">
                  <span className="w-6 text-[10px] font-extrabold text-slate-500 tabular-nums">
                    B{rowNo}
                  </span>
                  <div
                    className="flex-1 grid gap-1"
                    style={{ gridTemplateColumns: `repeat(${rowSeats.length}, minmax(0, 1fr))` }}
                  >
                    {rowSeats.map((s) => {
                      const isSel = selectedSeats.some((sel) => sel.id === s.id);
                      const isSold = s.status === "SOLD";
                      const isOtherHeld = s.status === "HELD" && !s.heldByMe;
                      const disabled = !isSel && (isSold || isOtherHeld);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={disabled}
                          data-testid={`seat-btn-r${s.rowNo}-s${s.seatNo}`}
                          onClick={() => handleSelectSeat(s)}
                          className={`h-6 rounded-md text-[10px] font-bold tabular-nums transition ${
                            isSel
                              ? "bg-[#ea580c] text-white ring-2 ring-orange-300 cursor-pointer"
                              : disabled
                                ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                                : "bg-[#1d4ed8] hover:bg-[#ea580c] text-white cursor-pointer"
                          }`}
                        >
                          {s.seatNo}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {/* ==================== BOTTOM DOCK (PROGRESSIVE PER STAGE / ZONE) ==================== */}
      {!activeCctvId && (
      <footer className="pointer-events-none fixed bottom-5 left-4 right-4 z-20 flex justify-center">
        {activeZone !== "MAIN_ARENA" ? (
          <div
            data-testid="zone-explore-hint"
            className="pointer-events-auto rounded-full bg-white/90 backdrop-blur-xl border border-white/95 px-4 py-2 shadow-[0_12px_32px_rgba(15,23,42,0.14)] flex items-center gap-3 text-xs font-semibold text-slate-700"
          >
            <span>Geser 360° · WASD/Panah untuk berjalan lewat pintu · Fisik dinding solid aktif</span>
            {activeZone === "SECURITY_CENTER" && (
              <button
                type="button"
                data-testid="btn-open-cctv-pov"
                onClick={() => setActiveCctvId("CAM-01")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white px-3.5 py-1 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                <Video className="w-3.5 h-3.5" />
                <span>Pantau Live CCTV</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSelectZone("MAIN_ARENA")}
              className="rounded-full bg-[#0f172a] hover:bg-slate-800 text-white px-3.5 py-1 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
            >
              Kembali ke Arena
            </button>
          </div>
        ) : (
          <>
        {/* STAGE 1: BILAH 4 TRIBUN BERSIH & TENANG (1:1 TARGET MOCKUP!) */}
        {stageMode === "OVERVIEW" && (
          <div
            className="pointer-events-auto rounded-full bg-white/88 backdrop-blur-xl border border-white/95 p-1.5 shadow-[0_14px_38px_rgba(15,23,42,0.12)] flex flex-wrap sm:flex-nowrap items-center gap-1.5"
            data-testid="dock-stands"
          >
            {stands.map((st) => (
              <button
                key={st.standCode}
                type="button"
                data-testid={`stand-btn-${st.standCode}`}
                onClick={() => handleSelectStand(st.standCode)}
                className="group rounded-full bg-white/90 hover:bg-[#0f172a] border border-slate-200/80 hover:border-[#0f172a] px-4 py-2 text-center transition cursor-pointer min-w-[126px]"
              >
                <div className="text-xs font-bold text-slate-900 group-hover:text-white transition leading-tight">
                  {st.standLabel}
                </div>
                <div className="text-[10.5px] font-semibold text-slate-500 group-hover:text-slate-300 mt-0.5 tabular-nums leading-tight">
                  {formatRupiah(st.minPriceIdr)} · {st.freeCount}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* STAGE 2: PILIH BLOK DI TRIBUN AKTIF (2 BLOK UTARA/SELATAN · 3 BLOK TIMUR/BARAT) */}
        {stageMode === "STAND" && (
          <div
            className={`pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 p-2 shadow-[0_12px_36px_rgba(15,23,42,0.14)] grid gap-2.5 w-full ${
              blocksInSelectedStand.length >= 3
                ? "grid-cols-3 max-w-2xl"
                : "grid-cols-2 max-w-md"
            }`}
            data-testid="dock-blocks"
          >
            {blocksInSelectedStand.map((blk, idx) => (
              <button
                key={blk.id}
                type="button"
                data-testid={`block-btn-${blk.blockCode}`}
                onClick={() => handleSelectBlock(blk)}
                className={`rounded-xl border-2 px-4 py-3 text-left transition cursor-pointer ${
                  idx === 0
                    ? "border-[#059669] bg-emerald-50/45 hover:bg-emerald-50"
                    : "border-slate-200 bg-white hover:border-[#059669] hover:bg-emerald-50/40"
                }`}
              >
                <div className="font-display text-lg font-extrabold tracking-wide text-slate-900 uppercase leading-none">
                  Blok {blk.blockCode}
                </div>
                <div className="text-xs font-bold text-slate-700 mt-1.5 tabular-nums">
                  {formatRupiah(blk.basePriceIdr)}
                  <span className="font-semibold text-slate-500"> · {blk.freeCount} kursi tersedia</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* STAGE 3: KARTU KURSI TERPILIH (1–4 KURSI + LIVE COUNTDOWN + LIHAT POV & BELI) */}
        {stageMode === "BLOCK" && (
          <div className="pointer-events-auto max-w-[calc(100vw-2rem)]">
            {selectedSeats.length > 0 ? (
              <div
                className="rounded-2xl bg-white/96 backdrop-blur-md border border-slate-200/90 px-4 py-3 shadow-[0_12px_36px_rgba(15,23,42,0.16)] flex flex-wrap items-center justify-between gap-4"
                data-testid="seat-action-card"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {selectedSeats.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        title="Klik untuk melepas kursi ini"
                        data-testid={`selected-chip-r${s.rowNo}-s${s.seatNo}`}
                        onClick={() => handleRemoveSeatChip(s.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white font-display text-xs sm:text-sm font-extrabold tracking-wide px-2.5 py-0.5 tabular-nums uppercase transition cursor-pointer"
                      >
                        <span>
                          B{s.rowNo} · K{s.seatNo}
                        </span>
                        <X className="w-3 h-3 opacity-85" />
                      </button>
                    ))}
                    {remainingSec > 0 && (
                      <span
                        data-testid="hold-countdown"
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                          isCountdownUrgent
                            ? "bg-red-50 border-red-300 text-red-700"
                            : "bg-amber-50 border-amber-300 text-amber-800"
                        }`}
                      >
                        <Clock className="w-3 h-3" />
                        {formatCountdown(remainingSec)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600 font-semibold tabular-nums">
                    <span className="font-display text-lg font-extrabold text-slate-900 leading-none">
                      {formatRupiah(totalPriceIdr)}
                    </span>
                    <span>
                      · {selectedSeats.length}/{MAX_SEATS_PER_ORDER} kursi ·{" "}
                      {activeBlockObj ? `Blok ${activeBlockObj.blockCode}` : "Arena Futsal"}
                    </span>
                  </div>
                  {activeBlockObj && (
                    <div
                      data-testid="smart-gate-wayfinding"
                      className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-100/90 border border-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 mt-0.5"
                    >
                      <span className="text-emerald-700 font-extrabold">Rute Masuk:</span>
                      <span>{getBlockGateWayfinding(activeBlockObj.blockCode).routeText}</span>
                      <button
                        type="button"
                        data-testid="btn-simulate-gate-route"
                        onClick={() =>
                          handleSelectZone(getBlockGateWayfinding(activeBlockObj.blockCode).targetZone)
                        }
                        className="ml-1 rounded-full bg-white hover:bg-[#0f172a] hover:text-white border border-slate-300 px-2 py-0.5 text-[10px] font-extrabold text-slate-800 transition cursor-pointer"
                      >
                        Lihat Lorong {getBlockGateWayfinding(activeBlockObj.blockCode).gateLabel}
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-testid="btn-enter-pov"
                    onClick={() => handleEnterPov()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-4 py-2 text-xs sm:text-sm font-bold text-slate-900 transition cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{selectedSeats.length > 1 ? "Lihat POV" : "Lihat dari Kursi"}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="btn-open-checkout"
                    onClick={() => {
                      checkoutIdemKeyRef.current = makeIdempotencyKey();
                      setCheckoutOpen(true);
                    }}
                    className="inline-flex items-center justify-center rounded-xl bg-[#059669] hover:bg-[#047857] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition cursor-pointer whitespace-nowrap"
                  >
                    {selectedSeats.length > 1 ? `Beli ${selectedSeats.length} Tiket` : "Beli Tiket"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-5 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.12)] flex items-center gap-3 text-xs font-semibold text-slate-700">
                <span>Klik 1–{MAX_SEATS_PER_ORDER} kursi lipat biru di 3D untuk memilih</span>
                <button
                  type="button"
                  onClick={() => setSeatGridOpen(true)}
                  className="text-[#059669] font-extrabold hover:underline cursor-pointer"
                >
                  atau pilih nomor
                </button>
              </div>
            )}
          </div>
        )}

        {/* STAGE 4 (POV): ULTRA-MINIMAL COUNTDOWN + 2-BUTTON BAR */}
        {stageMode === "POV" && (
          <div
            className="pointer-events-auto rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1.5 pl-3 shadow-[0_12px_36px_rgba(15,23,42,0.20)] flex items-center gap-2"
            data-testid="pov-action-bar"
          >
            {remainingSec > 0 && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-extrabold tabular-nums ${
                  isCountdownUrgent
                    ? "bg-red-50 border-red-300 text-red-700"
                    : "bg-amber-50 border-amber-300 text-amber-800"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {formatCountdown(remainingSec)}
              </span>
            )}
            <button
              type="button"
              data-testid="btn-exit-pov"
              onClick={handleExitPov}
              className="rounded-full bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-5 py-2 text-xs sm:text-sm font-bold text-slate-900 transition cursor-pointer whitespace-nowrap"
            >
              Pilih Kursi Lain
            </button>
            {selectedSeats.length > 0 ? (
              <button
                type="button"
                data-testid="btn-open-checkout"
                onClick={() => {
                  checkoutIdemKeyRef.current = makeIdempotencyKey();
                  setCheckoutOpen(true);
                }}
                className="rounded-full bg-[#059669] hover:bg-[#047857] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm tabular-nums transition cursor-pointer whitespace-nowrap"
              >
                {selectedSeats.length > 1
                  ? `Beli ${selectedSeats.length} Tiket · ${formatRupiah(totalPriceIdr)}`
                  : `Beli · ${formatRupiah(totalPriceIdr)}`}
              </button>
            ) : (
              activePovSeat &&
              activePovSeat.status === "FREE" && (
                <button
                  type="button"
                  onClick={() => handleSelectSeat(activePovSeat)}
                  className="rounded-full bg-[#059669] hover:bg-[#047857] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm tabular-nums transition cursor-pointer whitespace-nowrap"
                >
                  Pilih Kursi Ini
                </button>
              )
            )}
          </div>
        )}
          </>
        )}
      </footer>
      )}

      {/* ==================== MODAL CHECKOUT (MULTI-SEAT + IDEMPOTENT) ==================== */}
      {checkoutOpen && (selectedSeats.length > 0 || submitting) && activeMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCheckoutSubmit}
            className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden border border-slate-200"
            data-testid="checkout-modal"
          >
            <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b-4 border-[#059669]">
              <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">
                Konfirmasi {selectedSeats.length} Tiket Arena
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                aria-label="Batal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                    {activeMatch.competition}
                  </div>
                  {remainingSec > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-300 px-2 py-0.5 text-[11px] font-extrabold text-amber-800 tabular-nums">
                      <Clock className="w-3 h-3" />
                      {formatCountdown(remainingSec)}
                    </span>
                  )}
                </div>
                <div className="font-display text-lg font-extrabold text-slate-900 uppercase">
                  {activeMatch.homeTeam} vs {activeMatch.awayTeam}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {selectedSeats.map((s) => {
                    const blk = blockById.get(s.blockId);
                    return (
                      <span
                        key={s.id}
                        className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-800 tabular-nums"
                      >
                        Blok {blk?.blockCode} · B{s.rowNo} K{s.seatNo}
                      </span>
                    );
                  })}
                </div>
                <div className="font-display text-xl font-extrabold text-slate-900 pt-1 tabular-nums">
                  Total ({selectedSeats.length} Tiket): {formatRupiah(totalPriceIdr)}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Lengkap Penonton
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-600/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Pengiriman E-Ticket
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-[#059669] focus:ring-2 focus:ring-emerald-600/15"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-medium text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                <span>Dilindungi kunci transaksi atomik &amp; Idempotency-Key anti-duplikat bayar.</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="btn-confirm-pay"
                className="w-full rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white font-extrabold text-sm py-3 shadow-sm tabular-nums transition cursor-pointer"
              >
                {submitting
                  ? "Memproses Tiket..."
                  : `Bayar & Terbitkan ${selectedSeats.length} E-Ticket (${formatRupiah(totalPriceIdr)})`}
              </button>
            </div>
          </form>
        </div>
      )}

      {issuedOrder && (
        <TicketModal
          tickets={issuedOrder.tickets}
          totalIdr={issuedOrder.totalIdr}
          onClose={() => setIssuedOrder(null)}
        />
      )}
    </main>
  );
}
