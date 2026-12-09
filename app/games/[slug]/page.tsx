import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ad-slot";
import { getGameDifficultyDisplay } from "@/lib/game-display";
import { GameCard } from "@/components/game-card";
import { GamePageIntro } from "@/components/game-page-intro";
import { GameScreenshotGallery } from "@/components/game-screenshot-gallery";
import { GameSurface } from "@/components/game-surface";
import { JsonLd } from "@/components/json-ld";
import { PlayerGameTools } from "@/components/player-game-tools";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { guides } from "@/data/guides";
import { getGuideLinkLabel } from "@/lib/content-cluster-links";
import { buildGamePageMetadata } from "@/lib/game-page-metadata";
import {
  getGameBySlug,
  getPublicGames,
  getSiteContent,
  isPublicGame,
} from "@/lib/site-content";
import { EDITORIAL_POLICY_PATH } from "@/lib/editorial";
import { buildGameStructuredData } from "@/lib/structured-data";

const sectionCardClass =
  "rounded-[28px] border border-cyan-100/12 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.38)]";

type GamePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const content = await getSiteContent();

  return getPublicGames(content).map((game) => ({
    slug: game.slug,
  }));
}

export async function generateMetadata({
  params,
}: GamePageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent();
  const game = getGameBySlug(content, slug);

  return buildGamePageMetadata(game);
}

