import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { EDITORIAL_POLICY_PATH, EDITORIAL_TEAM_NAME } from "@/lib/editorial";
import { STATIC_PAGE_UPDATED_AT } from "@/lib/page-dates";
import { getSiteContent } from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";
import { buildEditorialArticleStructuredData } from "@/lib/structured-data";

const PAGE_PATH = "/how-we-verify-puzzle-levels";
const PAGE_TITLE = "How We Verify Puzzle Levels on TurboArcade";
const PAGE_DESCRIPTION =
  "See how TurboArcade uses deterministic solvers and pre-release Vitest checks to verify solvability, par targets, and hint paths across 220 fixed puzzle boards.";

export const metadata: Metadata = buildSocialMetadata({
  title: `${PAGE_TITLE} | TurboArcade`,
  description: PAGE_DESCRIPTION,
  path: PAGE_PATH,
});

const sectionClass =
  "rounded-[28px] border border-white/10 bg-[#0a0d18]/88 p-6 sm:p-8";

const solverRows = [
  {
    game: "Patrol Escape",
    href: "/games/patrol-escape",
    boards: "120 fixed 6×6 boards",
    parMetric: "Minimum single-cell grid steps",
    solverMethod:
      "Typed-array BFS shortest-path search (75,000-state budget) + bucketed lexicographic search minimizing separate vehicle drags while keeping optimal grid steps",
  },
  {
    game: "Signal Relay",
    href: "/games/signal-relay",
    boards: "60 fixed 6×6 & 7×7 circuits",
    parMetric: "Minimum mirror/splitter angle flips",
    solverMethod:
      "Loop-safe 2D optical ray tracer + exact subset combination search over rotatable components (up to 16 per circuit)",
  },
  {
    game: "Rail Switch",
    href: "/games/rail-switch",
    boards: "40 fixed 6×6 & 7×7 switchyards",
    parMetric: "Minimum junction turnout flips",
    solverMethod:
      "Discrete-tick multi-train dispatch simulator (64-tick cap, collision & derailment checks) + exact subset search (up to 14 switches)",
  },
];

