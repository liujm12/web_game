// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GamePlayer } from "@/components/game-player";
import { SignalRelayGame } from "@/components/games/signal-relay-game";

describe("Signal Relay game", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
    vi.restoreAllMocks();
  });

  it("renders Signal Relay through the game registry and completes level one in two clicks", async () => {
    render(<GamePlayer componentKey="signal-relay" />);

    expect(await screen.findByRole("heading", { name: "Signal Relay" })).toBeInTheDocument();
    expect(screen.getByText(/Level 1 of 60/)).toBeInTheDocument();
    expect(screen.getByText("Level difficulty: Easy")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();

    // Flip both mirrors on Level 1 to power the receiver
    fireEvent.click(screen.getByRole("button", { name: "Mirror at row 2, column 5, angled /" }));
    fireEvent.click(screen.getByRole("button", { name: "Mirror at row 5, column 5, angled \\" }));

    expect(screen.getByText("Circuit powered!")).toBeInTheDocument();
    expect(screen.getByText("2 clicks")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next level" })).toBeInTheDocument();
  });

  it("highlights an exact solver mirror when clicking Hint and supports Undo", () => {
    render(<SignalRelayGame />);

    fireEvent.click(screen.getByRole("button", { name: "Hint" }));
    expect(screen.getByText(/Hint: click the mirror at row/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Mirror at row 2, column 5, angled /" }));
    expect(screen.getByRole("button", { name: "Undo move" })).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: "Undo move" }));
    expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();
  });

  it("loads a deep-linked Expert circuit from ?level=46", async () => {
    window.history.replaceState({}, "", "/games/signal-relay?level=46");
    render(<SignalRelayGame />);

    await waitFor(() => expect(screen.getByText(/Level 46 of 60/)).toBeInTheDocument());
    expect(screen.getByText("Level difficulty: Expert")).toBeInTheDocument();
  });

  it("opens the chapter picker, launches Daily Circuit, and copies formatted share results", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<SignalRelayGame />);

    fireEvent.click(screen.getByRole("button", { name: "Play Daily Circuit" }));
    expect(screen.getByText("Daily Circuit")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Choose level" }));
    expect(screen.getByRole("dialog", { name: "Choose a Signal Relay level" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show chapter 1: First Light" }));
    fireEvent.click(screen.getByRole("button", { name: /Play level 1:/ }));

    fireEvent.click(screen.getByRole("button", { name: "Mirror at row 2, column 5, angled /" }));
    fireEvent.click(screen.getByRole("button", { name: "Mirror at row 5, column 5, angled \\" }));

    fireEvent.click(screen.getByRole("button", { name: "Copy result" }));
    await waitFor(() => expect(screen.getByText("Copied!")).toBeInTheDocument());
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Signal Relay · Level 1 (Easy)"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("?level=1"));
  });
});
