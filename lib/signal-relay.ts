export type SignalDirection = 0 | 1 | 2 | 3; // 0: North, 1: East, 2: South, 3: West
export type SignalColor = "cyan" | "amber";
export type MirrorOrientation = 0 | 1; // 0: "/" (N<->E, S<->W), 1: "\" (N<->W, S<->E)

export type SignalTile =
  | { type: "empty" }
  | { type: "wall" }
  | { type: "emitter"; dir: SignalDirection; color: SignalColor }
  | { type: "receiver"; color: SignalColor }
  | { type: "mirror"; orientation: MirrorOrientation; locked?: boolean }
  | { type: "splitter"; orientation: MirrorOrientation; locked?: boolean }
  | { type: "filter"; color: SignalColor };

export type SignalRelayDifficulty = "Easy" | "Medium" | "Hard" | "Expert";

export type SignalRelayLevel = {
  id: number;
  title: string;
  difficulty: SignalRelayDifficulty;
  size: 6 | 7;
  par: number;
  tiles: SignalTile[];
};

export type SignalRelayChapter = {
  id: number;
  name: string;
  difficulty: SignalRelayDifficulty;
  startLevel: number;
  endLevel: number;
  focus: string;
};

export const SIGNAL_RELAY_CHAPTERS: readonly SignalRelayChapter[] = [
  {
    id: 1,
    name: "First Light",
    difficulty: "Easy",
    startLevel: 1,
    endLevel: 15,
    focus: "Single-beam reflections, walls, and corner routing",
  },
  {
    id: 2,
    name: "Prism Split",
    difficulty: "Medium",
    startLevel: 16,
    endLevel: 30,
    focus: "Beam splitters powering multiple receivers at once",
  },
  {
    id: 3,
    name: "Locked Grid",
    difficulty: "Hard",
    startLevel: 31,
    endLevel: 45,
    focus: "7x7 circuits with fixed mirrors and chained splitters",
  },
  {
    id: 4,
    name: "Dual Spectrum",
    difficulty: "Expert",
    startLevel: 46,
    endLevel: 60,
    focus: "Crossing cyan and amber beams with optical color filters",
  },
];

export type BeamSegment = {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  dir: SignalDirection;
  color: SignalColor;
};

export type SignalTraceResult = {
  segments: BeamSegment[];
  energizedReceivers: Set<number>;
  totalReceivers: number;
  solved: boolean;
  hitCells: Set<number>;
};

export type SignalRelayState = {
  levelId: number;
  size: 6 | 7;
  moves: number;
  tiles: SignalTile[];
};

const DR: readonly number[] = [-1, 0, 1, 0];
const DC: readonly number[] = [0, 1, 0, -1];

/**
 * Reflects a travel direction off a diagonal mirror/splitter:
 * orientation 0 ("/"): N(0)->E(1), E(1)->N(0), S(2)->W(3), W(3)->S(2)
 * orientation 1 ("\"): N(0)->W(3), W(3)->N(0), S(2)->E(1), E(1)->S(2)
 */
export function reflectDirection(
  dir: SignalDirection,
  orientation: MirrorOrientation,
): SignalDirection {
  if (orientation === 0) {
    // "/"
    return (dir ^ 1) as SignalDirection;
  }
  // "\"
  return (3 - dir) as SignalDirection;
}

export function isTileRotatable(tile: SignalTile): boolean {
  return (tile.type === "mirror" || tile.type === "splitter") && !tile.locked;
}

export function createSignalRelayState(level: SignalRelayLevel): SignalRelayState {
  return {
    levelId: level.id,
    size: level.size,
    moves: 0,
    tiles: level.tiles.map((tile) => ({ ...tile })),
  };
}

export function rotateSignalTile(state: SignalRelayState, index: number): SignalRelayState {
  const tile = state.tiles[index];
  if (!tile || !isTileRotatable(tile)) return state;
  if (tile.type !== "mirror" && tile.type !== "splitter") return state;

  const nextTiles = state.tiles.slice();
  nextTiles[index] = {
    ...tile,
    orientation: tile.orientation === 0 ? 1 : 0,
  };

  return {
    ...state,
    moves: state.moves + 1,
    tiles: nextTiles,
  };
}