export default async function HowWeVerifyPuzzleLevelsPage() {
  const content = await getSiteContent();
  const updatedAt = STATIC_PAGE_UPDATED_AT[PAGE_PATH];

  return (
    <div className="min-h-screen text-white">
      <JsonLd
        data={buildEditorialArticleStructuredData({
          title: PAGE_TITLE,
          description: PAGE_DESCRIPTION,
          path: PAGE_PATH,
          updatedAt,
        })}
      />
      <SiteHeader brandName={content.site.brandName} />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-10 lg:py-16">
        <header className="rounded-[34px] border border-cyan-100/12 bg-[#080b16]/92 p-7 shadow-[0_28px_80px_rgba(2,6,23,0.46)] sm:p-10">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-200/75">
            Verification methodology
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
            {PAGE_TITLE}
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300">
            When a TurboArcade puzzle says <strong>solver-verified</strong>, it
            means every published board in that game&apos;s level set has been
            run through the exact same movement or simulation rules used in the
            browser to confirm a valid winning route, an unsolved starting
            state, and an exact par score.
          </p>
          <p className="mt-5 text-xs font-semibold text-slate-500">
            Published by {EDITORIAL_TEAM_NAME} · Last updated {updatedAt}
          </p>
        </header>

        <div className="mt-8 space-y-6">
          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              What solver verification proves—and what it does not
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">
              Across our three fixed-level logic games—
              <Link
                href="/games/patrol-escape"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Patrol Escape
              </Link>{" "}
              (120 boards),{" "}
              <Link
                href="/games/signal-relay"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Signal Relay
              </Link>{" "}
              (60 circuits), and{" "}
              <Link
                href="/games/rail-switch"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Rail Switch
              </Link>{" "}
              (40 switchyards)—all 220 layouts are checked against four concrete
              invariants:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-sm leading-7 text-slate-300">
              <li>
                <strong>No dead-on-arrival boards:</strong> Every initial layout
                has at least one legal sequence of moves or toggles that reaches
                the win condition under the live game engine.
              </li>
              <li>
                <strong>No pre-solved starts:</strong> No level starts in an
                already-completed state before the player acts.
              </li>
              <li>
                <strong>Exact par targets:</strong> Each stored{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                  par
                </code>{" "}
                equals the minimum cost found by that game&apos;s deterministic
                solver rather than a rough estimate.
              </li>
              <li>
                <strong>No duplicate boards:</strong> Serialized board
                signatures and level titles are checked for uniqueness within
                each game.
              </li>
            </ul>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Verification establishes solvability and minimum par within the
              tested state budget. It does not claim that every puzzle has only
              one unique optimal path, nor does it imply that layouts were
              drawn without algorithmic generation and search tools.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              Overview of our three fixed-level solvers
            </h2>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-black uppercase tracking-wider text-cyan-200">
                    <th className="py-3 pr-4">Game</th>
                    <th className="py-3 pr-4">Verified library</th>
                    <th className="py-3 pr-4">Par definition</th>
                    <th className="py-3">Verification algorithm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-slate-300">
                  {solverRows.map((row) => (
                    <tr key={row.game}>
                      <td className="py-3.5 pr-4 font-bold text-white">
                        <Link
                          href={row.href}
                          className="text-cyan-200 hover:text-cyan-100"
                        >
                          {row.game}
                        </Link>
                      </td>
                      <td className="py-3.5 pr-4">{row.boards}</td>
                      <td className="py-3.5 pr-4">{row.parMetric}</td>
                      <td className="py-3.5 leading-6">{row.solverMethod}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              1. Patrol Escape: grid-step Par vs. concise Ghost Hints
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">
              In{" "}
              <Link
                href="/games/patrol-escape"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Patrol Escape
              </Link>
              , every vehicle is locked to a single row or column on a 6×6
              intersection. Because the fixed axis, orientation, and vehicle
              lengths never change during a puzzle, the solver encodes each
              board state as a compact{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                Int8Array
              </code>{" "}
              of movable coordinates and rebuilds a{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                Uint8Array(36)
              </code>{" "}
              occupancy grid on expansion. Breadth-first search (BFS) explores
              legal single-cell slides up to a 75,000-state budget and returns a
              route with the fewest total single-cell grid steps. Every board&apos;s
              stored{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                par
              </code>{" "}
              is checked against that exact shortest grid-step count.
            </p>
            <p className="mt-4 text-base leading-8 text-slate-300">
              For the in-game <strong>Hint</strong> button, raw BFS can
              sometimes interleave single-cell slides across two independent
              vehicles even when sliding one vehicle several cells in a single
              continuous drag achieves the exact same optimal step total. To
              keep hints natural, our hint solver (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solveConcisePatrolEscape
              </code>
              ) runs a bucketed shortest-path search that compares candidate
              routes lexicographically:
            </p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-6 text-sm leading-7 text-slate-300">
              <li>
                First, keep the <strong>minimum total grid steps</strong>{" "}
                required to reach the exit;
              </li>
              <li>
                Second, among routes tied for minimum grid steps, reduce the
                number of <strong>separate vehicle drags</strong> so consecutive
                steps stay grouped onto one vehicle whenever possible.
              </li>
            </ol>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Across all 120 published starting boards, our test suite verifies
              that{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solveConcisePatrolEscape
              </code>{" "}
              finds a winning route matching each level&apos;s stored{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                par
              </code>{" "}
              grid-step count. For arbitrary mid-play positions,{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solveConcisePatrolEscape
              </code>{" "}
              caps unseen-state insertion at 75,000 distinct encoded states:
              once that cap is reached, newly encountered states are pruned and
              the search returns the best candidate route already discovered
              within the visited subspace (so global step or drag optimality is
              not guaranteed if a mid-play search saturates the cap). Only when
              the concise search finds no winning route at all does{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                getGroupedPatrolEscapeHint
              </code>{" "}
              fall back to single-step BFS (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solvePatrolEscape
              </code>
              , also bounded to 75,000 states) and group consecutive leading
              slides on the first vehicle.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              2. Signal Relay and Rail Switch: optical loops and multi-train ticks
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">
              In{" "}
              <Link
                href="/games/signal-relay"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Signal Relay
              </Link>
              , rotatable diagonal mirrors and diamond prism splitters each have
              only two valid angles (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                /
              </code>{" "}
              and{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                \
              </code>
              ). Because toggling the same tile twice returns it to its initial
              state, an optimal static alignment flips each rotatable tile at
              most once.{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solveSignalRelay
              </code>{" "}
              searches subsets in increasing flip-count order (`1, 2, ... k`)
              while{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                traceSignalBeams
              </code>{" "}
              tracks visited{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                cell + direction + color
              </code>{" "}
              states so prism splitter loops terminate cleanly without hanging
              the browser.
            </p>
            <p className="mt-4 text-base leading-8 text-slate-300">
              In{" "}
              <Link
                href="/games/rail-switch"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Rail Switch
              </Link>
              , verification cannot check static track connectivity alone—two
              trains on valid routes can still collide at a shared diamond
              crossing on the same tick.{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                solveRailSwitch
              </code>{" "}
              evaluates switch-flip combinations by running the full
              tick-by-tick dispatch simulation (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                simulateRailDispatch
              </code>
              , capped at 64 ticks), rejecting any configuration where a train
              derails on an open spur, hits the back of a platform, docks at a
              mismatched color station, collides in the same cell, or swaps
              cells head-on with an oncoming locomotive.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              3. How arcade and procedural games differ
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">
              Not every game on TurboArcade uses a fixed level catalog. Score
              and round-based games use runtime invariants appropriate to their
              genre instead of precomputed par tables:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 text-sm leading-7 text-slate-300">
              <li>
                <Link
                  href="/games/orbit-chain"
                  className="font-bold text-cyan-200 hover:text-cyan-100"
                >
                  Orbit Chain
                </Link>{" "}
                uses a deterministic seeded generator for its Daily Orbit mode
                and checks{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                  hasAnyValidOrbitLink
                </code>{" "}
                after every gravity refill, automatically reshuffling the 6×6
                core if no adjacent matching pair remains while moves are left.
              </li>
              <li>
                <Link
                  href="/games/sudoku-sprint"
                  className="font-bold text-cyan-200 hover:text-cyan-100"
                >
                  Sudoku Sprint
                </Link>{" "}
                verifies that generated 9×9 boards retain a unique valid
                solution before dealing clues, while{" "}
                <Link
                  href="/games/minesweeper"
                  className="font-bold text-cyan-200 hover:text-cyan-100"
                >
                  Minesweeper
                </Link>{" "}
                places mines only after the player&apos;s opening click so the
                first revealed cell and its immediate neighbors are always safe.
              </li>
            </ul>
          </section>

          <section className={sectionClass}>
            <h2 className="text-2xl font-black">
              4. Pre-release test suite and human editorial checks
            </h2>
            <p className="mt-4 text-base leading-8 text-slate-300">
              Our solver assertions live in the project&apos;s Vitest suite (
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                npm test
              </code>
              ), which replays all 120 Patrol Escape boards, 60 Signal Relay
              circuits, and 40 Rail Switch yards alongside UI interaction and
              content-consistency tests. Because{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                next build
              </code>{" "}
              compiles the application without automatically executing Vitest,
              running{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                npm test
              </code>
              , TypeScript type-checking, and ESLint is performed explicitly as
              part of our pre-release verification checklist before changes are
              pushed live.
            </p>
            <p className="mt-4 text-base leading-8 text-slate-300">
              Automated solvers cannot judge whether a drag handle feels awkward
              on a phone screen or whether a rule explanation is clear. Human
              review still checks visual contrast, touch and keyboard controls,
              and guide accuracy against the playable build. Learn more in our{" "}
              <Link
                href={EDITORIAL_POLICY_PATH}
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Editorial Policy
              </Link>{" "}
              or explore our{" "}
              <Link
                href="/traffic-puzzle-games"
                className="font-bold text-cyan-200 hover:text-cyan-100"
              >
                Traffic Puzzle Games hub
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter
        brandName={content.site.brandName}
        supportEmail={content.site.supportEmail}
      />
    </div>
  );
}
