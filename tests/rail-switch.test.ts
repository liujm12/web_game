import { describe, expect, it } from "vitest";

import { railSwitchLevels } from "@/data/rail-switch-levels";
import {
  computePreviewPaths,
  formatRailElapsedTime,
  formatRailShareText,
  getDailyRailLevelId,
  getRailSwitchChapter,
  getRailSwitchHint,
  getRailSwitchStars,
  RAIL_SWITCH_CHAPTERS,
  simulateRailDispatch,
  solveRailSwitch,
  toggleRailSwitch,
} from "@/lib/rail-switch";

describe("Rail Switch engine and 40-level library", () => {
  it("exposes 40 distinct solver-verified levels across four chapters with monotonic par", () => {
    expect(railSwitchLevels).toHaveLength(40);
    expect(RAIL_SWITCH_CHAPTERS).toHaveLength(4);

    const seenTitles = new Set<string>();
    const seenBoards = new Set<string>();
    let previousPar = 0;

    for (let i = 0; i < railSwitchLevels.length; i += 1) {
      const level = railSwitchLevels[i];
      expect(level.id).toBe(i + 1);
      expect(level.tiles).toHaveLength(level.size * level.size);
      expect(seenTitles.has(level.title), `duplicate title ${level.title}`).toBe(false);
      seenTitles.add(level.title);

      const sig = JSON.stringify(level.tiles);
      expect(seenBoards.has(sig), `duplicate board on level ${level.id}`).toBe(false);
      seenBoards.add(sig);

      // Zero-dip monotonic difficulty curve
      expect(level.par, `level ${level.id} par dip`).toBeGreaterThanOrEqual(previousPar);
      previousPar = level.par;

      // Starting layout must not already be solved
      const initialRun = simulateRailDispatch(level.size, level.tiles);
      expect(initialRun.outcome, `level ${level.id} should not start won`).not.toBe("won");

      // Exact minimum-flip solver must match stored par and run cleanly to victory
      const solution = solveRailSwitch(level.size, level.tiles);
      expect(solution, `level ${level.id} must be solvable`).not.toBeNull();
      expect(solution!.length, `level ${level.id} exact par mismatch`).toBe(level.par);

      let solvedTiles = level.tiles;
      for (const switchIdx of solution!) {
        solvedTiles = toggleRailSwitch(solvedTiles, switchIdx);
      }
      const finalRun = simulateRailDispatch(level.size, solvedTiles);
      expect(finalRun.outcome, `level ${level.id} solved run`).toBe("won");
      expect(finalRun.trains.every((t) => t.status === "docked")).toBe(true);
    }
  });

  it("scales grid sizes, train counts, and diamond crossings across chapters", () => {
    const ch1 = railSwitchLevels.slice(0, 10);
    const ch2 = railSwitchLevels.slice(10, 20);
    const ch3 = railSwitchLevels.slice(20, 30);
    const ch4 = railSwitchLevels.slice(30, 40);

    for (const lvl of ch1) {
      expect(lvl.size).toBe(6);
      expect(lvl.difficulty).toBe("Easy");
      expect(lvl.tiles.filter((t) => t.type === "depot")).toHaveLength(1);
    }

    for (const lvl of ch2) {
      expect(lvl.size).toBe(6);
      expect(lvl.difficulty).toBe("Medium");
      expect(lvl.tiles.filter((t) => t.type === "depot")).toHaveLength(2);
    }

    for (const lvl of ch3) {
      expect(lvl.size).toBe(7);
      expect(lvl.difficulty).toBe("Hard");
      expect(lvl.tiles.filter((t) => t.type === "depot")).toHaveLength(3);
      expect(lvl.tiles.some((t) => t.type === "cross")).toBe(true);
    }

    for (const lvl of ch4) {
      expect(lvl.size).toBe(7);
      expect(lvl.difficulty).toBe("Expert");
      expect(lvl.tiles.filter((t) => t.type === "depot").length).toBeGreaterThanOrEqual(3);
      expect(lvl.tiles.some((t) => t.type === "cross")).toBe(true);
    }
  });

  it("computes accurate route previews and hints on Level 1", () => {
    const level1 = railSwitchLevels[0];
    const beforePreview = computePreviewPaths(level1.size, level1.tiles);
    expect(beforePreview).toHaveLength(1);
    expect(beforePreview[0].reachesMatchingStation).toBe(false);

    const hintIdx = getRailSwitchHint(level1.size, level1.tiles);
    expect(hintIdx).toBe(14); // row 3, col 3 (0-indexed: 2*6 + 2 = 14)

    const afterTiles = toggleRailSwitch(level1.tiles, hintIdx!);
    const afterPreview = computePreviewPaths(level1.size, afterTiles);
    expect(afterPreview[0].reachesMatchingStation).toBe(true);
    expect(getRailSwitchHint(level1.size, afterTiles)).toBeNull();
  });

  it("handles deterministic Daily Yard selection, star ratings, and share formatting", () => {
    const idA = getDailyRailLevelId("2026-12-07");
    const idB = getDailyRailLevelId("2026-12-07");
    expect(idA).toBe(idB);
    expect(idA).toBeGreaterThanOrEqual(11);
    expect(idA).toBeLessThanOrEqual(40);

    expect(getRailSwitchStars(3, 3)).toBe(3);
    expect(getRailSwitchStars(5, 3)).toBe(2);
    expect(getRailSwitchStars(6, 3)).toBe(1);
    expect(getRailSwitchChapter(25).name).toBe("Diamond Crossings");
    expect(formatRailElapsedTime(75)).toBe("1m 15s");

    const share = formatRailShareText({
      level: railSwitchLevels[0],
      flips: 1,
      elapsedSeconds: 12,
      stars: 3,
      isDaily: true,
      dateKey: "2026-12-07",
    });
    expect(share).toContain("Rail Switch · Daily Yard (2026-12-07) · Level 1 (Easy)");
    expect(share).toContain("Dispatched in 1 switch flip (Par 1)");
    expect(share).toContain("★★★");
    expect(share).toContain("https://playturboarcade.com/games/rail-switch?level=1");
  });
});
