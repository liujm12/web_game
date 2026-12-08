export type RailDir = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West
export type RailColor = "cyan" | "amber" | "emerald" | "rose";
export type RailDifficulty = "Easy" | "Medium" | "Hard" | "Expert";

export type RailTile =
  | { type: "empty" }
  | { type: "straight"; axis: "h" | "v" }
  | { type: "curve"; a: RailDir; b: RailDir }
  | { type: "cross" }
  | {
      type: "switch";
      trunk: RailDir;
      branchA: RailDir;
      branchB: RailDir;
      state: 0 | 1;
    }
  | { type: "depot"; color: RailColor; dir: RailDir; delay?: number }
  | { type: "station"; color: RailColor; dir: RailDir };

export type RailSwitchLevel = {
  id: number;
  title: string;
  difficulty: RailDifficulty;
  size: 6 | 7;
  par: number;
  tiles: RailTile[];
};

export type RailSwitchChapter = {
  id: number;
  name: string;
  difficulty: RailDifficulty;
  startLevel: number;
  endLevel: number;
  focus: string;
};

export const RAIL_SWITCH_CHAPTERS: readonly RailSwitchChapter[] = [
  {
    id: 1,
    name: "Branch Lines",
    difficulty: "Easy",
    startLevel: 1,
    endLevel: 10,
    focus: "Single-train switch junctions and clearing dead-end spurs",
  },
  {
    id: 2,
    name: "Twin Express",
    difficulty: "Medium",
    startLevel: 11,
    endLevel: 20,
    focus: "Routing two colored trains simultaneously to matching platforms",
  },
  {
    id: 3,
    name: "Diamond Crossings",
    difficulty: "Hard",
    startLevel: 21,
    endLevel: 30,
    focus: "7x7 yards with intersecting crossings and three active lines",
  },
  {
    id: 4,
    name: "Grand Central",
    difficulty: "Expert",
    startLevel: 31,
    endLevel: 40,
    focus: "Dense four-line dispatch yards with overlapping switch networks",
  },
];

export type ActiveTrain = {
  id: string;
  color: RailColor;
  row: number;
  col: number;
  prevRow: number;
  prevCol: number;
  dir: RailDir; // direction the train is heading out of (row, col)
  delayRemaining: number;
  status: "waiting" | "moving" | "docked" | "crashed";
  reason?: string;
};

export type SimulationState = {
  tick: number;
  trains: ActiveTrain[];
  outcome: "running" | "won" | "lost";
  failureReason?: string;
};

export type PreviewPath = {
  color: RailColor;
  points: { row: number; col: number }[];
  reachesMatchingStation: boolean;
};

export const RAIL_DR: readonly number[] = [-1, 0, 1, 0];
export const RAIL_DC: readonly number[] = [0, 1, 0, -1];

export function oppositeDir(dir: RailDir): RailDir {
  return ((dir + 2) % 4) as RailDir;
}

/**
 * Given a tile and the direction a train was traveling when ENTERING this tile,
 * returns the outgoing direction (or null if the tile has no valid track entry).
 */
export function getOutgoingDir(tile: RailTile, travelDir: RailDir): RailDir | null {
  const entryEdge = oppositeDir(travelDir);

  switch (tile.type) {
    case "empty":
      return null;
    case "straight":
      if (tile.axis === "h" && (travelDir === 1 || travelDir === 3)) return travelDir;
      if (tile.axis === "v" && (travelDir === 0 || travelDir === 2)) return travelDir;
      return null;
    case "curve":
      if (entryEdge === tile.a) return tile.b;
      if (entryEdge === tile.b) return tile.a;
      return null;
    case "cross":
      return travelDir;
    case "switch": {
      const activeBranch = tile.state === 0 ? tile.branchA : tile.branchB;
      if (entryEdge === tile.trunk) return activeBranch;
      // Spring-frog trailing merge: entering from either branch merges cleanly out trunk
      if (entryEdge === tile.branchA || entryEdge === tile.branchB) return tile.trunk;
      return null;
    }
    case "depot":
      // Trains cannot re-enter depots
      return null;
    case "station":
      if (entryEdge === tile.dir) return travelDir;
      return null;
  }
}

export function toggleRailSwitch(tiles: readonly RailTile[], index: number): RailTile[] {
  const tile = tiles[index];
  if (!tile || tile.type !== "switch") return tiles as RailTile[];
  const next = tiles.slice();
  next[index] = {
    ...tile,
    state: tile.state === 0 ? 1 : 0,
  };
  return next;
}

