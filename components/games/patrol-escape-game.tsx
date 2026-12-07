"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { PatrolEscapeVehicleSvg } from "@/components/patrol-escape-vehicle-svg";
import { patrolEscapeLevels } from "@/data/patrol-escape-levels";
import { playGameSound } from "@/lib/game-sound";
import { readGameScreenshotPreset } from "@/lib/game-screenshot-presets";
import {
  applyVehicleMove,
  createPatrolEscapeState,
  formatElapsedTime,
  formatPatrolShareText,
  getDailyPatrolLevelId,
  getGroupedPatrolEscapeHint,
  getLegalDeltas,
  getLegalRange,
  getPatrolEscapeChapter,
  getPatrolEscapeStars,
  isPatrolEscapeSolved,
  PATROL_ESCAPE_CHAPTERS,
  type PatrolEscapeMove,
  type PatrolEscapeState,
  type PatrolEscapeVehicle,
} from "@/lib/patrol-escape";
import { getUtcDateKey, saveBestScore } from "@/lib/player-profile";

const LEVEL_BEST_KEY = "patrol-escape-level-bests-v1";
const DAILY_PROGRESS_KEY = "patrol-escape-daily-v1";

type DailyProgress = {
  completedDates: string[];
  lastCompletedDate: string | null;
  streak: number;
};

type DragSession = {
  vehicleId: string;
  orientation: PatrolEscapeVehicle["orientation"];
  startX: number;
  startY: number;
  cellSize: number;
  minPx: number;
  maxPx: number;
  lastClampedPx: number;
  element: HTMLButtonElement;
};

function readLevelBests() {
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
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > patrolEscapeLevels.length) {
    return null;
  }
  return parsed - 1;
}

function difficultyPillClass(difficulty: string) {
  switch (difficulty) {
    case "Easy":
      return "border-emerald-300/30 bg-emerald-400/12 text-emerald-200";
    case "Medium":
      return "border-sky-300/30 bg-sky-400/12 text-sky-200";
    case "Hard":
      return "border-amber-300/30 bg-amber-400/12 text-amber-200";
    case "Expert":
      return "border-orange-300/35 bg-orange-400/14 text-orange-200";
    default:
      return "border-rose-300/35 bg-rose-500/15 text-rose-200";
  }
}

