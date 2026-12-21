"use client";

import { useEffect, useRef } from "react";

const rows = [
  ["TypeScript", "Go", "Python", "C++", "PostgreSQL", "Redis", "MongoDB"],
  ["Linux", "Docker", "Nginx", "Node.js", "Next.js", "Flutter", "Git"],
];

function Row({
  items,
  dir,
  trackRef,
}: {
  items: string[];
  dir: 1 | -1;
  trackRef: (el: HTMLDivElement | null) => void;
}) {
  const sequence = (
    <div className="flex shrink-0 items-center">
      {items.map((item) => (
        <span key={item} className="flex items-center">
          <span className="outline-text px-[0.18em]" data-cursor>
            {item}
          </span>
          <span
            aria-hidden
            className={`mx-[0.25em] inline-block h-[0.14em] w-[0.14em] rounded-full ${
              dir === 1 ? "bg-signal" : "bg-paper/30"
            }`}
          />
        </span>
      ))}
    </div>
  );

  return (
    <div className="flex overflow-hidden">
      <div ref={trackRef} className="flex will-change-transform">
        {sequence}
        <div aria-hidden className="flex">
          {sequence}
        </div>
      </div>
    </div>
  );
}

export default function Marquee() {
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let lastY = scrollY;
    let velocity = 0;
    let direction = 1;
    const offsets = [0, 0];
    let visible = true;

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (sectionRef.current) io.observe(sectionRef.current);

    const loop = () => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      velocity += (dy - velocity) * 0.1;
      if (Math.abs(dy) > 0.5) direction = dy > 0 ? 1 : -1;

      if (visible) {
        const speed = reduced
          ? 0
          : 0.6 + Math.min(Math.abs(velocity) * 0.35, 18);
        tracks.current.forEach((track, i) => {
          if (!track) return;
          const half = track.scrollWidth / 2;
          const sign = i === 0 ? -1 : 1;
          offsets[i] += speed * direction * sign;
          // wrap into (-half, 0]
          offsets[i] = ((offsets[i] % half) - half) % half;
          const skew = Math.max(Math.min(velocity * -0.25, 8), -8);
          track.style.transform = `translate3d(${offsets[i]}px,0,0) skewX(${reduced ? 0 : skew}deg)`;
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section
      id="stack"
      ref={sectionRef}
      aria-label="Stack"
      className="relative flex flex-col gap-[1vw] overflow-hidden border-y border-line py-[8vw] text-[clamp(3.5rem,11vw,12rem)] font-semibold leading-[1.02] tracking-[-0.05em]"
    >
      <ul className="sr-only">
        {rows.flat().map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      {rows.map((items, i) => (
        <div key={i} aria-hidden>
          <Row
            items={items}
            dir={i === 0 ? 1 : -1}
            trackRef={(el) => {
              tracks.current[i] = el;
            }}
          />
        </div>
      ))}
    </section>
  );
}
