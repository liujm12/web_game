// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GamePlayer } from "@/components/game-player";
import { PatrolEscapeGame } from "@/components/games/patrol-escape-game";

describe("Patrol Escape game", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
    vi.restoreAllMocks();
  });

  it("renders the original sliding-car puzzle through the game registry", async () => {
    render(<GamePlayer componentKey="patrol-escape" />);

    expect(await screen.findByRole("heading", { name: "Patrol Escape" })).toBeInTheDocument();
    expect(screen.getByText(/Level 1 of 120/)).toBeInTheDocument();
    expect(screen.getByText("Level difficulty: Easy")).toBeInTheDocument();
    expect(screen.getByLabelText("Police escape car")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();
  });

  it("supports keyboard movement and completes the first level", async () => {
    render(<GamePlayer componentKey="patrol-escape" />);

    const gateVan = await screen.findByLabelText("Blue gate van");
    fireEvent.click(gateVan);
    fireEvent.keyDown(window, { key: "ArrowUp" });

    const police = screen.getByLabelText("Police escape car");
    fireEvent.click(police);
    for (let step = 0; step < 4; step += 1) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    expect(screen.getByText("Exit cleared!")).toBeInTheDocument();
    expect(screen.getByText("5 moves")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next level" })).toBeInTheDocument();
  });

  it("opens a mobile-friendly level picker and jumps to any level", async () => {
    render(<GamePlayer componentKey="patrol-escape" />);

    fireEvent.click(await screen.findByRole("button", { name: "Choose level" }));

    expect(screen.getByRole("dialog", { name: "Choose a Patrol Escape level" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show levels 61 to 80" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show levels 61 to 80" }));
    fireEvent.click(screen.getByRole("button", { name: /Play level 73:/ }));

    expect(screen.getByText(/Level 73 of 120/)).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Choose a Patrol Escape level" })).not.toBeInTheDocument();
  });

  it("offers the Master range and opens a level above 100", async () => {
    render(<GamePlayer componentKey="patrol-escape" />);

    fireEvent.click(await screen.findByRole("button", { name: "Choose level" }));
    fireEvent.click(screen.getByRole("button", { name: "Show levels 101 to 120" }));
    fireEvent.click(screen.getByRole("button", { name: /Play level 113:/ }));

    expect(screen.getByText(/Level 113 of 120/)).toBeInTheDocument();
    expect(screen.getByText("Level difficulty: Master")).toBeInTheDocument();
  });

  it("loads a deep-linked level from the ?level query parameter", async () => {
    window.history.replaceState({}, "", "/games/patrol-escape?level=101");
    render(<PatrolEscapeGame />);

    await waitFor(() => expect(screen.getByText(/Level 101 of 120/)).toBeInTheDocument());
    expect(screen.getByText("Level difficulty: Master")).toBeInTheDocument();
  });

  it("launches Daily Dispatch and copies a formatted share result after clearing a level", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<PatrolEscapeGame />);

    // Verify Daily Dispatch switches into a daily challenge level
    fireEvent.click(screen.getByRole("button", { name: "Play Daily Dispatch" }));
    expect(screen.getByText("Daily Dispatch")).toBeInTheDocument();

    // Jump back to level 1 via picker and clear it
    fireEvent.click(screen.getByRole("button", { name: "Choose level" }));
    fireEvent.click(screen.getByRole("button", { name: "Show levels 1 to 20" }));
    fireEvent.click(screen.getByRole("button", { name: /Play level 1:/ }));

    fireEvent.click(screen.getByLabelText("Blue gate van"));
    fireEvent.keyDown(window, { key: "ArrowUp" });
    fireEvent.click(screen.getByLabelText("Police escape car"));
    for (let step = 0; step < 4; step += 1) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    const copyButton = screen.getByRole("button", { name: "Copy result" });
    fireEvent.click(copyButton);

    await waitFor(() => expect(screen.getByText("Copied!")).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Patrol Escape · Level 1 (Easy)"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("?level=1"));
  });

  it("supports live clamped pointer dragging along a vehicle's lane", () => {
    render(<PatrolEscapeGame />);

    const gateVan = screen.getByLabelText("Blue gate van");
    const board = gateVan.parentElement!;
    vi.spyOn(board, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      width: 360,
      height: 360,
      top: 0,
      left: 0,
      right: 360,
      bottom: 360,
      toJSON: () => ({}),
    });

    // Gate van is at row 1, col 2 (minDelta = -1 => -60px). Dragging -180px should clamp to -60px + minor resistance
    fireEvent.pointerDown(gateVan, { clientX: 150, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(gateVan, { clientX: 150, clientY: 40, pointerId: 1 });
    expect(gateVan.style.transform).toBe("translate3d(0, -60px, 0)");

    fireEvent.pointerUp(gateVan, { clientX: 150, clientY: 40, pointerId: 1 });
    expect(gateVan.style.transform).toBe("");
    // Moved 1 cell up -> 1 move recorded
    expect(screen.getByText("1", { selector: "strong" })).toBeInTheDocument();
  });

  it("aligns the hint ghost to the exact multi-cell destination of the recommended slide", () => {
    render(<PatrolEscapeGame />);

    // Clear the blue gate van so the police car can slide 4 spaces to col 4
    fireEvent.click(screen.getByLabelText("Blue gate van"));
    fireEvent.keyDown(window, { key: "ArrowUp" });

    fireEvent.click(screen.getByRole("button", { name: "Hint" }));

    const ghost = document.querySelector<HTMLElement>('[data-patrol-hint-ghost="true"]');
    expect(ghost).not.toBeNull();
    expect(ghost?.style.left).toBe(`${4 * (100 / 6)}%`);
    expect(ghost?.style.top).toBe(`${2 * (100 / 6)}%`);
    expect(screen.getByText("Hint: slide police escape car right 4 spaces.")).toBeInTheDocument();
  });
});
