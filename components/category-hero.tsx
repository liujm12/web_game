import type { CategoryRecord } from "@/lib/site-content";

type CategoryHeroProps = {
  category: CategoryRecord;
  gameCount: number;
};

export function CategoryHero({ category, gameCount }: CategoryHeroProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/75 px-5 py-5 sm:px-7 sm:py-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200/70">
            <span>Category spotlight</span>
            <span aria-hidden="true" className="text-orange-200/50">/</span>
            <span className="tracking-[0.18em] text-slate-300">{`${gameCount} quick games ready`}</span>
          </div>
          <h1 className="mt-2.5 text-3xl font-black tracking-tight text-white sm:text-4xl">
            {`${category.name} games for fast starts`}
          </h1>
          <p className="mt-2 text-sm leading-7 text-slate-300 sm:text-base">
            {category.description}
          </p>
        </div>
        <ul aria-label="Category details" className="grid shrink-0 gap-1.5 text-xs sm:text-sm">
          <li className="flex items-center gap-2 text-cyan-100">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-sm bg-cyan-300" />
            <span className="font-semibold">{category.highlight}</span>
          </li>
          <li className="flex items-center gap-2 text-slate-300">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-sm bg-orange-300" />
            <span>Best when you want something simple and immediate</span>
          </li>
        </ul>
      </div>
    </section>
  );
}
