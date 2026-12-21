import Link from "next/link";
import AchievementList from "@/components/AchievementList";
import Roll from "@/components/Roll";
import { achievements } from "@/data/achievements";
import { isGold } from "@/lib/achievements";

export const metadata = {
  title: "Achievements — Hirusha Danthasinghe",
  description: "Competitions, certifications, awards, and other achievements.",
};

export default function AchievementsPage() {
  const golds = achievements.filter((a) => isGold(a.result)).length;
  const years = [...new Set(achievements.map((a) => a.year))].sort(
    (a, b) => b - a,
  );

  return (
    <main className="min-h-screen px-5 pb-32 sm:px-8">
      <header className="flex min-h-[78svh] flex-col justify-end pb-14 pt-32">
        <div className="mb-6 flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-dim">
          <span className="overflow-hidden">
            <span className="rise" style={{ "--i": 4 } as React.CSSProperties}>
              {years[years.length - 1]} — {years[0]}
            </span>
          </span>
          <div className="h-px flex-1 bg-line" />
          <span className="overflow-hidden">
            <span
              className="rise flex items-center gap-2"
              style={{ "--i": 5 } as React.CSSProperties}
            >
              <span className="h-2 w-2 rounded-full bg-signal" />
              <span className="text-paper">{golds} × 1st place</span>
            </span>
          </span>
        </div>

        <h1 className="flex flex-wrap items-end justify-between gap-x-6 text-[clamp(5rem,26vw,30rem)] font-semibold leading-[0.76] tracking-[-0.07em]">
          <span className="sr-only">Achievements</span>
          <span
            aria-hidden
            className="-mr-[0.1em] overflow-hidden pb-[0.04em] pr-[0.1em] pt-[0.14em]"
          >
            <span className="rise tabular-nums">{achievements.length}</span>
          </span>
          <span
            aria-hidden
            className="-mr-[0.15em] overflow-hidden pb-[0.1em] pr-[0.15em] pt-[0.1em] font-serif text-[0.3em] font-normal italic leading-none tracking-[-0.02em] text-signal"
          >
            <span className="rise" style={{ "--i": 2 } as React.CSSProperties}>
              achievements
            </span>
          </span>
        </h1>
      </header>

      <div className="fade-in">
        <AchievementList />
      </div>

      <div className="mt-20 flex">
        <Link
          href="/"
          className="roll-host -mx-2 px-2 py-3 font-mono text-[11px] uppercase tracking-wider text-dim transition-colors hover:text-paper"
        >
          <Roll text="← Back home" />
        </Link>
      </div>
    </main>
  );
}
