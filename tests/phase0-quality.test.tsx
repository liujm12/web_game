// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import EditorialPolicyPage from "@/app/editorial-policy/page";
import GamePage from "@/app/games/[slug]/page";
import HowWeVerifyPuzzleLevelsPage from "@/app/how-we-verify-puzzle-levels/page";
import HomePage from "@/app/page";
import PrivacyPage from "@/app/privacy/page";
import sitemap from "@/app/sitemap";
import TrafficPuzzleGamesPage from "@/app/traffic-puzzle-games/page";
import { patrolEscapeLevels } from "@/data/patrol-escape-levels";
import {
  isExactDateString,
  isFutureEditorialDate,
  parseExactDate,
  STATIC_PAGE_UPDATED_AT,
} from "@/lib/page-dates";
import {
  applyVehicleMove,
  createPatrolEscapeState,
  getGroupedPatrolEscapeHint,
  isPatrolEscapeSolved,
  solveConcisePatrolEscape,
} from "@/lib/patrol-escape";

afterEach(() => cleanup());

describe("Phase 0 launch quality gates", () => {
  it("parses exact dates strictly, rejects month-only or invalid calendar dates, and flags future dates", () => {
    expect(isExactDateString("December 8, 2026")).toBe(true);
    expect(isExactDateString("2026-12-08")).toBe(true);
    expect(isExactDateString("October 2026")).toBe(false);

    expect(parseExactDate("October 2026")).toBeNull();
    expect(parseExactDate("February 30, 2026")).toBeNull();
    expect(parseExactDate("2026-02-30")).toBeNull();
    expect(parseExactDate("December 8, 2026")?.toISOString()).toBe(
      "2026-12-08T12:00:00.000Z",
    );

    const refNow = new Date("2026-12-09T10:00:00Z");
    expect(isFutureEditorialDate("December 9, 2026", refNow)).toBe(false);
    expect(isFutureEditorialDate("December 10, 2026", refNow)).toBe(true);
    expect(isFutureEditorialDate("October 2026", refNow)).toBe(false);
    expect(isFutureEditorialDate("January 2027", refNow)).toBe(true);
  });

  it("emits truthful per-page lastModified dates in sitemap and omits lastModified when exact dates do not exist", async () => {
    const entries = await sitemap();
    const byUrl = new Map(entries.map((entry) => [entry.url, entry]));

    // Clean canonical URLs only
    for (const entry of entries) {
      expect(entry.url.startsWith("https://playturboarcade.com")).toBe(true);
      expect(entry.url).not.toContain("?");
      expect(entry.url).not.toMatch(/\/(admin|api|my-games)(\/|$)/);
    }

    // Distinct compliance & methodology page dates match page constants
    expect(
      new Date(byUrl.get("https://playturboarcade.com/privacy")!.lastModified!).toISOString(),
    ).toBe(parseExactDate(STATIC_PAGE_UPDATED_AT["/privacy"])!.toISOString());
    expect(
      new Date(byUrl.get("https://playturboarcade.com/terms")!.lastModified!).toISOString(),
    ).toBe(parseExactDate(STATIC_PAGE_UPDATED_AT["/terms"])!.toISOString());
    expect(
      new Date(byUrl.get("https://playturboarcade.com/dmca")!.lastModified!).toISOString(),
    ).toBe(parseExactDate(STATIC_PAGE_UPDATED_AT["/dmca"])!.toISOString());
    expect(
      new Date(
        byUrl.get("https://playturboarcade.com/how-we-verify-puzzle-levels")!.lastModified!,
      ).toISOString(),
    ).toBe(
      parseExactDate(STATIC_PAGE_UPDATED_AT["/how-we-verify-puzzle-levels"])!.toISOString(),
    );

    // Pages without an exact day-level update omit lastModified instead of fabricating one
    expect(byUrl.get("https://playturboarcade.com/about")?.lastModified).toBeUndefined();
    expect(byUrl.get("https://playturboarcade.com/contact")?.lastModified).toBeUndefined();
    expect(
      byUrl.get("https://playturboarcade.com/games/meteor-sprint")?.lastModified,
    ).toBeUndefined();

    // Differentiated real game update dates across November & December launches
    expect(
      new Date(
        byUrl.get("https://playturboarcade.com/games/2048")!.lastModified!,
      ).toISOString(),
    ).toBe("2026-11-11T12:00:00.000Z");
    expect(
      new Date(
        byUrl.get("https://playturboarcade.com/games/minesweeper")!.lastModified!,
      ).toISOString(),
    ).toBe("2026-12-06T12:00:00.000Z");
    expect(
      new Date(
        byUrl.get("https://playturboarcade.com/games/patrol-escape")!.lastModified!,
      ).toISOString(),
    ).toBe("2026-12-07T12:00:00.000Z");
    expect(
      new Date(
        byUrl.get("https://playturboarcade.com/games/rail-switch")!.lastModified!,
      ).toISOString(),
    ).toBe("2026-12-08T12:00:00.000Z");
  });

  it("applies eager loading and high fetchPriority only to the first featured game cover on the homepage", async () => {
    const { container } = render(await HomePage());
    const previewNodes = [
      ...container.querySelectorAll("#featured-games [data-game-preview] img"),
    ];

    expect(previewNodes.length).toBeGreaterThan(3);
    expect(previewNodes[0]).toHaveAttribute("loading", "eager");
    expect(previewNodes[0].getAttribute("fetchpriority")).toBe("high");

    for (const laterImg of previewNodes.slice(1)) {
      expect(laterImg.getAttribute("loading")).not.toBe("eager");
      expect(laterImg.getAttribute("fetchpriority")).not.toBe("high");
    }
  });

  it("publishes accurate solver methodology, privacy analytics disclosure, and cross-page internal links", async () => {
    const verifyView = render(await HowWeVerifyPuzzleLevelsPage());
    const verifyText = verifyView.container.textContent ?? "";

    expect(
      screen.getByRole("heading", {
        name: "How We Verify Puzzle Levels on TurboArcade",
      }),
    ).toBeInTheDocument();
    expect(verifyText).toMatch(/minimum total grid steps/i);
    expect(verifyText).toMatch(/separate vehicle drags/i);
    expect(verifyText).toMatch(/75,000 distinct encoded states/i);
    expect(verifyText).toMatch(
      /newly encountered states are pruned and the search returns the best candidate route already discovered/i,
    );
    expect(verifyText).toMatch(
      /Only when the concise search finds no winning route at all does getGroupedPatrolEscapeHint fall back to single-step BFS/i,
    );
    expect(verifyText).toMatch(
      /next build compiles the application without automatically executing Vitest/i,
    );

    const ldScripts = [
      ...verifyView.container.querySelectorAll('script[type="application/ld+json"]'),
    ].map((el) => JSON.parse(el.textContent ?? "{}"));
    expect(ldScripts[0]["@graph"].map((item: { "@type": string }) => item["@type"])).toEqual(
      expect.arrayContaining(["Article", "BreadcrumbList"]),
    );
    cleanup();

    const privacyView = render(await PrivacyPage());
    expect(privacyView.container.textContent).toContain(
      "static.cloudflareinsights.com/beacon.min.js",
    );
    expect(privacyView.container.textContent).toContain(
      `Last updated ${STATIC_PAGE_UPDATED_AT["/privacy"]}`,
    );
    cleanup();

    render(await EditorialPolicyPage());
    expect(
      screen.getByRole("link", { name: "How We Verify Puzzle Levels" }),
    ).toHaveAttribute("href", "/how-we-verify-puzzle-levels");
    cleanup();

    render(await TrafficPuzzleGamesPage());
    expect(
      screen.getByRole("link", { name: "How We Verify Puzzle Levels" }),
    ).toHaveAttribute("href", "/how-we-verify-puzzle-levels");
    cleanup();

    render(await GamePage({ params: Promise.resolve({ slug: "patrol-escape" }) }));
    expect(
      screen.getByRole("link", { name: "How we verify puzzle levels" }),
    ).toHaveAttribute("href", "/how-we-verify-puzzle-levels");
    expect(
      screen.getByRole("link", { name: "How We Verify Levels" }),
    ).toHaveAttribute("href", "/how-we-verify-puzzle-levels");
  });

  it("verifies Patrol Escape concise hint state-cap pruning and conditional BFS fallback semantics", () => {
    // Multi-step board (Level 18 requires multiple moves so cap=1 cannot reach the exit)
    const level18 = patrolEscapeLevels[17];
    const startState = createPatrolEscapeState(level18);

    // 1. When maximumStates=1 prunes all unseen states before any goal is reached, concise returns []
    expect(solveConcisePatrolEscape(startState, 1)).toEqual([]);

    // 2. When concise returns [], getGroupedPatrolEscapeHint falls back to single-step BFS and still yields a legal grouped move
    const fallbackHint = getGroupedPatrolEscapeHint(startState, 1, 75_000);
    expect(fallbackHint).not.toBeNull();
    const afterFallback = applyVehicleMove(
      startState,
      fallbackHint!.vehicleId,
      fallbackHint!.delta,
    );
    expect(afterFallback.moves).toBe(Math.abs(fallbackHint!.delta));

    // 3. When concise cap is tight enough to prune unseen states AFTER finding a candidate route,
    // it still returns that valid winning candidate route rather than discarding it for BFS.
    const level1 = patrolEscapeLevels[0];
    const state1 = createPatrolEscapeState(level1);
    const tightCandidate = solveConcisePatrolEscape(state1, 2);
    expect(tightCandidate.length).toBeGreaterThan(0);
    let cursor = state1;
    for (const move of tightCandidate) {
      cursor = applyVehicleMove(cursor, move.vehicleId, move.delta);
    }
    expect(isPatrolEscapeSolved(cursor)).toBe(true);
    expect(getGroupedPatrolEscapeHint(state1, 2, 1)).toEqual(tightCandidate[0]);

    // 4. When both concise and BFS caps are exhausted before reaching a goal, hint cleanly returns null
    expect(getGroupedPatrolEscapeHint(startState, 1, 1)).toBeNull();
  });
});
