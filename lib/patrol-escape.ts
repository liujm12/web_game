export const PATROL_ESCAPE_BOARD_SIZE = 6;
export const PATROL_ESCAPE_TARGET_ID = "police";

export type PatrolEscapeOrientation = "horizontal" | "vertical";

export type PatrolEscapeVehicle = {
  id: string;
  label: string;
  row: number;
  col: number;
  length: 2 | 3;
  orientation: PatrolEscapeOrientation;
  color: "police" | "blue" | "amber" | "green" | "rose" | "violet" | "slate";
};

export type PatrolEscapeLevel = {
  id: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard" | "Expert" | "Master";
  par: number;
  vehicles: PatrolEscapeVehicle[];
};

export type PatrolEscapeState = {
  levelId: number;
  moves: number;
  vehicles: PatrolEscapeVehicle[];
};

export type PatrolEscapeMove = {
  vehicleId: string;
  delta: number;
};

export function createPatrolEscapeState(level: PatrolEscapeLevel): PatrolEscapeState {
  return {
    levelId: level.id,
    moves: 0,
    vehicles: level.vehicles.map((vehicle) => ({ ...vehicle })),
  };
}

function cellsForVehicle(vehicle: PatrolEscapeVehicle) {
  return Array.from({ length: vehicle.length }, (_, index) => ({
    row: vehicle.row + (vehicle.orientation === "vertical" ? index : 0),
    col: vehicle.col + (vehicle.orientation === "horizontal" ? index : 0),
  }));
}

function occupiedCells(state: PatrolEscapeState, ignoredVehicleId: string) {
  const occupied = new Set<string>();

  for (const vehicle of state.vehicles) {
    if (vehicle.id === ignoredVehicleId) continue;
    for (const cell of cellsForVehicle(vehicle)) {
      occupied.add(`${cell.row}:${cell.col}`);
    }
  }

  return occupied;
}

export function getLegalDeltas(state: PatrolEscapeState, vehicleId: string) {
  const vehicle = state.vehicles.find((candidate) => candidate.id === vehicleId);
  if (!vehicle) return [];

  const occupied = occupiedCells(state, vehicleId);
  const deltas: number[] = [];

  for (const direction of [-1, 1]) {
    for (let distance = 1; distance < PATROL_ESCAPE_BOARD_SIZE; distance += 1) {
      const delta = direction * distance;
      const nextRow = vehicle.row + (vehicle.orientation === "vertical" ? delta : 0);
      const nextCol = vehicle.col + (vehicle.orientation === "horizontal" ? delta : 0);
      const lastRow = nextRow + (vehicle.orientation === "vertical" ? vehicle.length - 1 : 0);
      const lastCol = nextCol + (vehicle.orientation === "horizontal" ? vehicle.length - 1 : 0);

      if (
        nextRow < 0 ||
        nextCol < 0 ||
        lastRow >= PATROL_ESCAPE_BOARD_SIZE ||
        lastCol >= PATROL_ESCAPE_BOARD_SIZE
      ) {
        break;
      }

      const blocked = Array.from({ length: vehicle.length }, (_, index) => {
        const row = nextRow + (vehicle.orientation === "vertical" ? index : 0);
        const col = nextCol + (vehicle.orientation === "horizontal" ? index : 0);
        return occupied.has(`${row}:${col}`);
      }).some(Boolean);

      if (blocked) break;
      deltas.push(delta);
    }
  }

  return deltas;
}

export function applyVehicleMove(
  state: PatrolEscapeState,
  vehicleId: string,
  delta: number,
): PatrolEscapeState {
  if (!Number.isInteger(delta) || delta === 0) return state;
  if (!getLegalDeltas(state, vehicleId).includes(delta)) return state;

  return {
    ...state,
    moves: state.moves + Math.abs(delta),
    vehicles: state.vehicles.map((vehicle) =>
      vehicle.id === vehicleId
        ? {
            ...vehicle,
            row: vehicle.row + (vehicle.orientation === "vertical" ? delta : 0),
            col: vehicle.col + (vehicle.orientation === "horizontal" ? delta : 0),
          }
        : vehicle,
    ),
  };
}

export function isPatrolEscapeSolved(state: PatrolEscapeState) {
  const police = state.vehicles.find((vehicle) => vehicle.id === PATROL_ESCAPE_TARGET_ID);
  return Boolean(
    police &&
      police.orientation === "horizontal" &&
      police.row === 2 &&
      police.col + police.length === PATROL_ESCAPE_BOARD_SIZE,
  );
}

