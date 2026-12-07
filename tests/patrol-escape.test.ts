import { describe, expect, it } from "vitest";

import { patrolEscapeLevels } from "@/data/patrol-escape-levels";
import {
  applyVehicleMove,
  createPatrolEscapeState,
  formatPatrolShareText,
  getDailyPatrolLevelId,
  getGroupedPatrolEscapeHint,
  getLegalDeltas,
  getLegalRange,
  getPatrolEscapeChapter,
  getPatrolEscapeHint,
  isPatrolEscapeSolved,
  solveConcisePatrolEscape,
  solvePatrolEscape,
} from "@/lib/patrol-escape";

describe("Patrol Escape engine", () => {
  it("keeps every vehicle inside the board without overlapping another vehicle", () => {
    for (const level of patrolEscapeLevels) {
      const occupiedCells = new Set<string>();

      for (const vehicle of level.vehicles) {
        for (let offset = 0; offset < vehicle.length; offset += 1) {
          const row = vehicle.row + (vehicle.orientation === "vertical" ? offset : 0);
          const col = vehicle.col + (vehicle.orientation === "horizontal" ? offset : 0);
          const cell = `${row}:${col}`;

          expect(row, `${level.title}: ${vehicle.id} leaves the board`).toBeGreaterThanOrEqual(0);
          expect(row, `${level.title}: ${vehicle.id} leaves the board`).toBeLessThan(6);
          expect(col, `${level.title}: ${vehicle.id} leaves the board`).toBeGreaterThanOrEqual(0);
          expect(col, `${level.title}: ${vehicle.id} leaves the board`).toBeLessThan(6);
          expect(occupiedCells.has(cell), `${level.title}: vehicles overlap at ${cell}`).toBe(false);
          occupiedCells.add(cell);
        }
      }
    }
  });

  it("only moves vehicles along their orientation without crossing blockers", () => {
    const state = createPatrolEscapeState(patrolEscapeLevels[0]);

    expect(getLegalDeltas(state, "police")).toEqual([]);
    expect(getLegalDeltas(state, "gate-van")).toContain(-1);
    expect(getLegalDeltas(state, "gate-van")).not.toContain(4);
  });

  it("applies legal movement immutably and counts each grid step", () => {
    const state = createPatrolEscapeState(patrolEscapeLevels[0]);
    const moved = applyVehicleMove(state, "gate-van", -1);

    expect(moved).not.toBe(state);
    expect(moved.vehicles.find((vehicle) => vehicle.id === "gate-van")?.row).toBe(0);
    expect(moved.moves).toBe(1);
    expect(state.vehicles.find((vehicle) => vehicle.id === "gate-van")?.row).toBe(1);
  });

  it("recognizes the police car at the right-side exit", () => {
    let state = createPatrolEscapeState(patrolEscapeLevels[0]);
    state = applyVehicleMove(state, "gate-van", -1);
    state = applyVehicleMove(state, "police", 4);

    expect(isPatrolEscapeSolved(state)).toBe(true);
    expect(state.moves).toBe(5);
  });

  it("ships one hundred twenty distinct levels with verified solutions and useful hints", () => {
    expect(patrolEscapeLevels).toHaveLength(120);
    expect(new Set(patrolEscapeLevels.map((level) => level.vehicles.map((vehicle) => `${vehicle.id}:${vehicle.row}:${vehicle.col}`).join("|"))).size).toBe(120);

    for (const level of patrolEscapeLevels) {
      const state = createPatrolEscapeState(level);
      const solution = solvePatrolEscape(state);

      expect(solution.length, level.title).toBeGreaterThan(0);
      expect(solution.length, level.title).toBeLessThanOrEqual(100);
      if (level.id === 1 || level.id % 10 === 0) {
        expect(getPatrolEscapeHint(state), level.title).toEqual(solution[0]);
      }
    }
  }, 30_000);

  it("uses progressive difficulty bands across the level map", () => {
    expect(patrolEscapeLevels[0].difficulty).toBe("Easy");
    expect(patrolEscapeLevels[19].difficulty).toBe("Easy");
    expect(patrolEscapeLevels[20].difficulty).toBe("Medium");
    expect(patrolEscapeLevels[44].difficulty).toBe("Medium");
    expect(patrolEscapeLevels[45].difficulty).toBe("Hard");
    expect(patrolEscapeLevels[74].difficulty).toBe("Hard");
    expect(patrolEscapeLevels[75].difficulty).toBe("Expert");
    expect(patrolEscapeLevels[99].difficulty).toBe("Expert");
    expect(patrolEscapeLevels[100].difficulty).toBe("Master");
    expect(patrolEscapeLevels[119].difficulty).toBe("Master");
    expect(new Set(patrolEscapeLevels.map((level) => level.title)).size).toBe(120);
  });

  it("uses the solver's shortest route as each level par", () => {
    const shortestRoutes = patrolEscapeLevels.map((level) =>
      solvePatrolEscape(createPatrolEscapeState(level)).length,
    );

    expect(patrolEscapeLevels.map((level) => level.par)).toEqual(shortestRoutes);
    shortestRoutes.forEach((length, index) => {
      const id = index + 1;
      const range = id <= 20
        ? [4, 7]
        : id <= 45
          ? [7, 11]
          : id <= 75
            ? [11, 15]
            : id <= 100
              ? [15, 19]
              : [20, 60];
      expect(length, `Level ${id}`).toBeGreaterThanOrEqual(range[0]);
      expect(length, `Level ${id}`).toBeLessThanOrEqual(range[1]);
    });
  }, 20_000);

  it("packs every Master level with at least eight blocking vehicles across four fleet topologies", () => {
    const masterTopologies = new Set<string>();
    for (const level of patrolEscapeLevels.slice(100)) {
      expect(level.vehicles.length - 1, level.title).toBeGreaterThanOrEqual(8);
      masterTopologies.add(
        level.vehicles.map((vehicle) => `${vehicle.id}:${vehicle.length}:${vehicle.orientation}`).join("|"),
      );
    }
    expect(masterTopologies.size).toBeGreaterThanOrEqual(4);
  });

  it("provides chapter metadata, legal drag ranges, deterministic daily dispatch, and share formatting", () => {
    expect(getPatrolEscapeChapter(1).name).toBe("First Shift");
    expect(getPatrolEscapeChapter(101).name).toBe("Master Lock");

    const state = createPatrolEscapeState(patrolEscapeLevels[0]);
    expect(getLegalRange(state, "police")).toEqual({ minDelta: 0, maxDelta: 0 });
    expect(getLegalRange(state, "gate-van")).toEqual({ minDelta: -1, maxDelta: 3 });

    // Grouped hint combines consecutive same-vehicle moves into one natural multi-cell slide
    const afterGate = applyVehicleMove(state, "gate-van", -1);
    expect(getGroupedPatrolEscapeHint(afterGate)).toEqual({ vehicleId: "police", delta: 4 });

    const dailyA = getDailyPatrolLevelId("2026-12-07");
    const dailyB = getDailyPatrolLevelId("2026-12-07");
    expect(dailyA).toBe(dailyB);
    expect(dailyA).toBeGreaterThanOrEqual(46);
    expect(dailyA).toBeLessThanOrEqual(120);

    const shareText = formatPatrolShareText({
      level: patrolEscapeLevels[100],
      moves: 27,
      elapsedSeconds: 102,
      stars: 3,
    });
    expect(shareText).toContain("Patrol Escape · Level 101 (Master)");
    expect(shareText).toContain("★★★ Cleared in 27 moves (Par 27) · 1m 42s");
    expect(shareText).toContain("https://playturboarcade.com/games/patrol-escape?level=101");
  });

  it("produces minimum-drag optimal-par hint sequences across all 120 levels", () => {
    for (const level of patrolEscapeLevels) {
      const start = createPatrolEscapeState(level);
      const concise = solveConcisePatrolEscape(start);
      expect(concise.length, level.title).toBeGreaterThan(0);

      let cursor = start;
      for (const move of concise) {
        const next = applyVehicleMove(cursor, move.vehicleId, move.delta);
        expect(next, `${level.title}: illegal move ${move.vehicleId} ${move.delta}`).not.toBe(cursor);
        cursor = next;
      }

      expect(isPatrolEscapeSolved(cursor), level.title).toBe(true);
      expect(cursor.moves, `${level.title}: must match optimal par`).toBe(level.par);
      expect(concise.length, `${level.title}: drags cannot exceed grid steps`).toBeLessThanOrEqual(level.par);
    }
  });
});