export function traceSignalBeams(size: number, tiles: readonly SignalTile[]): SignalTraceResult {
  const segments: BeamSegment[] = [];
  const energizedReceivers = new Set<number>();
  const hitCells = new Set<number>();
  let totalReceivers = 0;

  type Ray = { row: number; col: number; dir: SignalDirection; color: SignalColor };
  const queue: Ray[] = [];
  const visited = new Set<number>();

  const encodeRay = (r: number, c: number, dir: SignalDirection, color: SignalColor) =>
    ((r * size + c) * 4 + dir) * 2 + (color === "cyan" ? 0 : 1);

  for (let index = 0; index < tiles.length; index += 1) {
    const tile = tiles[index];
    if (tile.type === "receiver") {
      totalReceivers += 1;
    } else if (tile.type === "emitter") {
      const row = Math.floor(index / size);
      const col = index % size;
      hitCells.add(index);
      const key = encodeRay(row, col, tile.dir, tile.color);
      visited.add(key);
      queue.push({ row, col, dir: tile.dir, color: tile.color });
    }
  }

  for (let head = 0; head < queue.length; head += 1) {
    const ray = queue[head];
    const nextRow = ray.row + DR[ray.dir];
    const nextCol = ray.col + DC[ray.dir];

    if (nextRow < 0 || nextRow >= size || nextCol < 0 || nextCol >= size) {
      // Beam exits the board border smoothly (half-cell to edge)
      segments.push({
        fromRow: ray.row,
        fromCol: ray.col,
        toRow: ray.row + DR[ray.dir] * 0.5,
        toCol: ray.col + DC[ray.dir] * 0.5,
        dir: ray.dir,
        color: ray.color,
      });
      continue;
    }

    const nextIndex = nextRow * size + nextCol;
    const nextTile = tiles[nextIndex];

    if (nextTile.type === "wall") {
      // Beam stops at wall face (half-cell into wall edge)
      segments.push({
        fromRow: ray.row,
        fromCol: ray.col,
        toRow: ray.row + DR[ray.dir] * 0.55,
        toCol: ray.col + DC[ray.dir] * 0.55,
        dir: ray.dir,
        color: ray.color,
      });
      continue;
    }

    // Beam reaches center of next tile
    segments.push({
      fromRow: ray.row,
      fromCol: ray.col,
      toRow: nextRow,
      toCol: nextCol,
      dir: ray.dir,
      color: ray.color,
    });
    hitCells.add(nextIndex);

    const enqueue = (outDir: SignalDirection) => {
      const key = encodeRay(nextRow, nextCol, outDir, ray.color);
      if (visited.has(key)) return;
      visited.add(key);
      queue.push({ row: nextRow, col: nextCol, dir: outDir, color: ray.color });
    };

    switch (nextTile.type) {
      case "empty":
        enqueue(ray.dir);
        break;
      case "emitter":
        // Emitters absorb incoming rays to avoid clutter
        break;
      case "receiver":
        if (nextTile.color === ray.color) {
          energizedReceivers.add(nextIndex);
        }
        break;
      case "filter":
        if (nextTile.color === ray.color) {
          enqueue(ray.dir);
        }
        break;
      case "mirror": {
        const reflected = reflectDirection(ray.dir, nextTile.orientation);
        enqueue(reflected);
        break;
      }
      case "splitter": {
        const reflected = reflectDirection(ray.dir, nextTile.orientation);
        enqueue(ray.dir);
        enqueue(reflected);
        break;
      }
    }
  }

  return {
    segments,
    energizedReceivers,
    totalReceivers,
    solved: totalReceivers > 0 && energizedReceivers.size === totalReceivers,
    hitCells,
  };
}

/**
 * Exact minimum-click solver: finds the smallest set of rotatable tile indices
 * to flip from the current state to solve the circuit.
 * Since every rotatable tile is binary ("/" or "\"), flipping a tile twice cancels out,
 * so the exact minimum solution is simply a subset of rotatable indices searched in
 * increasing Hamming weight (1, 2, 3, ...).
 */
export function solveSignalRelay(state: SignalRelayState): number[] | null {
  if (traceSignalBeams(state.size, state.tiles).solved) return [];

  const rotatableIndices: number[] = [];
  for (let i = 0; i < state.tiles.length; i += 1) {
    if (isTileRotatable(state.tiles[i])) {
      rotatableIndices.push(i);
    }
  }

  const k = rotatableIndices.length;
  if (k === 0 || k > 18) return null;

  const workTiles = state.tiles.map((tile) => ({ ...tile }));

  const flipAt = (idx: number) => {
    const tile = workTiles[idx];
    if (tile.type === "mirror" || tile.type === "splitter") {
      tile.orientation = tile.orientation === 0 ? 1 : 0;
    }
  };

  const chosen: number[] = [];

  const search = (startPos: number, remaining: number): boolean => {
    if (remaining === 0) {
      return traceSignalBeams(state.size, workTiles).solved;
    }
    for (let pos = startPos; pos <= k - remaining; pos += 1) {
      const tileIdx = rotatableIndices[pos];
      flipAt(tileIdx);
      chosen.push(tileIdx);
      if (search(pos + 1, remaining - 1)) return true;
      chosen.pop();
      flipAt(tileIdx);
    }
    return false;
  };

  for (let targetFlips = 1; targetFlips <= k; targetFlips += 1) {
    if (search(0, targetFlips)) {
      return chosen.slice();
    }
  }

  return null;
}

export function getSignalRelayHint(state: SignalRelayState): number | null {
  const solution = solveSignalRelay(state);
  return solution && solution.length > 0 ? solution[0] : null;
}

export function getSignalRelayStars(moves: number, par: number) {
  if (moves <= par) return 3;
  if (moves <= par + 2) return 2;
  return 1;
}

export function getSignalRelayChapter(levelId: number): SignalRelayChapter {
  return (
    SIGNAL_RELAY_CHAPTERS.find(
      (chapter) => levelId >= chapter.startLevel && levelId <= chapter.endLevel,
    ) ?? SIGNAL_RELAY_CHAPTERS[0]
  );
}

export function getDailySignalLevelId(dateKey: string) {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const poolStart = 16;
  const poolSize = 45; // Levels 16..60 (Medium, Hard, Expert)
  return poolStart + ((hash >>> 0) % poolSize);
}

export function formatSignalElapsedTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function formatSignalShareText({
  level,
  moves,
  elapsedSeconds,
  stars,
  isDaily = false,
  dateKey,
}: {
  level: SignalRelayLevel;
  moves: number;
  elapsedSeconds: number;
  stars: number;
  isDaily?: boolean;
  dateKey?: string;
}) {
  const starBar = "★".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
  const header =
    isDaily && dateKey
      ? `Signal Relay · Daily Circuit (${dateKey}) · Level ${level.id} (${level.difficulty})`
      : `Signal Relay · Level ${level.id} (${level.difficulty})`;

  return [
    header,
    `${starBar} Powered in ${moves} clicks (Par ${level.par}) · ${formatSignalElapsedTime(elapsedSeconds)}`,
    `Try this circuit: https://playturboarcade.com/games/signal-relay?level=${level.id}`,
  ].join("\n");
}
