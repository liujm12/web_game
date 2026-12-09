import type { Metadata } from "next";
import Link from "next/link";

import { GameCard } from "@/components/game-card";
import { HomeHero } from "@/components/home-hero";
import { JsonLd } from "@/components/json-ld";
import { PlayerDashboard } from "@/components/player-dashboard";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { guides } from "@/data/guides";
import { getGuideLinkLabel } from "@/lib/content-cluster-links";
import {
  getFeaturedGames,
  getPublicGames,
  getSiteContent,
} from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";
import { buildSiteStructuredData } from "@/lib/structured-data";

const quickChoiceChips = [
  "20 sec rush",
  "Brain warm-up",
  "Arcade run",
  "Keyboard ready",
  "Thumb friendly",
];

const breakChoices = [
  {
    label: "Short run",
    description: "Jump into a 20-second score chase before your coffee cools.",
    cta: "Play Target Blitz",
    href: "/games/target-blitz",
    ariaLabel: "Start a short run with Target Blitz",
  },
  {
    label: "Brain tap",
    description: "Clear a board when you want something calmer.",
    cta: "Browse Brain",
    href: "/categories/brain",
    ariaLabel: "Browse calmer brain games",
  },
  {
    label: "Classic hit",
    description: "Take a familiar arcade loop for one more run.",
    cta: "Play Snake",
    href: "/games/snake",
    ariaLabel: "Play the arcade classic Snake",
  },
];

export const metadata: Metadata = buildSocialMetadata({
  title: "TurboArcade | Free Browser Games",
  description:
    "TurboArcade offers fast, mobile-friendly browser games for quick breaks, simple rules, and repeat play.",
  path: "/",
});

