"use client";

import { useEffect, useRef } from "react";

// Trading red/green (down/up) as "r,g,b". The light palette is deeper so the
// dots read against white.
const DARK_PALETTE = ["239,68,68", "34,197,94"];
const LIGHT_PALETTE = ["220,38,38", "22,163,74"];

const isLight = () => document.documentElement.getAttribute("data-theme") === "light";

/**
 * Full-bleed canvas animation for the /solutions hero, ported from Botcamp's
 * Solutions page: small dots pop in at random, ping a ring, and fade out, a
 * "liquidity pinging across venues" motif. Follows the site theme
 * (data-theme on <html>). Purely decorative; static under reduced motion.
 */
export function RandomDots({ className = "", spawnEvery = 9 }: { className?: string; spawnEvery?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvasRef.current;
    const context = el?.getContext("2d");
    if (!el || !context) return;
    const canvas: HTMLCanvasElement = el;
    const ctx: CanvasRenderingContext2D = context;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let palette = isLight() ? LIGHT_PALETTE : DARK_PALETTE;
    const themeWatch = new MutationObserver(() => {
      palette = isLight() ? LIGHT_PALETTE : DARK_PALETTE;
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    type Dot = { x: number; y: number; r: number; life: number; max: number; hue: string; ringMax: number };
    let dots: Dot[] = [];
    let raf = 0;
    let frame = 0;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function spawn() {
      dots.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        r: 1 + Math.random() * 2.5,
        life: 0,
        max: 130 + Math.random() * 160,
        hue: palette[Math.floor(Math.random() * palette.length)],
        ringMax: 22 + Math.random() * 32,
      });
    }

    function draw() {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      dots = dots.filter((d) => d.life < d.max);
      for (const d of dots) {
        d.life++;
        const t = d.life / d.max;
        // Quick fade-in, then a quadratic fade-out.
        const coreAlpha = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 2);

        // One radar ping per dot, in its own color.
        const ringT = Math.min(1, d.life / (d.max * 0.5));
        if (ringT < 1) {
          const ease = 1 - Math.pow(1 - ringT, 3);
          const ringAlpha = Math.pow(1 - ringT, 2) * 0.55;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r + ease * d.ringMax, 0, Math.PI * 2);
          ctx.lineWidth = 1.5;
          ctx.shadowBlur = 6;
          ctx.shadowColor = `rgba(${d.hue},${ringAlpha})`;
          ctx.strokeStyle = `rgba(${d.hue},${ringAlpha})`;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${d.hue},${coreAlpha})`;
        ctx.fillStyle = `rgba(${d.hue},${coreAlpha * 0.9})`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    }

    function tick() {
      frame++;
      if (frame % spawnEvery === 0 && dots.length < 70) spawn();
      draw();
      raf = requestAnimationFrame(tick);
    }

    if (reduce) {
      for (let i = 0; i < 24; i++) spawn();
      dots.forEach((d) => (d.life = d.max / 2));
      draw();
    } else {
      tick();
    }

    return () => {
      cancelAnimationFrame(raf);
      themeWatch.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [spawnEvery]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
