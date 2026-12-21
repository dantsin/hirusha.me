"use client";

import { useEffect, useRef } from "react";

type Word = { t: string; serif?: boolean };

const words: Word[] = [
  { t: "I" },
  { t: "build" },
  { t: "what" },
  { t: "runs" },
  { t: "behind", serif: true },
  { t: "the", serif: true },
  { t: "screen", serif: true },
  { t: "—" },
  { t: "servers," },
  { t: "pipelines" },
  { t: "and" },
  { t: "the" },
  { t: "quiet", serif: true },
  { t: "systems" },
  { t: "that" },
  { t: "keep" },
  { t: "everything" },
  { t: "up." },
];

export default function Statement() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - innerHeight;
      const p = Math.min(Math.max(-rect.top / (total || 1), 0), 1);
      const n = words.length;
      const head = p * (n + 2) - 1;
      wordRefs.current.forEach((span, i) => {
        if (!span) return;
        const v = Math.min(Math.max(head - i + 1, 0), 1);
        span.style.opacity = String(0.12 + v * 0.88);
        span.style.transform = `translateY(${(1 - v) * 0.12}em)`;
      });
      if (lineRef.current) lineRef.current.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="about" ref={wrapRef} className="relative h-[240vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-5 sm:px-8">
        <div className="mb-10 flex items-center gap-4 font-mono text-[11px] uppercase tracking-wider text-dim">
          <span>(01) About</span>
          <div className="h-px flex-1 bg-line">
            <div
              ref={lineRef}
              className="h-px origin-left scale-x-0 bg-signal"
            />
          </div>
        </div>

        <p className="max-w-[17ch] text-[clamp(2.6rem,7.4vw,9rem)] font-medium leading-[0.98] tracking-[-0.045em] sm:max-w-[16ch]">
          {words.map((w, i) => (
            <span key={i}>
              <span
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className={`inline-block opacity-[0.12] will-change-transform ${
                  w.serif
                    ? "font-serif font-normal italic tracking-[-0.02em] text-signal"
                    : ""
                }`}
              >
                {w.t}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