export default async function Home() {
  const content = await getSiteContent();
  const featuredGames = getFeaturedGames(content);
  const publicGames = getPublicGames(content);
  const queueGames = featuredGames.slice(1, 4);
  const featuredGuideSlugs = [
    "how-to-play-patrol-escape",
    "2048-corner-strategy",
    "recover-a-crowded-2048-board",
    "snake-build-space-before-length",
    "minesweeper-opening-and-pattern-guide",
    "sudoku-scanning-and-notes-guide",
  ];
  const featuredGuides = featuredGuideSlugs
    .map((slug) => guides.find((guide) => guide.slug === slug))
    .filter((guide): guide is (typeof guides)[number] => Boolean(guide));

  return (
    <div className="min-h-screen text-white">
      <JsonLd data={buildSiteStructuredData()} />
      <SiteHeader brandName={content.site.brandName} />
      <main>
        <section className="mx-auto max-w-7xl px-4 pt-5 pb-3 sm:px-6 lg:px-10 lg:pt-7">
          <HomeHero
            site={content.site}
            featuredGame={featuredGames[0] ?? publicGames[0]}
          />
        </section>

        <section
          id="featured-games"
          className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-10 lg:py-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1.5 text-xs font-black uppercase tracking-[0.28em] text-cyan-100/70">
                Play now · {publicGames.length} free browser games
              </p>
              <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                Choose a game and jump straight in
              </h2>
            </div>
            <Link
              href="/games"
              className="rounded-full border border-cyan-200/20 bg-white/[0.045] px-4 py-2 text-sm font-bold text-cyan-100 transition hover:bg-cyan-300/10"
            >
              See all {publicGames.length} games →
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {featuredGames.map((game, index) => (
              <GameCard
                key={game.slug}
                game={game}
                prioritizeImage={index === 0}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
          <PlayerDashboard
            games={publicGames}
            compact
          />
        </section>

        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-[28px] border border-orange-200/15 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.42)]">
              <div className="absolute right-4 top-4 h-16 w-16 rounded-full border border-orange-200/20" />
              <h2 className="text-2xl font-black text-white">
                Pick your break
              </h2>
              <ul className="mt-5 grid gap-3">
                {breakChoices.map((choice) => (
                  <li key={choice.href}>
                    <Link
                      href={choice.href}
                      aria-label={choice.ariaLabel}
                      className="group flex min-h-20 flex-col items-start justify-between gap-2 rounded-[18px] border border-white/10 bg-white/[0.04] px-4 py-3 transition hover:-translate-y-0.5 hover:border-orange-200/30 hover:bg-orange-300/[0.08] sm:flex-row sm:items-center sm:gap-4"
                    >
                      <span>
                        <span className="block font-black text-cyan-100">{choice.label}</span>
                        <span className="mt-1 block text-sm leading-6 text-slate-400">
                          {choice.description}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-black uppercase tracking-[0.12em] text-orange-200 transition group-hover:text-orange-100">
                        {choice.cta} →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] border border-cyan-100/15 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.42)]">
              <h2 className="text-2xl font-black text-white">
                Turbo queue
              </h2>
              <ul aria-label="Quick choice notes" className="mt-5 grid gap-x-5 gap-y-2 sm:grid-cols-2">
                {quickChoiceChips.map((chip) => (
                  <li
                    key={chip}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-cyan-100"
                  >
                    <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-sm bg-orange-300" />
                    <span>{chip}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 grid gap-3">
                {queueGames.map((game) => (
                  <Link
                    key={game.slug}
                    href={`/games/${game.slug}`}
                    className="group flex items-center justify-between rounded-[18px] border border-white/10 bg-white/[0.045] px-4 py-4 transition hover:-translate-y-0.5 hover:border-cyan-200/25 hover:bg-cyan-300/8"
                  >
                    <div>
                      <p className="text-base font-black text-white">{game.title}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                        {game.estimatedSession} / {game.category}
                      </p>
                    </div>
                    <span className="rounded-full bg-cyan-300 px-3 py-1 text-xs font-black text-cyan-950 transition group-hover:bg-orange-300 group-hover:text-orange-950">
                      Go
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-2">
            {content.categories.map((category) => (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}`}
                className="group relative overflow-hidden rounded-[28px] border border-cyan-100/12 bg-[#0a0d18]/88 p-7 shadow-[0_24px_70px_rgba(2,6,23,0.42)] transition hover:-translate-y-1 hover:border-cyan-300/30"
              >
                <div className="absolute right-0 top-0 h-full w-32 bg-[linear-gradient(135deg,rgba(34,211,238,0.14),rgba(251,146,60,0.16))] opacity-70 transition group-hover:opacity-100" />
                <p className="relative text-xs font-black uppercase tracking-[0.24em] text-cyan-100/75">
                  {category.highlight}
                </p>
                <h3 className="relative mt-4 text-3xl font-black text-white">
                  {category.name}
                </h3>
                <p className="relative mt-3 max-w-xl text-sm leading-7 text-slate-300">
                  {category.description}
                </p>
                <p className="relative mt-5 text-sm font-black text-orange-200">
                  {`See ${category.name.toLowerCase()} games`}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="featured-guides-heading"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10"
        >
          <div className="rounded-[32px] border border-cyan-100/12 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.42)] sm:p-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-200/75">
                  Original strategy library
                </p>
                <h2
                  id="featured-guides-heading"
                  className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl"
                >
                  Verified walkthroughs written from real boards
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-7 text-slate-400">
                Every guide on TurboArcade breaks down concrete mechanics, opening
                patterns, and recovery moves checked directly against our live
                game builds.
              </p>
            </div>
            <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featuredGuides.map((guide) => (
                <article
                  key={guide.slug}
                  className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-0.5 hover:border-cyan-200/25"
                >
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.22em] text-cyan-200/75">
                      {guide.eyebrow} · {guide.readTime}
                    </p>
                    <h3 className="mt-3 text-xl font-black text-white">
                      {guide.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      {guide.summary}
                    </p>
                  </div>
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="mt-5 inline-flex items-center text-sm font-black text-orange-200 transition hover:text-cyan-200"
                  >
                    {getGuideLinkLabel(guide)} →
                  </Link>
                </article>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/guides"
                className="inline-flex rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-black text-cyan-950 transition hover:bg-orange-300 hover:text-orange-950"
              >
                {`Browse all ${guides.length} strategy guides`}
              </Link>
              <Link
                href="/traffic-puzzle-games"
                className="inline-flex rounded-full border border-cyan-200/20 bg-cyan-300/10 px-5 py-2.5 text-sm font-black text-cyan-100 transition hover:border-cyan-200/40 hover:bg-cyan-300/20"
              >
                Explore Traffic Puzzle Games hub
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[28px] border border-cyan-100/12 bg-[#0a0d18]/88 p-7 shadow-[0_24px_70px_rgba(2,6,23,0.42)]">
              <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-100/75">
                Quick-play essentials
              </p>
              <h2 className="mt-4 text-3xl font-black text-white">
                Easy to start, satisfying to replay
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                TurboArcade favors games with a clear first move, readable controls, and a
                reason to try again. The play area comes first, restart actions stay close,
                and the rules are available without interrupting the round.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["Controls", "Use keyboard or touch controls, depending on the game."],
                ["Mobile fit", "The main play field should stay visible on common phones."],
                ["Useful pages", "Game pages include notes, tips, mistakes, and FAQs."],
              ].map(([title, body]) => (
                <div
                  key={title}
                  className="rounded-[24px] border border-white/10 bg-white/[0.045] p-5"
                >
                  <p className="text-lg font-black text-white">{title}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
          <div className="rounded-[30px] border border-orange-200/12 bg-[#0a0d18]/88 p-7 shadow-[0_24px_70px_rgba(2,6,23,0.42)]">
            <p className="text-xs font-black uppercase tracking-[0.3em] text-orange-100/75">
              Pick by situation
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                ["Need a 20-second reset?", "Try Target Blitz or Number Rush when you want one measurable attempt."],
                ["Want something calmer?", "Open Patrol Escape, 2048, Memory Mosaic, or Pattern Pulse for a more deliberate focus break."],
                ["Prefer active controls?", "Snake and Merge Shot 2048 reward quick directional decisions without adding another near-identical lane runner."],
              ].map(([title, body]) => (
                <div key={title} className="rounded-[22px] bg-white/[0.045] p-5">
                  <h3 className="font-black text-white">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter
        brandName={content.site.brandName}
        supportEmail={content.site.supportEmail}
      />
    </div>
  );
}