export function solvePatrolEscape(
  initialState: PatrolEscapeState,
  maximumStates = 75_000,
): PatrolEscapeMove[] {
  if (isPatrolEscapeSolved(initialState)) return [];

  const vehicles = initialState.vehicles;
  const count = vehicles.length;
  const policeIndex = vehicles.findIndex((vehicle) => vehicle.id === PATROL_ESCAPE_TARGET_ID);
  if (policeIndex === -1) return [];

  const isVertical = new Uint8Array(count);
  const lengths = new Uint8Array(count);
  const fixedAxis = new Int8Array(count);
  const startCoords = new Int8Array(count);

  for (let i = 0; i < count; i += 1) {
    const v = vehicles[i];
    const vert = v.orientation === "vertical" ? 1 : 0;
    isVertical[i] = vert;
    lengths[i] = v.length;
    fixedAxis[i] = vert ? v.col : v.row;
    startCoords[i] = vert ? v.row : v.col;
  }

  const encodeCoords = (coords: Int8Array) => {
    let key = "";
    for (let i = 0; i < count; i += 1) {
      key += String.fromCharCode(48 + coords[i]);
    }
    return key;
  };

  const queueCoords: Int8Array[] = [startCoords];
  const parentIndex: number[] = [-1];
  const moveVehicleIndex: number[] = [-1];
  const moveDelta: number[] = [0];
  const visited = new Set<string>([encodeCoords(startCoords)]);
  const occupied = new Uint8Array(PATROL_ESCAPE_BOARD_SIZE * PATROL_ESCAPE_BOARD_SIZE);

  for (let cursor = 0; cursor < queueCoords.length && visited.size <= maximumStates; cursor += 1) {
    const coords = queueCoords[cursor];
    occupied.fill(0);

    for (let i = 0; i < count; i += 1) {
      const coord = coords[i];
      const fixed = fixedAxis[i];
      const len = lengths[i];
      if (isVertical[i]) {
        for (let offset = 0; offset < len; offset += 1) {
          occupied[(coord + offset) * PATROL_ESCAPE_BOARD_SIZE + fixed] = 1;
        }
      } else {
        const rowBase = fixed * PATROL_ESCAPE_BOARD_SIZE;
        for (let offset = 0; offset < len; offset += 1) {
          occupied[rowBase + coord + offset] = 1;
        }
      }
    }

    for (let i = 0; i < count; i += 1) {
      const coord = coords[i];
      const fixed = fixedAxis[i];
      const len = lengths[i];
      const vert = isVertical[i];

      for (const delta of [-1, 1] as const) {
        const nextCoord = coord + delta;
        if (nextCoord < 0 || nextCoord + len > PATROL_ESCAPE_BOARD_SIZE) continue;

        const leadingCoord = delta === -1 ? nextCoord : nextCoord + len - 1;
        const cellIndex = vert
          ? leadingCoord * PATROL_ESCAPE_BOARD_SIZE + fixed
          : fixed * PATROL_ESCAPE_BOARD_SIZE + leadingCoord;
        if (occupied[cellIndex]) continue;

        const nextCoords = coords.slice();
        nextCoords[i] = nextCoord;

        if (i === policeIndex && !vert && fixed === 2 && nextCoord + len === PATROL_ESCAPE_BOARD_SIZE) {
          const path: PatrolEscapeMove[] = [{ vehicleId: vehicles[i].id, delta }];
          let trace = cursor;
          while (trace > 0) {
            path.push({
              vehicleId: vehicles[moveVehicleIndex[trace]].id,
              delta: moveDelta[trace],
            });
            trace = parentIndex[trace];
          }
          path.reverse();
          return path;
        }

        const key = encodeCoords(nextCoords);
        if (visited.has(key)) continue;

        visited.add(key);
        queueCoords.push(nextCoords);
        parentIndex.push(cursor);
        moveVehicleIndex.push(i);
        moveDelta.push(delta);
      }
    }
  }

  return [];
}

export function getPatrolEscapeHint(state: PatrolEscapeState) {
  return solvePatrolEscape(state)[0] ?? null;
}

/**
 * Finds an optimal-par solution that also minimizes the number of separate vehicle drags
 * (lexicographic minimum of [totalGridSteps, dragCount]), so hints never chop a clean
 * multi-cell slide into unnecessary back-and-forth micro-steps.
 */