export default async function GamePage({ params }: GamePageProps) {
  const { slug } = await params;
  const content = await getSiteContent();
  const game = getGameBySlug(content, slug);

  if (!game || !isPublicGame(game)) {
    notFound();
  }

  const category = content.categories.find((entry) => entry.slug === game.category);
  const relatedGuides = guides.filter((guide) =>
    guide.relatedGameSlugs.includes(game.slug),
  );
  const relatedGames = getPublicGames(content)
    .filter((entry) => entry.slug !== game.slug)
    .sort((left, right) => {
      if (left.category === game.category && right.category !== game.category) return -1;
      if (right.category === game.category && left.category !== game.category) return 1;
      return right.trendingScore - left.trendingScore;
    })
    .slice(0, 3);
  const relatedHub = game.relatedHub ?? (category
    ? { href: `/categories/${category.slug}`, label: `${category.name} Games` }
    : { href: "/games", label: "All Games" });

  const controls = game.controls ?? game.instructions;
  const bestFor = game.bestFor ?? [];
  const strategyTips = game.strategyTips ?? game.instructions;
  const commonMistakes = game.commonMistakes ?? [];
  const faq = game.faq ?? [];

  return (
    <div className="min-h-screen text-white">
      <JsonLd data={buildGameStructuredData(game, faq)} />
      <SiteHeader brandName={content.site.brandName} compactGameHeader />
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
          <div className="space-y-5 sm:space-y-6">
            <GameSurface game={game} />
            <PlayerGameTools slug={game.slug} title={game.title} />
            <AdSlot
              label="Gameplay footer placement"
              slot={content.site.adSlots?.gameInline}
            />
            <GamePageIntro game={game} />
            <GameScreenshotGallery gameSlug={game.slug} gameTitle={game.title} />
            {game.playNotes?.length ? (
              <section className={sectionCardClass}>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime-200/70">
                  Editorial playtest
                </p>
                <h2 className="mt-3 text-2xl font-black text-white">
                  What we tested in this build
                </h2>
                <ul className="mt-5 grid gap-3 text-sm leading-7 text-slate-300">
                  {game.playNotes.map((note) => (
                    <li
                      key={note}
                      className="rounded-2xl border border-white/8 bg-white/[0.045] px-4 py-3"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className={sectionCardClass} aria-labelledby="game-cluster-heading">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/70">
                Keep exploring
              </p>
              <h2 id="game-cluster-heading" className="mt-3 text-2xl font-black text-white">
                More ways to understand {game.title}
              </h2>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={relatedHub.href}
                  className="inline-flex rounded-full border border-cyan-200/20 px-5 py-2.5 text-sm font-bold text-cyan-100 transition hover:border-cyan-200/40 hover:bg-cyan-300/10"
                >
                  Explore {relatedHub.label}
                </Link>
                {relatedGuides.map((relatedGuide) => (
                  <Link
                    key={relatedGuide.slug}
                    href={`/guides/${relatedGuide.slug}`}
                    className="inline-flex rounded-full bg-lime-300 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-cyan-300"
                  >
                    {getGuideLinkLabel(relatedGuide)}
                  </Link>
                ))}
              </div>
            </section>
          </div>
          <aside className="space-y-6">
            <AdSlot
              label="In-game sidebar placement"
              slot={content.site.adSlots?.gameSidebar}
            />
            <div className={sectionCardClass}>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/70">
                How to play
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
                {game.instructions.map((item) => (
                  <li key={item} className="rounded-2xl bg-white/[0.045] px-4 py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[28px] border border-orange-200/12 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.38)]">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-200/70">
                Quick facts
              </p>
              <div className="mt-5 grid gap-3 text-sm text-slate-300">
                <div className="rounded-2xl bg-white/5 px-4 py-3">
                  {game.difficultyRange
                    ? `Difficulty range: ${getGameDifficultyDisplay(game)}`
                    : `Difficulty: ${getGameDifficultyDisplay(game)}`}
                </div>
                <div className="rounded-2xl bg-white/5 px-4 py-3">
                  Players: {game.playersLabel}
                </div>
                <div className="rounded-2xl bg-white/5 px-4 py-3">
                  Session: {game.estimatedSession}
                </div>
                <div className="rounded-2xl bg-white/5 px-4 py-3">
                  Format: {game.playMode === "embed" ? "Hosted HTML5 game" : "Built into TurboArcade"}
                </div>
                <div className="rounded-2xl bg-white/5 px-4 py-3">
                  Last checked: {game.lastChecked ?? "October 2026"}
                </div>
                <Link
                  href={EDITORIAL_POLICY_PATH}
                  className="rounded-2xl border border-cyan-200/10 bg-cyan-300/[0.055] px-4 py-3 font-semibold text-cyan-200 hover:text-cyan-100"
                >
                  How we test games
                </Link>
                {["patrol-escape", "signal-relay", "rail-switch"].includes(game.slug) ? (
                  <Link
                    href="/how-we-verify-puzzle-levels"
                    className="rounded-2xl border border-cyan-200/10 bg-cyan-300/[0.055] px-4 py-3 font-semibold text-cyan-200 hover:text-cyan-100"
                  >
                    How we verify puzzle levels
                  </Link>
                ) : null}
              </div>
            </div>
          </aside>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/70">
              What this game is good for
            </p>
            <h2 className="mt-3 text-2xl font-black text-white">
              {game.title} fits a {game.estimatedSession.toLowerCase()} break
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              {game.summary}
            </p>
            <div className="mt-5 grid gap-3">
              {bestFor.map((item) => (
                <p key={item} className="rounded-2xl bg-white/[0.045] px-4 py-3 text-sm leading-7 text-slate-300">
                  {item}
                </p>
              ))}
            </div>
          </div>
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-200/70">
              Controls
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
              {controls.map((item) => (
                <li key={item} className="rounded-2xl bg-white/[0.045] px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {(game.testedOn ?? ["Desktop browser", "Mobile browser"]).map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-lime-200/70">
              Better-score tips
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
              {strategyTips.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-200/70">
              Mistakes to avoid
            </p>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-300">
              {commonMistakes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-200/70">
              Good if you like
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {game.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              {category
                ? `${category.name} games on TurboArcade are selected for quick starts, readable rules, and repeatable sessions.`
                : "TurboArcade keeps game pages practical, with controls and notes written for real play."}
            </p>
          </div>
          <div className={sectionCardClass}>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/70">
              Player questions
            </p>
            <div className="mt-5 space-y-4">
              {faq.map((item) => (
                <div key={item.question} className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                  <h3 className="font-semibold text-white">{item.question}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10" aria-label="Related games">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
                Up next
              </p>
              <h2 className="mt-3 text-3xl font-semibold">More quick games</h2>
            </div>
            <p className="hidden max-w-lg text-sm leading-7 text-slate-400 md:block">
              Start with a similar game, or switch pace for your next round.
            </p>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {relatedGames.map((entry) => (
              <GameCard key={entry.slug} game={entry} />
            ))}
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
