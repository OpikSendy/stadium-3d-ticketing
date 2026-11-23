"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Grid,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from "lucide-react";
import {
  API_BASE,
  BlockSummary,
  MatchItem,
  SeatItem,
  StandSummary,
  TicketData,
  checkoutApi,
  fetchAllSeats,
  fetchAvailability,
  fetchMatches,
  formatRupiah,
  holdSeatApi,
  releaseHoldApi,
} from "@/lib/api";
import { StadiumScene3D, StageMode } from "@/components/StadiumScene3D";
import { TicketModal } from "@/components/TicketModal";

const STAND_SUBTITLE: Record<string, string> = {
  EAST: "Sisi Lapangan Timur",
  WEST: "Sisi Lapangan VIP Barat",
  NORTH: "Belakang Gawang Utara",
  SOUTH: "Belakang Gawang Selatan",
};

const STAGE_ORDER: StageMode[] = ["OVERVIEW", "STAND", "BLOCK", "POV"];

export default function GarudaFutsalSportPage() {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [activeMatch, setActiveMatch] = useState<MatchItem | null>(null);
  const [stands, setStands] = useState<StandSummary[]>([]);
  const [blocks, setBlocks] = useState<BlockSummary[]>([]);
  const [seats, setSeats] = useState<SeatItem[]>([]);

  const [stageMode, setStageMode] = useState<StageMode>("OVERVIEW");
  const [selectedStand, setSelectedStand] = useState<string | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockSummary | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<SeatItem | null>(null);
  const [activeHoldId, setActiveHoldId] = useState<string | null>(null);

  const [isDaylight, setIsDaylight] = useState<boolean>(true);
  const [seatGridOpen, setSeatGridOpen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  const [buyerName, setBuyerName] = useState<string>("Rangga Pratama");
  const [buyerEmail, setBuyerEmail] = useState<string>("rangga.pratama@example.id");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [issuedTicket, setIssuedTicket] = useState<TicketData | null>(null);

  const loadMatchData = useCallback(async (match: MatchItem) => {
    setErrorMsg("");
    try {
      const [avail, allSeats] = await Promise.all([
        fetchAvailability(match.id),
        fetchAllSeats(match.id),
      ]);
      setStands(avail.stands);
      setBlocks(avail.blocks);
      setSeats(allSeats);
    } catch (e: any) {
      setErrorMsg(e.message || "Gagal memuat data arena futsal.");
    }
  }, []);

  useEffect(() => {
    fetchMatches()
      .then((list) => {
        setMatches(list);
        if (list.length > 0) {
          setActiveMatch(list[0]);
          loadMatchData(list[0]);
        }
      })
      .catch((e) => {
        setErrorMsg(e.message || "Gagal terhubung ke server tiket.");
      });
  }, [loadMatchData]);

  // Real-time pembaruan status kursi via SSE
  useEffect(() => {
    if (!activeMatch) return;
    const es = new EventSource(`${API_BASE}/api/matches/${activeMatch.id}/seats/stream`);
    es.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.seatId && msg.status) {
          setSeats((prev) =>
            prev.map((s) => (s.id === msg.seatId ? { ...s, status: msg.status } : s)),
          );
        }
      } catch {}
    };
    return () => es.close();
  }, [activeMatch]);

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
    if (selectedSeat) return blocks.find((b) => b.id === selectedSeat.blockId) || null;
    return null;
  }, [selectedBlock, selectedSeat, blocks]);

  const seatsInActiveBlock = useMemo(
    () => (activeBlockObj ? seats.filter((s) => s.blockId === activeBlockObj.id) : []),
    [seats, activeBlockObj],
  );

  const rowNumbersInActiveBlock = useMemo(
    () => Array.from(new Set(seatsInActiveBlock.map((s) => s.rowNo))).sort((a, b) => a - b),
    [seatsInActiveBlock],
  );

  function handleSelectStand(standCode: string) {
    setErrorMsg("");
    setSelectedStand(standCode);
    setSelectedBlock(null);
    setSeatGridOpen(false);
    setStageMode("STAND");
  }

  function handleSelectBlock(block: BlockSummary) {
    setErrorMsg("");
    setSelectedStand(block.standCode);
    setSelectedBlock(block);
    setSeatGridOpen(false);
    setStageMode("BLOCK");
  }

  async function handleSelectSeat(seat: SeatItem) {
    if (!activeMatch) return;
    if (seat.status === "SOLD") {
      setErrorMsg("Kursi tersebut sudah terjual. Pilih kursi berwarna biru.");
      return;
    }
    if (seat.status === "HELD" && !seat.heldByMe) {
      setErrorMsg("Kursi sedang ditahan penonton lain. Pilih kursi biru lainnya.");
      return;
    }

    setErrorMsg("");
    const blk = blocks.find((b) => b.id === seat.blockId) || null;
    if (blk) {
      setSelectedStand(blk.standCode);
      setSelectedBlock(blk);
    }
    setSelectedSeat(seat);
    setSeatGridOpen(false);

    // Jika klik kursi dari Overview atau Stand, langsung zoom dekat ke Blok kursi tersebut
    if (stageMode === "OVERVIEW" || stageMode === "STAND") {
      setStageMode("BLOCK");
    }

    try {
      if (activeHoldId) {
        await releaseHoldApi(activeHoldId);
      }
      const hold = await holdSeatApi(activeMatch.id, seat.id);
      setActiveHoldId(hold.id);
      setSelectedSeat({ ...seat, status: "HELD", heldByMe: true, holdId: hold.id });
    } catch (e: any) {
      setErrorMsg(e.message || "Gagal mengunci kursi.");
    }
  }

  function handleEnterPov() {
    if (!selectedSeat) return;
    setErrorMsg("");
    setSeatGridOpen(false);
    setStageMode("POV");
  }

  function handleExitPov() {
    setStageMode("BLOCK");
  }

  function handleStepNeighborSeat(direction: number) {
    if (!selectedSeat || !activeBlockObj) return;
    const sameRowAvailable = seatsInActiveBlock.filter(
      (s) => s.rowNo === selectedSeat.rowNo && (s.status === "FREE" || s.heldByMe || s.id === selectedSeat.id),
    );
    const idx = sameRowAvailable.findIndex((s) => s.id === selectedSeat.id);
    const next = sameRowAvailable[idx + direction];
    if (next && next.id !== selectedSeat.id) {
      handleSelectSeat(next);
    }
  }

  function handleJumpStage(target: StageMode) {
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
    if (target === "POV" && selectedSeat) {
      setStageMode("POV");
      setSeatGridOpen(false);
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMatch || !selectedSeat) return;
    setSubmitting(true);
    setErrorMsg("");
    try {
      if (!activeHoldId) {
        const hold = await holdSeatApi(activeMatch.id, selectedSeat.id);
        setActiveHoldId(hold.id);
      }
      const ticket = await checkoutApi({
        matchId: activeMatch.id,
        seatId: selectedSeat.id,
        buyerName,
        buyerEmail,
      });
      setIssuedTicket(ticket);
      setCheckoutOpen(false);
      setActiveHoldId(null);
      setSelectedSeat(null);
      setStageMode("BLOCK");
      await loadMatchData(activeMatch);
    } catch (err: any) {
      setErrorMsg(err.message || "Checkout gagal.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentStageIdx = STAGE_ORDER.indexOf(stageMode);
  const priceIdr = activeBlockObj?.basePriceIdr || 85_000;

  const scoreboardInfo = useMemo(
    () => ({
      competition: activeMatch?.competition || "Final Pro Futsal League",
      homeCode: activeMatch?.homeCode || "BTS",
      awayCode: activeMatch?.awayCode || "BSP",
    }),
    [activeMatch],
  );

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-[#d8e2ee] text-slate-900">
      {/* 1 FULL-BLEED 3D ARENA CANVAS (100vw x 100vh) */}
      <StadiumScene3D
        seats={seats}
        blocks={blocks}
        stageMode={stageMode}
        selectedStand={selectedStand}
        selectedBlock={activeBlockObj}
        selectedSeats={selectedSeat ? [selectedSeat] : []}
        povSeat={selectedSeat}
        isDaylight={isDaylight}
        scoreboard={scoreboardInfo}
        onSelectSeat={handleSelectSeat}
      />

      {/* Error Toast Ringkas */}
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
            className="p-0.5 rounded hover:bg-white/20"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ==================== TOP BAR (PROGRESSIVE PER STAGE) ==================== */}
      {stageMode !== "POV" ? (
        <header className="pointer-events-none fixed top-4 left-4 right-4 z-20 flex items-start justify-between gap-3">
          {/* TOP-LEFT: Brand (Stage 1) atau Back Navigation (Stage 2 & 3) */}
          <div className="pointer-events-auto">
            {stageMode === "OVERVIEW" && (
              <div className="flex items-stretch rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_10px_30px_rgba(15,23,42,0.12)] overflow-hidden">
                <div className="w-2 bg-[#059669]" />
                <div className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-display text-2xl font-extrabold tracking-wide text-slate-900 leading-none uppercase">
                      GARUDAFUTSAL
                    </h1>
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
                            setSelectedSeat(null);
                            setStageMode("OVERVIEW");
                            loadMatchData(next);
                          }
                        }}
                        className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-800 outline-none cursor-pointer"
                      >
                        {matches.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.homeCode} vs {m.awayCode}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <p className="text-[11px] font-semibold text-slate-600 mt-0.5">
                    {scoreboardInfo.competition} · Indonesia Futsal Arena
                  </p>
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

          {/* TOP-CENTER: Clean 4-Step Sport Progress Track */}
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
                (step.mode === "POV" && Boolean(selectedSeat));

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

          {/* TOP-RIGHT: Legend (di Stage 3) + Day/Night Lighting Toggle */}
          <div className="pointer-events-auto flex items-center gap-2">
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
        /* STAGE 4 (POV) ULTRA-MINIMAL TOP PILL ONLY (95% Viewport Open!) */
        <header className="pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          <div
            className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-2 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.18)]"
            data-testid="pov-active-badge"
          >
            <button
              type="button"
              data-testid="pov-prev-seat"
              aria-label="Kursi Sebelah Kiri"
              onClick={() => handleStepNeighborSeat(-1)}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-2 text-xs sm:text-sm font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
              {activeBlockObj && selectedSeat
                ? `Blok ${activeBlockObj.blockCode} · Baris ${selectedSeat.rowNo}, Kursi ${selectedSeat.seatNo}`
                : "POV Kursi"}
            </div>
            <button
              type="button"
              data-testid="pov-next-seat"
              aria-label="Kursi Sebelah Kanan"
              onClick={() => handleStepNeighborSeat(1)}
              className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="rounded-full bg-slate-900/65 backdrop-blur-sm px-3 py-0.5 text-[11px] font-semibold text-white/95">
            Geser layar untuk menoleh 360°
          </div>
        </header>
      )}

      {/* OPTIONAL QUICK SEAT NUMBER POPOVER (Stage 3 Only — 6 Baris x 12 Kursi Dinamis) */}
      {stageMode === "BLOCK" && seatGridOpen && activeBlockObj && (
        <aside
          data-testid="seat-grid-picker"
          className="fixed top-20 right-4 z-30 w-[400px] max-w-[calc(100vw-2rem)] rounded-2xl bg-white/96 backdrop-blur-xl border border-slate-200 p-4 shadow-[0_16px_44px_rgba(15,23,42,0.16)]"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="font-display text-base font-extrabold uppercase text-slate-900 leading-none">
                Peta Kursi · Blok {activeBlockObj.blockCode}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Baris 1 (paling depan) s/d Baris {rowNumbersInActiveBlock.length || 6}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSeatGridOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
                  <div className="flex-1 grid grid-cols-12 gap-1">
                    {rowSeats.map((s) => {
                      const isSel = selectedSeat?.id === s.id;
                      const isSold = s.status === "SOLD";
                      const isOtherHeld = s.status === "HELD" && !s.heldByMe;
                      const disabled = isSold || isOtherHeld;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={disabled}
                          data-testid={`seat-btn-r${s.rowNo}-s${s.seatNo}`}
                          onClick={() => handleSelectSeat(s)}
                          className={`h-6 rounded-md text-[10px] font-bold tabular-nums transition ${
                            isSel
                              ? "bg-[#ea580c] text-white ring-2 ring-orange-300"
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

      {/* ==================== BOTTOM DOCK (PROGRESSIVE PER STAGE) ==================== */}
      <footer className="pointer-events-none fixed bottom-5 left-4 right-4 z-20 flex justify-center">
        {/* STAGE 1: PILIH 4 TRIBUN */}
        {stageMode === "OVERVIEW" && (
          <div
            className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 p-2 shadow-[0_12px_36px_rgba(15,23,42,0.14)] grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-2xl"
            data-testid="dock-stands"
          >
            {stands.map((st, idx) => (
              <button
                key={st.standCode}
                type="button"
                data-testid={`stand-btn-${st.standCode}`}
                onClick={() => handleSelectStand(st.standCode)}
                className={`group rounded-xl border-2 px-3.5 py-2.5 text-center transition cursor-pointer ${
                  idx === 0
                    ? "border-[#059669] bg-emerald-50/45 hover:bg-emerald-50"
                    : "border-slate-200/90 bg-white hover:border-[#059669] hover:bg-emerald-50/45"
                }`}
              >
                <div className="text-xs font-extrabold text-slate-900 group-hover:text-[#059669] transition">
                  {st.standLabel}
                </div>
                <div className="font-display text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums leading-tight">
                  {formatRupiah(st.minPriceIdr)}
                </div>
                <div className="text-[11px] font-semibold text-slate-500 mt-0.5 tabular-nums">
                  {st.freeCount} kursi
                </div>
              </button>
            ))}
          </div>
        )}

        {/* STAGE 2: PILIH 2 BLOK DI TRIBUN AKTIF */}
        {stageMode === "STAND" && (
          <div
            className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 p-2 shadow-[0_12px_36px_rgba(15,23,42,0.14)] grid grid-cols-2 gap-2.5 w-full max-w-md"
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

        {/* STAGE 3: KARTU KURSI TERPILIH + LIHAT DARI KURSI & BELI TIKET */}
        {stageMode === "BLOCK" && (
          <div className="pointer-events-auto">
            {selectedSeat && activeBlockObj ? (
              <div
                className="rounded-2xl bg-white/96 backdrop-blur-md border border-slate-200/90 px-4 py-3 shadow-[0_12px_36px_rgba(15,23,42,0.16)] flex flex-wrap items-center justify-between gap-4"
                data-testid="seat-action-card"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[#ea580c] text-white font-display text-sm font-extrabold tracking-wider px-3 py-1 tabular-nums uppercase">
                    B{selectedSeat.rowNo} · K{selectedSeat.seatNo}
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 tabular-nums">
                      Blok {activeBlockObj.blockCode} · Baris {selectedSeat.rowNo}, Kursi{" "}
                      {selectedSeat.seatNo}
                    </div>
                    <div className="font-display text-lg font-extrabold text-slate-900 leading-tight tabular-nums">
                      {formatRupiah(priceIdr)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="btn-enter-pov"
                    onClick={handleEnterPov}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-4 py-2 text-xs sm:text-sm font-bold text-slate-900 transition cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Lihat dari Kursi</span>
                  </button>
                  <button
                    type="button"
                    data-testid="btn-open-checkout"
                    onClick={() => setCheckoutOpen(true)}
                    className="inline-flex items-center justify-center rounded-xl bg-[#059669] hover:bg-[#047857] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm transition cursor-pointer"
                  >
                    Beli Tiket
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 px-5 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.12)] flex items-center gap-3 text-xs font-semibold text-slate-700">
                <span>Klik kursi lipat biru di 3D untuk memilih kursi</span>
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

        {/* STAGE 4 (POV): ULTRA-MINIMAL 2-BUTTON BAR */}
        {stageMode === "POV" && selectedSeat && activeBlockObj && (
          <div
            className="pointer-events-auto rounded-full bg-white/95 backdrop-blur-md border border-slate-200/90 p-1.5 shadow-[0_12px_36px_rgba(15,23,42,0.20)] flex items-center gap-2"
            data-testid="pov-action-bar"
          >
            <button
              type="button"
              data-testid="btn-exit-pov"
              onClick={handleExitPov}
              className="rounded-full bg-white hover:bg-slate-50 border-2 border-[#0f172a] px-5 py-2 text-xs sm:text-sm font-bold text-slate-900 transition cursor-pointer"
            >
              Pilih Kursi Lain
            </button>
            <button
              type="button"
              data-testid="btn-open-checkout"
              onClick={() => setCheckoutOpen(true)}
              className="rounded-full bg-[#059669] hover:bg-[#047857] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm tabular-nums transition cursor-pointer"
            >
              Beli · {formatRupiah(priceIdr)}
            </button>
          </div>
        )}
      </footer>

      {/* ==================== MODAL CHECKOUT (SPORT THEME) ==================== */}
      {checkoutOpen && selectedSeat && activeBlockObj && activeMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
          <form
            onSubmit={handleCheckoutSubmit}
            className="w-full max-w-md rounded-2xl bg-white text-slate-900 shadow-2xl overflow-hidden border border-slate-200"
            data-testid="checkout-modal"
          >
            <div className="bg-[#0f172a] text-white px-5 py-4 flex items-center justify-between border-b-4 border-[#059669]">
              <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">
                Konfirmasi Tiket Arena
              </h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="p-1 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition"
                aria-label="Batal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                  {activeMatch.competition}
                </div>
                <div className="font-display text-lg font-extrabold text-slate-900 uppercase">
                  {activeMatch.homeTeam} vs {activeMatch.awayTeam}
                </div>
                <div className="text-xs font-semibold text-slate-600 tabular-nums">
                  {activeBlockObj.standLabel} · Blok {activeBlockObj.blockCode} · Baris{" "}
                  {selectedSeat.rowNo}, Kursi {selectedSeat.seatNo}
                </div>
                <div className="font-display text-xl font-extrabold text-slate-900 pt-1 tabular-nums">
                  Total: {formatRupiah(activeBlockObj.basePriceIdr)}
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
                <span>Kursi lipat dikunci eksklusif untuk Anda selama 10 menit.</span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="btn-confirm-pay"
                className="w-full rounded-xl bg-[#059669] hover:bg-[#047857] disabled:opacity-50 text-white font-extrabold text-sm py-3 shadow-sm tabular-nums transition cursor-pointer"
              >
                {submitting
                  ? "Memproses Tiket..."
                  : `Bayar & Terbitkan E-Ticket (${formatRupiah(activeBlockObj.basePriceIdr)})`}
              </button>
            </div>
          </form>
        </div>
      )}

      {issuedTicket && (
        <TicketModal ticket={issuedTicket} onClose={() => setIssuedTicket(null)} />
      )}
    </main>
  );
}
