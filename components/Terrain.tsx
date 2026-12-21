"use client";

import { useEffect, useRef } from "react";

/* ---------- compact 3D gradient noise (Perlin, improved) ---------- */
const P = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function grad(h: number, x: number, y: number, z: number) {
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
}
function noise(x: number, y: number, z: number) {
  const X = Math.floor(x) & 255,
    Y = Math.floor(y) & 255,
    Z = Math.floor(z) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  z -= Math.floor(z);
  const u = fade(x),
    v = fade(y),
    w = fade(z);
  const A = P[X] + Y,
    AA = P[A] + Z,
    AB = P[A + 1] + Z,
    B = P[X + 1] + Y,
    BA = P[B] + Z,
    BB = P[B + 1] + Z;
  return lerp(
    lerp(
      lerp(grad(P[AA] & 15, x, y, z), grad(P[BA] & 15, x - 1, y, z), u),
      lerp(grad(P[AB] & 15, x, y - 1, z), grad(P[BB] & 15, x - 1, y - 1, z), u),
      v,
    ),
    lerp(
      lerp(
        grad(P[AA + 1] & 15, x, y, z - 1),
        grad(P[BA + 1] & 15, x - 1, y, z - 1),
        u,
      ),
      lerp(
        grad(P[AB + 1] & 15, x, y - 1, z - 1),
        grad(P[BB + 1] & 15, x - 1, y - 1, z - 1),
        u,
      ),
      v,
    ),
    w,
  );
}

/**
 * Stacked ridgelines with occlusion. Each line is a slice of a slowly
 * drifting noise field; the cursor pushes a ridge up beneath it.
 */
export default function Terrain({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      running = true;
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, k: 0, tk: 0 };
    let intro = 0;
    let scrollFade = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      mouse.tk = 1;
      if (mouse.x < -999) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
    };
    const onLeave = () => (mouse.tk = 0);
    const onScroll = () => {
      scrollFade = Math.min(Math.max(scrollY / (h || 1), 0), 1);
    };

    const draw = (time: number) => {
      const t = reduced ? 12 : time * 0.00012;
      const ready = "ready" in document.documentElement.dataset;
      if (ready) intro += (1 - intro) * 0.025;

      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      mouse.k += (mouse.tk - mouse.k) * 0.05;

      ctx.clearRect(0, 0, w, h);

      const mobile = w < 640;
      const rows = mobile ? 22 : 44;
      const step = mobile ? 5 : 6;
      const top = h * 0.16;
      const bottom = h * 0.92;
      const gap = (bottom - top) / rows;
      const amp = gap * (mobile ? 5 : 9) * intro * (1 - scrollFade * 0.7);
      const cx = w * 0.5;
      const spread = w * (mobile ? 0.34 : 0.26);
      const mr = mobile ? 90 : 160;

      for (let i = 0; i < rows; i++) {
        const y0 = top + i * gap;
        const depth = i / (rows - 1); // 0 back → 1 front
        const zOff = i * 0.14;

        ctx.beginPath();
        let first = true;

        for (let x = -step; x <= w + step; x += step) {
          const dx = (x - cx) / spread;
          // two-peak envelope, offset so it isn't symmetric
          const env =
            Math.exp(-dx * dx) * 0.9 +
            Math.exp(-Math.pow((x - w * 0.78) / (spread * 0.6), 2)) * 0.45;

          let n =
            noise(x * 0.0042, zOff, t) * 1.0 +
            noise(x * 0.011, zOff * 2.1, t * 1.7) * 0.35;
          n = Math.max(n + 0.18, 0);

          // cursor ridge
          const mdx = x - mouse.x;
          const mdy = y0 - mouse.y;
          const md = Math.exp(
            -(mdx * mdx) / (mr * mr) - (mdy * mdy) / (mr * mr * 0.6),
          );

          const lift = env * n * amp + md * mouse.k * gap * 5 * intro;
          const y = y0 - lift;

          if (first) {
            ctx.moveTo(x, y);
            first = false;
          } else ctx.lineTo(x, y);
        }

        // occlude what's behind
        ctx.lineTo(w + step, h);
        ctx.lineTo(-step, h);
        ctx.closePath();
        ctx.fillStyle = "#0a0a0a";
        ctx.fill();

        const a = (0.12 + depth * 0.5) * (0.35 + intro * 0.65);
        const base = `rgba(236,235,230,${a})`;
        // glow only the stretch of line near the cursor
        const near =
          Math.exp(-((y0 - mouse.y) ** 2) / (mr * mr * 0.5)) * mouse.k * intro;
        if (near > 0.04) {
          const g = ctx.createLinearGradient(
            mouse.x - mr * 1.6,
            0,
            mouse.x + mr * 1.6,
            0,
          );
          const hotA = Math.min(a + near, 1);
          g.addColorStop(0, base);
          g.addColorStop(0.5, `rgba(200,255,46,${hotA})`);
          g.addColorStop(1, base);
          ctx.strokeStyle = g;
        } else {
          ctx.strokeStyle = base;
        }
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      if (running && !reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    onScroll();

    const io = new IntersectionObserver(([entry]) => {
      const was = running;
      running = entry.isIntersecting;
      if (running && !was && !reduced) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) {
        intro = 1;
        draw(0);
      }
    });
    ro.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });

    if (reduced) {
      intro = 1;
      draw(0);
    } else raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
