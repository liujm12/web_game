import Link from "next/link";

import type { GameRecord, SiteSettings } from "@/lib/site-content";

type HomeHeroProps = {
  site: SiteSettings;
  featuredGame: GameRecord;
};

const playerValueItems = [
  { value: "No download", label: "Open a tab and go" },
  { value: "Phone friendly", label: "Built for quick thumb play" },
  { value: "Quick sessions", label: "Most runs finish in under 2 minutes" },
];

export function HomeHero({ site, featuredGame }: HomeHeroProps) {
  return (
    <div className="relative w-full min-w-0 overflow-hidden rounded-[26px] border border-cyan-100/15 bg-[#070a16] px-5 py-5 shadow-[0_24px_70px_rgba(2,6,23,0.45)] sm:px-7 sm:py-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#22d3ee,#38bdf8,#6366f1)]" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <p className="inline-flex rounded-full border border-cyan-100/20 bg-cyan-300/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-cyan-100">
              Free browser games for quick breaks
            </p>
            <span className="text-xs font-semibold text-slate-400">
              {site.brandName} · Instant play
            </span>
          </div>
          <h1 className="mt-3 text-3xl leading-[1.04] font-black tracking-tight text-balance text-white sm:text-4xl lg:text-[42px]">
            Play in your browser. No waiting around.
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-400 sm:text-sm">
            {playerValueItems.map((item) => (
              <span key={item.value} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                <strong className="font-bold text-white">{item.value}</strong>
                <span className="hidden sm:inline">· {item.label}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <Link
            href={`/games/${featuredGame.slug}`}
            className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-black text-cyan-950 shadow-[0_12px_28px_rgba(34,211,238,0.28)] transition hover:-translate-y-0.5 hover:bg-cyan-200 active:translate-y-0 sm:px-6"
          >
            {`Play ${featuredGame.title} now`}
          </Link>
          <Link
            href="/games"
            className="rounded-full border border-cyan-100/20 bg-white/[0.045] px-5 py-3 text-sm font-bold text-cyan-100 transition hover:-translate-y-0.5 hover:bg-cyan-300/10 active:translate-y-0"
          >
            Browse all games
          </Link>
        </div>
      </div>
    </div>
  );
}
