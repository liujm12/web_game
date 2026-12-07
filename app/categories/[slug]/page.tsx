import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdSlot } from "@/components/ad-slot";
import { CategoryHero } from "@/components/category-hero";
import { GameCard } from "@/components/game-card";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { guides } from "@/data/guides";
import { getGuideLinkLabel } from "@/lib/content-cluster-links";
import { getGameDifficultyDisplay } from "@/lib/game-display";
import {
  getCategoryBySlug,
  getGamesByCategory,
  getPublicGames,
  getSiteContent,
} from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";
import { buildGameCollectionStructuredData } from "@/lib/structured-data";

type CategoryHandbook = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  progression: {
    stage: string;
    title: string;
    detail: string;
    href: string;
    cta: string;
  }[];
  faq: { question: string; answer: string }[];
};

const categoryHandbooks: Record<string, CategoryHandbook> = {
  arcade: {
    eyebrow: "Arcade field guide",
    heading: "How to choose the right reflex or timing loop",
    paragraphs: [
      "Arcade games on TurboArcade focus on immediate movement, clear collision rules, and short restart loops. Instead of burying gameplay behind long menus or multi-stage unlocks, each title puts the core mechanic on screen right away: reaction targeting in Target Blitz, space management in Snake, angle control in Breakout Blitz, falling-piece stacking in Block Drop, and one-button rhythm in Flappy Dash.",
      "Because arcade mistakes end a run quickly, the best way to improve is to match the game's tempo to the length of your break. A 20-second score sprint rewards sharp visual tracking, while a 2-to-4 minute run in Snake or Block Drop rewards early planning before speed rises.",
    ],
    progression: [
      {
        stage: "Step 1 · 20-second warm-up",
        title: "Target Blitz",
        detail:
          "Start with a fixed 20-second reaction grid to calibrate cursor or thumb speed with zero setup overhead.",
        href: "/games/target-blitz",
        cta: "Play Target Blitz",
      },
      {
        stage: "Step 2 · Rhythm and spacing",
        title: "Snake & Breakout Blitz",
        detail:
          "Move from pure reaction into continuous pathing and bounce-angle control where positioning matters two seconds ahead.",
        href: "/games/snake",
        cta: "Play Snake",
      },
      {
        stage: "Step 3 · High-speed stack control",
        title: "Block Drop & Flappy Dash",
        detail:
          "Test sustained rhythm as gravity accelerates every ten lines in Block Drop or pipe speed rises in Flappy Dash.",
        href: "/games/block-drop",
        cta: "Play Block Drop",
      },
    ],
    faq: [
      {
        question: "Which TurboArcade arcade games support keyboard controls?",
        answer:
          "Snake, Breakout Blitz, Block Drop, Flappy Dash, and Meteor Sprint all support keyboard navigation alongside on-screen touch controls so you can play cleanly on laptops or phones.",
      },
      {
        question: "Can I mute sound effects or switch to fullscreen during a run?",
        answer:
          "Yes. Every game page includes Display & sound controls directly beneath the play area with a persistent Sound On/Off toggle for built-in games and a Fullscreen button.",
      },
      {
        question: "How are Arcade personal bests saved?",
        answer:
          "Your recent history, saved favorites, and supported personal best scores are stored locally in your current browser without needing an account.",
      },
    ],
  },
  brain: {
    eyebrow: "Brain & puzzle field guide",
    heading: "Match your focus level to the right puzzle mechanic",
    paragraphs: [
      "Brain games on TurboArcade span four distinct mental skills: spatial sequence planning in Patrol Escape, numerical board management in 2048 and Merge Shot 2048, deductive elimination in Minesweeper and Sudoku Sprint, and working-memory or word recall in Memory Mosaic, Pattern Pulse, Word Hunt, and Hangman.",
      "Every puzzle page pairs the live playable board with mechanics-checked strategy notes and common-mistake breakdowns. Whether you want a single 60-second ordered tap round in Number Rush or a twenty-plus-step Master layout in Patrol Escape, you can switch difficulty or open the matching guide without losing your place.",
    ],
    progression: [
      {
        stage: "Step 1 · Quick focus reset",
        title: "Number Rush & Memory Mosaic",
        detail:
          "Clear a 1-to-9 scan board or a 12-card matching grid in under a minute to sharpen visual scanning.",
        href: "/games/number-rush",
        cta: "Play Number Rush",
      },
      {
        stage: "Step 2 · Deductive grids",
        title: "Minesweeper, Sudoku Sprint & Color Sort",
        detail:
          "Practice deterministic deduction using safe openings, pencil notes, flag protection, and reverse-move tube planning.",
        href: "/games/minesweeper",
        cta: "Play Minesweeper",
      },
      {
        stage: "Step 3 · Deep board planning",
        title: "Patrol Escape, 2048 & Checkers Lite",
        detail:
          "Tackle 120 solver-verified traffic boards, anchor-corner tile chains, or full American-rules Checkers against the computer.",
        href: "/games/patrol-escape",
        cta: "Play Patrol Escape",
      },
    ],
    faq: [
      {
        question: "Are TurboArcade puzzle boards randomly unsolvable?",
        answer:
          "No. Patrol Escape's 120 levels are checked with a shortest-path solver, Sudoku Sprint generates unique-solution 9x9 grids, Color Sort builds verified reverse-move boards, and Minesweeper guarantees a safe first reveal and neighbors.",
      },
      {
        question: "Which Brain games include Undo or Hint tools?",
        answer:
          "Patrol Escape, Sudoku Sprint, and Color Sort include Undo recovery, while Patrol Escape, Sudoku Sprint, and Word Hunt provide built-in hints when you get stuck.",
      },
      {
        question: "Where can I learn deeper strategies for these puzzles?",
        answer:
          "Every major puzzle family links directly to our verified strategy guides—covering Patrol Escape blocker chains, 2048 corner recovery, Minesweeper 1-1/1-2 wall patterns, Sudoku scanning, and Checkers endgames.",
      },
    ],
  },
};

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const content = await getSiteContent();

  return content.categories.map((category) => ({
    slug: category.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await getSiteContent();
  const category = getCategoryBySlug(content, slug);

  if (!category) {
    return {
      title: "Category not found | TurboArcade",
      description: "Explore free browser games at TurboArcade.",
    };
  }

  return buildSocialMetadata({
    title: `${category.name} Games | TurboArcade`,
    description: category.description,
    path: `/categories/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const content = await getSiteContent();
  const category = getCategoryBySlug(content, slug);

  if (!category) {
    notFound();
  }

  const games = getGamesByCategory(content, slug);
  const otherGames = getPublicGames(content).filter(
    (game) => game.category !== slug,
  );
  const relatedGuides = guides.filter(
    (guide) => guide.relatedHub?.href === `/categories/${slug}`,
  );
  const handbook = categoryHandbooks[slug];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <JsonLd
        data={buildGameCollectionStructuredData({
          title: `${category.name} Games | TurboArcade`,
          description: category.description,
          path: `/categories/${category.slug}`,
          games,
        })}
      />
      <SiteHeader brandName={content.site.brandName} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <CategoryHero category={category} gameCount={games.length} />

        <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} />
          ))}
        </section>

        <section className="mt-10 rounded-[28px] border border-white/10 bg-slate-900/65 p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-200/70">
                How to use this shelf
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Pick the pace that matches your break
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-400">
              Some players want instant reactions, some want a slower warm-up.
              This page makes that choice clearer before the click.
            </p>
          </div>
        </section>

        {handbook ? (
          <section className="mt-12 space-y-8" aria-labelledby="category-handbook-heading">
            <div className="rounded-[30px] border border-cyan-100/12 bg-[#0a0d18]/90 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/75">
                {handbook.eyebrow}
              </p>
              <h2
                id="category-handbook-heading"
                className="mt-3 text-3xl font-black text-white"
              >
                {handbook.heading}
              </h2>
              <div className="mt-5 max-w-4xl space-y-4 text-sm leading-8 text-slate-300">
                {handbook.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-7 grid gap-4 md:grid-cols-3">
                {handbook.progression.map((step) => (
                  <div
                    key={step.stage}
                    className="flex flex-col justify-between rounded-[22px] border border-white/10 bg-white/[0.04] p-5"
                  >
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-200/80">
                        {step.stage}
                      </p>
                      <h3 className="mt-2 text-lg font-black text-white">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-7 text-slate-300">
                        {step.detail}
                      </p>
                    </div>
                    <Link
                      href={step.href}
                      className="mt-4 inline-flex text-sm font-black text-cyan-200 hover:text-orange-200"
                    >
                      {step.cta} →
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-slate-900/65 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-200/75">
                Quick comparison
              </p>
              <h2 className="mt-3 text-2xl font-black text-white">
                Compare all {games.length} {category.name.toLowerCase()} games
              </h2>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-[0.2em] text-slate-400">
                      <th className="py-3 pr-4">Game</th>
                      <th className="py-3 pr-4">Difficulty</th>
                      <th className="py-3 pr-4">Session</th>
                      <th className="py-3">Core focus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8 text-slate-300">
                    {games.map((game) => (
                      <tr key={game.slug}>
                        <td className="py-3.5 pr-4 font-bold text-white">
                          <Link
                            href={`/games/${game.slug}`}
                            className="text-cyan-200 hover:text-orange-200"
                          >
                            {game.title}
                          </Link>
                        </td>
                        <td className="py-3.5 pr-4">
                          {getGameDifficultyDisplay(game)}
                        </td>
                        <td className="py-3.5 pr-4">{game.estimatedSession}</td>
                        <td className="py-3.5">{game.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-[30px] border border-white/10 bg-[#0a0d18]/90 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/75">
                Collection FAQ
              </p>
              <h2 className="mt-3 text-2xl font-black text-white">
                Common questions about {category.name.toLowerCase()} games
              </h2>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {handbook.faq.map((item) => (
                  <div
                    key={item.question}
                    className="rounded-2xl border border-white/10 bg-white/[0.045] p-5"
                  >
                    <h3 className="font-bold text-white">{item.question}</h3>
                    <p className="mt-2 text-sm leading-7 text-slate-300">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {relatedGuides.length ? (
          <section
            className="mt-10 rounded-[30px] border border-cyan-200/12 bg-cyan-300/[0.045] p-6 sm:p-8"
            aria-labelledby="collection-guides-heading"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
              Field-tested guides
            </p>
            <h2 id="collection-guides-heading" className="mt-3 text-3xl font-semibold text-white">
              Guides for this collection
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">
              Continue with a specific board problem, control technique, or recovery plan from the games on this shelf.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {relatedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="rounded-full border border-cyan-200/20 bg-cyan-300/10 px-5 py-3 text-sm font-black text-cyan-100 transition hover:border-cyan-200/40 hover:bg-cyan-300/20"
                >
                  {getGuideLinkLabel(guide)}
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <AdSlot
          label="Category page inline placement"
          slot={content.site.adSlots?.categoryInline}
          className="mt-10"
        />

        <section className="mt-10 rounded-[30px] border border-white/10 bg-slate-900/65 p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
                Want a different pace?
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-white">
                Players also bounce into these
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-400">
              Strong game portals do not trap people in one shelf. They make the
              next good click obvious.
            </p>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {otherGames.slice(0, 3).map((game) => (
              <GameCard key={game.slug} game={game} />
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