export function createInitialTrains(size: number, tiles: readonly RailTile[]): ActiveTrain[] {
  const trains: ActiveTrain[] = [];
  for (let i = 0; i < tiles.length; i += 1) {
    const tile = tiles[i];
    if (tile.type === "depot") {
      const row = Math.floor(i / size);
      const col = i % size;
      const delay = tile.delay ?? 0;
      trains.push({
        id: `${tile.color}-${i}`,
        color: tile.color,
        row,
        col,
        prevRow: row,
        prevCol: col,
        dir: tile.dir,
        delayRemaining: delay,
        status: delay > 0 ? "waiting" : "moving",
      });
    }
  }
  return trains;
}

export function stepRailSimulation(
  size: number,
  tiles: readonly RailTile[],
  current: SimulationState,
): SimulationState {
  if (current.outcome !== "running") return current;

  const nextTrains: ActiveTrain[] = current.trains.map((t) => ({ ...t }));

  for (const train of nextTrains) {
    if (train.status === "docked" || train.status === "crashed") continue;

    if (train.delayRemaining > 0) {
      train.delayRemaining -= 1;
      if (train.delayRemaining === 0) train.status = "moving";
      continue;
    }

    const nextRow = train.row + RAIL_DR[train.dir];
    const nextCol = train.col + RAIL_DC[train.dir];

    if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) {
      train.status = "crashed";
      train.reason = `${train.color} train ran off the rail yard.`;
      continue;
    }

    const targetTile = tiles[nextRow * size + nextCol];

    if (targetTile.type === "station") {
      const entryEdge = oppositeDir(train.dir);
      if (entryEdge !== targetTile.dir) {
        train.status = "crashed";
        train.reason = `${train.color} train hit the back of a platform.`;
        continue;
      }
      train.prevRow = train.row;
      train.prevCol = train.col;
      train.row = nextRow;
      train.col = nextCol;
      if (targetTile.color === train.color) {
        train.status = "docked";
      } else {
        train.status = "crashed";
        train.reason = `${train.color} train entered the ${targetTile.color} station.`;
      }
      continue;
    }

    const outDir = getOutgoingDir(targetTile, train.dir);
    if (outDir === null) {
      train.status = "crashed";
      train.reason = `${train.color} train derailed on an unconnected track.`;
      continue;
    }

    train.prevRow = train.row;
    train.prevCol = train.col;
    train.row = nextRow;
    train.col = nextCol;
    train.dir = outDir;
  }

  // Check collisions between active moving trains (same cell or head-on edge swap)
  for (let i = 0; i < nextTrains.length; i += 1) {
    const a = nextTrains[i];
    if (a.status !== "moving") continue;
    for (let j = i + 1; j < nextTrains.length; j += 1) {
      const b = nextTrains[j];
      if (b.status !== "moving") continue;
      const sameCell = a.row === b.row && a.col === b.col;
      const swapped =
        a.row === b.prevRow &&
        a.col === b.prevCol &&
        b.row === a.prevRow &&
        b.col === a.prevCol;
      if (sameCell || swapped) {
        a.status = "crashed";
        b.status = "crashed";
        a.reason = `Collision between ${a.color} and ${b.color} trains!`;
        b.reason = a.reason;
      }
    }
  }

  const crashed = nextTrains.find((t) => t.status === "crashed");
  if (crashed) {
    return {
      tick: current.tick + 1,
      trains: nextTrains,
      outcome: "lost",
      failureReason: crashed.reason ?? "Train derailed.",
    };
  }

  const allDocked = nextTrains.length > 0 && nextTrains.every((t) => t.status === "docked");
  if (allDocked) {
    return {
      tick: current.tick + 1,
      trains: nextTrains,
      outcome: "won",
    };
  }

  if (current.tick >= 64) {
    return {
      tick: current.tick + 1,
      trains: nextTrains,
      outcome: "lost",
      failureReason: "A train got stuck in an endless loop.",
    };
  }

  return {
    tick: current.tick + 1,
    trains: nextTrains,
    outcome: "running",
  };
}

export function simulateRailDispatch(
  size: number,
  tiles: readonly RailTile[],
  maxTicks = 64,
): SimulationState {
  let state: SimulationState = {
    tick: 0,
    trains: createInitialTrains(size, tiles),
    outcome: "running",
  };

  while (state.outcome === "running" && state.tick < maxTicks) {
    state = stepRailSimulation(size, tiles, state);
  }
  return state;
}

