import { describe, expect, it } from "vitest";

import { signalRelayLevels } from "@/data/signal-relay-levels";
import {
  createSignalRelayState,
  formatSignalShareText,
  getDailySignalLevelId,
  getSignalRelayChapter,
  getSignalRelayHint,
  getSignalRelayStars,
  reflectDirection,
  rotateSignalTile,
  solveSignalRelay,
  traceSignalBeams,
  type SignalTile,
} from "@/lib/signal-relay";

describe("Signal Relay optical engine", () => {
  it("reflects orthogonal rays accurately off / and \\ mirrors", () => {
    // "/" (orientation 0): N<->E, S<->W
    expect(reflectDirection(0, 0)).toBe(1);
    expect(reflectDirection(1, 0)).toBe(0);
    expect(reflectDirection(2, 0)).toBe(3);
    expect(reflectDirection(3, 0)).toBe(2);

    // "\" (orientation 1): N<->W, S<->E
    expect(reflectDirection(0, 1)).toBe(3);
    expect(reflectDirection(3, 1)).toBe(0);
    expect(reflectDirection(2, 1)).toBe(1);
    expect(reflectDirection(1, 1)).toBe(2);
  });

  it("terminates cyclic laser loops safely without infinite recursion", () => {
    // 4 mirrors arranged in a closed square fed by a splitter inside the loop
    const tiles: SignalTile[] = Array.from({ length: 16 }, () => ({ type: "empty" }));
    tiles[0] = { type: "emitter", dir: 1, color: "cyan" };
    tiles[1] = { type: "splitter", orientation: 1 }; // passes E + reflects S
    tiles[2] = { type: "mirror", orientation: 1 }; // E -> S
    tiles[6] = { type: "mirror", orientation: 0 }; // S -> W
    tiles[5] = { type: "mirror", orientation: 1 }; // W -> N back into splitter

    const result = traceSignalBeams(4, tiles);
    expect(result.segments.length).toBeGreaterThan(0);
    expect(result.solved).toBe(false);
  });

  it("enforces color-selective optical filters and receiver color matching", () => {
    const tiles: SignalTile[] = [
      { type: "emitter", dir: 1, color: "cyan" },
      { type: "filter", color: "amber" }, // blocks cyan
      { type: "receiver", color: "cyan" },
      { type: "emitter", dir: 1, color: "amber" },
      { type: "filter", color: "amber" }, // passes amber
      { type: "receiver", color: "amber" },
      { type: "empty" },
      { type: "empty" },
      { type: "empty" },
    ];

    const result = traceSignalBeams(3, tiles);
    expect(result.energizedReceivers.has(2)).toBe(false);
    expect(result.energizedReceivers.has(5)).toBe(true);
    expect(result.solved).toBe(false);
  });

  it("ships 60 distinct, unsolved, solver-verified circuits with exact par counts", () => {
    expect(signalRelayLevels).toHaveLength(60);
    expect(new Set(signalRelayLevels.map((l) => l.title)).size).toBe(60);

    const signatures = new Set<string>();
    for (const level of signalRelayLevels) {
      expect(level.tiles).toHaveLength(level.size * level.size);
      const sig = `${level.size}:${level.tiles.map((t) => JSON.stringify(t)).join("|")}`;
      expect(signatures.has(sig), `Duplicate board on level ${level.id}`).toBe(false);
      signatures.add(sig);

      const start = createSignalRelayState(level);
      expect(traceSignalBeams(start.size, start.tiles).solved, `L${level.id} starts solved`).toBe(
        false,
      );

      const solution = solveSignalRelay(start);
      expect(solution, `L${level.id} has no solution`).not.toBeNull();
      expect(solution?.length, `L${level.id} par mismatch`).toBe(level.par);

      let cursor = start;
      for (const idx of solution ?? []) {
        cursor = rotateSignalTile(cursor, idx);
      }
      expect(traceSignalBeams(cursor.size, cursor.tiles).solved, `L${level.id} did not solve`).toBe(
        true,
      );

      if (level.id === 1 || level.id % 10 === 0) {
        expect(getSignalRelayHint(start)).toBe(solution?.[0] ?? null);
      }
    }
  });

  it("uses four escalating chapters with smooth zero-dip difficulty bands", () => {
    for (const level of signalRelayLevels) {
      if (level.id <= 15) {
        expect(level.difficulty).toBe("Easy");
        expect(level.size).toBe(6);
        expect(level.par).toBeGreaterThanOrEqual(2);
        expect(level.par).toBeLessThanOrEqual(4);
      } else if (level.id <= 30) {
        expect(level.difficulty).toBe("Medium");
        expect(level.size).toBe(6);
        expect(level.par).toBeGreaterThanOrEqual(4);
        expect(level.par).toBeLessThanOrEqual(6);
        expect(level.tiles.some((t) => t.type === "splitter")).toBe(true);
      } else if (level.id <= 45) {
        expect(level.difficulty).toBe("Hard");
        expect(level.size).toBe(7);
        expect(level.par).toBeGreaterThanOrEqual(6);
        expect(level.par).toBeLessThanOrEqual(8);
        expect(level.tiles.some((t) => t.type === "mirror" && t.locked)).toBe(true);
      } else {
        expect(level.difficulty).toBe("Expert");
        expect(level.size).toBe(7);
        expect(level.par).toBeGreaterThanOrEqual(8);
        expect(level.par).toBeLessThanOrEqual(10);
        expect(level.tiles.some((t) => t.type === "filter")).toBe(true);
        expect(level.tiles.some((t) => t.type === "emitter" && t.color === "amber")).toBe(true);
      }
    }
  });

  it("provides chapter metadata, star ratings, deterministic Daily Circuit, and share text", () => {
    expect(getSignalRelayChapter(1).name).toBe("First Light");
    expect(getSignalRelayChapter(46).name).toBe("Dual Spectrum");
    expect(getSignalRelayStars(4, 4)).toBe(3);
    expect(getSignalRelayStars(6, 4)).toBe(2);
    expect(getSignalRelayStars(7, 4)).toBe(1);

    const dailyA = getDailySignalLevelId("2026-12-07");
    const dailyB = getDailySignalLevelId("2026-12-07");
    expect(dailyA).toBe(dailyB);
    expect(dailyA).toBeGreaterThanOrEqual(16);
    expect(dailyA).toBeLessThanOrEqual(60);

    const share = formatSignalShareText({
      level: signalRelayLevels[45],
      moves: 8,
      elapsedSeconds: 75,
      stars: 3,
      isDaily: true,
      dateKey: "2026-12-07",
    });
    expect(share).toContain("Signal Relay · Daily Circuit (2026-12-07) · Level 46 (Expert)");
    expect(share).toContain("★★★ Powered in 8 clicks (Par 8) · 1m 15s");
    expect(share).toContain("https://playturboarcade.com/games/signal-relay?level=46");
  });
});
