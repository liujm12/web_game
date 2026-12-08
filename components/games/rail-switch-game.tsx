"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { railSwitchLevels } from "@/data/rail-switch-levels";
import { playGameSound } from "@/lib/game-sound";
import { getUtcDateKey, saveBestScore } from "@/lib/player-profile";
import {
  computePreviewPaths,
  createInitialTrains,
  formatRailElapsedTime,
  formatRailShareText,
  getDailyRailLevelId,
  getRailSwitchChapter,
  getRailSwitchHint,
  getRailSwitchStars,
  RAIL_SWITCH_CHAPTERS,
  stepRailSimulation,
  toggleRailSwitch,
  type ActiveTrain,
  type RailColor,
  type RailDir,
  type RailTile,
  type SimulationState,
} from "@/lib/rail-switch";

const LEVEL_BEST_KEY = "rail-switch-level-bests-v1";
const DAILY_PROGRESS_KEY = "rail-switch-daily-v1";

type DailyProgress = {
  completedDates: string[];
  lastCompletedDate: string | null;
  streak: number;
};

type YardPhase = "planning" | "running" | "won" | "lost";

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
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > railSwitchLevels.length) {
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

function railPalette(color: RailColor) {
  switch (color) {
    case "amber":
      return {
        main: "#fb923c",
        dark: "#9a3412",
        light: "#ffedd5",
        glow: "rgba(251, 146, 60, 0.72)",
        label: "Amber",
      };
    case "emerald":
      return {
        main: "#34d399",
        dark: "#065f46",
        light: "#d1fae5",
        glow: "rgba(52, 211, 153, 0.72)",
        label: "Emerald",
      };
    case "rose":
      return {
        main: "#fb7185",
        dark: "#9f1239",
        light: "#ffe4e6",
        glow: "rgba(251, 113, 133, 0.72)",
        label: "Rose",
      };
    default:
      return {
        main: "#22d3ee",
        dark: "#155e75",
        light: "#cffafe",
        glow: "rgba(34, 211, 238, 0.72)",
        label: "Cyan",
      };
  }
}

function dirToEdge(dir: RailDir): [number, number] {
  if (dir === 0) return [50, 0];
  if (dir === 1) return [100, 50];
  if (dir === 2) return [50, 100];
  return [0, 50];
}

function dirToAngle(dir: RailDir): number {
  return dir * 90; // 0: North (up), 1: East (right), 2: South (down), 3: West (left)
}

function segmentPathD(d1: RailDir, d2: RailDir): string {
  const [x1, y1] = dirToEdge(d1);
  const [x2, y2] = dirToEdge(d2);
  if ((d1 + 2) % 4 === d2) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} Q 50 50 ${x2} ${y2}`;
}

function TrackSegment({
  d,
  variant = "normal",
}: {
  d: string;
  variant?: "normal" | "active" | "inactive";
}) {
  if (variant === "inactive") {
    return (
      <g opacity="0.34">
        <path
          d={d}
          fill="none"
          stroke="#475569"
          strokeWidth="22"
          strokeDasharray="4 9"
          strokeLinecap="butt"
        />
        <path d={d} fill="none" stroke="#64748b" strokeWidth="11" strokeLinecap="butt" />
        <path d={d} fill="none" stroke="#0f172a" strokeWidth="6" strokeLinecap="butt" />
      </g>
    );
  }

  const isActive = variant === "active";
  return (
    <g>
      {isActive ? (
        <path
          d={d}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="20"
          strokeOpacity="0.22"
          strokeLinecap="round"
        />
      ) : null}
      <path
        d={d}
        fill="none"
        stroke={isActive ? "#64748b" : "#475569"}
        strokeWidth="23"
        strokeDasharray="4.5 8.5"
        strokeLinecap="butt"
      />
      <path d={d} fill="none" stroke="#0b1322" strokeWidth="15" strokeLinecap="butt" />
      <path
        d={d}
        fill="none"
        stroke={isActive ? "#e0f2fe" : "#cbd5e1"}
        strokeWidth="11.5"
        strokeLinecap="butt"
      />
      <path
        d={d}
        fill="none"
        stroke={isActive ? "#0c4a6e" : "#1e293b"}
        strokeWidth="6.2"
        strokeLinecap="butt"
      />
    </g>
  );
}

function TileSvg({
  tile,
  row,
  col,
  docked,
  hinted,
}: {
  tile: RailTile;
  row: number;
  col: number;
  docked: boolean;
  hinted: boolean;
}) {
  const ox = col * 100;
  const oy = row * 100;

  if (tile.type === "empty") {
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <circle cx="50" cy="50" r="2.2" fill="#334155" opacity="0.45" />
      </g>
    );
  }

  if (tile.type === "straight") {
    const d = tile.axis === "h" ? segmentPathD(3, 1) : segmentPathD(0, 2);
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <TrackSegment d={d} />
      </g>
    );
  }

  if (tile.type === "curve") {
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <TrackSegment d={segmentPathD(tile.a, tile.b)} />
      </g>
    );
  }

  if (tile.type === "cross") {
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <TrackSegment d={segmentPathD(3, 1)} />
        <TrackSegment d={segmentPathD(0, 2)} />
        <rect
          x="36"
          y="36"
          width="28"
          height="28"
          rx="5"
          fill="#1e293b"
          stroke="#94a3b8"
          strokeWidth="2.4"
        />
        <path
          d="M 42 50 H 58 M 50 42 V 58"
          stroke="#e2e8f0"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="42" cy="42" r="1.8" fill="#fbbf24" />
        <circle cx="58" cy="42" r="1.8" fill="#fbbf24" />
        <circle cx="42" cy="58" r="1.8" fill="#fbbf24" />
        <circle cx="58" cy="58" r="1.8" fill="#fbbf24" />
      </g>
    );
  }

  if (tile.type === "switch") {
    const activeBranch = tile.state === 0 ? tile.branchA : tile.branchB;
    const inactiveBranch = tile.state === 0 ? tile.branchB : tile.branchA;
    const [bx, by] = dirToEdge(activeBranch);
    const arrowX = 50 + (bx - 50) * 0.42;
    const arrowY = 50 + (by - 50) * 0.42;
    const arrowAngle = dirToAngle(activeBranch);

    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <rect
          x="6"
          y="6"
          width="88"
          height="88"
          rx="16"
          fill={hinted ? "rgba(251,191,36,0.16)" : "rgba(14,165,233,0.08)"}
          stroke={hinted ? "#fbbf24" : "rgba(56,189,248,0.42)"}
          strokeWidth={hinted ? "3.2" : "1.8"}
        />
        <TrackSegment d={segmentPathD(tile.trunk, inactiveBranch)} variant="inactive" />
        <TrackSegment d={segmentPathD(tile.trunk, activeBranch)} variant="active" />

        {/* Central switch pivot hub */}
        <circle
          cx="50"
          cy="50"
          r="11.5"
          fill="#0f172a"
          stroke={hinted ? "#fbbf24" : "#38bdf8"}
          strokeWidth="2.6"
        />
        <circle cx="50" cy="50" r="4.5" fill={hinted ? "#fde047" : "#7dd3fc"} />

        {/* Active branch chevron indicator */}
        <g transform={`translate(${arrowX}, ${arrowY}) rotate(${arrowAngle})`}>
          <polygon points="0,-6.5 5.5,4.5 -5.5,4.5" fill="#38bdf8" stroke="#082f49" strokeWidth="1.2" />
        </g>
      </g>
    );
  }

  if (tile.type === "depot") {
    const palette = railPalette(tile.color);
    const [ex, ey] = dirToEdge(tile.dir);
    return (
      <g transform={`translate(${ox}, ${oy})`}>
        <TrackSegment d={`M 50 50 L ${ex} ${ey}`} />
        <rect
          x="16"
          y="16"
          width="68"
          height="68"
          rx="14"
          fill="#0b1322"
          stroke={palette.main}
          strokeWidth="3.2"
        />
        <rect
          x="23"
          y="23"
          width="54"
          height="54"
          rx="9"
          fill={palette.dark}
          fillOpacity="0.45"
        />
        <text
          x="50"
          y="39"
          textAnchor="middle"
          fill={palette.light}
          fontSize="11"
          fontWeight="900"
          letterSpacing="1.2"
        >
          DEPOT
        </text>
        {tile.delay ? (
          <g>
            <rect x="28" y="54" width="44" height="17" rx="8" fill="#0f172a" stroke={palette.main} strokeWidth="1.4" />
            <text
              x="50"
              y="66"
              textAnchor="middle"
              fill={palette.light}
              fontSize="10.5"
              fontWeight="900"
            >
              T+{tile.delay}
            </text>
          </g>
        ) : (
          <circle cx="50" cy="60" r="5" fill={palette.main} opacity="0.85" />
        )}
      </g>
    );
  }

  // Station
  const palette = railPalette(tile.color);
  const [ex, ey] = dirToEdge(tile.dir);
  return (
    <g transform={`translate(${ox}, ${oy})`}>
      <TrackSegment d={`M 50 50 L ${ex} ${ey}`} />
      <rect
        x="14"
        y="14"
        width="72"
        height="72"
        rx="16"
        fill={docked ? palette.dark : "#0b1322"}
        fillOpacity={docked ? "0.75" : "0.95"}
        stroke={palette.main}
        strokeWidth={docked ? "4.5" : "3"}
      />
      <rect
        x="23"
        y="23"
        width="54"
        height="54"
        rx="10"
        fill="none"
        stroke={palette.light}
        strokeOpacity={docked ? "0.85" : "0.3"}
        strokeDasharray="4 4"
        strokeWidth="1.8"
      />
      <text
        x="50"
        y="46"
        textAnchor="middle"
        fill={palette.light}
        fontSize="12"
        fontWeight="900"
        letterSpacing="1"
      >
        STN
      </text>
      <text
        x="50"
        y="65"
        textAnchor="middle"
        fill={docked ? "#ffffff" : palette.main}
        fontSize={docked ? "18" : "13"}
        fontWeight="900"
      >
        {docked ? "✓" : palette.label.slice(0, 3).toUpperCase()}
      </text>
    </g>
  );
}

function TrainToken({
  train,
  size,
  fastMode,
}: {
  train: ActiveTrain;
  size: number;
  fastMode: boolean;
}) {
  const palette = railPalette(train.color);
  const cellPct = 100 / size;
  const leftPct = (train.col + 0.5) * cellPct;
  const topPct = (train.row + 0.5) * cellPct;
  const angle = dirToAngle(train.dir);
  const durationMs = fastMode ? 115 : 210;

  return (
    <div
      className="pointer-events-none absolute z-30 flex items-center justify-center"
      style={{
        width: `${cellPct}%`,
        height: `${cellPct}%`,
        left: `${leftPct}%`,
        top: `${topPct}%`,
        transform: `translate(-50%, -50%)`,
        transition: `left ${durationMs}ms linear, top ${durationMs}ms linear`,
      }}
      aria-hidden="true"
    >
      <div
        className="relative flex h-[74%] w-[74%] items-center justify-center transition-transform duration-150"
        style={{
          transform: `rotate(${angle}deg) ${train.status === "docked" ? "scale(0.88)" : ""}`,
        }}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_4px_10px_rgba(2,6,23,0.85)]">
          {/* Twin headlight cone */}
          {train.status !== "crashed" ? (
            <polygon points="22,8 42,8 48,-6 16,-6" fill={palette.light} opacity="0.28" />
          ) : null}

          {/* Undercarriage chassis */}
          <rect
            x="16"
            y="10"
            width="32"
            height="46"
            rx="12"
            fill="#0f172a"
            stroke={train.status === "crashed" ? "#ef4444" : palette.light}
            strokeWidth="2.5"
          />

          {/* Main painted locomotive body */}
          <rect x="19" y="13" width="26" height="40" rx="9" fill={palette.main} />

          {/* Nose windshield */}
          <path d="M 22 22 Q 32 15 42 22 L 40 28 H 24 Z" fill="#0f172a" opacity="0.88" />
          <path d="M 25 22 Q 32 18 39 22" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.7" />

          {/* Roof stripe & vents */}
          <rect x="27" y="31" width="10" height="16" rx="3" fill={palette.dark} opacity="0.65" />
          <circle cx="32" cy="36" r="2.2" fill={palette.light} />
          <circle cx="32" cy="43" r="2.2" fill={palette.light} />

          {/* Front twin headlights */}
          <circle cx="24" cy="14" r="2.4" fill="#fef08a" />
          <circle cx="40" cy="14" r="2.4" fill="#fef08a" />
        </svg>

        {train.status === "crashed" ? (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-rose-500/35 text-lg font-black text-white shadow-[0_0_20px_rgba(244,63,94,0.9)]">
            ✕
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function RailSwitchGame() {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = railSwitchLevels[levelIndex];
  const chapter = getRailSwitchChapter(level.id);

  const [tiles, setTiles] = useState<RailTile[]>(() => level.tiles.map((t) => ({ ...t })));
  const [history, setHistory] = useState<RailTile[][]>([]);
  const [flips, setFlips] = useState(0);
  const [phase, setPhase] = useState<YardPhase>("planning");
  const [simState, setSimState] = useState<SimulationState>(() => ({
    tick: 0,
    trains: createInitialTrains(level.size, level.tiles),
    outcome: "running",
  }));
  const [showPreview, setShowPreview] = useState(true);
  const [fastMode, setFastMode] = useState(false);

  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [levelBests, setLevelBests] = useState<Record<string, number>>({});
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    completedDates: [],
    lastCompletedDate: null,
    streak: 0,
  });
  const [isDailyMode, setIsDailyMode] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState(1);
  const [copiedResult, setCopiedResult] = useState(false);

  const simStateRef = useRef(simState);
  useEffect(() => {
    simStateRef.current = simState;
  }, [simState]);

  const levelBestsRef = useRef(levelBests);
  useEffect(() => {
    levelBestsRef.current = levelBests;
  }, [levelBests]);

  const dailyProgressRef = useRef(dailyProgress);
  useEffect(() => {
    dailyProgressRef.current = dailyProgress;
  }, [dailyProgress]);

  const tilesRef = useRef(tiles);
  useEffect(() => {
    tilesRef.current = tiles;
  }, [tiles]);

  const flipsRef = useRef(flips);
  useEffect(() => {
    flipsRef.current = flips;
  }, [flips]);

  const isDailyModeRef = useRef(isDailyMode);
  useEffect(() => {
    isDailyModeRef.current = isDailyMode;
  }, [isDailyMode]);

  const recordedWinRef = useRef<string | null>(null);
  const todayKey = useMemo(() => getUtcDateKey(), []);
  const dailyLevelId = useMemo(() => getDailyRailLevelId(todayKey), [todayKey]);

  const previewPaths = useMemo(
    () => computePreviewPaths(level.size, tiles),
    [level.size, tiles],
  );

  const dockedStations = useMemo(() => {
    const set = new Set<number>();
    for (const train of simState.trains) {
      if (train.status === "docked") {
        set.add(train.row * level.size + train.col);
      }
    }
    return set;
  }, [simState.trains, level.size]);

  const boardFeatures = useMemo(() => {
    let trainCount = 0;
    let hasCross = false;
    let hasDelay = false;
    for (const tile of tiles) {
      if (tile.type === "depot") {
        trainCount += 1;
        if (tile.delay) hasDelay = true;
      }
      if (tile.type === "cross") hasCross = true;
    }
    return { trainCount, hasCross, hasDelay };
  }, [tiles]);

  const resetLevel = useCallback(
    (nextIndex: number, options?: { daily?: boolean }) => {
      const target = railSwitchLevels[nextIndex];
      const freshTiles = target.tiles.map((t) => ({ ...t }));
      const freshSim: SimulationState = {
        tick: 0,
        trains: createInitialTrains(target.size, freshTiles),
        outcome: "running",
      };
      tilesRef.current = freshTiles;
      simStateRef.current = freshSim;
      flipsRef.current = 0;
      isDailyModeRef.current = Boolean(options?.daily);
      setLevelIndex(nextIndex);
      setTiles(freshTiles);
      setHistory([]);
      setFlips(0);
      setPhase("planning");
      setSimState(freshSim);
      setHintIndex(null);
      setFocusedIndex(null);
      setElapsedSeconds(0);
      setCopiedResult(false);
      setIsDailyMode(Boolean(options?.daily));
      setSelectedChapter(getRailSwitchChapter(target.id).id);
      recordedWinRef.current = null;
    },
    [],
  );

  const resetTrainsOnly = useCallback(() => {
    const freshSim: SimulationState = {
      tick: 0,
      trains: createInitialTrains(level.size, tilesRef.current),
      outcome: "running",
    };
    simStateRef.current = freshSim;
    setPhase("planning");
    setSimState(freshSim);
    recordedWinRef.current = null;
  }, [level.size]);

  const recordVictory = useCallback(
    (levelId: number, usedFlips: number, dailyFlag: boolean) => {
      const winKey = `${levelId}:${usedFlips}:${dailyFlag ? todayKey : "std"}`;
      if (recordedWinRef.current === winKey) return;
      recordedWinRef.current = winKey;

      const currentBests = levelBestsRef.current;
      const existing = currentBests[String(levelId)];
      if (existing === undefined || existing > usedFlips) {
        const updated = { ...currentBests, [String(levelId)]: usedFlips };
        levelBestsRef.current = updated;
        setLevelBests(updated);
        writeLevelBests(updated);
        saveBestScore("rail-switch", Object.keys(updated).length, "levels");
      }

      if (dailyFlag || levelId === dailyLevelId) {
        const currentDaily = dailyProgressRef.current;
        if (!currentDaily.completedDates.includes(todayKey)) {
          const nextStreak =
            currentDaily.lastCompletedDate &&
            isYesterdayUtc(currentDaily.lastCompletedDate, todayKey)
              ? currentDaily.streak + 1
              : 1;
          const updated: DailyProgress = {
            completedDates: [...currentDaily.completedDates.slice(-60), todayKey],
            lastCompletedDate: todayKey,
            streak: nextStreak,
          };
          dailyProgressRef.current = updated;
          setDailyProgress(updated);
          writeDailyProgress(updated);
        }
      }
    },
    [dailyLevelId, todayKey],
  );

  // Hydrate persisted stats and optional ?level= query parameter
  useEffect(() => {
    const deepIndex = readLevelParam();
    const timer = window.setTimeout(() => {
      const storedBests = readLevelBests();
      const storedDaily = readDailyProgress();
      levelBestsRef.current = storedBests;
      dailyProgressRef.current = storedDaily;
      setLevelBests(storedBests);
      setDailyProgress(storedDaily);
      if (deepIndex !== null) {
        resetLevel(deepIndex, { daily: false });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [resetLevel]);

  // Elapsed timer while yard is active
  useEffect(() => {
    if (phase === "won") return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, levelIndex]);

  // Simulation loop while trains are moving
  useEffect(() => {
    if (phase !== "running") return;
    const stepMs = fastMode ? 125 : 230;
    const id = window.setInterval(() => {
      const prev = simStateRef.current;
      const next = stepRailSimulation(level.size, tilesRef.current, prev);
      simStateRef.current = next;
      setSimState(next);

      const prevDocked = prev.trains.filter((t) => t.status === "docked").length;
      const nextDocked = next.trains.filter((t) => t.status === "docked").length;

      if (next.outcome === "won") {
        playGameSound("win");
        setPhase("won");
        recordVictory(level.id, flipsRef.current, isDailyModeRef.current);
      } else if (next.outcome === "lost") {
        playGameSound("error");
        setPhase("lost");
      } else if (nextDocked > prevDocked) {
        playGameSound("score");
      }
    }, stepMs);

    return () => window.clearInterval(id);
  }, [phase, fastMode, level.size, level.id, recordVictory]);

  const flipSwitch = useCallback(
    (index: number) => {
      if (phase === "won") return;
      const tile = tilesRef.current[index];
      if (!tile || tile.type !== "switch") return;

      // If crashed, flipping a switch automatically resets trains to depots for quick iteration
      if (phase === "lost") {
        const freshSim: SimulationState = {
          tick: 0,
          trains: createInitialTrains(level.size, tilesRef.current),
          outcome: "running",
        };
        simStateRef.current = freshSim;
        setPhase("planning");
        setSimState(freshSim);
      }

      playGameSound("move");
      const nextTiles = toggleRailSwitch(tilesRef.current, index);
      setHistory((prev) => [...prev, tilesRef.current]);
      tilesRef.current = nextTiles;
      setTiles(nextTiles);
      flipsRef.current += 1;
      setFlips(flipsRef.current);
      setHintIndex(null);
    },
    [phase, level.size],
  );

  const undoFlip = useCallback(() => {
    if (history.length === 0 || phase === "running") return;
    playGameSound("move");
    const previousTiles = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    tilesRef.current = previousTiles;
    setTiles(previousTiles);
    flipsRef.current = Math.max(0, flipsRef.current - 1);
    setFlips(flipsRef.current);
    setHintIndex(null);
    if (phase === "lost" || phase === "won") {
      const freshSim: SimulationState = {
        tick: 0,
        trains: createInitialTrains(level.size, previousTiles),
        outcome: "running",
      };
      simStateRef.current = freshSim;
      setPhase("planning");
      setSimState(freshSim);
    }
  }, [history, phase, level.size]);

  const startDispatch = useCallback(() => {
    if (phase === "running") {
      resetTrainsOnly();
      return;
    }
    if (phase === "lost") {
      resetTrainsOnly();
      return;
    }
    if (phase === "won") return;
    playGameSound("start");
    setHintIndex(null);
    const freshSim: SimulationState = {
      tick: 0,
      trains: createInitialTrains(level.size, tilesRef.current),
      outcome: "running",
    };
    simStateRef.current = freshSim;
    setSimState(freshSim);
    setPhase("running");
  }, [phase, level.size, resetTrainsOnly]);

  const showHint = useCallback(() => {
    if (phase === "won") return;
    if (phase === "running" || phase === "lost") {
      resetTrainsOnly();
    }
    const nextHint = getRailSwitchHint(level.size, tilesRef.current);
    setHintIndex(nextHint);
    if (nextHint !== null) {
      setFocusedIndex(nextHint);
      playGameSound("score");
    }
  }, [phase, level.size, resetTrainsOnly]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (levelPickerOpen) {
        if (event.key === "Escape") setLevelPickerOpen(false);
        return;
      }

      if (event.key === "d" || event.key === "D") {
        event.preventDefault();
        startDispatch();
        return;
      }

      if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
      ) {
        event.preventDefault();
        setFocusedIndex((prev) => {
          const current = prev ?? 0;
          const r = Math.floor(current / level.size);
          const c = current % level.size;
          if (event.key === "ArrowUp") return Math.max(0, r - 1) * level.size + c;
          if (event.key === "ArrowDown") return Math.min(level.size - 1, r + 1) * level.size + c;
          if (event.key === "ArrowLeft") return r * level.size + Math.max(0, c - 1);
          return r * level.size + Math.min(level.size - 1, c + 1);
        });
        return;
      }

      if ((event.key === "Enter" || event.key === " ") && focusedIndex !== null) {
        const target = tilesRef.current[focusedIndex];
        if (target?.type === "switch") {
          event.preventDefault();
          flipSwitch(focusedIndex);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [levelPickerOpen, level.size, focusedIndex, flipSwitch, startDispatch]);

  const currentStars = getRailSwitchStars(flips, level.par);
  const currentBest = levelBests[String(level.id)];
  const dailyCompletedToday = dailyProgress.completedDates.includes(todayKey);

  const totalStats = useMemo(() => {
    let cleared = 0;
    let stars = 0;
    for (const lvl of railSwitchLevels) {
      const best = levelBests[String(lvl.id)];
      if (best !== undefined) {
        cleared += 1;
        stars += getRailSwitchStars(best, lvl.par);
      }
    }
    return { cleared, stars };
  }, [levelBests]);

  const chapterLevels = useMemo(() => {
    const selected =
      RAIL_SWITCH_CHAPTERS.find((c) => c.id === selectedChapter) ?? RAIL_SWITCH_CHAPTERS[0];
    return railSwitchLevels.filter(
      (lvl) => lvl.id >= selected.startLevel && lvl.id <= selected.endLevel,
    );
  }, [selectedChapter]);

  const copyShareResult = useCallback(async () => {
    const shareText = formatRailShareText({
      level,
      flips,
      elapsedSeconds,
      stars: currentStars,
      isDaily: isDailyMode,
      dateKey: todayKey,
    });
    try {
      await navigator.clipboard?.writeText(shareText);
      setCopiedResult(true);
      window.setTimeout(() => setCopiedResult(false), 2200);
    } catch {
      setCopiedResult(false);
    }
  }, [level, flips, elapsedSeconds, currentStars, isDailyMode, todayKey]);

  const dockedCount = simState.trains.filter((t) => t.status === "docked").length;
  const totalTrains = simState.trains.length;
  const alignedPreviewCount = previewPaths.filter((p) => p.reachesMatchingStation).length;

  const hintTileLabel = useMemo(() => {
    if (hintIndex === null) return null;
    const row = Math.floor(hintIndex / level.size) + 1;
    const col = (hintIndex % level.size) + 1;
    return `Hint: Flip the switch at row ${row}, column ${col}.`;
  }, [hintIndex, level.size]);

  return (
    <div
      data-game-capture-root="rail-switch"
      className="rounded-[30px] border border-cyan-200/15 bg-[#060f1b] p-4 text-white shadow-[0_26px_80px_rgba(2,8,23,0.55)] sm:p-6"
    >
      {/* Compact Header & Live HUD */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-[0.22em] text-cyan-200/75">
              {isDailyMode
                ? `Daily Yard · ${todayKey}`
                : `Ch.${chapter.id} · ${chapter.name}`}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${difficultyBadgeClass(
                level.difficulty,
              )}`}
            >
              {level.difficulty}
            </span>
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            Level {level.id}: {level.title}
          </h2>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Flips</p>
            <p className="text-lg font-black leading-tight text-white">{flips}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Par</p>
            <p className="text-lg font-black leading-tight text-cyan-200">{level.par}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {phase === "planning" ? "Aligned" : "Docked"}
            </p>
            <p className="text-lg font-black leading-tight text-emerald-300">
              {phase === "planning" ? alignedPreviewCount : dockedCount}/{totalTrains}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Best</p>
            <p className="text-lg font-black leading-tight text-amber-200">
              {currentBest !== undefined ? currentBest : "—"}
            </p>
          </div>
        </div>
      </div>

      {/* Main Railway Switchyard Board */}
      <div className="mt-4 rounded-[26px] border border-cyan-200/18 bg-[#091627] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:p-5">
        <div
          className="relative mx-auto aspect-square w-full max-w-[540px] overflow-hidden rounded-[20px] border border-slate-700/70 bg-[#0b1524] shadow-[0_18px_45px_rgba(2,6,23,0.72)]"
        >
          {/* Subtle yard ballast & railgrid backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, rgba(34,211,238,0.14), transparent 45%), radial-gradient(circle at 80% 80%, rgba(251,146,60,0.12), transparent 45%)",
            }}
          />

          {/* SVG Track & Junction Layer */}
          <svg
            viewBox={`0 0 ${level.size * 100} ${level.size * 100}`}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          >
            {/* Subtle cell border grid */}
            {Array.from({ length: level.size - 1 }).map((_, idx) => {
              const pos = (idx + 1) * 100;
              return (
                <g key={idx} stroke="rgba(148,163,184,0.12)" strokeWidth="1">
                  <line x1={pos} y1={0} x2={pos} y2={level.size * 100} />
                  <line x1={0} y1={pos} x2={level.size * 100} y2={pos} />
                </g>
              );
            })}

            {/* Track tiles */}
            {tiles.map((tile, index) => {
              const row = Math.floor(index / level.size);
              const col = index % level.size;
              return (
                <TileSvg
                  key={index}
                  tile={tile}
                  row={row}
                  col={col}
                  docked={dockedStations.has(index)}
                  hinted={hintIndex === index}
                />
              );
            })}

            {/* Route preview dashed paths while planning */}
            {showPreview && phase === "planning"
              ? previewPaths.map((path, idx) => {
                  if (path.points.length < 2) return null;
                  const palette = railPalette(path.color);
                  const d = path.points
                    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.col * 100 + 50} ${pt.row * 100 + 50}`)
                    .join(" ");
                  const last = path.points[path.points.length - 1];
                  return (
                    <g key={idx}>
                      <path
                        d={d}
                        fill="none"
                        stroke={palette.main}
                        strokeWidth="6"
                        strokeOpacity="0.22"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={palette.main}
                        strokeWidth="3.2"
                        strokeDasharray="10 9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeOpacity={path.reachesMatchingStation ? "0.95" : "0.75"}
                      />
                      {!path.reachesMatchingStation ? (
                        <circle
                          cx={last.col * 100 + 50}
                          cy={last.row * 100 + 50}
                          r="7"
                          fill="#ef4444"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                      ) : null}
                    </g>
                  );
                })
              : null}
          </svg>

          {/* Interactive Switch Cell Hitboxes */}
          <div
            className="relative z-20 grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
            }}
          >
            {tiles.map((tile, index) => {
              const row = Math.floor(index / level.size) + 1;
              const col = (index % level.size) + 1;
              const focused = focusedIndex === index;
              const hinted = hintIndex === index;

              if (tile.type === "switch") {
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => flipSwitch(index)}
                    aria-label={`Switch at row ${row}, column ${col}`}
                    className={`relative flex items-end justify-center p-1 transition focus-visible:outline-none ${
                      focused
                        ? "ring-2 ring-inset ring-cyan-300/80"
                        : "hover:bg-sky-400/[0.08]"
                    }`}
                  >
                    {hinted ? (
                      <span className="rounded-full bg-amber-300 px-1.5 py-px text-[9px] font-black uppercase tracking-wider text-slate-950 shadow">
                        Flip
                      </span>
                    ) : null}
                  </button>
                );
              }

              return (
                <div
                  key={index}
                  className={focused ? "ring-1 ring-inset ring-white/25" : undefined}
                />
              );
            })}
          </div>

          {/* Animated Miniature Locomotives */}
          {simState.trains.map((train) => (
            <TrainToken
              key={train.id}
              train={train}
              size={level.size}
              fastMode={fastMode}
            />
          ))}

          {/* Crash Banner Overlay */}
          {phase === "lost" ? (
            <div className="absolute inset-x-3 bottom-3 z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-slate-950/92 px-4 py-3 backdrop-blur-md">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-rose-300">
                  Dispatch halted
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-100">
                  {simState.failureReason ?? "A train could not reach its matching station."}
                </p>
              </div>
              <button
                type="button"
                onClick={resetTrainsOnly}
                className="rounded-full bg-rose-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 transition hover:bg-rose-300"
              >
                Reset trains
              </button>
            </div>
          ) : null}

          {/* Victory Overlay */}
          {phase === "won" ? (
            <div className="patrol-victory-in absolute inset-3 z-40 flex items-center justify-center rounded-[20px] border border-cyan-300/35 bg-slate-950/90 p-5 text-center backdrop-blur-md">
              <div className="max-w-xs">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-emerald-300">
                  All trains docked!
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
                  {flips} {flips === 1 ? "flip" : "flips"}
                </p>
                <p className="mt-1 text-sm text-slate-300">
                  Par {level.par} · {formatRailElapsedTime(elapsedSeconds)}
                </p>
                {currentStars === 3 ? (
                  <p className="mt-1.5 text-xs font-bold text-amber-200">
                    Clean dispatch — matched optimal par!
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    Optimal routing takes {level.par} flips — replay for 3★.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => resetLevel((levelIndex + 1) % railSwitchLevels.length)}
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

        {/* Primary Dispatch & Yard Controls */}
        <div className="mx-auto mt-4 flex max-w-[540px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startDispatch}
              disabled={phase === "won"}
              className={`rounded-full px-6 py-2.5 text-sm font-black transition disabled:cursor-not-allowed disabled:opacity-40 ${
                phase === "running"
                  ? "bg-amber-300 text-slate-950 hover:bg-amber-200"
                  : phase === "lost"
                    ? "bg-rose-400 text-slate-950 hover:bg-rose-300"
                    : "bg-emerald-400 text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.35)] hover:bg-cyan-300"
              }`}
            >
              {phase === "running"
                ? "Stop & reset"
                : phase === "lost"
                  ? "Reset trains"
                  : "Dispatch"}
            </button>
            <button
              type="button"
              onClick={() => setFastMode((prev) => !prev)}
              aria-label="Toggle train speed"
              className={`rounded-full border px-3.5 py-2 text-xs font-black uppercase tracking-wider transition ${
                fastMode
                  ? "border-cyan-300/50 bg-cyan-400/18 text-cyan-100"
                  : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {fastMode ? "2× Speed" : "1× Speed"}
            </button>
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              aria-label="Toggle route preview"
              className={`rounded-full border px-3.5 py-2 text-xs font-black uppercase tracking-wider transition ${
                showPreview
                  ? "border-sky-300/45 bg-sky-400/15 text-sky-100"
                  : "border-white/12 bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {showPreview ? "Preview ON" : "Preview OFF"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={undoFlip}
              disabled={history.length === 0 || phase === "running"}
              aria-label="Undo flip"
              className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-black transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={() => resetLevel(levelIndex, { daily: isDailyMode })}
              className="rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-black transition hover:bg-white/10"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={showHint}
              className="rounded-full border border-amber-200/25 bg-amber-300/12 px-3.5 py-2 text-sm font-black text-amber-100 transition hover:bg-amber-300/20"
            >
              Hint
            </button>
          </div>
        </div>

        {/* Status & Track Legend */}
        <div className="mx-auto mt-3 max-w-[540px] space-y-1">
          <p className="text-sm leading-6 text-slate-300">
            {hintTileLabel ??
              "Tap blue-framed switches to align each track, then press Dispatch to send every train to its matching station."}
          </p>
          <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-400">
            <span>
              {boardFeatures.trainCount} {boardFeatures.trainCount === 1 ? "train" : "trains"}
            </span>
            {boardFeatures.hasCross ? (
              <span className="text-amber-200">· Diamond crossing: trains pass straight across</span>
            ) : null}
            {boardFeatures.hasDelay ? (
              <span className="text-cyan-200">· T+N badge: staggered depot departure</span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Yard Map & Daily Yard Footer Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200/70">
              Yard map
            </p>
            <span className="text-xs font-bold text-slate-400">
              {totalStats.cleared}/{railSwitchLevels.length} cleared · {totalStats.stars}/120 ★
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            4 chapters · 40 solver-verified switchyards · {chapter.focus}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => resetLevel(dailyLevelId - 1, { daily: true })}
            aria-label="Play Daily Yard"
            className={`rounded-full border px-4 py-2.5 text-sm font-black transition ${
              dailyCompletedToday
                ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/25"
                : "border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25"
            }`}
          >
            {dailyCompletedToday
              ? `Daily ✓ · Streak ${dailyProgress.streak}`
              : `Daily Yard · Lv.${dailyLevelId}`}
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
            Choose level · {level.id}/{railSwitchLevels.length}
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
            aria-label="Choose a Rail Switch level"
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-cyan-200/20 bg-[#091321] p-4 shadow-[0_-24px_80px_rgba(2,8,23,0.7)] sm:rounded-[28px] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-200/65">
                  Yard map · {totalStats.cleared}/40 cleared · {totalStats.stars}/120 ★
                </p>
                <h3 className="mt-1.5 text-2xl font-black">Choose a switchyard</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Match par flips for 3★. Daily Yard today is Level {dailyLevelId}.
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
              {RAIL_SWITCH_CHAPTERS.map((ch) => {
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
                    <span className="block text-[10px] opacity-75">{chCleared}/10 cleared</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
              {chapterLevels.map((candidate) => {
                const candidateIndex = candidate.id - 1;
                const candidateBest = levelBests[String(candidate.id)];
                const candidateStars =
                  candidateBest !== undefined
                    ? getRailSwitchStars(candidateBest, candidate.par)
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
                        : candidateBest !== undefined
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
                      {candidateBest !== undefined
                        ? `Best ${candidateBest}`
                        : `Par ${candidate.par}`}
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
