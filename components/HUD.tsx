"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Roll from "./Roll";

// "↗" marks a link that leaves the current page; "←" leads back home.
const homeLinks = [
  { label: "About", href: "/#about" },
  { label: "Achievements ↗", href: "/achievements" },
  { label: "Contact", href: "/#contact" },
];

const subpageLinks = [
  { label: "← Home", href: "/" },
  { label: "Achievements", href: "/achievements" },
  { label: "Contact", href: "/#contact" },
];

function colomboTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

export default function HUD() {
  const clockRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const tickClock = () => {
      if (clockRef.current) clockRef.current.textContent = colomboTime();
    };
    tickClock();
    const id = window.setInterval(tickClock, 1000);

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0;
        if (progressRef.current) {
          progressRef.current.textContent = String(
            Math.round(p * 100),
          ).padStart(3, "0");
        }
        if (barRef.current) barRef.current.style.transform = `scaleY(${p})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.clearInterval(id);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const pathname = usePathname();
  const links = pathname === "/" ? homeLinks : subpageLinks;

  return (
    <>
      {/* keeps the nav legible over content on small screens */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[79] h-20 bg-gradient-to-b from-ink via-ink/70 to-transparent sm:hidden"
      />
      <div className="pointer-events-none fixed inset-0 z-[80] font-mono text-[11px] uppercase tracking-wider text-white mix-blend-difference">
        <div className="absolute left-5 right-5 top-5 flex items-start justify-between sm:left-8 sm:right-8 sm:top-7">
          <Link
            href="/"
            aria-label="Home"
            className="fade-in pointer-events-auto -m-3 p-3 text-sm font-semibold normal-case tracking-tight"
          >
            HD<sup className="ml-0.5 text-[8px] font-normal">©</sup>
          </Link>

          <nav className="-my-3 -mr-2 flex sm:gap-4">
            {links.map((link, i) => {
              const current = link.href === pathname;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  className={`roll-host fade-in pointer-events-auto flex items-center gap-1.5 px-2 py-3 ${
                    current ? "text-white/50" : ""
                  }`}
                  style={{ "--i": i + 1 } as React.CSSProperties}
                >
                  {current && (
                    <span
                      aria-hidden
                      className="h-1 w-1 rounded-full bg-white"
                    />
                  )}
                  <Roll text={link.label} />
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-7 left-8 right-8 hidden items-end justify-between sm:flex">
          <div
            className="fade-in flex flex-col gap-1 text-white/60"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <span>6.93°N — 79.86°E</span>
            <span>
              <span ref={clockRef} className="tabular-nums text-white">
                --:--:--
              </span>{" "}
              Colombo
            </span>
          </div>

          <div
            className="fade-in flex items-end gap-3"
            style={{ "--i": 5 } as React.CSSProperties}
          >
            <span ref={progressRef} className="tabular-nums">
              000
            </span>
            <span className="relative block h-10 w-px bg-white/25">
              <span
                ref={barRef}
                className="absolute inset-0 origin-top scale-y-0 bg-white"
              />
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
