"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { playGameSound } from "@/lib/game-sound";
import {
  areOrbitCellsAdjacent,
  createOrbitChainState,
  formatOrbitShareText,
  getBestOrbitChainHint,
  indexToRowCol,
  ORBIT_GRID_SIZE,
  ORBIT_MAX_MOVES,
  previewOrbitChain,
  resolveOrbitChain,
  rowColToIndex,
  type OrbitChainState,
  type OrbitMode,
} from "@/lib/orbit-chain";
import { getUtcDateKey, saveBestScore } from "@/lib/player-profile";

const BEST_SCORE_KEY = "orbit-chain-best-v1";
const DAILY_PROGRESS_KEY = "orbit-chain-daily-v1";

type DailyOrbitProgress = {
  bestScoresByDate: Record<string, number>;
  completedDates: string[];
  lastCompletedDate: string | null;
  streak: number;
};

type OrbStyle = {
  bg: string;
  border: string;
  text: string;
  glow: string;
  beam: string;
};

const ORB_PALETTE: Record<number, OrbStyle> = {
  1: {
    bg: "radial-gradient(circle at 32% 28%, #bae6fd 0%, #0284c7 52%, #0c4a6e 100%)",
    border: "rgba(125, 211, 252, 0.72)",
    text: "#f0f9ff",
    glow: "rgba(56, 189, 248, 0.55)",
    beam: "#38bdf8",
  },
  2: {
    bg: "radial-gradient(circle at 32% 28%, #a5f3fc 0%, #06b6d4 52%, #155e75 100%)",
    border: "rgba(103, 232, 249, 0.78)",
    text: "#ecfeff",
    glow: "rgba(34, 211, 238, 0.6)",
    beam: "#22d3ee",
  },
  4: {
    bg: "radial-gradient(circle at 32% 28%, #a7f3d0 0%, #10b981 52%, #065f46 100%)",
    border: "rgba(110, 231, 183, 0.78)",
    text: "#ecfdf5",
    glow: "rgba(52, 211, 153, 0.6)",
    beam: "#34d399",
  },
  8: {
    bg: "radial-gradient(circle at 32% 28%, #fef08a 0%, #eab308 52%, #854d0e 100%)",
    border: "rgba(253, 224, 71, 0.82)",
    text: "#fefce8",
    glow: "rgba(250, 204, 21, 0.65)",
    beam: "#facc15",
  },
  16: {
    bg: "radial-gradient(circle at 32% 28%, #fed7aa 0%, #f97316 52%, #9a3412 100%)",
    border: "rgba(253, 186, 116, 0.84)",
    text: "#fff7ed",
    glow: "rgba(251, 146, 60, 0.68)",
    beam: "#fb923c",
  },
  32: {
    bg: "radial-gradient(circle at 32% 28%, #fecdd3 0%, #f43f5e 52%, #881337 100%)",
    border: "rgba(253, 164, 175, 0.86)",
    text: "#fff1f2",
    glow: "rgba(251, 113, 133, 0.7)",
    beam: "#fb7185",
  },
  64: {
    bg: "radial-gradient(circle at 32% 28%, #f5d0fe 0%, #d946ef 52%, #701a75 100%)",
    border: "rgba(240, 171, 252, 0.88)",
    text: "#fdf4ff",
    glow: "rgba(232, 121, 249, 0.72)",
    beam: "#e879f9",
  },
  128: {
    bg: "radial-gradient(circle at 32% 28%, #ddd6fe 0%, #8b5cf6 52%, #4c1d95 100%)",
    border: "rgba(196, 181, 253, 0.9)",
    text: "#f5f3ff",
    glow: "rgba(167, 139, 250, 0.76)",
    beam: "#a78bfa",
  },
  256: {
    bg: "radial-gradient(circle at 32% 28%, #c7d2fe 0%, #4f46e5 52%, #1e1b4b 100%)",
    border: "rgba(165, 180, 252, 0.92)",
    text: "#eef2ff",
    glow: "rgba(129, 140, 248, 0.8)",
    beam: "#818cf8",
  },
  512: {
    bg: "radial-gradient(circle at 32% 28%, #fde68a 0%, #f59e0b 48%, #78350f 100%)",
    border: "rgba(252, 211, 77, 0.95)",
    text: "#ffffff",
    glow: "rgba(251, 191, 36, 0.85)",
    beam: "#fbbf24",
  },
};

