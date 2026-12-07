"use client";

import { useEffect, useRef } from "react";

type Dot = {
  x: number; // px
  y: number; // px
  z: number; // depth 0.25 (far) … 1 (near)
  r: number;
  base: number;
  amp: number;
  speed: number;
  phase: number;
  warm: boolean;
};

type Props = {
  dim?: boolean;
  reducedMotion?: boolean;
  /** Increment to give the sky a short "whoosh" (faster drift that eases back). */
  boost?: number;
};

const DENSITY = 1 / 1400; // stars per px² of screen
const MIN_COUNT = 220;
const MAX_COUNT = 420;

/** Drift direction: slowly up and to the left, as if gliding through space. */
const DIR_X = -0.45;
const DIR_Y = -0.89;
/** Near stars move at this many px/s; far ones proportionally slower (parallax). */
const BASE_SPEED = 9;
const BOOST_GAIN = 4.5;
const BOOST_DECAY = 1.4; // seconds

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeDot(w: number, h: number): Dot {
  const z = Math.random() ** 1.8 * 0.75 + 0.25; // most stars far away
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    z,
    r: 0.45 + z * 1.05,
    base: 0.2 + z * 0.5,
    amp: rand(0.08, 0.3),
    speed: rand(0.4, 1.6),
    phase: rand(0, Math.PI * 2),
    warm: Math.random() < 0.3,
  };
}

/** Full-screen sky: parallax layers of drifting, twinkling stars on one canvas. */
export default function StarField({ dim = false, reducedMotion = false, boost = 0 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const boostAt = useRef(-Infinity);

  useEffect(() => {
    if (boost > 0) boostAt.current = performance.now();
  }, [boost]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let dots: Dot[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevW = w;
      const prevH = h;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(MAX_COUNT, Math.max(MIN_COUNT, w * h * DENSITY)));
      if (!dots.length) {
        dots = Array.from({ length: count }, () => makeDot(w, h));
      } else {
        // keep the sky stable on rotate/resize: rescale positions
        for (const d of dots) {
          d.x = (d.x / (prevW || w)) * w;
          d.y = (d.y / (prevH || h)) * h;
        }
        while (dots.length < count) dots.push(makeDot(w, h));
        dots.length = count;
      }
    };

    const draw = (now: number, dt: number) => {
      const t = now / 1000;
      const sinceBoost = (now - boostAt.current) / 1000;
      const boostK = sinceBoost >= 0 && sinceBoost < BOOST_DECAY * 3 ? Math.exp(-sinceBoost / BOOST_DECAY) : 0;
      const speed = reducedMotion ? 0 : BASE_SPEED * (1 + BOOST_GAIN * boostK);

      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (speed) {
          const v = speed * d.z * dt;
          d.x += DIR_X * v;
          d.y += DIR_Y * v;
          if (d.y < -4) {
            d.y += h + 8;
            d.x = Math.random() * w;
          }
          if (d.x < -4) d.x += w + 8;
        }

        const tw = reducedMotion ? 0 : d.amp * Math.sin(t * d.speed + d.phase);
        const a = Math.min(1, Math.max(0.04, d.base + tw));
        ctx.globalAlpha = a;
        ctx.fillStyle = d.warm ? "#FFE9C7" : "#DCE3FF";

        // near stars streak slightly during a boost
        const streak = boostK > 0.25 && d.z > 0.7 ? speed * d.z * 0.06 : 0;
        if (streak > 0.5) {
          ctx.strokeStyle = ctx.fillStyle;
          ctx.lineWidth = d.r * 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - DIR_X * streak, d.y - DIR_Y * streak);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // soft cross glint on the brightest near stars at their twinkle peak
        if (d.z > 0.85 && a > 0.75) {
          const g = (a - 0.75) * 4 * d.r * 3.2;
          ctx.globalAlpha = (a - 0.75) * 1.6;
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = "#FFF1D6";
          ctx.beginPath();
          ctx.moveTo(d.x - g, d.y);
          ctx.lineTo(d.x + g, d.y);
          ctx.moveTo(d.x, d.y - g);
          ctx.lineTo(d.x, d.y + g);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      draw(now, dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (reducedMotion) draw(0, 0);
      else raf = requestAnimationFrame(loop);
    };

    const onResize = () => {
      resize();
      if (reducedMotion) draw(0, 0);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else start();
    };

    resize();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div className="sky-bg pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <div className="nebula nebula-a" />
      <div className="nebula nebula-b" />
      <canvas
        ref={ref}
        className="absolute inset-0 h-full w-full transition-opacity duration-[1500ms]"
        style={{ opacity: dim ? 0.45 : 1 }}
      />
    </div>
  );
}
