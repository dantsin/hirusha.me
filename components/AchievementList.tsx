"use client";

import { useMemo, useState } from "react";
import { achievements, type AchievementCategory } from "@/data/achievements";
import { formatResult, isGold } from "@/lib/achievements";

type Filter = "all" | AchievementCategory | "gold";

const filters: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Competitions", value: "competition" },
  { label: "Awards", value: "award" },
  { label: "Other", value: "other" },
  { label: "Gold", value: "gold" },
];

function matches(filter: Filter) {
  if (filter === "all") return achievements;
  if (filter === "gold") return achievements.filter((a) => isGold(a.result));
  return achievements.filter((a) => a.category === filter);
}

export default function AchievementList() {
  const [filter, setFilter] = useState<Filter>("all");

  const list = useMemo(() => matches(filter), [filter]);

  const years = [...new Set(list.map((a) => a.year))];

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-wider">
        {filters
          .filter((f) => matches(f.value).length > 0)
          .map((f) => {
            const on = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={on}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 transition-colors ${
                  on
                    ? "border-paper bg-paper text-ink"
                    : "border-line text-dim hover:border-paper/40 hover:text-paper"
                }`}
              >
                {f.value === "gold" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                )}
                {f.label}
                <sup className="tabular-nums opacity-60">
                  {matches(f.value).length}
                </sup>
              </button>
            );
          })}
      </div>

      <div className="border-t border-line">
        {years.map((year) => (
          <div
            key={year}
            className="grid grid-cols-1 border-b border-line md:grid-cols-[minmax(0,16rem)_1fr]"
          >
            <div className="pt-6 md:pt-8">
              <span className="sticky top-24 block text-6xl font-semibold leading-none tracking-[-0.06em] text-paper/15 md:text-8xl">
                {year}
              </span>
            </div>

            <div>
              {list
                .filter((a) => a.year === year)
                .map((a, i) => {
                  const gold = isGold(a.result);
                  return (
                    <article
                      key={a.id}
                      tabIndex={0}
                      className="group relative overflow-hidden border-t border-line outline-none md:first:border-t-0"
                    >
                      <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 ease-out-expo group-hover:scale-y-100 group-focus-visible:scale-y-100" />
                      <div className="relative grid grid-cols-[2.5rem_1fr] gap-x-4 px-2 py-6 transition-colors duration-300 group-hover:text-ink group-focus-visible:text-ink sm:grid-cols-[3rem_1fr_auto] sm:px-4 sm:py-8">
                        <span className="pt-2 font-mono text-[11px] text-dim group-hover:text-ink/50">
                          {String(i + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <h2 className="text-[clamp(1.5rem,3vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.035em]">
                            {a.title}
                          </h2>

                          <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out-expo group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                            <div className="overflow-hidden">
                              <p className="max-w-xl pt-4 text-sm leading-6 text-paper/55 group-hover:text-ink/70 group-focus-visible:text-ink/70">
                                {a.description}
                              </p>
                              <p className="pt-3 font-mono text-[10px] uppercase tracking-wider text-dim group-hover:text-ink/50 group-focus-visible:text-ink/50">
                                {a.organization}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`mt-2 block font-serif text-xl italic sm:hidden ${
                              gold
                                ? "text-signal group-hover:text-ink"
                                : "text-paper/50 group-hover:text-ink/70"
                            }`}
                          >
                            {formatResult(a.result)}
                          </span>
                        </div>

                        <span
                          className={`hidden items-center gap-2 self-start pt-1 font-serif text-2xl italic sm:flex ${
                            gold
                              ? "text-signal group-hover:text-ink"
                              : "text-paper/50 group-hover:text-ink/70"
                          }`}
                        >
                          {gold && (
                            <span className="h-2 w-2 rounded-full bg-signal group-hover:bg-ink" />
                          )}
                          {formatResult(a.result)}
                        </span>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
