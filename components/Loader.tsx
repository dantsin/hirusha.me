"use client";

import { useEffect, useRef, useState } from "react";

const DURATION = 1500;

export default function Loader() {
  const [gone, setGone] = useState(false);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;

    // Already hidden by CSS (html[data-skip]); just make sure the intro plays.
    if ("skip" in html.dataset) {
      html.dataset.ready = "";
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      // ease-in-out with a little hesitation near the end
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const value = Math.round(e * 100);

      if (countRef.current) {
        countRef.current.textContent = String(value).padStart(3, "0");
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${e})`;
      }

      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        rootRef.current?.classList.add("is-out");
        html.dataset.ready = "";
        try {
          sessionStorage.setItem("hd-seen", "1");
        } catch {}
        window.setTimeout(() => setGone(true), 1200);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;

  return (
    <div
      id="loader"
      ref={rootRef}
      aria-hidden
      className="group fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-5 font-mono text-[11px] text-dim transition-[clip-path] duration-[1100ms] ease-in-out-quart [clip-path:inset(0_0_0_0)] sm:p-8 [&.is-out]:[clip-path:inset(0_0_100%_0)]"
    >
      <div className="flex justify-between">
        <span>HD</span>
        <span>6.93°N 79.86°E</span>
      </div>

      <div className="flex items-end justify-between gap-6">
        <span
          ref={countRef}
          className="text-[22vw] leading-[0.8] font-medium tracking-[-0.06em] text-paper tabular-nums transition-transform duration-700 ease-in-out-quart group-[.is-out]:-translate-y-[30%] sm:text-[14vw]"
        >
          000
        </span>
        <div className="mb-[2vw] h-px flex-1 bg-line">
          <div ref={barRef} className="h-px origin-left scale-x-0 bg-signal" />
        </div>
      </div>
    </div>
  );
}
