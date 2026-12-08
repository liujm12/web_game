export const ORBIT_GRID_SIZE = 6;
export const ORBIT_CELL_COUNT = ORBIT_GRID_SIZE * ORBIT_GRID_SIZE;
export const ORBIT_INITIAL_MOVES = 20;
export const ORBIT_MAX_MOVES = 25;

export type OrbitMode = "arcade" | "daily";

export type OrbitCell = {
  id: number;
  value: number;
};

export type OrbitTierInfo = {
  multiplier: 2 | 4 | 8;
  moveRefund: 0 | 1 | 2;
  novaShockwave: boolean;
  label: string;
};

export type OrbitResolveResult = {
  state: OrbitChainState;
  evolvedValue: number;
  pointsEarned: number;
  chainLength: number;
  tier: OrbitTierInfo;
  clearedIndices: number[];
  shockwaveIndices: number[];
  shuffledAfterMove: boolean;
};

export type OrbitChainState = {
  mode: OrbitMode;
  seed: number;
  rngState: number;
  nextOrbId: number;
  board: OrbitCell[];
  score: number;
  movesLeft: number;
  combo: number;
  bestCombo: number;
  peakOrb: number;
  longestChain: number;
  chainsMade: number;
  shuffles: number;
  status: "playing" | "over";
};

export function hashStringToSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

export function getDailyOrbitSeed(dateKey: string): number {
  return hashStringToSeed(`turboarcade-orbit-chain-${dateKey}`);
}

export function nextSeededRandom(rngState: number): { value: number; nextState: number } {
  const nextState = (rngState + 0x6d2b79f5) >>> 0;
  let t = Math.imul(nextState ^ (nextState >>> 15), 1 | nextState);
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextState };
}

export function getSpawnPool(peakOrb: number): readonly { value: number; weight: number }[] {
  if (peakOrb >= 512) {
    return [
      { value: 2, weight: 28 },
      { value: 4, weight: 32 },
      { value: 8, weight: 26 },
      { value: 16, weight: 14 },
    ];
  }
  if (peakOrb >= 128) {
    return [
      { value: 1, weight: 16 },
      { value: 2, weight: 32 },
      { value: 4, weight: 32 },
      { value: 8, weight: 20 },
    ];
  }
  if (peakOrb >= 32) {
    return [
      { value: 1, weight: 28 },
      { value: 2, weight: 34 },
      { value: 4, weight: 26 },
      { value: 8, weight: 12 },
    ];
  }
  return [
    { value: 1, weight: 40 },
    { value: 2, weight: 36 },
    { value: 4, weight: 24 },
  ];
}

function drawOrbValue(rngState: number, peakOrb: number): { value: number; nextState: number } {
  const pool = getSpawnPool(peakOrb);
  const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
  const { value: roll, nextState } = nextSeededRandom(rngState);
  let cursor = roll * totalWeight;
  for (const item of pool) {
    cursor -= item.weight;
    if (cursor <= 0) {
      return { value: item.value, nextState };
    }
  }
  return { value: pool[pool.length - 1].value, nextState };
}

export function indexToRowCol(index: number): { row: number; col: number } {
  return {
    row: Math.floor(index / ORBIT_GRID_SIZE),
    col: index % ORBIT_GRID_SIZE,
  };
}

export function rowColToIndex(row: number, col: number): number {
  return row * ORBIT_GRID_SIZE + col;
}

export function areOrbitCellsAdjacent(indexA: number, indexB: number): boolean {
  if (indexA === indexB) return false;
  if (indexA < 0 || indexA >= ORBIT_CELL_COUNT || indexB < 0 || indexB >= ORBIT_CELL_COUNT) {
    return false;
  }
  const a = indexToRowCol(indexA);
  const b = indexToRowCol(indexB);
  return Math.abs(a.row - b.row) <= 1 && Math.abs(a.col - b.col) <= 1;
}

export function getChainTierInfo(chainLength: number): OrbitTierInfo {
  if (chainLength >= 6) {
    return {
      multiplier: 8,
      moveRefund: 2,
      novaShockwave: true,
      label: "NOVA ×8",
    };
  }
  if (chainLength >= 4) {
    return {
      multiplier: 4,
      moveRefund: 1,
      novaShockwave: false,
      label: "SURGE ×4",
    };
  }
  return {
    multiplier: 2,
    moveRefund: 0,
    novaShockwave: false,
    label: "LINK ×2",
  };
}

export function isValidOrbitChain(board: readonly OrbitCell[], path: readonly number[]): boolean {
  if (path.length < 2) return false;
  const first = board[path[0]];
  if (!first) return false;
  const seen = new Set<number>([path[0]]);

  for (let i = 1; i < path.length; i += 1) {
    const idx = path[i];
    if (seen.has(idx)) return false;
    const cell = board[idx];
    if (!cell || cell.value !== first.value) return false;
    if (!areOrbitCellsAdjacent(path[i - 1], idx)) return false;
    seen.add(idx);
  }
  return true;
}