export function computePreviewPaths(size: number, tiles: readonly RailTile[]): PreviewPath[] {
  const paths: PreviewPath[] = [];

  for (let i = 0; i < tiles.length; i += 1) {
    const tile = tiles[i];
    if (tile.type !== "depot") continue;

    let row = Math.floor(i / size);
    let col = i % size;
    let dir: RailDir = tile.dir;
    const points = [{ row, col }];
    const visited = new Set<string>([`${row}:${col}:${dir}`]);
    let reachesMatchingStation = false;

    for (let step = 0; step < 48; step += 1) {
      const nr = row + RAIL_DR[dir];
      const nc = col + RAIL_DC[dir];
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) break;

      const nextTile = tiles[nr * size + nc];
      if (nextTile.type === "station") {
        if (oppositeDir(dir) === nextTile.dir) {
          points.push({ row: nr, col: nc });
          reachesMatchingStation = nextTile.color === tile.color;
        }
        break;
      }

      const outDir = getOutgoingDir(nextTile, dir);
      if (outDir === null) break;

      points.push({ row: nr, col: nc });
      row = nr;
      col = nc;
      dir = outDir;

      const key = `${row}:${col}:${dir}`;
      if (visited.has(key)) break;
      visited.add(key);
    }

    paths.push({ color: tile.color, points, reachesMatchingStation });
  }

  return paths;
}

/**
 * Exact minimum-flip solver for static dispatch: finds the smallest subset of
 * switch indices to toggle from the current tiles so all trains dock safely.
 */
export function solveRailSwitch(size: number, tiles: readonly RailTile[]): number[] | null {
  if (simulateRailDispatch(size, tiles).outcome === "won") return [];

  const switchIndices: number[] = [];
  for (let i = 0; i < tiles.length; i += 1) {
    if (tiles[i].type === "switch") switchIndices.push(i);
  }

  const k = switchIndices.length;
  if (k === 0 || k > 14) return null;

  const work = tiles.map((t) => ({ ...t }));
  const flipAt = (idx: number) => {
    const t = work[idx];
    if (t.type === "switch") t.state = t.state === 0 ? 1 : 0;
  };

  const chosen: number[] = [];
  const dfs = (start: number, rem: number): boolean => {
    if (rem === 0) return simulateRailDispatch(size, work).outcome === "won";
    for (let pos = start; pos <= k - rem; pos += 1) {
      const idx = switchIndices[pos];
      flipAt(idx);
      chosen.push(idx);
      if (dfs(pos + 1, rem - 1)) return true;
      chosen.pop();
      flipAt(idx);
    }
    return false;
  };

  for (let flips = 1; flips <= k; flips += 1) {
    if (dfs(0, flips)) return chosen.slice();
  }
  return null;
}

export function getRailSwitchHint(size: number, tiles: readonly RailTile[]): number | null {
  const solution = solveRailSwitch(size, tiles);
  return solution && solution.length > 0 ? solution[0] : null;
}

export function getRailSwitchStars(flips: number, par: number) {
  if (flips <= par) return 3;
  if (flips <= par + 2) return 2;
  return 1;
}

export function getRailSwitchChapter(levelId: number): RailSwitchChapter {
  return (
    RAIL_SWITCH_CHAPTERS.find(
      (ch) => levelId >= ch.startLevel && levelId <= ch.endLevel,
    ) ?? RAIL_SWITCH_CHAPTERS[0]
  );
}

export function getDailyRailLevelId(dateKey: string) {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const poolStart = 11;
  const poolSize = 30; // Levels 11..40 (Medium, Hard, Expert)
  return poolStart + ((hash >>> 0) % poolSize);
}

export function formatRailElapsedTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function formatRailShareText({
  level,
  flips,
  elapsedSeconds,
  stars,
  isDaily = false,
  dateKey,
}: {
  level: RailSwitchLevel;
  flips: number;
  elapsedSeconds: number;
  stars: number;
  isDaily?: boolean;
  dateKey?: string;
}) {
  const starBar = "★".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
  const header =
    isDaily && dateKey
      ? `Rail Switch · Daily Yard (${dateKey}) · Level ${level.id} (${level.difficulty})`
      : `Rail Switch · Level ${level.id} (${level.difficulty})`;

  return [
    header,
    `${starBar} Dispatched in ${flips} switch ${flips === 1 ? "flip" : "flips"} (Par ${level.par}) · ${formatRailElapsedTime(elapsedSeconds)}`,
    `Try this yard: https://playturboarcade.com/games/rail-switch?level=${level.id}`,
  ].join("\n");
}