export function solveConcisePatrolEscape(
  initialState: PatrolEscapeState,
  maximumStates = 75_000,
): PatrolEscapeMove[] {
  if (isPatrolEscapeSolved(initialState)) return [];

  const vehicles = initialState.vehicles;
  const count = vehicles.length;
  const policeIndex = vehicles.findIndex((vehicle) => vehicle.id === PATROL_ESCAPE_TARGET_ID);
  if (policeIndex === -1) return [];

  const isVertical = new Uint8Array(count);
  const lengths = new Uint8Array(count);
  const fixedAxis = new Int8Array(count);
  const startCoords = new Int8Array(count);

  for (let i = 0; i < count; i += 1) {
    const v = vehicles[i];
    const vert = v.orientation === "vertical" ? 1 : 0;
    isVertical[i] = vert;
    lengths[i] = v.length;
    fixedAxis[i] = vert ? v.col : v.row;
    startCoords[i] = vert ? v.row : v.col;
  }

  const encodeCoords = (coords: Int8Array) => {
    let key = "";
    for (let i = 0; i < count; i += 1) {
      key += String.fromCharCode(48 + coords[i]);
    }
    return key;
  };

  const DRAG_STRIDE = 256;
  const nodesCoords: Int8Array[] = [startCoords];
  const nodesParent: number[] = [-1];
  const nodesVehicle: number[] = [-1];
  const nodesDelta: number[] = [0];
  const nodesCost: number[] = [0];
  const nodesKey: string[] = [encodeCoords(startCoords)];

  const bestCost = new Map<string, number>([[nodesKey[0], 0]]);
  const buckets: number[][] = [[0]];
  const occupied = new Uint8Array(PATROL_ESCAPE_BOARD_SIZE * PATROL_ESCAPE_BOARD_SIZE);

  let bestGoalCost = Number.POSITIVE_INFINITY;
  let bestGoalSteps = Number.POSITIVE_INFINITY;
  let bestGoalParent = -1;
  let bestGoalVehicle = -1;
  let bestGoalDelta = 0;

  for (let stepBucket = 0; stepBucket < buckets.length; stepBucket += 1) {
    if (stepBucket >= bestGoalSteps) break;
    const queue = buckets[stepBucket];
    if (!queue) continue;

    for (let q = 0; q < queue.length; q += 1) {
      const nodeIdx = queue[q];
      const currentCost = nodesCost[nodeIdx];
      if (currentCost !== bestCost.get(nodesKey[nodeIdx])) continue;

      const currentDrags = currentCost % DRAG_STRIDE;
      const coords = nodesCoords[nodeIdx];
      occupied.fill(0);

      for (let i = 0; i < count; i += 1) {
        const coord = coords[i];
        const fixed = fixedAxis[i];
        const len = lengths[i];
        if (isVertical[i]) {
          for (let offset = 0; offset < len; offset += 1) {
            occupied[(coord + offset) * PATROL_ESCAPE_BOARD_SIZE + fixed] = 1;
          }
        } else {
          const rowBase = fixed * PATROL_ESCAPE_BOARD_SIZE;
          for (let offset = 0; offset < len; offset += 1) {
            occupied[rowBase + coord + offset] = 1;
          }
        }
      }

      for (let i = 0; i < count; i += 1) {
        const coord = coords[i];
        const fixed = fixedAxis[i];
        const len = lengths[i];
        const vert = isVertical[i];

        for (const dir of [-1, 1] as const) {
          for (let dist = 1; dist < PATROL_ESCAPE_BOARD_SIZE; dist += 1) {
            const delta = dir * dist;
            const nextCoord = coord + delta;
            if (nextCoord < 0 || nextCoord + len > PATROL_ESCAPE_BOARD_SIZE) break;

            const leadingCoord = dir === -1 ? nextCoord : nextCoord + len - 1;
            const cellIndex = vert
              ? leadingCoord * PATROL_ESCAPE_BOARD_SIZE + fixed
              : fixed * PATROL_ESCAPE_BOARD_SIZE + leadingCoord;
            if (occupied[cellIndex]) break;

            const nextSteps = stepBucket + dist;
            if (nextSteps > bestGoalSteps) break;

            const nextCost = nextSteps * DRAG_STRIDE + (currentDrags + 1);

            if (
              i === policeIndex &&
              !vert &&
              fixed === 2 &&
              nextCoord + len === PATROL_ESCAPE_BOARD_SIZE
            ) {
              if (nextCost < bestGoalCost) {
                bestGoalCost = nextCost;
                bestGoalSteps = nextSteps;
                bestGoalParent = nodeIdx;
                bestGoalVehicle = i;
                bestGoalDelta = delta;
              }
              break;
            }

            if (nextSteps >= bestGoalSteps) continue;

            const nextCoords = coords.slice();
            nextCoords[i] = nextCoord;
            const key = encodeCoords(nextCoords);
            const prevBest = bestCost.get(key);
            if (prevBest !== undefined && prevBest <= nextCost) continue;
            if (prevBest === undefined && bestCost.size >= maximumStates) continue;

            bestCost.set(key, nextCost);
            const nextNodeIdx = nodesCoords.length;
            nodesCoords.push(nextCoords);
            nodesParent.push(nodeIdx);
            nodesVehicle.push(i);
            nodesDelta.push(delta);
            nodesCost.push(nextCost);
            nodesKey.push(key);

            if (!buckets[nextSteps]) buckets[nextSteps] = [];
            buckets[nextSteps].push(nextNodeIdx);
          }
        }
      }
    }
  }

  if (bestGoalParent === -1) return [];

  const path: PatrolEscapeMove[] = [{ vehicleId: vehicles[bestGoalVehicle].id, delta: bestGoalDelta }];
  let trace = bestGoalParent;
  while (trace > 0) {
    path.push({
      vehicleId: vehicles[nodesVehicle[trace]].id,
      delta: nodesDelta[trace],
    });
    trace = nodesParent[trace];
  }
  path.reverse();
  return path;
}