function getOrbStyle(value: number): OrbStyle {
  if (ORB_PALETTE[value]) return ORB_PALETTE[value];
  return {
    bg: "radial-gradient(circle at 32% 28%, #ffffff 0%, #fde047 38%, #f97316 74%, #9a3412 100%)",
    border: "rgba(254, 240, 138, 0.98)",
    text: "#0f172a",
    glow: "rgba(253, 224, 71, 0.92)",
    beam: "#fef08a",
  };
}

function readStoredBest(): number {
  try {
    const raw = window.localStorage?.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredBest(score: number) {
  try {
    window.localStorage?.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    return;
  }
}

function readDailyProgress(): DailyOrbitProgress {
  try {
    const raw = window.localStorage?.getItem(DAILY_PROGRESS_KEY);
    if (!raw) {
      return {
        bestScoresByDate: {},
        completedDates: [],
        lastCompletedDate: null,
        streak: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<DailyOrbitProgress>;
    return {
      bestScoresByDate:
        parsed.bestScoresByDate && typeof parsed.bestScoresByDate === "object"
          ? Object.fromEntries(
              Object.entries(parsed.bestScoresByDate).filter(
                (entry): entry is [string, number] =>
                  typeof entry[1] === "number" && Number.isFinite(entry[1]),
              ),
            )
          : {},
      completedDates: Array.isArray(parsed.completedDates)
        ? parsed.completedDates.filter((d): d is string => typeof d === "string")
        : [],
      lastCompletedDate:
        typeof parsed.lastCompletedDate === "string" ? parsed.lastCompletedDate : null,
      streak: typeof parsed.streak === "number" && parsed.streak >= 0 ? parsed.streak : 0,
    };
  } catch {
    return {
      bestScoresByDate: {},
      completedDates: [],
      lastCompletedDate: null,
      streak: 0,
    };
  }
}

function writeDailyProgress(progress: DailyOrbitProgress) {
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

function playChainStepSound(length: number) {
  const pads = ["pad-0", "pad-1", "pad-2", "pad-3"] as const;
  playGameSound(pads[Math.min(pads.length - 1, Math.max(0, length - 1))]);
}

export function OrbitChainGame() {
  const todayKey = useMemo(() => getUtcDateKey(), []);
  // Use a deterministic initial arcade seed for SSR/hydration parity
  const [state, setState] = useState<OrbitChainState>(() =>
    createOrbitChainState({ mode: "arcade", seed: 20261208 }),
  );
  const [activePath, setActivePath] = useState<number[]>([]);
  const [hintPath, setHintPath] = useState<number[] | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [dailyProgress, setDailyProgress] = useState<DailyOrbitProgress>({
    bestScoresByDate: {},
    completedDates: [],
    lastCompletedDate: null,
    streak: 0,
  });
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [shockwaveCenter, setShockwaveCenter] = useState<number | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);

  const stateRef = useRef(state);
  const activePathRef = useRef(activePath);
  const bestScoreRef = useRef(bestScore);
  const dailyProgressRef = useRef(dailyProgress);
  const isPointerDraggingRef = useRef(false);
  const draggedDuringStrokeRef = useRef(false);
  const pointerDownPathLenRef = useRef(0);
  const boardRef = useRef<HTMLDivElement>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const shockwaveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    activePathRef.current = activePath;
  }, [activePath]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  useEffect(() => {
    dailyProgressRef.current = dailyProgress;
  }, [dailyProgress]);

  // Hydrate persisted scores cleanly on client mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedBest = readStoredBest();
      const storedDaily = readDailyProgress();
      bestScoreRef.current = storedBest;
      dailyProgressRef.current = storedDaily;
      setBestScore(storedBest);
      setDailyProgress(storedDaily);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
      if (shockwaveTimerRef.current !== null) window.clearTimeout(shockwaveTimerRef.current);
    };
  }, []);

  const flashFeedback = useCallback((message: string) => {
    setFeedbackBanner(message);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackBanner(null);
    }, 2200);
  }, []);

  const recordRunProgress = useCallback(
    (nextState: OrbitChainState) => {
      if (nextState.score > bestScoreRef.current) {
        bestScoreRef.current = nextState.score;
        setBestScore(nextState.score);
        writeStoredBest(nextState.score);
        saveBestScore("orbit-chain", nextState.score, "pts");
      }

      if (nextState.mode === "daily" && nextState.status === "over") {
        const currentDaily = dailyProgressRef.current;
        const prevDailyBest = currentDaily.bestScoresByDate[todayKey] ?? 0;
        const alreadyDoneToday = currentDaily.completedDates.includes(todayKey);
        const nextStreak = alreadyDoneToday
          ? currentDaily.streak
          : currentDaily.lastCompletedDate &&
              isYesterdayUtc(currentDaily.lastCompletedDate, todayKey)
            ? currentDaily.streak + 1
            : 1;

        const updated: DailyOrbitProgress = {
          bestScoresByDate: {
            ...currentDaily.bestScoresByDate,
            [todayKey]: Math.max(prevDailyBest, nextState.score),
          },
          completedDates: alreadyDoneToday
            ? currentDaily.completedDates
            : [...currentDaily.completedDates.slice(-60), todayKey],
          lastCompletedDate: todayKey,
          streak: nextStreak,
        };
        dailyProgressRef.current = updated;
        setDailyProgress(updated);
        writeDailyProgress(updated);
      }
    },
    [todayKey],
  );

  const commitPath = useCallback(
    (pathToCommit: readonly number[]) => {
      const current = stateRef.current;
      if (current.status !== "playing" || pathToCommit.length < 2) return false;

      const result = resolveOrbitChain(current, pathToCommit);
      if (!result) return false;

      const terminalIndex = pathToCommit[pathToCommit.length - 1];
      stateRef.current = result.state;
      activePathRef.current = [];
      setState(result.state);
      setActivePath([]);
      setHintPath(null);

      if (result.state.status === "over") {
        playGameSound("over");
      } else if (result.tier.novaShockwave) {
        playGameSound("win");
        setShockwaveCenter(terminalIndex);
        if (shockwaveTimerRef.current !== null) window.clearTimeout(shockwaveTimerRef.current);
        shockwaveTimerRef.current = window.setTimeout(() => setShockwaveCenter(null), 550);
      } else if (result.tier.moveRefund > 0) {
        playGameSound("combo");
      } else {
        playGameSound("merge");
      }

      const refundNote =
        result.tier.moveRefund === 2
          ? " · +2 Moves & Nova Blast!"
          : result.tier.moveRefund === 1
            ? " · +1 Move!"
            : "";
      const shuffleNote = result.shuffledAfterMove ? " · Auto-shuffled!" : "";
      flashFeedback(
        `${result.tier.label} → ${result.evolvedValue} · +${result.pointsEarned.toLocaleString()} pts${refundNote}${shuffleNote}`,
      );

      recordRunProgress(result.state);
      return true;
    },
    [flashFeedback, recordRunProgress],
  );

  const startNewRun = useCallback(
    (mode: OrbitMode) => {
      const nextSeed =
        mode === "daily"
          ? undefined
          : ((Date.now() ^ Math.floor(Math.random() * 1_000_000)) >>> 0) || 4242;
      const fresh = createOrbitChainState({
        mode,
        seed: nextSeed,
        dateKey: todayKey,
      });
      stateRef.current = fresh;
      activePathRef.current = [];
      setState(fresh);
      setActivePath([]);
      setHintPath(null);
      setCopiedResult(false);
      setFeedbackBanner(
        mode === "daily" ? `Daily Orbit ${todayKey} loaded — 20 moves!` : "New Arcade Run started!",
      );
      playGameSound("start");
    },
    [todayKey],
  );

  const extendOrBacktrackPath = useCallback((index: number) => {
    const current = stateRef.current;
    if (current.status !== "playing") return;
    const path = activePathRef.current;

    if (path.length === 0) {
      activePathRef.current = [index];
      setActivePath([index]);
      setHintPath(null);
      playChainStepSound(1);
      return;
    }

    // Backtrack if moving onto the previous orb
    if (path.length >= 2 && path[path.length - 2] === index) {
      const trimmed = path.slice(0, -1);
      activePathRef.current = trimmed;
      setActivePath(trimmed);
      playGameSound("move");
      return;
    }

    if (path.includes(index)) return;

    const last = path[path.length - 1];
    const startVal = current.board[path[0]]?.value;
    const candidateVal = current.board[index]?.value;
    if (candidateVal !== startVal || !areOrbitCellsAdjacent(last, index)) return;

    const extended = [...path, index];
    activePathRef.current = extended;
    setActivePath(extended);
    playChainStepSound(extended.length);
  }, []);

  const findCellAtClientPoint = useCallback((clientX: number, clientY: number): number | null => {
    const boardEl = boardRef.current;
    if (!boardEl) return null;
    const rect = boardEl.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }

    const cellW = rect.width / ORBIT_GRID_SIZE;
    const cellH = rect.height / ORBIT_GRID_SIZE;
    const col = Math.min(ORBIT_GRID_SIZE - 1, Math.max(0, Math.floor((clientX - rect.left) / cellW)));
    const row = Math.min(ORBIT_GRID_SIZE - 1, Math.max(0, Math.floor((clientY - rect.top) / cellH)));

    // Use circular inner-orb hit radius (42% of cell width) so diagonal swipes stay razor-clean
    const centerX = rect.left + (col + 0.5) * cellW;
    const centerY = rect.top + (row + 0.5) * cellH;
    const dx = (clientX - centerX) / cellW;
    const dy = (clientY - centerY) / cellH;
    if (dx * dx + dy * dy > 0.44 * 0.44) {
      return null;
    }
    return rowColToIndex(row, col);
  }, []);

  const handleCellPointerDown = useCallback(
    (index: number, event: React.PointerEvent<HTMLButtonElement>) => {
      if (stateRef.current.status !== "playing") return;
      event.preventDefault();
      isPointerDraggingRef.current = true;
      draggedDuringStrokeRef.current = false;
      pointerDownPathLenRef.current = activePathRef.current.length;

      const path = activePathRef.current;
      // Clicking the last orb in an already-built 2+ click chain commits immediately on pointerUp
      if (path.length >= 2 && path[path.length - 1] === index) {
        return;
      }

      // Clicking a valid adjacent matching orb extends an existing click-chain
      if (
        path.length >= 1 &&
        !path.includes(index) &&
        stateRef.current.board[index]?.value === stateRef.current.board[path[0]]?.value &&
        areOrbitCellsAdjacent(path[path.length - 1], index)
      ) {
        extendOrBacktrackPath(index);
        return;
      }

      // Clicking the previous orb backtracks
      if (path.length >= 2 && path[path.length - 2] === index) {
        extendOrBacktrackPath(index);
        return;
      }

      // Clicking the sole selected orb deselects it
      if (path.length === 1 && path[0] === index) {
        activePathRef.current = [];
        setActivePath([]);
        isPointerDraggingRef.current = false;
        return;
      }

      // Start fresh chain from this orb
      activePathRef.current = [index];
      setActivePath([index]);
      setHintPath(null);
      playChainStepSound(1);
    },
    [extendOrBacktrackPath],
  );

  const handleBoardPointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!isPointerDraggingRef.current || stateRef.current.status !== "playing") return;
      const hoveredIdx = findCellAtClientPoint(event.clientX, event.clientY);
      if (hoveredIdx === null) return;
      const path = activePathRef.current;
      if (path[path.length - 1] === hoveredIdx) return;

      const beforeLen = path.length;
      extendOrBacktrackPath(hoveredIdx);
      if (activePathRef.current.length !== beforeLen) {
        draggedDuringStrokeRef.current = true;
      }
    },
    [findCellAtClientPoint, extendOrBacktrackPath],
  );

  const finishPointerStroke = useCallback(() => {
    if (!isPointerDraggingRef.current) return;
    isPointerDraggingRef.current = false;

    const path = activePathRef.current;
    // Commit automatically if user swiped across 2+ orbs OR clicked the last orb to confirm a 2+ click chain
    if (
      path.length >= 2 &&
      (draggedDuringStrokeRef.current || pointerDownPathLenRef.current === path.length)
    ) {
      commitPath(path);
    }
    draggedDuringStrokeRef.current = false;
  }, [commitPath]);

  useEffect(() => {
    const onWindowUp = () => finishPointerStroke();
    window.addEventListener("pointerup", onWindowUp);
    window.addEventListener("pointercancel", onWindowUp);
    return () => {
      window.removeEventListener("pointerup", onWindowUp);
      window.removeEventListener("pointercancel", onWindowUp);
    };
  }, [finishPointerStroke]);

  // Keyboard accessibility: Arrows move cursor, Space adds/backtracks, Enter commits
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (stateRef.current.status !== "playing") return;

      if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
      ) {
        event.preventDefault();
        setFocusedIndex((prev) => {
          const cur = prev ?? 0;
          const { row, col } = indexToRowCol(cur);
          if (event.key === "ArrowUp") return rowColToIndex(Math.max(0, row - 1), col);
          if (event.key === "ArrowDown")
            return rowColToIndex(Math.min(ORBIT_GRID_SIZE - 1, row + 1), col);
          if (event.key === "ArrowLeft") return rowColToIndex(row, Math.max(0, col - 1));
          return rowColToIndex(row, Math.min(ORBIT_GRID_SIZE - 1, col + 1));
        });
        return;
      }

      if (event.key === "Escape") {
        activePathRef.current = [];
        setActivePath([]);
        return;
      }

      if (event.key === " " && focusedIndex !== null) {
        event.preventDefault();
        extendOrBacktrackPath(focusedIndex);
        return;
      }

      if (event.key === "Enter" && activePathRef.current.length >= 2) {
        event.preventDefault();
        commitPath(activePathRef.current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusedIndex, extendOrBacktrackPath, commitPath]);

  const showHint = useCallback(() => {
    if (stateRef.current.status !== "playing") return;
    const best = getBestOrbitChainHint(stateRef.current.board);
    setHintPath(best);
    if (best) {
      playGameSound("score");
      const val = stateRef.current.board[best[0]].value;
      flashFeedback(`Hint: Link ${best.length} glowing "${val}" orbs!`);
    }
  }, [flashFeedback]);

  const copyShareResult = useCallback(async () => {
    const shareText = formatOrbitShareText({
      state: stateRef.current,
      dateKey: todayKey,
    });
    try {
      await navigator.clipboard?.writeText(shareText);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 2200);
    } catch {
      setCopiedResult(false);
    }
  }, [todayKey]);

  const activePreview = useMemo(
    () => previewOrbitChain(state, activePath),
    [state, activePath],
  );

  const activeSet = useMemo(() => new Set(activePath), [activePath]);
  const hintSet = useMemo(() => new Set(hintPath ?? []), [hintPath]);
  const dailyDoneToday = dailyProgress.completedDates.includes(todayKey);
  const dailyBestToday = dailyProgress.bestScoresByDate[todayKey] ?? 0;

  const activeBeamColor = useMemo(() => {
    if (activePath.length === 0) return "#38bdf8";
    if (activePath.length >= 6) return "#fde047";
    if (activePath.length >= 4) return "#fb923c";
    return getOrbStyle(state.board[activePath[0]]?.value ?? 2).beam;
  }, [activePath, state.board]);

  const movesPct = Math.round((state.movesLeft / ORBIT_MAX_MOVES) * 100);

  return (
    <div
      data-game-capture-root="orbit-chain"
      className="rounded-[30px] border border-cyan-200/15 bg-[#060f1b] p-4 text-white shadow-[0_26px_80px_rgba(2,8,23,0.55)] sm:p-6"
    >
      {/* Header & Arcade Telemetry HUD */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-[0.22em] text-cyan-200/80">
              {state.mode === "daily" ? `Daily Orbit · ${todayKey}` : "Arcade Run · 6×6 Core"}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${
                state.combo >= 4
                  ? "border-amber-300/60 bg-amber-400/20 text-amber-200"
                  : state.combo >= 2
                    ? "border-cyan-300/45 bg-cyan-400/15 text-cyan-200"
                    : "border-white/15 bg-white/5 text-slate-300"
              }`}
            >
              Combo {state.combo}×
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Orbit Chain
          </h2>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl border border-white/10 bg-white/[0.045] px-2.5 py-1.5 sm:px-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Score</p>
            <p className="text-base font-black leading-tight text-white sm:text-lg">
              {state.score.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.045] px-2.5 py-1.5 sm:px-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Moves</p>
            <p
              className={`text-base font-black leading-tight sm:text-lg ${
                state.movesLeft <= 3
                  ? "text-rose-300"
                  : state.movesLeft <= 7
                    ? "text-amber-200"
                    : "text-emerald-300"
              }`}
            >
              {state.movesLeft}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.045] px-2.5 py-1.5 sm:px-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Peak</p>
            <p className="text-base font-black leading-tight text-cyan-200 sm:text-lg">
              {state.peakOrb}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.045] px-2.5 py-1.5 sm:px-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best</p>
            <p className="text-base font-black leading-tight text-amber-200 sm:text-lg">
              {bestScore > 0 ? bestScore.toLocaleString() : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Moves Energy Gauge & Live Chain Preview Bar */}
      <div className="mt-3.5 rounded-2xl border border-white/10 bg-[#091627] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <span className="text-slate-300">
            {activePreview ? (
              <span className="text-cyan-100">
                <strong className="text-amber-300">{activePreview.tier.label}</strong>:{" "}
                {activePath.length} × [{activePreview.baseValue}] →{" "}
                <strong className="text-white">{activePreview.evolvedValue}</strong>{" "}
                (+{activePreview.pointsPreview.toLocaleString()} pts
                {activePreview.tier.moveRefund > 0
                  ? ` · +${activePreview.tier.moveRefund} Move${activePreview.tier.moveRefund > 1 ? "s" : ""}`
                  : ""}
                )
              </span>
            ) : feedbackBanner ? (
              <span className="text-emerald-200">{feedbackBanner}</span>
            ) : (
              "Swipe or click matching adjacent orbs (8 directions). Link 4+ for +1 Move, 6+ for NOVA ×8!"
            )}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-slate-400">
            Energy {state.movesLeft}/{ORBIT_MAX_MOVES}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              state.movesLeft <= 3
                ? "bg-rose-400"
                : state.movesLeft <= 7
                  ? "bg-amber-300"
                  : "bg-gradient-to-r from-cyan-400 via-emerald-300 to-amber-300"
            }`}
            style={{ width: `${Math.min(100, Math.max(0, movesPct))}%` }}
          />
        </div>
      </div>

      {/* Main 6×6 Orbital Core Grid */}
      <div className="mt-4 rounded-[26px] border border-cyan-200/18 bg-[#091627] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-5">
        <div
          ref={boardRef}
          onPointerMove={handleBoardPointerMove}
          className="relative mx-auto aspect-square w-full max-w-[500px] touch-none select-none overflow-hidden rounded-[22px] border border-slate-700/75 bg-[#07111f] p-2 shadow-[0_18px_48px_rgba(2,6,23,0.75)] sm:p-3"
        >
          {/* Subtle space-core ambient glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "radial-gradient(circle at 25% 25%, rgba(56,189,248,0.18), transparent 45%), radial-gradient(circle at 75% 75%, rgba(244,63,94,0.15), transparent 45%)",
            }}
          />

          {/* SVG Plasma Chain Beam Layer */}
          <svg
            viewBox={`0 0 ${ORBIT_GRID_SIZE * 100} ${ORBIT_GRID_SIZE * 100}`}
            className="pointer-events-none absolute inset-2 z-20 h-[calc(100%-16px)] w-[calc(100%-16px)] sm:inset-3 sm:h-[calc(100%-24px)] sm:w-[calc(100%-24px)]"
            aria-hidden="true"
          >
            {/* Subtle hint dotted guide */}
            {hintPath && hintPath.length >= 2 && activePath.length === 0 ? (
              <polyline
                points={hintPath
                  .map((idx) => {
                    const { row, col } = indexToRowCol(idx);
                    return `${col * 100 + 50},${row * 100 + 50}`;
                  })
                  .join(" ")}
                fill="none"
                stroke="#fde047"
                strokeWidth="7"
                strokeDasharray="10 10"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.82"
              />
            ) : null}

            {/* Active live energy beam */}
            {activePath.length >= 2 ? (
              <g>
                <polyline
                  points={activePath
                    .map((idx) => {
                      const { row, col } = indexToRowCol(idx);
                      return `${col * 100 + 50},${row * 100 + 50}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke={activeBeamColor}
                  strokeWidth={activePath.length >= 6 ? "22" : "16"}
                  strokeOpacity="0.34"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={activePath
                    .map((idx) => {
                      const { row, col } = indexToRowCol(idx);
                      return `${col * 100 + 50},${row * 100 + 50}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke={activeBeamColor}
                  strokeWidth={activePath.length >= 6 ? "9" : "7"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points={activePath
                    .map((idx) => {
                      const { row, col } = indexToRowCol(idx);
                      return `${col * 100 + 50},${row * 100 + 50}`;
                    })
                    .join(" ")}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ) : null}

            {/* Nova shockwave ring pulse */}
            {shockwaveCenter !== null
              ? (() => {
                  const { row, col } = indexToRowCol(shockwaveCenter);
                  return (
                    <circle
                      cx={col * 100 + 50}
                      cy={row * 100 + 50}
                      r="140"
                      fill="rgba(253, 224, 71, 0.14)"
                      stroke="#fde047"
                      strokeWidth="5"
                      strokeDasharray="12 8"
                    />
                  );
                })()
              : null}
          </svg>

          {/* Interactive 6×6 Orb Grid */}
          <div className="relative z-30 grid h-full w-full grid-cols-6 grid-rows-6 gap-1.5 sm:gap-2">
            {state.board.map((cell, index) => {
              const { row, col } = indexToRowCol(index);
              const palette = getOrbStyle(cell.value);
              const isSelected = activeSet.has(index);
              const isTerminal =
                activePath.length >= 2 && activePath[activePath.length - 1] === index;
              const isHinted = hintSet.has(index) && activePath.length === 0;
              const isFocused = focusedIndex === index;
              const valueStr = String(cell.value);

              return (
                <button
                  key={`${index}-${cell.id}`}
                  type="button"
                  onPointerDown={(e) => handleCellPointerDown(index, e)}
                  aria-label={`Orb ${cell.value} at row ${row + 1}, column ${col + 1}${
                    isSelected ? ", selected" : ""
                  }`}
                  className={`group relative flex items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-none ${
                    isSelected
                      ? "scale-105"
                      : isHinted
                        ? "scale-105"
                        : "hover:scale-[1.04]"
                  } ${isFocused ? "ring-2 ring-cyan-300 ring-offset-2 ring-offset-[#07111f]" : ""}`}
                >
                  <span
                    className="relative flex h-[88%] w-[88%] items-center justify-center rounded-full border-2 font-black transition-all duration-150"
                    style={{
                      background: palette.bg,
                      borderColor: isSelected
                        ? "#ffffff"
                        : isHinted
                          ? "#fde047"
                          : palette.border,
                      color: palette.text,
                      boxShadow: isSelected
                        ? `0 0 24px ${palette.glow}, inset 0 2px 6px rgba(255,255,255,0.45)`
                        : isHinted
                          ? "0 0 20px rgba(253, 224, 71, 0.72)"
                          : `0 6px 14px rgba(2,6,23,0.65), inset 0 2px 5px rgba(255,255,255,0.28)`,
                    }}
                  >
                    {/* Specular glossy highlight */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[18%] top-[14%] h-[22%] w-[34%] rounded-full bg-white/35 blur-[1px]"
                    />
                    <span
                      className={`relative z-10 tracking-tight drop-shadow-[0_1px_2px_rgba(2,6,23,0.75)] ${
                        valueStr.length >= 4
                          ? "text-xs sm:text-sm"
                          : valueStr.length === 3
                            ? "text-sm sm:text-base"
                            : "text-base sm:text-xl"
                      }`}
                    >
                      {cell.value}
                    </span>

                    {/* Terminal Evolution Preview Badge */}
                    {isTerminal && activePreview ? (
                      <span className="absolute -bottom-1.5 z-20 rounded-full bg-slate-950 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-300 ring-1 ring-amber-300/80 shadow">
                        →{activePreview.evolvedValue}
                      </span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          {/* End-of-Run Overlay */}
          {state.status === "over" ? (
            <div className="patrol-victory-in absolute inset-3 z-40 flex items-center justify-center rounded-[20px] border border-cyan-300/35 bg-slate-950/92 p-5 text-center backdrop-blur-md">
              <div className="max-w-xs">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">
                  {state.mode === "daily" ? `Daily Orbit Complete` : `Run Complete`}
                </p>
                <p className="mt-2 text-4xl font-black tracking-tight text-white">
                  {state.score.toLocaleString()}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-amber-200">
                  Peak Orb {state.peakOrb} · Longest Chain {state.longestChain} · Best Combo{" "}
                  {state.bestCombo}×
                </p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {state.chainsMade} chains linked · Best score{" "}
                  {Math.max(bestScore, state.score).toLocaleString()}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => startNewRun(state.mode)}
                    className="rounded-full bg-cyan-300 px-6 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300"
                  >
                    Play again
                  </button>
                  <button
                    type="button"
                    onClick={copyShareResult}
                    aria-label="Copy result"
                    className="rounded-full border border-cyan-300/35 bg-cyan-400/12 px-4 py-2.5 text-sm font-black text-cyan-100 transition hover:bg-cyan-400/20"
                  >
                    {copiedResult ? "Copied!" : "Copy result"}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Action Controls & Evolution Tier Legend */}
        <div className="mx-auto mt-4 flex max-w-[500px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {activePath.length >= 2 ? (
              <button
                type="button"
                onClick={() => commitPath(activePath)}
                className="rounded-full bg-emerald-400 px-5 py-2 text-sm font-black text-slate-950 shadow-[0_0_20px_rgba(52,211,153,0.4)] transition hover:bg-cyan-300"
              >
                Merge chain ({activePath.length})
              </button>
            ) : null}
            {activePath.length > 0 ? (
              <button
                type="button"
                onClick={() => {
                  activePathRef.current = [];
                  setActivePath([]);
                }}
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-black uppercase tracking-wider text-slate-200 transition hover:bg-white/10"
              >
                Cancel
              </button>
            ) : (
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-full border border-cyan-300/25 bg-cyan-400/10 px-2.5 py-1 text-cyan-200">
                  2–3: ×2
                </span>
                <span className="rounded-full border border-orange-300/30 bg-orange-400/12 px-2.5 py-1 text-orange-200">
                  4–5: ×4 +1 Move
                </span>
                <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-1 text-amber-200">
                  6+: NOVA ×8 +2 Moves
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={showHint}
              disabled={state.status !== "playing"}
              className="rounded-full border border-amber-200/30 bg-amber-300/12 px-4 py-2 text-sm font-black text-amber-100 transition hover:bg-amber-300/20 disabled:opacity-40"
            >
              Hint
            </button>
            <button
              type="button"
              onClick={() => startNewRun("arcade")}
              className="rounded-full border border-white/12 bg-white/5 px-4 py-2 text-sm font-black text-white transition hover:bg-white/10"
            >
              New run
            </button>
          </div>
        </div>
      </div>

      {/* Mode Switcher & Daily Orbit Footer Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200/75">
            Daily Orbit · {todayKey}
          </p>
          <p className="mt-1 text-sm text-slate-300">
            {dailyDoneToday
              ? `Today's best: ${dailyBestToday.toLocaleString()} pts · Streak ${dailyProgress.streak}`
              : "Same seeded 6×6 core and drop sequence for everyone today — chase the highest score in 20 moves."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => startNewRun("daily")}
            aria-label="Play Daily Orbit"
            className={`rounded-full border px-4 py-2.5 text-sm font-black transition ${
              state.mode === "daily"
                ? "border-amber-300 bg-amber-300 text-slate-950"
                : "border-amber-300/45 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25"
            }`}
          >
            {dailyDoneToday ? `Daily ✓ · Replay` : `Daily Orbit`}
          </button>
          <button
            type="button"
            onClick={() => startNewRun("arcade")}
            className={`rounded-full px-4 py-2.5 text-sm font-black transition ${
              state.mode === "arcade"
                ? "bg-cyan-300 text-cyan-950 hover:bg-orange-300"
                : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            Arcade Run
          </button>
        </div>
      </div>
    </div>
  );
}
