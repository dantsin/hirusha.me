import Terrain from "./Terrain";

const NAME = "HIRUSHA";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex h-[100svh] min-h-[560px] flex-col justify-end overflow-hidden px-5 pb-20 sm:px-8 sm:pb-24"
    >
      <Terrain className="absolute inset-0 h-full w-full" />

      {/* soft fade so the name sits on clean ground */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-ink via-ink/80 to-transparent" />

      <div className="relative">
        <div className="mb-4 flex items-end justify-between font-mono text-[11px] uppercase tracking-wider text-dim sm:mb-6">
          <span className="overflow-hidden">
            <span className="rise" style={{ "--i": 6 } as React.CSSProperties}>
              Backend <span className="text-signal">/</span> Infrastructure
            </span>
          </span>
          <span className="overflow-hidden">
            <span className="rise" style={{ "--i": 7 } as React.CSSProperties}>
              ©2026
            </span>
          </span>
        </div>

        <h1
          aria-label="Hirusha Danthasinghe"
          className="-ml-[0.02em] -mr-[0.08em] flex justify-between overflow-hidden pr-[0.06em] -mt-[0.08em] pb-[0.04em] pt-[0.14em] text-[21.6vw] font-semibold leading-[0.76] tracking-[-0.04em] text-paper"
        >
          {[...NAME].map((c, i) => (
            <span
              key={i}
              aria-hidden
              className="rise"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="glyph" data-cursor>
                {c}
              </span>
            </span>
          ))}
        </h1>
      </div>
    </section>
  );
}
