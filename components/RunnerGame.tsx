"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "running" | "over";

type Obstacle = {
  kind: "rack" | "packet";
  x: number;
  y: number;
  w: number;
  h: number;
};

const HEIGHT = 180;
const GROUND = HEIGHT - 24;
const PLAYER_X = 40;

const STAND = { w: 22, h: 26 };
const DUCK = { w: 28, h: 14 };

const GRAVITY = 2400;
const JUMP_VELOCITY = -720;
const JUMP_CUT = -300;

const START_SPEED = 320;
const MAX_SPEED = 820;
const ACCEL = 9;

const HI_KEY = "runner-hi";

const COLORS = {
  accent: "#a8c98b",
  bg: "#050505",
  ground: "#2a2a2a",
  speck: "#333",
  rack: "#5a5a5a",
  rackLine: "#3a3a3a",
  packet: "#8a8a8a",
  trail: "#3a3a3a",
  dead: "#d97a6c",
};

const pad = (n: number) => Math.floor(n).toString().padStart(5, "0");

export default function RunnerGame() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const hiRef = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext("2d")!;

    let width = 600;
    let raf = 0;
    let last = 0;

    const g = {
      status: "idle" as Status,
      y: GROUND - STAND.h,
      vy: 0,
      grounded: true,
      ducking: false,
      jumpHeld: false,
      speed: START_SPEED,
      distance: 0,
      score: 0,
      hi: 0,
      nextSpawn: 0,
      obstacles: [] as Obstacle[],
      specks: [] as { x: number; y: number }[],
      legTimer: 0,
      legFrame: 0,
      overAt: 0,
    };

    g.hi = Number(localStorage.getItem(HI_KEY)) || 0;
    if (hiRef.current) hiRef.current.textContent = `HI ${pad(g.hi)}`;

    const setGameStatus = (s: Status) => {
      g.status = s;
      setStatus(s);
    };

    const resize = () => {
      width = Math.max(280, wrap.clientWidth);
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(HEIGHT * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${HEIGHT}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (g.specks.length === 0) {
        for (let x = 0; x < width + 40; x += 18 + Math.random() * 40) {
          g.specks.push({ x, y: GROUND + 4 + Math.random() * 14 });
        }
      }
      draw();
    };

    const reset = () => {
      g.y = GROUND - STAND.h;
      g.vy = 0;
      g.grounded = true;
      g.ducking = false;
      g.speed = START_SPEED;
      g.distance = 0;
      g.score = 0;
      g.obstacles = [];
      g.nextSpawn = width * 0.6;
    };

    const playerBox = () => {
      const size = g.ducking && g.grounded ? DUCK : STAND;
      return {
        x: PLAYER_X,
        y: g.grounded ? GROUND - size.h : g.y,
        w: size.w,
        h: size.h,
      };
    };

    const spawn = () => {
      const canFly = g.score > 250;
      if (canFly && Math.random() < 0.3) {
        // Low packets can be ducked or jumped. High ones only need you to stay down.
        const low = Math.random() < 0.6;
        g.obstacles.push({
          kind: "packet",
          x: width + 10,
          y: low ? GROUND - 30 : GROUND - 62,
          w: 26,
          h: 12,
        });
      } else {
        const count = 1 + Math.floor(Math.random() * (g.score > 400 ? 3 : 2));
        let x = width + 10;
        for (let i = 0; i < count; i++) {
          const w = 10 + Math.floor(Math.random() * 4);
          const h = 22 + Math.floor(Math.random() * 20);
          g.obstacles.push({ kind: "rack", x, y: GROUND - h, w, h });
          x += w + 3;
        }
      }
      const gapSeconds = 0.65 + Math.random() * 0.75;
      g.nextSpawn = Math.max(260, g.speed * gapSeconds);
    };

    const hits = (a: Obstacle, b: ReturnType<typeof playerBox>) => {
      const p = 3;
      return (
        a.x + p < b.x + b.w - p &&
        a.x + a.w - p > b.x + p &&
        a.y + p < b.y + b.h - p &&
        a.y + a.h - p > b.y + p
      );
    };

    const update = (dt: number) => {
      g.speed = Math.min(MAX_SPEED, g.speed + ACCEL * dt);
      const dx = g.speed * dt;
      g.distance += dx;
      g.score = g.distance / 10;

      // Player physics
      if (!g.grounded) {
        if (!g.jumpHeld && g.vy < JUMP_CUT) g.vy = JUMP_CUT;
        g.vy += GRAVITY * dt * (g.ducking ? 2.2 : 1);
        g.y += g.vy * dt;
        if (g.y >= GROUND - STAND.h) {
          g.y = GROUND - STAND.h;
          g.vy = 0;
          g.grounded = true;
        }
      }

      g.legTimer += dt;
      if (g.legTimer > 0.09) {
        g.legTimer = 0;
        g.legFrame ^= 1;
      }

      // World
      for (const s of g.specks) {
        s.x -= dx;
        if (s.x < -4) {
          s.x += width + 40;
          s.y = GROUND + 4 + Math.random() * 14;
        }
      }

      for (const o of g.obstacles) o.x -= dx * (o.kind === "packet" ? 1.08 : 1);
      g.obstacles = g.obstacles.filter((o) => o.x + o.w > -20);

      g.nextSpawn -= dx;
      if (g.nextSpawn <= 0) spawn();

      const box = playerBox();
      if (g.obstacles.some((o) => hits(o, box))) {
        g.overAt = performance.now();
        if (g.score > g.hi) {
          g.hi = Math.floor(g.score);
          localStorage.setItem(HI_KEY, String(g.hi));
          if (hiRef.current) hiRef.current.textContent = `HI ${pad(g.hi)}`;
        }
        setGameStatus("over");
      }

      if (scoreRef.current) scoreRef.current.textContent = pad(g.score);
    };

    const drawPlayer = () => {
      const b = playerBox();
      const dead = g.status === "over";
      const legs = g.grounded && g.status === "running" ? g.legFrame : 0;
      ctx.fillStyle = COLORS.accent;

      if (g.ducking && g.grounded) {
        ctx.fillRect(b.x, b.y + 4, 18, 6);
        ctx.fillRect(b.x + 16, b.y, 12, 9);
        ctx.fillRect(b.x + 3, b.y + 10, 4, legs ? 4 : 2);
        ctx.fillRect(b.x + 12, b.y + 10, 4, legs ? 2 : 4);
        ctx.fillStyle = dead ? COLORS.dead : COLORS.bg;
        ctx.fillRect(b.x + 22, b.y + 2, 3, 3);
        return;
      }

      ctx.fillRect(b.x + 10, b.y, 2, 3); // antenna
      ctx.fillRect(b.x + 4, b.y + 3, 15, 10); // head
      ctx.fillRect(b.x + 2, b.y + 13, 18, 7); // body
      if (g.grounded) {
        ctx.fillRect(b.x + 5, b.y + 20, 4, legs ? 6 : 4);
        ctx.fillRect(b.x + 13, b.y + 20, 4, legs ? 4 : 6);
      } else {
        ctx.fillRect(b.x + 5, b.y + 20, 4, 4);
        ctx.fillRect(b.x + 13, b.y + 20, 4, 4);
      }
      ctx.fillStyle = dead ? COLORS.dead : COLORS.bg;
      ctx.fillRect(b.x + 13, b.y + 6, 3, 3); // eye
    };

    const drawObstacle = (o: Obstacle) => {
      if (o.kind === "rack") {
        ctx.fillStyle = COLORS.rack;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = COLORS.rackLine;
        for (let y = o.y + 5; y < o.y + o.h - 2; y += 6) {
          ctx.fillRect(o.x + 2, y, o.w - 4, 1);
        }
        ctx.fillStyle = COLORS.accent;
        ctx.fillRect(o.x + o.w - 4, o.y + 2, 2, 2); // status LED
      } else {
        ctx.fillStyle = COLORS.trail;
        ctx.fillRect(o.x + o.w + 3, o.y + 3, 8, 1);
        ctx.fillRect(o.x + o.w + 5, o.y + 8, 10, 1);
        ctx.fillStyle = COLORS.packet;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = COLORS.bg;
        ctx.beginPath();
        ctx.moveTo(o.x + 2, o.y + 2);
        ctx.lineTo(o.x + o.w / 2, o.y + 7);
        ctx.lineTo(o.x + o.w - 2, o.y + 2);
        ctx.lineTo(o.x + o.w - 4, o.y + 2);
        ctx.lineTo(o.x + o.w / 2, o.y + 5);
        ctx.lineTo(o.x + 4, o.y + 2);
        ctx.fill();
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, HEIGHT);
      ctx.fillStyle = COLORS.ground;
      ctx.fillRect(0, GROUND, width, 1);
      ctx.fillStyle = COLORS.speck;
      for (const s of g.specks) ctx.fillRect(s.x, s.y, 3, 1);
      for (const o of g.obstacles) drawObstacle(o);
      drawPlayer();
    };

    const loop = (t: number) => {
      // Clamp dt so a backgrounded tab doesn't teleport everything.
      const dt = Math.min(0.033, (t - last) / 1000 || 0);
      last = t;
      if (g.status === "running") update(dt);
      draw();
      if (g.status === "running") raf = requestAnimationFrame(loop);
    };

    const start = () => {
      reset();
      setGameStatus("running");
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    };

    const jump = () => {
      if (g.status === "idle") return start();
      if (g.status === "over") {
        if (performance.now() - g.overAt > 400) start();
        return;
      }
      g.jumpHeld = true;
      if (g.grounded) {
        g.grounded = false;
        g.y = GROUND - STAND.h;
        g.vy = JUMP_VELOCITY;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!e.repeat) jump();
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        e.preventDefault();
        g.ducking = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        g.jumpHeld = false;
      } else if (e.code === "ArrowDown" || e.code === "KeyS") {
        g.ducking = false;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      e.preventDefault();
      jump();
    };
    const onPointerUp = () => {
      g.jumpHeld = false;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    wrap.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      wrap.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <div className="font-mono text-xs">
      <div className="mb-3 flex justify-between text-neutral-600">
        <span>
          <span className="text-neutral-700">&gt;</span> ./find-page
        </span>
        <span className="flex gap-4">
          <span ref={hiRef} className="text-neutral-700">
            HI 00000
          </span>
          <span ref={scoreRef} className="text-neutral-400">
            00000
          </span>
        </span>
      </div>

      <div
        ref={wrapRef}
        className="relative cursor-pointer touch-none select-none border-y border-neutral-800/80"
      >
        <canvas
          ref={canvasRef}
          className="block"
          role="img"
          aria-label="Endless runner game. Press space or tap to jump, down arrow to duck."
        />

        {status !== "running" && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
            {status === "over" && (
              <span className="text-neutral-300">game over</span>
            )}
            <span className="text-neutral-500">
              <span className="text-[var(--accent)]">→</span>{" "}
              {status === "idle" ? "press space or tap to play" : "space or tap to retry"}
            </span>
          </div>
        )}
      </div>

      <p className="mt-3 text-[10px] text-neutral-700">
        space / ↑ jump · ↓ duck · hold to jump higher
      </p>
    </div>
  );
}