export function getAdjacentIndices(index: number): number[] {
  const { row, col } = indexToRowCol(index);
  const neighbors: number[] = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < ORBIT_GRID_SIZE && nc >= 0 && nc < ORBIT_GRID_SIZE) {
        neighbors.push(rowColToIndex(nr, nc));
      }
    }
  }
  return neighbors;
}

export function hasAnyValidOrbitLink(board: readonly OrbitCell[]): boolean {
  for (let i = 0; i < board.length; i += 1) {
    const value = board[i].value;
    const neighbors = getAdjacentIndices(i);
    for (const n of neighbors) {
      if (n > i && board[n].value === value) {
        return true;
      }
    }
  }
  return false;
}

export function shuffleBoardToPlayable(
  board: readonly OrbitCell[],
  rngState: number,
): { board: OrbitCell[]; nextState: number } {
  let state = rngState;
  const working = board.map((cell) => ({ ...cell }));

  for (let attempt = 0; attempt < 12; attempt += 1) {
    for (let i = working.length - 1; i > 0; i -= 1) {
      const r = nextSeededRandom(state);
      state = r.nextState;
      const j = Math.floor(r.value * (i + 1));
      const tmp = working[i];
      working[i] = working[j];
      working[j] = tmp;
    }
    if (hasAnyValidOrbitLink(working)) {
      return { board: working, nextState: state };
    }
  }

  // Guaranteed fallback: make cell 1 match cell 0 if all 36 values were somehow distinct
  working[1] = { ...working[1], value: working[0].value };
  return { board: working, nextState: state };
}

export function createOrbitChainState(options?: {
  mode?: OrbitMode;
  seed?: number;
  dateKey?: string;
}): OrbitChainState {
  const mode: OrbitMode = options?.mode ?? "arcade";
  const seed =
    options?.seed ??
    (mode === "daily" && options?.dateKey
      ? getDailyOrbitSeed(options.dateKey)
      : ((Date.now() ^ 0x9e3779b9) >>> 0) || 1337);

  let rngState = seed;
  let nextOrbId = 1;
  let board: OrbitCell[] = [];

  for (let i = 0; i < ORBIT_CELL_COUNT; i += 1) {
    const drawn = drawOrbValue(rngState, 4);
    rngState = drawn.nextState;
    board.push({ id: nextOrbId, value: drawn.value });
    nextOrbId += 1;
  }

  if (!hasAnyValidOrbitLink(board)) {
    const shuffled = shuffleBoardToPlayable(board, rngState);
    board = shuffled.board;
    rngState = shuffled.nextState;
  }

  const peakOrb = board.reduce((max, c) => Math.max(max, c.value), 1);

  return {
    mode,
    seed,
    rngState,
    nextOrbId,
    board,
    score: 0,
    movesLeft: ORBIT_INITIAL_MOVES,
    combo: 1,
    bestCombo: 1,
    peakOrb,
    longestChain: 0,
    chainsMade: 0,
    shuffles: 0,
    status: "playing",
  };
}

export function previewOrbitChain(
  state: OrbitChainState,
  path: readonly number[],
): {
  valid: boolean;
  baseValue: number;
  evolvedValue: number;
  pointsPreview: number;
  tier: OrbitTierInfo;
  nextCombo: number;
} | null {
  if (!isValidOrbitChain(state.board, path)) return null;
  const baseValue = state.board[path[0]].value;
  const tier = getChainTierInfo(path.length);
  const evolvedValue = baseValue * tier.multiplier;
  const nextCombo = path.length >= 4 ? Math.min(5, state.combo + 1) : 1;
  const effectiveMultiplier = path.length >= 4 ? nextCombo : 1;
  const basePoints = baseValue * path.length * tier.multiplier * 5;
  const pointsPreview = basePoints * effectiveMultiplier;

  return {
    valid: true,
    baseValue,
    evolvedValue,
    pointsPreview,
    tier,
    nextCombo,
  };
}

