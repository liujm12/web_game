import { PatrolEscapeVehicleSvg } from "@/components/patrol-escape-vehicle-svg";
import { patrolEscapeLevels } from "@/data/patrol-escape-levels";

export function PatrolEscapeBoardDiagram({ levelId }: { levelId: number }) {
  const level = patrolEscapeLevels.find((candidate) => candidate.id === levelId);
  if (!level) return null;

  return (
    <figure className="rounded-[24px] border border-cyan-200/12 bg-slate-950/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-black text-white">Level {level.id}: {level.title}</h3>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">{level.difficulty} · Par {level.par}</p>
      </div>
      <div
        role="img"
        aria-label={`Initial layout for Patrol Escape level ${level.id}, ${level.title}`}
        data-patrol-level={level.id}
        data-keep-dark="true"
        className="patrol-asphalt relative mt-4 aspect-square overflow-hidden rounded-[20px] border-4 border-slate-700/90 shadow-inner"
      >
        <div className="absolute inset-0 grid grid-cols-6 grid-rows-6" aria-hidden="true">
          {Array.from({ length: 36 }, (_, index) => {
            const isExitRow = Math.floor(index / 6) === 2;
            return (
              <span
                key={index}
                className={`border border-dashed ${
                  isExitRow
                    ? "border-cyan-300/15 bg-cyan-400/[0.04]"
                    : "border-white/[0.06]"
                }`}
              />
            );
          })}
        </div>
        <div
          className="pointer-events-none absolute -right-px top-[33.333%] flex h-[16.667%] w-[8%] items-center justify-center border-y border-cyan-300/60 bg-cyan-400/20 shadow-[0_0_20px_rgba(34,211,238,0.45)]"
          aria-hidden="true"
        >
          <span className="text-[8px] font-black text-cyan-200">»</span>
        </div>
        <span className="pointer-events-none absolute right-2 top-[29%] text-[8px] font-black uppercase tracking-widest text-cyan-200 sm:text-[10px]">Exit</span>
        {level.vehicles.map((vehicle) => {
          const width = vehicle.orientation === "horizontal" ? vehicle.length * (100 / 6) : 100 / 6;
          const height = vehicle.orientation === "vertical" ? vehicle.length * (100 / 6) : 100 / 6;

          return (
            <div
              key={vehicle.id}
              title={vehicle.label}
              className="absolute z-10 flex items-center justify-center p-[2px] sm:p-[3px]"
              style={{
                left: `${vehicle.col * (100 / 6)}%`,
                top: `${vehicle.row * (100 / 6)}%`,
                width: `${width}%`,
                height: `${height}%`,
              }}
            >
              <PatrolEscapeVehicleSvg
                vehicle={vehicle}
                idPrefix={`diagram-${level.id}`}
              />
            </div>
          );
        })}
      </div>
      <figcaption className="mt-3 text-xs leading-6 text-slate-400">
        Initial board generated from the same level data used by the playable game. Vehicle positions are not reconstructed from memory.
      </figcaption>
    </figure>
  );
}
