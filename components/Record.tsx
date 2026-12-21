import Link from "next/link";
import { achievements } from "@/data/achievements";
import { formatResult, isGold, resultWeight } from "@/lib/achievements";
import InView from "./InView";
import Roll from "./Roll";

const firstYear = Math.min(...achievements.map((a) => a.year));

// Strongest results first, most recent breaking ties.
const highlights = [...achievements]
  .sort(
    (a, b) =>
      resultWeight(b.result) - resultWeight(a.result) || b.year - a.year,
  )
  .slice(0, 5);

export default function Record() {
  return (
    <InView
      as="section"
      id="achievements"
      className="relative px-5 py-24 sm:px-8 sm:py-[16vh]"
    >
      <div className="mb-12 flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-dim sm:mb-16">
        <span>(02) Achievements</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* count */}
        <div className="inview lg:sticky lg:top-32 lg:self-start">
          <span className="block text-[clamp(7rem,30vw,20rem)] font-semibold leading-[0.78] tracking-[-0.07em] tabular-nums">
            {achievements.length}
          </span>
          <p className="mt-5 font-serif text-2xl italic text-paper/60 sm:text-3xl">
            wins, finals &amp; awards
            <br />
            since {firstYear}
          </p>
        </div>

        {/* highlights */}
        <div>
          <ol className="border-t border-line">
            {highlights.map((a, i) => {
              const gold = isGold(a.result);
              return (
                <li
                  key={a.id}
                  className="inview group relative overflow-hidden border-b border-line"
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-out-expo group-hover:scale-y-100" />
                  <div className="relative grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 px-1 py-5 transition-colors duration-300 group-hover:text-ink sm:grid-cols-[9.5rem_1fr_auto] sm:px-3 sm:py-7">
                    <span
                      className={`col-span-2 flex items-center gap-2 font-serif text-xl italic sm:col-span-1 sm:text-2xl ${
                        gold
                          ? "text-signal group-hover:text-ink"
                          : "text-paper/55 group-hover:text-ink/60"
                      }`}
                    >
                      {gold && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-signal group-hover:bg-ink" />
                      )}
                      {formatResult(a.result)}
                    </span>
                    <span className="text-[clamp(1.35rem,2.6vw,2.3rem)] font-medium leading-tight tracking-[-0.035em]">
                      {a.title}
                    </span>
                    <span className="font-mono text-[11px] text-dim tabular-nums group-hover:text-ink/50">
                      {a.year}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          <Link
            href="/achievements"
            className="roll-host group mt-10 inline-flex items-center gap-4 rounded-full border border-paper/25 py-3 pl-6 pr-3 font-mono text-[11px] uppercase tracking-wider transition-colors hover:border-signal"
          >
            <Roll text={`See all ${achievements.length}`} />
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper text-sm text-ink transition-[background-color,transform] duration-500 ease-out-expo group-hover:rotate-45 group-hover:bg-signal">
              ↗
            </span>
          </Link>
        </div>
      </div>
    </InView>
  );
}
