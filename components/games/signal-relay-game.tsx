"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { signalRelayLevels } from "@/data/signal-relay-levels";
import { playGameSound } from "@/lib/game-sound";
import { getUtcDateKey, saveBestScore } from "@/lib/player-profile";
import {
  createSignalRelayState,
  formatSignalElapsedTime,
  formatSignalShareText,
  getDailySignalLevelId,
  getSignalRelayChapter,
  getSignalRelayHint,
  getSignalRelayStars,
  isTileRotatable,
  rotateSignalTile,
  SIGNAL_RELAY_CHAPTERS,
  traceSignalBeams,
  type SignalColor,
  type SignalDirection,
  type SignalRelayState,
  type SignalTile,
} from "@/lib/signal-relay";

const LEVEL_BEST_KEY = "signal-relay-level-bests-v1";
const DAILY_PROGRESS_KEY = "signal-relay-daily-v1";

type DailyProgress = {
  completedDates: string[];
  lastCompletedDate: string | null;
  streak: number;
};

function readLevelBests(): Record<string, number> {
  try {
    const raw = window.localStorage?.getItem(LEVEL_BEST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(parsed).filter((entry): entry is [string, number] =>
        Number.isInteger(entry[1]),
      ),
    );
  } catch {
    return {};
  }
}

function writeLevelBests(bests: Record<string, number>) {
  try {
    window.localStorage?.setItem(LEVEL_BEST_KEY, JSON.stringify(bests));
  } catch {
    return;
  }
}

function readDailyProgress(): DailyProgress {
  try {
    const raw = window.localStorage?.getItem(DAILY_PROGRESS_KEY);
    if (!raw) return { completedDates: [], lastCompletedDate: null, streak: 0 };
    const parsed = JSON.parse(raw) as Partial<DailyProgress>;
    return {
      completedDates: Array.isArray(parsed.completedDates)
        ? parsed.completedDates.filter((d): d is string => typeof d === "string")
        : [],
      lastCompletedDate:
        typeof parsed.lastCompletedDate === "string" ? parsed.lastCompletedDate : null,
      streak: typeof parsed.streak === "number" && parsed.streak >= 0 ? parsed.streak : 0,
    };
  } catch {
    return { completedDates: [], lastCompletedDate: null, streak: 0 };
  }
}