export function PatrolEscapeGame() {
  const [levelIndex, setLevelIndex] = useState(0);
  const level = patrolEscapeLevels[levelIndex];
  const chapter = getPatrolEscapeChapter(level.id);
  const [state, setState] = useState(() => createPatrolEscapeState(level));
  const [history, setHistory] = useState<PatrolEscapeState[]>([]);
  const [selectedId, setSelectedId] = useState("police");
  const [hint, setHint] = useState<PatrolEscapeMove | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [levelBests, setLevelBests] = useState<Record<string, number>>({});
  const [dailyProgress, setDailyProgress] = useState<DailyProgress>({
    completedDates: [],
    lastCompletedDate: null,
    streak: 0,
  });
  const [isDailyMode, setIsDailyMode] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [copiedResult, setCopiedResult] = useState(false);
  const [levelPickerOpen, setLevelPickerOpen] = useState(false);
  const [levelPage, setLevelPage] = useState(0);

  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragSession | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const todayKey = useMemo(() => getUtcDateKey(), []);
  const dailyLevelId = useMemo(() => getDailyPatrolLevelId(todayKey), [todayKey]);
  const dailyCompletedToday = dailyProgress.completedDates.includes(todayKey);

  const solved = isPatrolEscapeSolved(state);
  const selectedVehicle = state.vehicles.find((vehicle) => vehicle.id === selectedId);
  const best = levelBests[String(level.id)];
  const currentStars = solved ? getPatrolEscapeStars(state.moves, level.par) : 0;

  useEffect(() => {
    const preset = readGameScreenshotPreset();
    if (!preset) return;

    const nextLevelIndex = preset === "recovery" ? 100 : preset === "master" ? 118 : 0;
    const nextLevel = patrolEscapeLevels[nextLevelIndex];
    let nextState = createPatrolEscapeState(nextLevel);

    if (preset === "progress") {
      nextState = applyVehicleMove(nextState, "gate-van", -1);
      nextState = applyVehicleMove(nextState, "police", 2);
    } else if (preset === "success") {
      nextState = applyVehicleMove(nextState, "gate-van", -1);
      nextState = applyVehicleMove(nextState, "police", 4);
    } else if (preset === "recovery") {
      nextState = applyVehicleMove(nextState, "a-v1", 1);
      nextState = applyVehicleMove(nextState, "a-h3", 1);
    }

    const timer = window.setTimeout(() => {
      setLevelIndex(nextLevelIndex);
      setState(nextState);
      setHistory([]);
      setSelectedId(preset === "recovery" ? "a-h3" : "police");
      setHint(null);
      setElapsedSeconds(preset === "success" ? 18 : preset === "recovery" ? 42 : 0);
      if (preset === "success") setLevelBests({ "1": nextState.moves });
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (readGameScreenshotPreset()) return;
    const requestedIndex = readLevelParam();
    const timer = window.setTimeout(() => {
      setLevelBests(readLevelBests());
      setDailyProgress(readDailyProgress());
      if (requestedIndex !== null && requestedIndex !== 0) {
        const requestedLevel = patrolEscapeLevels[requestedIndex];
        setLevelIndex(requestedIndex);
        setState(createPatrolEscapeState(requestedLevel));
        setHistory([]);
        setSelectedId("police");
        setHint(null);
        setStartedAt(Date.now());
        setElapsedSeconds(0);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (solved || readGameScreenshotPreset()) return;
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
      const nextLevel = patrolEscapeLevels[nextIndex];
      setLevelIndex(nextIndex);
      setState(createPatrolEscapeState(nextLevel));
      setHistory([]);
      setSelectedId("police");
      setHint(null);
      setCopiedResult(false);
      setDraggingId(null);
      dragRef.current = null;
      setStartedAt(Date.now());
      setElapsedSeconds(0);
      setIsDailyMode(Boolean(options?.daily));
    },
    [levelIndex],
  );

  const moveVehicle = useCallback(
    (vehicleId: string, delta: number) => {
      if (solved) return;
      const next = applyVehicleMove(state, vehicleId, delta);
      if (next === state) return;
      if (isPatrolEscapeSolved(next)) {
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
        const performanceScore = Math.max(1, 100_000 - next.moves * 500 - elapsedSeconds);
        saveBestScore(
          "patrol-escape",
          performanceScore,
          `Level ${level.id} · ${next.moves} moves`,
        );
      } else {
        playGameSound("move");
      }
      setHistory((current) => [...current, state]);
      setState(next);
      setSelectedId(vehicleId);
      setHint(null);
    },
    [dailyLevelId, elapsedSeconds, isDailyMode, level.id, solved, state, todayKey],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (levelPickerOpen || !selectedVehicle || solved) return;
      const delta =
        selectedVehicle.orientation === "horizontal"
          ? event.key === "ArrowLeft"
            ? -1
            : event.key === "ArrowRight"
              ? 1
              : 0
          : event.key === "ArrowUp"
            ? -1
            : event.key === "ArrowDown"
              ? 1
              : 0;

      if (delta === 0) return;
      event.preventDefault();
      moveVehicle(selectedVehicle.id, delta);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [levelPickerOpen, moveVehicle, selectedVehicle, solved]);

  const legalDeltas = useMemo(
    () => (selectedVehicle ? getLegalDeltas(state, selectedVehicle.id) : []),
    [selectedVehicle, state],
  );

  const selectedRange = useMemo(
    () => (selectedVehicle ? getLegalRange(state, selectedVehicle.id) : { minDelta: 0, maxDelta: 0 }),
    [selectedVehicle, state],
  );

  const totalStats = useMemo(() => {
    let cleared = 0;
    let stars = 0;
    for (const candidate of patrolEscapeLevels) {
      const candidateBest = levelBests[String(candidate.id)];
      if (candidateBest !== undefined) {
        cleared += 1;
        stars += getPatrolEscapeStars(candidateBest, candidate.par);
      }
    }
    return { cleared, stars };
  }, [levelBests]);

  const exitLaneClear = useMemo(() => {
    const police = state.vehicles.find((v) => v.id === "police");
    if (!police) return false;
    const range = getLegalRange(state, "police");
    return police.col + range.maxDelta === 4;
  }, [state]);

  function handlePointerDown(
    event: React.PointerEvent<HTMLButtonElement>,
    vehicle: PatrolEscapeVehicle,
  ) {
    if (solved) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const boardWidth = boardRef.current?.getBoundingClientRect().width ?? 0;
    const cellSize = boardWidth > 0 ? boardWidth / 6 : 60;
    const { minDelta, maxDelta } = getLegalRange(state, vehicle.id);

    dragRef.current = {
      vehicleId: vehicle.id,
      orientation: vehicle.orientation,
      startX: event.clientX,
      startY: event.clientY,
      cellSize,
      minPx: minDelta * cellSize,
      maxPx: maxDelta * cellSize,
      lastClampedPx: 0,
      element: event.currentTarget,
    };
    setSelectedId(vehicle.id);
    setDraggingId(vehicle.id);
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLButtonElement>,
    vehicle: PatrolEscapeVehicle,
  ) {
    const drag = dragRef.current;
    if (!drag || drag.vehicleId !== vehicle.id) return;

    const rawPx =
      drag.orientation === "horizontal"
        ? event.clientX - drag.startX
        : event.clientY - drag.startY;

    let visualPx: number;
    let clampedPx: number;
    if (drag.minPx === 0 && drag.maxPx === 0) {
      // Subtle tactile resistance when trying to push a blocked car
      clampedPx = 0;
      visualPx = Math.max(-5, Math.min(5, rawPx * 0.14));
    } else {
      clampedPx = Math.max(drag.minPx, Math.min(drag.maxPx, rawPx));
      const overflow = rawPx - clampedPx;
      visualPx = clampedPx + Math.max(-4, Math.min(4, overflow * 0.12));
    }

    drag.lastClampedPx = clampedPx;
    drag.element.style.transform =
      drag.orientation === "horizontal"
        ? `translate3d(${visualPx}px, 0, 0)`
        : `translate3d(0, ${visualPx}px, 0)`;
  }

  function finishDrag(
    event: React.PointerEvent<HTMLButtonElement>,
    vehicle: PatrolEscapeVehicle,
    commit: boolean,
  ) {
    const drag = dragRef.current;
    dragRef.current = null;
    setDraggingId(null);

    if (!drag || drag.vehicleId !== vehicle.id) return;
    drag.element.style.transform = "";
    if (!commit || !boardRef.current) return;

    const boardWidth = boardRef.current.getBoundingClientRect().width;
    const cellSize = boardWidth > 0 ? boardWidth / 6 : drag.cellSize;
    const rawDistance =
      vehicle.orientation === "horizontal"
        ? event.clientX - drag.startX
        : event.clientY - drag.startY;
    const clampedDistance = Math.max(drag.minPx, Math.min(drag.maxPx, rawDistance));
    const requestedDelta = Math.round(clampedDistance / cellSize);
    if (requestedDelta === 0) return;

    const allowed = getLegalDeltas(state, vehicle.id);
    const sameDirection = allowed.filter(
      (delta) => Math.sign(delta) === Math.sign(requestedDelta),
    );
    const clamped = sameDirection.reduce(
      (closest, delta) =>
        Math.abs(delta) <= Math.abs(requestedDelta) && Math.abs(delta) > Math.abs(closest)
          ? delta
          : closest,
      0,
    );
    if (clamped !== 0) moveVehicle(vehicle.id, clamped);
  }

  function undoMove() {
    const previous = history.at(-1);
    if (!previous) return;
    playGameSound("move");
    setState(previous);
    setHistory((current) => current.slice(0, -1));
    setHint(null);
  }

  function showHint() {
    const nextHint = getGroupedPatrolEscapeHint(state);
    setHint(nextHint);
    if (nextHint) {
      playGameSound("start");
      setSelectedId(nextHint.vehicleId);
    }
  }

  async function copyShareResult() {
    const text = formatPatrolShareText({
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
      // Clipboard may be unavailable in restricted contexts; still give visual confirmation
    }
    setCopiedResult(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedResult(false), 2200);
  }

  function openDailyDispatch() {
    resetLevel(dailyLevelId - 1, { daily: true });
  }

  function openLevelPicker() {
    setLevelPage(Math.floor(levelIndex / 20));
    setLevelPickerOpen(true);
  }

  function chooseLevel(index: number) {
    resetLevel(index, { daily: index + 1 === dailyLevelId });
    setLevelPickerOpen(false);
  }

  const visibleLevels = patrolEscapeLevels.slice(levelPage * 20, levelPage * 20 + 20);
  const pageStartLevel = levelPage * 20 + 1;
  const pageChapter = getPatrolEscapeChapter(pageStartLevel);

  // Compute legal lane highlight rect for selected vehicle
  const laneHighlight = useMemo(() => {
    if (!selectedVehicle || solved) return null;
    if (selectedRange.minDelta === 0 && selectedRange.maxDelta === 0) return null;
    const isH = selectedVehicle.orientation === "horizontal";
    const startCol = isH ? selectedVehicle.col + selectedRange.minDelta : selectedVehicle.col;
    const startRow = isH ? selectedVehicle.row : selectedVehicle.row + selectedRange.minDelta;
    const span = selectedVehicle.length + selectedRange.maxDelta - selectedRange.minDelta;
    return {
      left: `${startCol * (100 / 6)}%`,
      top: `${startRow * (100 / 6)}%`,
      width: `${(isH ? span : 1) * (100 / 6)}%`,
      height: `${(isH ? 1 : span) * (100 / 6)}%`,
    };
  }, [selectedRange.maxDelta, selectedRange.minDelta, selectedVehicle, solved]);

  // Compute pixel-aligned destination ghost for active hint
  const hintGhost = useMemo(() => {
    if (!hint || solved) return null;
    const target = state.vehicles.find((v) => v.id === hint.vehicleId);
    if (!target) return null;
    const isH = target.orientation === "horizontal";
    const destRow = target.row + (isH ? 0 : hint.delta);
    const destCol = target.col + (isH ? hint.delta : 0);
    const arrow = isH ? (hint.delta > 0 ? "→" : "←") : hint.delta > 0 ? "↓" : "↑";
    return {
      vehicle: { ...target, row: destRow, col: destCol },
      arrow,
      steps: Math.abs(hint.delta),
      style: {
        left: `${destCol * (100 / 6)}%`,
        top: `${destRow * (100 / 6)}%`,
        width: `${(isH ? target.length : 1) * (100 / 6)}%`,
        height: `${(isH ? 1 : target.length) * (100 / 6)}%`,
      },
    };
  }, [hint, solved, state.vehicles]);

  return (
    <div
      data-game-capture-root="patrol-escape"
      className="rounded-[30px] border border-cyan-200/15 bg-[#07101c] p-4 text-white shadow-[0_26px_80px_rgba(2,8,23,0.55)] sm:p-6"
    >
      {/* Top Header & HUD */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.26em] text-cyan-200/75">
              Ch.{chapter.id} · {chapter.name}
            </p>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${difficultyPillClass(level.difficulty)}`}
            >
              {level.difficulty}
            </span>
            {isDailyMode ? (
              <span className="rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200">
                Daily Dispatch
              </span>
            ) : null}
          </div>
          <h2 className="mt-1.5 text-3xl font-black tracking-tight">Patrol Escape</h2>
          <p className="mt-1 text-sm text-slate-400">
            Level {level.id} of {patrolEscapeLevels.length} · {level.title} ·{" "}
            <span>Level difficulty: {level.difficulty}</span>
          </p>
        </div>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="min-w-[66px] rounded-2xl border border-white/10 bg-white/[0.045] px-2.5 py-2 sm:min-w-20 sm:px-3">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Moves
            </span>
            <strong className="text-base font-black text-white">{state.moves}</strong>
          </div>
          <div className="min-w-[66px] rounded-2xl border border-cyan-300/15 bg-cyan-400/[0.06] px-2.5 py-2 sm:min-w-20 sm:px-3">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-cyan-200/70">
              Par
            </span>
            <strong className="text-base font-black text-cyan-100">{level.par}</strong>
          </div>
          <div className="min-w-[66px] rounded-2xl border border-white/10 bg-white/[0.045] px-2.5 py-2 sm:min-w-20 sm:px-3">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Best
            </span>
            <strong className="text-base font-black text-emerald-200">{best ?? "—"}</strong>
          </div>
          <div className="min-w-[66px] rounded-2xl border border-white/10 bg-white/[0.045] px-2.5 py-2 sm:min-w-20 sm:px-3">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Time
            </span>
            <strong className="text-base font-black text-slate-100">
              {formatElapsedTime(elapsedSeconds)}
            </strong>
          </div>
        </div>
      </div>

      {/* Main Asphalt Intersection Board */}
      <div className="mt-5 rounded-[28px] border border-cyan-200/15 bg-gradient-to-b from-[#0f1b2d] via-[#0b1524] to-[#060d18] p-3 shadow-inner sm:p-5">
        <div
          ref={boardRef}
          className="patrol-asphalt relative mx-auto aspect-square w-full max-w-[620px] touch-none overflow-visible rounded-[24px] border-[5px] border-slate-700/95 shadow-[inset_0_0_40px_rgba(2,6,23,0.85),0_18px_40px_rgba(2,6,23,0.55)]"
        >
          {/* Parking bay grid & exit lane guide */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-6 grid-rows-6 overflow-hidden rounded-[19px]">
            {Array.from({ length: 36 }, (_, index) => {
              const row = Math.floor(index / 6);
              const isExitRow = row === 2;
              return (
                <span
                  key={index}
                  className={`relative border border-dashed ${
                    isExitRow
                      ? "border-cyan-300/15 bg-cyan-400/[0.045]"
                      : "border-white/[0.055]"
                  }`}
                >
                  {isExitRow && index % 6 === 5 ? (
                    <span
                      className="patrol-exit-chevron absolute inset-0 flex items-center justify-end pr-2 text-xs font-black tracking-tighter text-cyan-300/45"
                      aria-hidden="true"
                    >
                      »
                    </span>
                  ) : null}
                </span>
              );
            })}
          </div>

          {/* Recessed EXIT Gate on right edge row 2 */}
          <div
            className={`pointer-events-none absolute -right-[14px] top-[33.333%] z-10 flex h-[16.667%] w-[18px] flex-col items-center justify-between overflow-hidden rounded-r-xl border-y-2 border-r-2 transition-colors ${
              exitLaneClear || solved
                ? "border-cyan-300 bg-cyan-400/30 shadow-[0_0_26px_rgba(34,211,238,0.85)]"
                : "border-amber-300/70 bg-slate-900/90 shadow-[0_0_16px_rgba(34,211,238,0.35)]"
            }`}
            aria-hidden="true"
          >
            <span className="patrol-caution-stripes h-2 w-full" />
            <span className="patrol-exit-chevron text-[11px] font-black text-cyan-200">»</span>
            <span className="patrol-caution-stripes h-2 w-full" />
          </div>
          <span
            className="pointer-events-none absolute -right-[22px] top-[28.5%] rounded bg-slate-950/90 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-cyan-200 ring-1 ring-cyan-300/35 sm:-right-[26px] sm:text-[10px]"
            aria-hidden="true"
          >
            Exit
          </span>

          {/* Legal slide lane highlight */}
          {laneHighlight ? (
            <div
              data-patrol-lane-highlight="true"
              className="pointer-events-none absolute z-[5] rounded-[18px] border-2 border-dashed border-cyan-300/55 bg-cyan-400/12 shadow-[inset_0_0_20px_rgba(34,211,238,0.2)] transition-all duration-150"
              style={laneHighlight}
              aria-hidden="true"
            />
          ) : null}

          {/* Hint destination ghost aligned pixel-for-pixel with target vehicle */}
          {hintGhost ? (
            <div
              data-patrol-hint-ghost="true"
              className="pointer-events-none absolute z-[15] flex items-center justify-center p-[3px] sm:p-1"
              style={hintGhost.style}
              aria-hidden="true"
            >
              <div className="relative h-full w-full">
                <div className="h-full w-full opacity-40 brightness-125 saturate-150 drop-shadow-[0_0_12px_rgba(251,191,36,0.8)]">
                  <PatrolEscapeVehicleSvg
                    vehicle={hintGhost.vehicle}
                    idPrefix="hint-ghost"
                  />
                </div>
                <span className="absolute inset-[9%] rounded-[14px] border-2 border-dashed border-amber-300/95 bg-amber-300/12 shadow-[0_0_16px_rgba(251,191,36,0.45)]" />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-200/80 bg-slate-950/90 px-2 py-0.5 text-[10px] font-black tracking-wide text-amber-200 shadow-lg sm:text-xs">
                  {hintGhost.arrow} {hintGhost.steps}
                </span>
              </div>
            </div>
          ) : null}

          {/* Draggable top-down SVG vehicles */}
          {state.vehicles.map((vehicle) => {
            const selected = selectedId === vehicle.id;
            const hinted = hint?.vehicleId === vehicle.id;
            const isDragging = draggingId === vehicle.id;
            const isPoliceEscaping = solved && vehicle.color === "police";
            const width =
              vehicle.orientation === "horizontal" ? vehicle.length * (100 / 6) : 100 / 6;
            const height =
              vehicle.orientation === "vertical" ? vehicle.length * (100 / 6) : 100 / 6;
            const cursorClass =
              vehicle.orientation === "horizontal"
                ? isDragging
                  ? "cursor-grabbing"
                  : "cursor-ew-resize"
                : isDragging
                  ? "cursor-grabbing"
                  : "cursor-ns-resize";

            return (
              <button
                key={vehicle.id}
                type="button"
                aria-label={vehicle.label}
                aria-pressed={selected}
                onClick={() => setSelectedId(vehicle.id)}
                onPointerDown={(event) => handlePointerDown(event, vehicle)}
                onPointerMove={(event) => handlePointerMove(event, vehicle)}
                onPointerUp={(event) => finishDrag(event, vehicle, true)}
                onPointerCancel={(event) => finishDrag(event, vehicle, false)}
                className={`absolute flex select-none items-center justify-center rounded-[18px] p-[3px] sm:p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 ${cursorClass} ${
                  isDragging
                    ? "z-30 transition-none"
                    : "transition-[left,top,box-shadow,transform] duration-150 ease-out"
                } ${
                  selected && !hinted
                    ? "z-20 ring-2 ring-cyan-300/90 shadow-[0_0_24px_rgba(56,189,248,0.45)]"
                    : !hinted
                      ? "z-10 hover:brightness-110"
                      : "z-20"
                } ${hinted ? "ring-2 ring-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.65)]" : ""} ${
                  isPoliceEscaping ? "patrol-car-exit z-25" : ""
                }`}
                style={{
                  left: `${vehicle.col * (100 / 6)}%`,
                  top: `${vehicle.row * (100 / 6)}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                }}
              >
                <PatrolEscapeVehicleSvg
                  vehicle={vehicle}
                  sirenActive={vehicle.color === "police" && (selected || solved || exitLaneClear)}
                  idPrefix="board"
                />
              </button>
            );
          })}

          {/* Victory / Exit Cleared Overlay */}
          {solved ? (
            <div className="patrol-victory-in absolute inset-3 z-30 flex items-center justify-center rounded-[22px] border border-cyan-300/25 bg-slate-950/88 p-5 text-center backdrop-blur-md">
              <div className="max-w-xs">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-cyan-300">
                  Exit cleared!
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
                <p className="mt-2.5 text-2xl font-black text-white">{state.moves} moves</p>
                <p className="mt-1 text-sm text-slate-300">
                  Par {level.par} · {formatElapsedTime(elapsedSeconds)}
                </p>
                {currentStars === 3 ? (
                  <p className="mt-1.5 text-xs font-bold text-amber-200">
                    Perfect dispatch — matched optimal solver par!
                  </p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    Optimal route is {level.par} moves — replay to earn 3★.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => resetLevel((levelIndex + 1) % patrolEscapeLevels.length)}
                    className="rounded-full bg-cyan-300 px-6 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300"
                    aria-label="Next level"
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

        {/* Controls & Live Guidance Bar */}
        <div className="mx-auto mt-4 flex max-w-[620px] flex-wrap items-center justify-between gap-3">
          <p className="text-sm leading-6 text-slate-300">
            {hint && hintGhost
              ? `Hint: slide ${hintGhost.vehicle.label.toLowerCase()} ${
                  hintGhost.vehicle.orientation === "horizontal"
                    ? hint.delta < 0
                      ? "left"
                      : "right"
                    : hint.delta < 0
                      ? "up"
                      : "down"
                } ${hintGhost.steps} ${hintGhost.steps === 1 ? "space" : "spaces"}.`
              : exitLaneClear && !solved
                ? "Clear lane ahead! Slide the police cruiser straight into the EXIT bay."
                : selectedVehicle
                  ? `${selectedVehicle.label}: ${legalDeltas.length > 0 ? "drag smoothly along its lane or use arrow keys." : "blocked in both directions."}`
                  : "Drag any vehicle smoothly along its lane."}
          </p>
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

      {/* Mission Map & Daily Dispatch Footer Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-200/70">
              Mission map
            </p>
            <span className="text-xs font-bold text-slate-400">
              {totalStats.cleared}/{patrolEscapeLevels.length} cleared · {totalStats.stars}/360 ★
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            5 chapters · 120 solver-verified puzzles · {chapter.focus}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openDailyDispatch}
            aria-label="Play Daily Dispatch"
            className={`rounded-full border px-4 py-2.5 text-sm font-black transition ${
              dailyCompletedToday
                ? "border-emerald-300/40 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/25"
                : "border-amber-300/40 bg-amber-400/15 text-amber-100 hover:bg-amber-400/25"
            }`}
          >
            {dailyCompletedToday
              ? `Daily ✓ · Streak ${dailyProgress.streak}`
              : `Daily Dispatch · Lv.${dailyLevelId}`}
          </button>
          <button
            type="button"
            onClick={openLevelPicker}
            aria-label="Choose level"
            className="rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300"
          >
            Choose level · {level.id}/{patrolEscapeLevels.length}
          </button>
        </div>
      </div>

      {/* Star-Rated Mission Map Modal */}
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
            aria-label="Choose a Patrol Escape level"
            className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-cyan-200/20 bg-[#091321] p-4 shadow-[0_-24px_80px_rgba(2,8,23,0.7)] sm:rounded-[28px] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-200/65">
                  Mission map · {totalStats.cleared}/120 cleared · {totalStats.stars}/360 ★
                </p>
                <h3 className="mt-1.5 text-2xl font-black">Choose a level</h3>
                <p className="mt-1 text-sm text-slate-400">
                  Match optimal par for 3★. Daily Dispatch today is Level {dailyLevelId}.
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

            {/* Chapter overview strip */}
            <div className="mt-4 grid grid-cols-5 gap-1.5">
              {PATROL_ESCAPE_CHAPTERS.map((ch) => {
                const count = ch.endLevel - ch.startLevel + 1;
                let chCleared = 0;
                for (let id = ch.startLevel; id <= ch.endLevel; id += 1) {
                  if (levelBests[String(id)] !== undefined) chCleared += 1;
                }
                const targetPage = Math.floor((ch.startLevel - 1) / 20);
                const isActiveChapter = pageChapter.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setLevelPage(targetPage)}
                    className={`rounded-xl border px-2 py-1.5 text-left transition ${
                      isActiveChapter
                        ? "border-cyan-300/50 bg-cyan-400/12 text-white"
                        : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25"
                    }`}
                  >
                    <span className="block truncate text-[10px] font-black uppercase tracking-wider">
                      Ch.{ch.id} {ch.difficulty}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      {chCleared}/{count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 20-level page selector (preserves accessibility labels) */}
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {Array.from({ length: Math.ceil(patrolEscapeLevels.length / 20) }, (_, page) => {
                const start = page * 20 + 1;
                const end = start + 19;
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setLevelPage(page)}
                    aria-label={`Show levels ${start} to ${end}`}
                    className={`rounded-xl px-2 py-2 text-xs font-black sm:text-sm ${
                      page === levelPage
                        ? "bg-cyan-300 text-cyan-950"
                        : "border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {start}–{end}
                  </button>
                );
              })}
            </div>

            {/* Level cards with stars & par */}
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-5">
              {visibleLevels.map((candidate) => {
                const candidateIndex = candidate.id - 1;
                const candidateBest = levelBests[String(candidate.id)];
                const candidateStars =
                  candidateBest !== undefined
                    ? getPatrolEscapeStars(candidateBest, candidate.par)
                    : 0;
                const active = candidateIndex === levelIndex;
                const isDaily = candidate.id === dailyLevelId;
                return (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => chooseLevel(candidateIndex)}
                    aria-label={`Play level ${candidate.id}: ${candidate.title}`}
                    className={`relative min-h-[76px] rounded-2xl border px-2.5 py-2 text-left transition ${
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
                        className={`mt-0.5 block truncate text-[9px] font-bold uppercase tracking-wider ${
                          active ? "text-cyan-900/65" : "text-slate-500"
                        }`}
                      >
                        {candidate.difficulty}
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
