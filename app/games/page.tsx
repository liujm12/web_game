import type { Metadata } from "next";

import { AdSlot } from "@/components/ad-slot";
import { GameCard } from "@/components/game-card";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  getCoreGames,
  getPublicGames,
  getSiteContent,
} from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";
import { buildGameCollectionStructuredData } from "@/lib/structured-data";

export const metadata: Metadata = buildSocialMetadata({
  title: "All Games | TurboArcade",
  description:
    "Browse TurboArcade's editorial core and tested browser-game collections, organized by play style instead of one endless shelf.",
  path: "/games",
});

export default async function AllGamesPage() {
  const content = await getSiteContent();
  const publicGames = getPublicGames(content);
  const coreGames = getCoreGames(content);
  const secondaryGames = publicGames.filter((game) => game.editorialTier === "B");

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <JsonLd
        data={buildGameCollectionStructuredData({
          title: "All Games | TurboArcade",
          description:
            "Browse TurboArcade's editorial core and tested browser-game collections.",
          path: "/games",
          games: publicGames,
        })}
      />
      <SiteHeader brandName={content.site.brandName} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <section className="rounded-[28px] border border-white/10 bg-slate-900/75 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
                All games · {publicGames.length} playable titles
              </p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
                A curated catalog of playable browser games
              </h1>
            </div>
            <p className="max-w-xl text-sm leading-6 text-slate-400">
              Start with eleven games that have the strongest original mechanics,
              guides, screenshots, and practical play guidance.
            </p>
          </div>
        </section>

        <section className="mt-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-orange-200/70">
                Editorial core
              </p>
              <h2 className="mt-1.5 text-2xl font-black text-white sm:text-3xl">
                Start with our eleven core games
              </h2>
            </div>
            <p className="hidden max-w-xl text-sm leading-6 text-slate-400 md:block">
              Click any card to launch straight into the game with strategy notes and guides below.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {coreGames.map((game) => (
              <GameCard key={game.slug} game={game} />
            ))}
          </div>
        </section>

        <AdSlot
          label="All games inline placement"
          slot={content.site.adSlots?.allGamesInline}
          className="mt-10"
        />

        {content.categories.map((category) => {
          const categoryGames = secondaryGames.filter(
            (game) => game.category === category.slug,
          );

          if (!categoryGames.length) return null;

          return (
            <section key={category.slug} className="mt-12">
              <div className="rounded-[28px] border border-cyan-100/12 bg-[#0a0d18]/88 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.38)]">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
                  Tested secondary catalog
                </p>
                <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <h2 className="text-3xl font-semibold text-white">
                    More {category.name} games
                  </h2>
                  <p className="max-w-xl text-sm leading-7 text-slate-400">
                    {category.description}
                  </p>
                </div>
              </div>
              <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                {categoryGames.map((game) => (
                  <GameCard key={game.slug} game={game} />
                ))}
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter
        brandName={content.site.brandName}
        supportEmail={content.site.supportEmail}
      />
    </div>
  );
}
