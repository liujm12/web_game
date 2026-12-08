import { describe, expect, it } from "vitest";

import {
  areOrbitCellsAdjacent,
  createOrbitChainState,
  formatOrbitShareText,
  getBestOrbitChainHint,
  getChainTierInfo,
  getDailyOrbitSeed,
  hasAnyValidOrbitLink,
  isValidOrbitChain,
  ORBIT_CELL_COUNT,
  ORBIT_INITIAL_MOVES,
  resolveOrbitChain,
  shuffleBoardToPlayable,
  type OrbitCell,
} from "@/lib/orbit-chain";

describe("Orbit Chain engine", () => {
  it("supports 8-direction adjacency including diagonals and rejects non-adjacent or duplicate steps", () => {
    expect(areOrbitCellsAdjacent(0, 1)).toBe(true); // East
    expect(areOrbitCellsAdjacent(0, 6)).toBe(true); // South
    expect(areOrbitCellsAdjacent(0, 7)).toBe(true); // South-East diagonal
    expect(areOrbitCellsAdjacent(7, 0)).toBe(true); // North-West diagonal
    expect(areOrbitCellsAdjacent(0, 2)).toBe(false); // 2 away horizontally
    expect(areOrbitCellsAdjacent(5, 6)).toBe(false); // row wrap-around is NOT adjacent
    expect(areOrbitCellsAdjacent(7, 7)).toBe(false);
  });

  it("evolves 2-3 links by x2, 4-5 Surge links by x4 (+1 move, combo++), and 6+ Nova links by x8 (+2 moves + shockwave)", () => {
    expect(getChainTierInfo(2)).toMatchObject({ multiplier: 2, moveRefund: 0, novaShockwave: false });
    expect(getChainTierInfo(4)).toMatchObject({ multiplier: 4, moveRefund: 1, novaShockwave: false });
    expect(getChainTierInfo(6)).toMatchObject({ multiplier: 8, moveRefund: 2, novaShockwave: true });

    // Construct a deterministic 6x6 board with a 6-node chain of 2s and a nearby 1 orb for Nova shockwave
    const state = createOrbitChainState({ mode: "arcade", seed: 9001 });
    const board: OrbitCell[] = Array.from({ length: ORBIT_CELL_COUNT }, (_, idx) => ({
      id: idx + 1,
      value: 1,
    }));
    // Set indices 0, 1, 2, 8, 14, 15 to value 2 (connected path including orthogonal & diagonal)
    const novaPath = [0, 1, 2, 8, 14, 15];
    for (const idx of novaPath) {
      board[idx] = { id: idx + 100, value: 2 };
    }
    const testState = { ...state, board, movesLeft: 18 };
    expect(isValidOrbitChain(testState.board, novaPath)).toBe(true);

    const res = resolveOrbitChain(testState, novaPath);
    expect(res).not.toBeNull();
    expect(res!.evolvedValue).toBe(16); // 2 * 8
    expect(res!.tier.novaShockwave).toBe(true);
    expect(res!.shockwaveIndices.length).toBeGreaterThan(0); // cleared adjacent 1s
    expect(res!.state.movesLeft).toBe(19); // 18 - 1 + 2 = 19
    expect(res!.state.combo).toBe(2);
    expect(res!.state.peakOrb).toBeGreaterThanOrEqual(16);
    expect(res!.state.longestChain).toBe(6);
    expect(res!.state.board).toHaveLength(ORBIT_CELL_COUNT);
    expect(res!.state.board.some((cell) => cell.value === 16)).toBe(true);
  });

  it("recovers automatically from a deadlocked board via shuffleBoardToPlayable", () => {
    // Create a board where every adjacent cell has a distinct power of 2 using a 4-color pattern
    const pattern = [1, 2, 4, 8];
    const deadlocked: OrbitCell[] = Array.from({ length: ORBIT_CELL_COUNT }, (_, idx) => {
      const r = Math.floor(idx / 6);
      const c = idx % 6;
      const val = pattern[(r % 2) * 2 + (c % 2)];
      return { id: idx + 1, value: val };
    });
    expect(hasAnyValidOrbitLink(deadlocked)).toBe(false);

    const recovered = shuffleBoardToPlayable(deadlocked, 12345);
    expect(hasAnyValidOrbitLink(recovered.board)).toBe(true);
  });

  it("generates deterministic Daily Orbit boards, finds valid hints, and formats share text", () => {
    const seedA = getDailyOrbitSeed("2026-12-08");
    const seedB = getDailyOrbitSeed("2026-12-08");
    expect(seedA).toBe(seedB);

    const stateA = createOrbitChainState({ mode: "daily", dateKey: "2026-12-08" });
    const stateB = createOrbitChainState({ mode: "daily", dateKey: "2026-12-08" });
    expect(stateA.movesLeft).toBe(ORBIT_INITIAL_MOVES);
    expect(stateA.board.map((c) => c.value)).toEqual(stateB.board.map((c) => c.value));

    const hint = getBestOrbitChainHint(stateA.board);
    expect(hint).not.toBeNull();
    expect(isValidOrbitChain(stateA.board, hint!)).toBe(true);

    const resolved = resolveOrbitChain(stateA, hint!);
    expect(resolved).not.toBeNull();

    const share = formatOrbitShareText({
      state: resolved!.state,
      dateKey: "2026-12-08",
    });
    expect(share).toContain("Orbit Chain · Daily Orbit (2026-12-08)");
    expect(share).toContain("https://playturboarcade.com/games/orbit-chain");
  });
});
