// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RailSwitchGame } from "@/components/games/rail-switch-game";
import { PlayerGameTools } from "@/components/player-game-tools";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/games/rail-switch");
});

describe("RailSwitchGame component", () => {
  it("flips Level 1 switch, dispatches the cyan train, and shows the victory overlay without cross-component render warnings", () => {
    vi.useFakeTimers();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <>
        <RailSwitchGame />
        <PlayerGameTools slug="rail-switch" title="Rail Switch" />
      </>,
    );

    expect(screen.getByText("Level 1: First Turnout")).toBeInTheDocument();

    const switchBtn = screen.getByRole("button", {
      name: "Switch at row 3, column 3",
    });
    fireEvent.click(switchBtn);

    fireEvent.click(screen.getByRole("button", { name: "Dispatch" }));

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(screen.getByText("All trains docked!")).toBeInTheDocument();
    expect(screen.getByText("1 flip")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy result" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next level" })).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it("shows crash recovery banner and keeps switch state on Reset trains", () => {
    vi.useFakeTimers();
    render(<RailSwitchGame />);

    // Dispatch immediately on Level 1 without flipping the switch -> derails on spur
    fireEvent.click(screen.getByRole("button", { name: "Dispatch" }));

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText("Dispatch halted")).toBeInTheDocument();
    const resetButtons = screen.getAllByRole("button", { name: "Reset trains" });
    fireEvent.click(resetButtons[0]);

    expect(screen.queryByText("Dispatch halted")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dispatch" })).toBeInTheDocument();
  });

  it("supports Hint, Undo, chapter level picker, Daily Yard, and ?level= deep link", async () => {
    window.history.replaceState({}, "", "/games/rail-switch?level=21");
    render(<RailSwitchGame />);

    expect(await screen.findByText("Level 21: Diamond Gate")).toBeInTheDocument();

    // Open Chapter & Level picker and jump back to Level 1
    fireEvent.click(screen.getByRole("button", { name: "Choose level" }));
    expect(
      screen.getByRole("dialog", { name: "Choose a Rail Switch level" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show chapter 1: Branch Lines" }));
    fireEvent.click(screen.getByRole("button", { name: "Play level 1: First Turnout" }));

    expect(screen.getByText("Level 1: First Turnout")).toBeInTheDocument();

    // Hint points to row 3, column 3
    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(
      screen.getByText("Hint: Flip the switch at row 3, column 3."),
    ).toBeInTheDocument();

    // Flip then Undo
    fireEvent.click(screen.getByRole("button", { name: "Switch at row 3, column 3" }));
    const undoBtn = screen.getByRole("button", { name: "Undo flip" });
    expect(undoBtn).toBeEnabled();
    fireEvent.click(undoBtn);
    expect(undoBtn).toBeDisabled();

    // Daily Yard button loads daily mode
    fireEvent.click(screen.getByRole("button", { name: "Play Daily Yard" }));
    expect(screen.getByText(/Daily Yard · \d{4}-\d{2}-\d{2}/)).toBeInTheDocument();
  });
});