export function resolveOrbitChain(
  state: OrbitChainState,
  path: readonly number[],
): OrbitResolveResult | null {
  if (state.status !== "playing" || state.movesLeft <= 0) return null;
  const preview = previewOrbitChain(state, path);
  if (!preview) return null;

  const terminalIndex = path[path.length - 1];
  const clearedSet = new Set<number>(path.slice(0, -1));
  const shockwaveIndices: number[] = [];

  // Nova 6+ chain triggers shockwave clearing lower-or-equal value adjacent orbs
  let shockwaveBonus = 0;
  if (preview.tier.novaShockwave) {
    for (const neighbor of getAdjacentIndices(terminalIndex)) {
      if (clearedSet.has(neighbor) || neighbor === terminalIndex) continue;
      const neighborCell = state.board[neighbor];
      if (neighborCell && neighborCell.value <= preview.evolvedValue / 2) {
        clearedSet.add(neighbor);
        shockwaveIndices.push(neighbor);
        shockwaveBonus += neighborCell.value * 10;
      }
    }
  }

  let nextOrbId = state.nextOrbId;
  let rngState = state.rngState;
  const nextPeakOrb = Math.max(state.peakOrb, preview.evolvedValue);

  // Build nullable grid, upgrade terminal cell, then apply column gravity
  const grid: (OrbitCell | null)[] = state.board.map((cell, idx) => {
    if (idx === terminalIndex) {
      const evolvedCell = { id: nextOrbId, value: preview.evolvedValue };
      nextOrbId += 1;
      return evolvedCell;
    }
    if (clearedSet.has(idx)) {
      return null;
    }
    return cell;
  });

  // Gravity collapse column by column + top refill
  for (let col = 0; col < ORBIT_GRID_SIZE; col += 1) {
    const survivors: OrbitCell[] = [];
    for (let row = ORBIT_GRID_SIZE - 1; row >= 0; row -= 1) {
      const cell = grid[rowColToIndex(row, col)];
      if (cell !== null) survivors.push(cell);
    }

    let writeRow = ORBIT_GRID_SIZE - 1;
    for (const cell of survivors) {
      grid[rowColToIndex(writeRow, col)] = cell;
      writeRow -= 1;
    }

    while (writeRow >= 0) {
      const drawn = drawOrbValue(rngState, nextPeakOrb);
      rngState = drawn.nextState;
      grid[rowColToIndex(writeRow, col)] = { id: nextOrbId, value: drawn.value };
      nextOrbId += 1;
      writeRow -= 1;
    }
  }

  let nextBoard = grid as OrbitCell[];
  const nextMoves = Math.min(
    ORBIT_MAX_MOVES,
    Math.max(0, state.movesLeft - 1 + preview.tier.moveRefund),
  );
  const nextStatus: "playing" | "over" = nextMoves <= 0 ? "over" : "playing";

  let shuffledAfterMove = false;
  let nextShuffles = state.shuffles;
  if (nextStatus === "playing" && !hasAnyValidOrbitLink(nextBoard)) {
    const shuffled = shuffleBoardToPlayable(nextBoard, rngState);
    nextBoard = shuffled.board;
    rngState = shuffled.nextState;
    shuffledAfterMove = true;
    nextShuffles += 1;
  }

  const pointsEarned = preview.pointsPreview + shockwaveBonus;
  const nextState: OrbitChainState = {
    ...state,
    rngState,
    nextOrbId,
    board: nextBoard,
    score: state.score + pointsEarned,
    movesLeft: nextMoves,
    combo: preview.nextCombo,
    bestCombo: Math.max(state.bestCombo, preview.nextCombo),
    peakOrb: nextPeakOrb,
    longestChain: Math.max(state.longestChain, path.length),
    chainsMade: state.chainsMade + 1,
    shuffles: nextShuffles,
    status: nextStatus,
  };

  return {
    state: nextState,
    evolvedValue: preview.evolvedValue,
    pointsEarned,
    chainLength: path.length,
    tier: preview.tier,
    clearedIndices: Array.from(clearedSet),
    shockwaveIndices,
    shuffledAfterMove,
  };
}

/**
 * Finds a high-value recommended chain on the current board (prefers 6+ Nova chains,
 * then 4+ Surge chains, then highest-value pair). Bounded DFS keeps it instant (<1ms).
 */
export function getBestOrbitChainHint(board: readonly OrbitCell[]): number[] | null {
  let bestPath: number[] | null = null;
  let bestScore = -1;
  const maxDepth = 8;

  const scorePath = (path: number[], value: number) => {
    const tier = getChainTierInfo(path.length);
    const tierBonus = path.length >= 6 ? 100000 : path.length >= 4 ? 10000 : 0;
    return tierBonus + path.length * 100 + value * tier.multiplier;
  };

  let nodesVisited = 0;
  const maxNodes = 4000;
  const visited = new Uint8Array(ORBIT_CELL_COUNT);

  const dfs = (path: number[], value: number) => {
    if (nodesVisited >= maxNodes) return;
    nodesVisited += 1;

    if (path.length >= 2) {
      const s = scorePath(path, value);
      if (s > bestScore) {
        bestScore = s;
        bestPath = path.slice();
      }
    }
    if (path.length >= maxDepth) return;

    const last = path[path.length - 1];
    for (const neighbor of getAdjacentIndices(last)) {
      if (visited[neighbor] === 1) continue;
      if (board[neighbor].value !== value) continue;
      visited[neighbor] = 1;
      path.push(neighbor);
      dfs(path, value);
      path.pop();
      visited[neighbor] = 0;
    }
  };

  for (let i = 0; i < board.length; i += 1) {
    visited[i] = 1;
    dfs([i], board[i].value);
    visited[i] = 0;
    if (bestPath !== null && (bestPath as number[]).length >= 6) break;
  }

  return bestPath;
}

export function formatOrbitShareText({
  state,
  dateKey,
}: {
  state: OrbitChainState;
  dateKey?: string;
}): string {
  const modeLabel =
    state.mode === "daily" && dateKey ? `Daily Orbit (${dateKey})` : "Arcade Run";
  return [
    `Orbit Chain · ${modeLabel}`,
    `Score ${state.score.toLocaleString()} · Peak Orb ${state.peakOrb} · Longest Chain ${state.longestChain} · Best Combo ${state.bestCombo}x`,
    `Play on TurboArcade: https://playturboarcade.com/games/orbit-chain`,
  ].join("\n");
}
