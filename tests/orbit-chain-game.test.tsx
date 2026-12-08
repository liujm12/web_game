// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OrbitChainGame } from "@/components/games/orbit-chain-game";
import { PlayerGameTools } from "@/components/player-game-tools";
import { createOrbitChainState, getBestOrbitChainHint, indexToRowCol } from "@/lib/orbit-chain";

afterEach(() => {
  cleanup();
});

describe("OrbitChainGame component", () => {
  it("links matching orbs, updates score cleanly alongside PlayerGameTools without React render warnings", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <>
        <OrbitChainGame />
        <PlayerGameTools slug="orbit-chain" title="Orbit Chain" />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Orbit Chain" })).toBeInTheDocument();

    // Replicate initial deterministic board (seed 20261208) to pick a guaranteed valid chain
    const initial = createOrbitChainState({ mode: "arcade", seed: 20261208 });
    const hint = getBestOrbitChainHint(initial.board);
    expect(hint).not.toBeNull();
    const path = hint!.slice(0, 2);

    for (const idx of path) {
      const { row, col } = indexToRowCol(idx);
      const val = initial.board[idx].value;
      const orbBtn = screen.getByRole("button", {
        name: new RegExp(`Orb ${val} at row ${row + 1}, column ${col + 1}`),
      });
      fireEvent.pointerDown(orbBtn);
      fireEvent.pointerUp(window);
    }

    const mergeBtn = screen.getByRole("button", { name: /Merge chain \(2\)/ });
    fireEvent.click(mergeBtn);

    // Score should rise above 0 and no console.error cross-component render warnings should occur
    expect(screen.getByText(/LINK ×2/)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it("supports Hint, Daily Orbit switching, and New run", () => {
    render(<OrbitChainGame />);

    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(screen.getByText(/Hint: Link \d+ glowing/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Play Daily Orbit" }));
    expect(screen.getByText(/Daily Orbit \d{4}-\d{2}-\d{2} loaded/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "New run" }));
    expect(screen.getByText("New Arcade Run started!")).toBeInTheDocument();
  });
});