export function getGroupedPatrolEscapeHint(
  state: PatrolEscapeState,
  conciseMaximumStates = 75_000,
  bfsMaximumStates = 75_000,
): PatrolEscapeMove | null {
  const concise = solveConcisePatrolEscape(state, conciseMaximumStates);
  if (concise.length > 0) return concise[0];

  const solution = solvePatrolEscape(state, bfsMaximumStates);
  const first = solution[0];
  if (!first) return null;

  let totalDelta = first.delta;
  for (let index = 1; index < solution.length; index += 1) {
    const step = solution[index];
    if (
      step.vehicleId !== first.vehicleId ||
      Math.sign(step.delta) !== Math.sign(first.delta)
    ) {
      break;
    }
    totalDelta += step.delta;
  }

  return { vehicleId: first.vehicleId, delta: totalDelta };
}

export function getPatrolEscapeStars(moves: number, par: number) {
  if (moves <= par) return 3;
  if (moves <= par + 3) return 2;
  return 1;
}

export type PatrolEscapeChapter = {
  id: number;
  name: string;
  difficulty: PatrolEscapeLevel["difficulty"];
  startLevel: number;
  endLevel: number;
  focus: string;
};

export const PATROL_ESCAPE_CHAPTERS: readonly PatrolEscapeChapter[] = [
  {
    id: 1,
    name: "First Shift",
    difficulty: "Easy",
    startLevel: 1,
    endLevel: 20,
    focus: "Single blockers, long trucks, and lane clearance",
  },
  {
    id: 2,
    name: "Cross Streets",
    difficulty: "Medium",
    startLevel: 21,
    endLevel: 45,
    focus: "Two-step chains and backing up to open staging gaps",
  },
  {
    id: 3,
    name: "Midtown Jam",
    difficulty: "Hard",
    startLevel: 46,
    endLevel: 75,
    focus: "Dual-truck locks and tight parking pockets",
  },
  {
    id: 4,
    name: "Rush Hour",
    difficulty: "Expert",
    startLevel: 76,
    endLevel: 100,
    focus: "Reverse-first openings and deep multi-car dependencies",
  },
  {
    id: 5,
    name: "Master Lock",
    difficulty: "Master",
    startLevel: 101,
    endLevel: 120,
    focus: "20+ move dense gridlocks across four fleet layouts",
  },
];

export function getPatrolEscapeChapter(levelId: number): PatrolEscapeChapter {
  return (
    PATROL_ESCAPE_CHAPTERS.find(
      (chapter) => levelId >= chapter.startLevel && levelId <= chapter.endLevel,
    ) ?? PATROL_ESCAPE_CHAPTERS[0]
  );
}

export function getLegalRange(state: PatrolEscapeState, vehicleId: string) {
  const deltas = getLegalDeltas(state, vehicleId);
  let minDelta = 0;
  let maxDelta = 0;
  for (const delta of deltas) {
    if (delta < minDelta) minDelta = delta;
    if (delta > maxDelta) maxDelta = delta;
  }
  return { minDelta, maxDelta };
}

export function getDailyPatrolLevelId(dateKey: string) {
  let hash = 2166136261;
  for (let index = 0; index < dateKey.length; index += 1) {
    hash ^= dateKey.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const poolStart = 46;
  const poolSize = 75; // Levels 46..120 (Hard, Expert, Master)
  return poolStart + ((hash >>> 0) % poolSize);
}

export function formatElapsedTime(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${String(secs).padStart(2, "0")}s`;
}

export function formatPatrolShareText({
  level,
  moves,
  elapsedSeconds,
  stars,
  isDaily = false,
  dateKey,
}: {
  level: PatrolEscapeLevel;
  moves: number;
  elapsedSeconds: number;
  stars: number;
  isDaily?: boolean;
  dateKey?: string;
}) {
  const starBar = "★".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
  const header =
    isDaily && dateKey
      ? `Patrol Escape · Daily Dispatch (${dateKey}) · Level ${level.id} (${level.difficulty})`
      : `Patrol Escape · Level ${level.id} (${level.difficulty})`;

  return [
    header,
    `${starBar} Cleared in ${moves} moves (Par ${level.par}) · ${formatElapsedTime(elapsedSeconds)}`,
    `Can you match par? https://playturboarcade.com/games/patrol-escape?level=${level.id}`,
  ].join("\n");
}