function writeDailyProgress(progress: DailyProgress) {
  try {
    window.localStorage?.setItem(DAILY_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

function isYesterdayUtc(previousKey: string, todayKey: string) {
  const prev = Date.parse(`${previousKey}T00:00:00Z`);
  const curr = Date.parse(`${todayKey}T00:00:00Z`);
  return Number.isFinite(prev) && Number.isFinite(curr) && curr - prev === 86_400_000;
}

function readLevelParam(): number | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("level");
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > signalRelayLevels.length) {
    return null;
  }
  return parsed - 1;
}

function difficultyBadgeClass(difficulty: string) {
  switch (difficulty) {
    case "Easy":
      return "border-emerald-300/30 bg-emerald-400/12 text-emerald-200";
    case "Medium":
      return "border-sky-300/30 bg-sky-400/12 text-sky-200";
    case "Hard":
      return "border-amber-300/30 bg-amber-400/12 text-amber-200";
    default:
      return "border-rose-300/35 bg-rose-500/15 text-rose-200";
  }
}

function emitterRotationDeg(dir: SignalDirection) {
  return dir * 90; // 0: Up(0), 1: Right(90), 2: Down(180), 3: Left(270)
}

function colorPalette(color: SignalColor) {
  if (color === "amber") {
    return {
      stroke: "#fb923c",
      glow: "#f97316",
      core: "#fff7ed",
      ring: "border-orange-300/75 bg-orange-400/20 text-orange-200",
      activeShadow: "shadow-[0_0_24px_rgba(251,146,60,0.75)]",
    };
  }
  return {
    stroke: "#22d3ee",
    glow: "#06b6d4",
    core: "#f0f9ff",
    ring: "border-cyan-300/75 bg-cyan-400/20 text-cyan-200",
    activeShadow: "shadow-[0_0_24px_rgba(34,211,238,0.75)]",
  };
}

function TileVisual({
  tile,
  energized,
  hit,
  hinted,
}: {
  tile: SignalTile;
  energized: boolean;
  hit: boolean;
  hinted: boolean;
}) {
  if (tile.type === "empty") {
    return (
      <span
        className={`h-1.5 w-1.5 rounded-full transition-colors ${
          hit ? "bg-cyan-200/45" : "bg-slate-600/45"
        }`}
        aria-hidden="true"
      />
    );
  }

  if (tile.type === "wall") {
    return (
      <div
        className="flex h-[84%] w-[84%] items-center justify-center rounded-xl border border-slate-600/80 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_4px_10px_rgba(2,6,23,0.65)]"
        aria-hidden="true"
      >
        <div className="grid w-3/5 gap-1 opacity-45">
          <span className="h-1 rounded-full bg-slate-950" />
          <span className="h-1 rounded-full bg-slate-950" />
          <span className="h-1 rounded-full bg-slate-950" />
        </div>
      </div>
    );
  }

  if (tile.type === "emitter") {
    const palette = colorPalette(tile.color);
    return (
      <div
        className={`relative flex h-[86%] w-[86%] items-center justify-center rounded-2xl border-2 bg-slate-950/90 ${palette.ring} ${palette.activeShadow}`}
        style={{ transform: `rotate(${emitterRotationDeg(tile.dir)}deg)` }}
        aria-hidden="true"
      >
        {/* Cannon nozzle pointing North in unrotated frame */}
        <span
          className="absolute -top-1.5 h-3.5 w-3 rounded-t-md border border-white/60"
          style={{ backgroundColor: palette.stroke }}
        />
        <span
          className="h-4 w-4 rounded-full border-2 border-white shadow-inner"
          style={{ backgroundColor: palette.stroke }}
        />
      </div>
    );
  }

  if (tile.type === "receiver") {
    const palette = colorPalette(tile.color);
    return (
      <div
        className={`relative flex h-[84%] w-[84%] items-center justify-center rounded-full border-2 transition-all duration-200 ${
          energized
            ? `${palette.ring} ${palette.activeShadow} scale-105`
            : tile.color === "amber"
              ? "border-orange-300/35 bg-slate-950/75"
              : "border-cyan-300/35 bg-slate-950/75"
        }`}
        aria-hidden="true"
      >
        <span
          className={`h-3/5 w-3/5 rounded-full border transition-all duration-200 ${
            energized
              ? "border-white/90"
              : tile.color === "amber"
                ? "border-orange-300/45 bg-orange-950/40"
                : "border-cyan-300/45 bg-cyan-950/40"
          }`}
          style={energized ? { backgroundColor: palette.stroke } : undefined}
        />
        {energized ? (
          <span className="absolute h-2 w-2 rounded-full bg-white shadow-[0_0_10px_#ffffff]" />
        ) : null}
      </div>
    );
  }

  if (tile.type === "filter") {
    const isAmber = tile.color === "amber";
    return (
      <div
        className={`relative flex h-[82%] w-[82%] items-center justify-center rounded-xl border-2 border-dashed ${
          isAmber
            ? "border-orange-300/80 bg-orange-500/14 shadow-[inset_0_0_14px_rgba(251,146,60,0.35)]"
            : "border-cyan-300/80 bg-cyan-500/14 shadow-[inset_0_0_14px_rgba(34,211,238,0.35)]"
        }`}
        aria-hidden="true"
      >
        <div className="flex h-3/5 items-center gap-1">
          {[0, 1, 2].map((bar) => (
            <span
              key={bar}
              className={`h-full w-1 rounded-full ${
                isAmber ? "bg-orange-300/75" : "bg-cyan-300/75"
              }`}
            />
          ))}
        </div>
      </div>
    );
  }

  // Mirror or Splitter
  const isSplitter = tile.type === "splitter";
  const angleDeg = tile.orientation === 0 ? -45 : 45;

  return (
    <div
      className={`relative flex h-[86%] w-[86%] items-center justify-center rounded-2xl border transition-all duration-150 ${
        hinted
          ? "border-amber-300 bg-amber-400/20 shadow-[0_0_22px_rgba(251,191,36,0.65)]"
          : tile.locked
            ? "border-slate-500/60 bg-slate-900/90"
            : isSplitter
              ? "border-sky-300/45 bg-sky-500/10 hover:border-sky-200/85 hover:bg-sky-400/18"
              : "border-cyan-200/30 bg-slate-900/75 hover:border-cyan-300/75 hover:bg-cyan-400/12"
      }`}
      aria-hidden="true"
    >
      {/* Subtle circular turret mount */}
      <span
        className={`absolute h-[66%] w-[66%] rounded-full border ${
          isSplitter
            ? "border-sky-200/30 bg-sky-300/[0.06]"
            : "border-white/12 bg-slate-950/45"
        }`}
      />

      {/* Reflective Mirror Bar or Translucent Prism Splitter Bar */}
      <span
        className="relative z-10 block h-2.5 w-[78%] rounded-full transition-transform duration-150 ease-out"
        style={{
          transform: `rotate(${angleDeg}deg)`,
          background: isSplitter
            ? "linear-gradient(90deg, rgba(186,230,253,0.45), rgba(56,189,248,0.95), rgba(224,242,254,0.85), rgba(56,189,248,0.95), rgba(186,230,253,0.45))"
            : "linear-gradient(90deg, #94a3b8, #f8fafc 45%, #e0f2fe 55%, #64748b)",
          boxShadow: hit
            ? isSplitter
              ? "0 0 14px rgba(56,189,248,0.9)"
              : "0 0 12px rgba(224,242,254,0.75)"
            : "0 2px 6px rgba(2,6,23,0.7)",
        }}
      >
        {isSplitter ? (
          <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[3px] border border-white bg-sky-200/90 shadow-[0_0_10px_rgba(125,211,252,0.95)]" />
        ) : null}
      </span>

      {/* Corner bolts on locked mirrors */}
      {tile.locked ? (
        <>
          <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-slate-400" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-slate-400" />
          <span className="absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rounded-full bg-slate-400" />
          <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-slate-400" />
        </>
      ) : null}

      {hinted ? (
        <span className="absolute -bottom-1 rounded-full bg-amber-300 px-1.5 py-px text-[8px] font-black uppercase tracking-wider text-slate-950 shadow">
          Flip
        </span>
      ) : null}
    </div>
  );
}

export function SignalRelayGame() {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = signalRelayLevels[levelIndex];
  const chapter = getSignalRelayChapter(level.id);

  const [state, setState] = useState<SignalRelayState>(() => createSignalRelayState(level));
  const [history, setHistory] = useState<SignalRelayState[]>([]);
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number>(() =>
    Math.max(
      0,
      level.tiles.findIndex((tile) => isTileRotatable(tile)),
    ),
  );
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [levelBests, setLevelBests] = useState<Record<string, number>>({});
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    completedDates: [],
    lastCompletedDate: null,
    streak: 0,
  });
  const [isDailyMode, setIsDailyMode] = useState(false);
  const [copiedResult, setCopiedResult] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState(1);

  const copyTimerRef = useRef<number | null>(null);
  const todayKey = useMemo(() => getUtcDateKey(), []);
  const dailyLevelId = useMemo(() => getDailySignalLevelId(todayKey), [todayKey]);
  const dailyCompletedToday = dailyProgress.completedDates.includes(todayKey);

  const trace = useMemo(
    () => traceSignalBeams(state.size, state.tiles),
    [state.size, state.tiles],
  );
  const solved = trace.solved;
  const best = levelBests[String(level.id)];
  const currentStars = solved ? getSignalRelayStars(state.moves, level.par) : 0;

  useEffect(() => {
    const requestedIndex = readLevelParam();
    const timer = window.setTimeout(() => {
      setLevelBests(readLevelBests());
      setDailyProgress(readDailyProgress());
      if (requestedIndex !== null && requestedIndex !== 0) {
        const requestedLevel = signalRelayLevels[requestedIndex];
        setLevelIndex(requestedIndex);
        setState(createSignalRelayState(requestedLevel));
        setHistory([]);
        setHintIndex(null);
        setFocusedIndex(
          Math.max(
            0,
            requestedLevel.tiles.findIndex((tile) => isTileRotatable(tile)),
          ),
        );
        setStartedAt(Date.now());
        setElapsedSeconds(0);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (solved) return;
    const timer = window.setInterval(
      () => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [solved, startedAt]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const resetLevel = useCallback(
    (nextIndex = levelIndex, options?: { daily?: boolean }) => {
      const nextLevel = signalRelayLevels[nextIndex];
      setLevelIndex(nextIndex);
      setState(createSignalRelayState(nextLevel));
      setHistory([]);
      setHintIndex(null);
      setCopiedResult(false);
      setFocusedIndex(
        Math.max(
          0,
          nextLevel.tiles.findIndex((tile) => isTileRotatable(tile)),
        ),
      );
      setStartedAt(Date.now());
      setElapsedSeconds(0);
      setIsDailyMode(Boolean(options?.daily));
    },
    [levelIndex],
  );

  const flipTile = useCallback(
    (index: number) => {
      if (solved) return;
      const next = rotateSignalTile(state, index);
      if (next === state) return;

      const prevEnergized = trace.energizedReceivers.size;
      const nextTrace = traceSignalBeams(next.size, next.tiles);

      if (nextTrace.solved) {
        playGameSound("win");
        setLevelBests((current) => {
          const key = String(level.id);
          if (current[key] && current[key] <= next.moves) return current;
          const updated = { ...current, [key]: next.moves };
          writeLevelBests(updated);
          return updated;
        });
        if (isDailyMode || level.id === dailyLevelId) {
          setDailyProgress((current) => {
            if (current.completedDates.includes(todayKey)) return current;
            const nextStreak =
              current.lastCompletedDate && isYesterdayUtc(current.lastCompletedDate, todayKey)
                ? current.streak + 1
                : 1;
            const updated: DailyProgress = {
              completedDates: [...current.completedDates.slice(-60), todayKey],
              lastCompletedDate: todayKey,
              streak: nextStreak,
            };
            writeDailyProgress(updated);
            return updated;
          });
        }
        const performanceScore = Math.max(1, 50_000 - next.moves * 400 - elapsedSeconds);
        saveBestScore(
          "signal-relay",
          performanceScore,
          `Level ${level.id} · ${next.moves} clicks`,
        );
      } else if (nextTrace.energizedReceivers.size > prevEnergized) {
        playGameSound("score");
      } else {
        playGameSound("move");
      }

      setHistory((current) => [...current, state]);
      setState(next);
      setFocusedIndex(index);
      setHintIndex(null);
    },
    [
      dailyLevelId,
      elapsedSeconds,
      isDailyMode,
      level.id,
      solved,
      state,
      todayKey,
      trace.energizedReceivers.size,
    ],
  );

  const undoMove = useCallback(() => {
    const previous = history.at(-1);
    if (!previous) return;
    playGameSound("move");
    setState(previous);
    setHistory((current) => current.slice(0, -1));
    setHintIndex(null);
  }, [history]);

  const showHint = useCallback(() => {
    if (solved) return;
    const nextHint = getSignalRelayHint(state);
    setHintIndex(nextHint);
    if (nextHint !== null) {
      playGameSound("start");
      setFocusedIndex(nextHint);
    }
  }, [solved, state]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (levelPickerOpen || solved) return;
      const size = state.size;
      const row = Math.floor(focusedIndex / size);
      const col = focusedIndex % size;

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setFocusedIndex(((row - 1 + size) % size) * size + col);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setFocusedIndex(((row + 1) % size) * size + col);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setFocusedIndex(row * size + ((col - 1 + size) % size));
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setFocusedIndex(row * size + ((col + 1) % size));
      } else if (event.key === " " || event.key === "Enter") {
        if (isTileRotatable(state.tiles[focusedIndex])) {
          event.preventDefault();
          flipTile(focusedIndex);
        }
      } else if (event.key === "u" || event.key === "U") {
        undoMove();
      } else if (event.key === "r" || event.key === "R") {
        resetLevel(levelIndex, { daily: isDailyMode });
      } else if (event.key === "h" || event.key === "H") {
        showHint();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    flipTile,
    focusedIndex,
    isDailyMode,
    levelIndex,
    levelPickerOpen,
    resetLevel,
    showHint,
    solved,
    state.size,
    state.tiles,
    undoMove,
  ]);

  async function copyShareResult() {
    const text = formatSignalShareText({
      level,
      moves: state.moves,
      elapsedSeconds,
      stars: currentStars,
      isDaily: isDailyMode || level.id === dailyLevelId,
      dateKey: todayKey,
    });
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
    setCopiedResult(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedResult(false), 2200);
  }

  const totalStats = useMemo(() => {
    let cleared = 0;
    let stars = 0;
    for (const candidate of signalRelayLevels) {
      const candidateBest = levelBests[String(candidate.id)];
      if (candidateBest !== undefined) {
        cleared += 1;
        stars += getSignalRelayStars(candidateBest, candidate.par);
      }
    }
    return { cleared, stars };
  }, [levelBests]);

  const boardFeatures = useMemo(() => {
    let hasSplitter = false;
    let hasLocked = false;
    let hasFilter = false;
    for (const tile of state.tiles) {
      if (tile.type === "splitter") hasSplitter = true;
      if (tile.type === "mirror" && tile.locked) hasLocked = true;
      if (tile.type === "filter") hasFilter = true;
    }
    return { hasSplitter, hasLocked, hasFilter };
  }, [state.tiles]);

  const hintTileLabel = useMemo(() => {
    if (hintIndex === null) return null;
    const tile = state.tiles[hintIndex];
    if (!tile) return null;
    const row = Math.floor(hintIndex / state.size) + 1;
    const col = (hintIndex % state.size) + 1;
    const kind = tile.type === "splitter" ? "prism splitter" : "mirror";
    return `Hint: click the ${kind} at row ${row}, column ${col}.`;
  }, [hintIndex, state.size, state.tiles]);

  const chapterLevels = useMemo(() => {
    const active =
      SIGNAL_RELAY_CHAPTERS.find((c) => c.id === selectedChapter) ?? SIGNAL_RELAY_CHAPTERS[0];
    return signalRelayLevels.slice(active.startLevel - 1, active.endLevel);
  }, [selectedChapter]);

  return (
    <div
      data-game-capture-root="signal-relay"
      className="rounded-[30px] border border-cyan-200/15 bg-[#060f1b] p-4 text-white shadow-[0_26px_80px_rgba(2,8,23,0.55)] sm:p-6"
    >
      {/* Top Header & Telemetry HUD */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.26em] text-cyan-200/75">
              Ch.{chapter.id} · {chapter.name}
            </p>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${difficultyBadgeClass(level.difficulty)}`}
            >
              {level.difficulty}
            </span>
            {isDailyMode ? (
              <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
                Daily Circuit
              </span>
            ) : null}
          </div>
          <h2 className="mt-1.5 text-3xl font-black tracking-tight">Signal Relay</h2>
          <p className="mt-1 text-sm text-slate-400">
            Level {level.id} of {signalRelayLevels.length} · {level.title} ·{" "}
            <span>Level difficulty: {level.difficulty}</span>
          </p>
        </div>

        <div className="grid grid-cols-5 gap-1.5 text-center sm:gap-2">
          <div
            className={`min-w-[58px] rounded-2xl border px-2 py-2 sm:min-w-[70px] ${
              solved
                ? "border-emerald-300/40 bg-emerald-400/15"
                : "border-cyan-300/20 bg-cyan-400/[0.08]"
            }`}
          >
            <span className="block text-[9px] font-bold uppercase tracking-widest text-cyan-200/75">
              Relays
            </span>
            <strong className="text-sm font-black sm:text-base">
              {trace.energizedReceivers.size}/{trace.totalReceivers}
            </strong>
          </div>
          <div className="min-w-[58px] rounded-2xl border border-white/10 bg-white/[0.045] px-2 py-2 sm:min-w-[70px]">
            <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Clicks
            </span>
            <strong className="text-sm font-black text-white sm:text-base">{state.moves}</strong>
          </div>
          <div className="min-w-[58px] rounded-2xl border border-cyan-300/15 bg-cyan-400/[0.05] px-2 py-2 sm:min-w-[70px]">
            <span className="block text-[9px] font-bold uppercase tracking-widest text-cyan-200/70">
              Par
            </span>
            <strong className="text-sm font-black text-cyan-100 sm:text-base">{level.par}</strong>
          </div>
          <div className="min-w-[58px] rounded-2xl border border-white/10 bg-white/[0.045] px-2 py-2 sm:min-w-[70px]">
            <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Best
            </span>
            <strong className="text-sm font-black text-emerald-200 sm:text-base">
              {best ?? "—"}
            </strong>
          </div>
          <div className="min-w-[58px] rounded-2xl border border-white/10 bg-white/[0.045] px-2 py-2 sm:min-w-[70px]">
            <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Time
            </span>
            <strong className="text-sm font-black text-slate-100 sm:text-base">
              {formatSignalElapsedTime(elapsedSeconds)}
            </strong>
          </div>
        </div>
      </div>

      {/* Main Optical Circuit Board */}
      <div className="mt-5 rounded-[28px] border border-cyan-200/15 bg-gradient-to-b from-[#0d1a2c] via-[#081322] to-[#050c16] p-3 shadow-inner sm:p-5">
        <div
          data-signal-board="true"
          className="signal-pcb-surface relative mx-auto aspect-square w-full max-w-[600px] overflow-hidden rounded-[22px] border-[4px] border-slate-700/90 shadow-[inset_0_0_40px_rgba(2,6,23,0.9),0_18px_40px_rgba(2,6,23,0.55)]"
        >
          {/* Neon SVG Laser Overlay */}
          <svg
            viewBox={`0 0 ${state.size * 100} ${state.size * 100}`}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            {trace.segments.map((segment, index) => {
              const palette = colorPalette(segment.color);
              const x1 = segment.fromCol * 100 + 50;
              const y1 = segment.fromRow * 100 + 50;
              const x2 = segment.toCol * 100 + 50;
              const y2 = segment.toRow * 100 + 50;
              return (
                <g key={`${index}-${x1}-${y1}-${x2}-${y2}-${segment.color}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={palette.glow}
                    strokeWidth="18"
                    strokeOpacity="0.22"
                    strokeLinecap="round"
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={palette.stroke}
                    strokeWidth="6.5"
                    strokeOpacity="0.92"
                    strokeLinecap="round"
                  />
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={palette.core}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    className="signal-beam-flow"
                  />
                </g>
              );
            })}
          </svg>

          {/* Interactive Grid Cells */}
          <div
            className="relative z-20 grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${state.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${state.size}, minmax(0, 1fr))`,
            }}
          >
            {state.tiles.map((tile, index) => {
              const row = Math.floor(index / state.size) + 1;
              const col = (index % state.size) + 1;
              const rotatable = isTileRotatable(tile);
              const energized = trace.energizedReceivers.has(index);
              const hit = trace.hitCells.has(index);
              const hinted = hintIndex === index;
              const focused = focusedIndex === index;

              if (rotatable && (tile.type === "mirror" || tile.type === "splitter")) {
                const angleText = tile.orientation === 0 ? "/" : "\\";
                const kindText = tile.type === "splitter" ? "Prism splitter" : "Mirror";
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => flipTile(index)}
                    aria-label={`${kindText} at row ${row}, column ${col}, angled ${angleText}`}
                    className={`relative flex items-center justify-center border border-white/[0.05] transition focus-visible:outline-none ${
                      focused
                        ? "ring-2 ring-inset ring-cyan-300/70"
                        : "hover:bg-cyan-400/[0.04]"
                    }`}
                  >
                    <TileVisual tile={tile} energized={energized} hit={hit} hinted={hinted} />
                  </button>
                );
              }

              return (
                <div
                  key={index}
                  className={`relative flex items-center justify-center border border-white/[0.045] ${
                    focused ? "ring-1 ring-inset ring-white/25" : ""
                  }`}
                >
                  <TileVisual tile={tile} energized={energized} hit={hit} hinted={false} />
                </div>
              );
            })}
          </div>

          {/* Circuit Powered Victory Overlay */}
          {solved ? (
            <div className="patrol-victory-in absolute inset-3 z-30 flex items-center justify-center rounded-[20px] border border-cyan-300/30 bg-slate-950/88 p-5 text-center backdrop-blur-md">
              <div className="max-w-xs">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">
                  Circuit powered!
                </p>
                <p
                  className={`mt-2.5 text-4xl font-black tracking-wider ${
                    currentStars === 3
                      ? "text-amber-300 drop-shadow-[0_0_16px_rgba(252,211,77,0.55)]"
                      : currentStars === 2
                        ? "text-cyan-300"
                        : "text-slate-200"
                  }`}
                >
                  {"★".repeat(currentStars)}
                  <span className="text-slate-600">{"☆".repeat(3 - currentStars)}</span>
                </p>
                <p className="mt-2.5 text-2xl font-black text-white">
                  {state.moves} {state.moves === 1 ? "click" : "clicks"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  Par {level.par} · {formatSignalElapsedTime(elapsedSeconds)}
                </p>
                {currentStars === 3 ? (
                  <p className="mt-1.5 text-xs font-bold text-amber-200">
                    Optimal relay alignment — matched par!
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    Optimal alignment takes {level.par} clicks — replay for 3★.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => resetLevel((levelIndex + 1) % signalRelayLevels.length)}
                    aria-label="Next level"
                    className="rounded-full bg-cyan-300 px-6 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300"
                  >
                    Next level
                  </button>
                  <button
                    type="button"
                    onClick={copyShareResult}
                    aria-label="Copy result"
                    className="rounded-full border border-cyan-300/35 bg-cyan-400/12 px-4 py-2.5 text-sm font-black text-cyan-100 transition hover:bg-cyan-400/20"
                  >
                    {copiedResult ? "Copied!" : "Copy result"}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetLevel(levelIndex, { daily: isDailyMode })}
                    aria-label="Replay level"
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-black text-slate-200 transition hover:bg-white/10"
                  >
                    Replay
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Compact Optical Legend + Action Controls */}
        <div className="mx-auto mt-4 flex max-w-[600px] flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-sm leading-6 text-slate-300">
              {hintTileLabel ??
                "Click or tap any mirror to flip its angle and power every receiver node."}
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-400">
              <span>Mirror: reflects 90°</span>
              {boardFeatures.hasSplitter ? (
                <span className="text-sky-300">· Prism splitter: splits straight + 90°</span>
              ) : null}
              {boardFeatures.hasLocked ? (
                <span className="text-slate-300">· Bolted: fixed angle</span>
              ) : null}
              {boardFeatures.hasFilter ? (
                <span className="text-orange-200">· Filter: passes matching beam color only</span>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={undoMove}
              disabled={history.length === 0}
              aria-label="Undo move"
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-black transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => resetLevel(levelIndex, { daily: isDailyMode })}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-black transition hover:bg-white/10"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={showHint}
              className="rounded-full border border-amber-200/25 bg-amber-300/12 px-4 py-2 text-sm font-black text-amber-100 transition hover:bg-amber-300/20"
            >
              Hint
            </button>
          </div>
        </div>
      </div>

      {/* Circuit Map & Daily Circuit Footer Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200/70">
              Circuit map
            </p>
            <span className="text-xs font-bold text-slate-400">
              {totalStats.cleared}/{signalRelayLevels.length} cleared · {totalStats.stars}/180 ★
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            4 chapters · 60 solver-verified optical circuits · {chapter.focus}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => resetLevel(dailyLevelId - 1, { daily: true })}
            aria-label="Play Daily Circuit"
            className={`rounded-full border px-4 py-2.5 text-sm font-black transition ${
              dailyCompletedToday
                ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/25"
                : "border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25"
            }`}
          >
            {dailyCompletedToday
              ? `Daily ✓ · Streak ${dailyProgress.streak}`
              : `Daily Circuit · Lv.${dailyLevelId}`}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedChapter(chapter.id);
              setLevelPickerOpen(true);
            }}
            aria-label="Choose level"
            className="rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300"
          >
            Choose level · {level.id}/{signalRelayLevels.length}
          </button>
        </div>
      </div>

      {/* Star-Rated Chapter & Level Picker Dialog */}
      {levelPickerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/78 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setLevelPickerOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Choose a Signal Relay level"
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-cyan-200/20 bg-[#091321] p-4 shadow-[0_-24px_80px_rgba(2,8,23,0.7)] sm:rounded-[28px] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-200/65">
                  Circuit map · {totalStats.cleared}/60 cleared · {totalStats.stars}/180 ★
                </p>
                <h3 className="mt-1.5 text-2xl font-black">Choose a circuit</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Match par clicks for 3★. Daily Circuit today is Level {dailyLevelId}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLevelPickerOpen(false)}
                aria-label="Close level picker"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl text-slate-300 hover:bg-white/10"
              >
                ×
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SIGNAL_RELAY_CHAPTERS.map((ch) => {
                let chCleared = 0;
                for (let id = ch.startLevel; id <= ch.endLevel; id += 1) {
                  if (levelBests[String(id)] !== undefined) chCleared += 1;
                }
                const active = selectedChapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapter(ch.id)}
                    aria-label={`Show chapter ${ch.id}: ${ch.name}`}
                    className={`rounded-xl border px-3 py-2 text-left transition ${
                      active
                        ? "border-cyan-200 bg-cyan-300 text-cyan-950"
                        : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <span className="block text-[10px] font-black uppercase tracking-wider opacity-75">
                      Ch.{ch.id} · {ch.difficulty}
                    </span>
                    <span className="block text-sm font-black">{ch.name}</span>
                    <span className="block text-[10px] opacity-75">{chCleared}/15 cleared</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
              {chapterLevels.map((candidate) => {
                const candidateIndex = candidate.id - 1;
                const candidateBest = levelBests[String(candidate.id)];
                const candidateStars =
                  candidateBest !== undefined
                    ? getSignalRelayStars(candidateBest, candidate.par)
                    : 0;
                const active = candidateIndex === levelIndex;
                const isDaily = candidate.id === dailyLevelId;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => {
                      resetLevel(candidateIndex, { daily: isDaily });
                      setLevelPickerOpen(false);
                    }}
                    aria-label={`Play level ${candidate.id}: ${candidate.title}`}
                    className={`min-h-[76px] rounded-2xl border px-2.5 py-2 text-left transition ${
                      active
                        ? "border-cyan-200 bg-cyan-300 text-cyan-950"
                        : candidateBest
                          ? "border-emerald-300/35 bg-emerald-400/10 text-white hover:border-emerald-200/60"
                          : "border-white/10 bg-white/[0.045] text-white hover:border-cyan-200/35"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-lg font-black leading-none">{candidate.id}</span>
                      {isDaily ? (
                        <span
                          className={`rounded px-1 py-0.5 text-[8px] font-black uppercase ${
                            active
                              ? "bg-cyan-950/20 text-cyan-950"
                              : "bg-amber-400/20 text-amber-200"
                          }`}
                        >
                          Daily
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`mt-1 block text-[10px] font-bold uppercase tracking-wider ${
                        active ? "text-cyan-900/80" : "text-slate-400"
                      }`}
                    >
                      {candidateBest ? `Best ${candidateBest}` : `Par ${candidate.par}`}
                    </span>
                    {candidateStars > 0 ? (
                      <span
                        className={`mt-0.5 block text-[11px] leading-none tracking-wider ${
                          active
                            ? "text-cyan-950"
                            : candidateStars === 3
                              ? "text-amber-300"
                              : "text-cyan-300"
                        }`}
                      >
                        {"★".repeat(candidateStars)}
                        <span className="opacity-30">{"☆".repeat(3 - candidateStars)}</span>
                      </span>
                    ) : (
                      <span
                        className={`mt-0.5 block truncate text-[9px] font-bold ${
                          active ? "text-cyan-900/70" : "text-slate-500"
                        }`}
                      >
                        {candidate.size}x{candidate.size}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}
