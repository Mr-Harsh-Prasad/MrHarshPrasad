"use client";

import { useEffect, useRef } from "react";

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  vflip: number;
  w: number;
  h: number;
  depth: number;
  alpha: number;
  baseAlpha: number;
  sway: number;
  swaySpeed: number;
  phase: number;
  sprite: number;
}

const TINTS: [string, string, string][] = [
  ["#fff6f8", "#ffc9d6", "#ff93ae"],
  ["#ffeef2", "#ffb4c8", "#f57797"],
  ["#fffaf5", "#ffd9d7", "#f59a91"],
  ["#ffe7ee", "#fb94b2", "#e66285"],
  ["#fff4f0", "#ffcabe", "#f59284"],
];

function makeSprite(light: string, mid: string, dark: string): HTMLCanvasElement {
  const S = 96;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  const r = 38;
  ctx.translate(S / 2, S / 2);

  const grad = ctx.createLinearGradient(0, -r, 0, r);
  grad.addColorStop(0, light);
  grad.addColorStop(0.45, mid);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.96);
  ctx.bezierCurveTo(r * 0.86, r * 0.56, r * 0.96, -r * 0.24, r * 0.44, -r * 0.82);
  ctx.bezierCurveTo(r * 0.24, -r * 1.02, r * 0.07, -r * 0.88, 0, -r * 0.72);
  ctx.bezierCurveTo(-r * 0.07, -r * 0.88, -r * 0.24, -r * 1.02, -r * 0.44, -r * 0.82);
  ctx.bezierCurveTo(-r * 0.96, -r * 0.24, -r * 0.86, r * 0.56, 0, r * 0.96);
  ctx.closePath();
  ctx.fill();

  const hi = ctx.createRadialGradient(-r * 0.18, -r * 0.28, 1, 0, 0, r);
  hi.addColorStop(0, "rgba(255,255,255,0.5)");
  hi.addColorStop(0.6, "rgba(255,255,255,0)");
  ctx.fillStyle = hi;
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.38)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, r * 0.82);
  ctx.quadraticCurveTo(r * 0.08, 0, 0, -r * 0.6);
  ctx.stroke();

  return c;
}

/**
 * Independent, continuous sakura petal atmosphere.
 * Completely unaffected by mouse moves, drags, clicks, or scrolling.
 * Wind direction and strength shift automatically and randomly over time.
 */
export default function SakuraField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const sprites = TINTS.map(([a, b, c]) => makeSprite(a, b, c));

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = 1;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const makePetal = (x: number, y: number): Petal => {
      const depth = rand(0.55, 1.25);
      // Deliberately smaller, delicate blossoms (approx. 6–15px)
      const size = rand(6.2, 12.6) * depth;
      return {
        x,
        y,
        vx: rand(-0.22, 0.22),
        vy: rand(0.62, 1.38) * depth,
        rot: rand(0, Math.PI * 2),
        vr: rand(-0.028, 0.028),
        flip: rand(0, Math.PI * 2),
        vflip: rand(0.014, 0.046) * (Math.random() < 0.5 ? -1 : 1),
        w: size,
        h: size * 1.12,
        depth,
        alpha: 0,
        baseAlpha: depth > 1.05 ? rand(0.45, 0.68) : rand(0.62, 0.9),
        sway: rand(0.28, 0.85),
        swaySpeed: rand(0.55, 1.45),
        phase: rand(0, Math.PI * 2),
        sprite: Math.floor(Math.random() * sprites.length),
      };
    };

    const targetCount = () => (coarse || w < 640 ? 22 : w < 1024 ? 34 : 46);

    const petals: Petal[] = [];
    const initCount = targetCount();
    for (let i = 0; i < initCount; i++) {
      const p = makePetal(rand(-30, w + 30), rand(-40, h + 20));
      p.alpha = p.baseAlpha;
      petals.push(p);
    }

    // Autonomous random wind state (drifts left, calm, or right on its own)
    let windTarget = rand(-1.35, 1.35);
    let windCur = windTarget * 0.4;
    let nextWindSwitch = performance.now() + rand(3500, 7500);

    let rafId = 0;
    let lastT = performance.now();
    let time = 0;
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      rafId = requestAnimationFrame(tick);

      const dtMs = Math.min(48, Math.max(1, now - lastT));
      lastT = now;
      const dtf = dtMs / 16.667;
      time += dtMs / 1000;

      // Pick a new random wind direction & strength every few seconds
      if (now >= nextWindSwitch) {
        const direction = Math.random() < 0.5 ? -1 : 1;
        windTarget = direction * rand(0.35, 1.9);
        nextWindSwitch = now + rand(3800, 8200);
      }

      // Smooth organic transition + subtle living gusts
      const gust = Math.sin(time * 0.47) * 0.35 + Math.cos(time * 0.21 + 1.1) * 0.22;
      windCur += (windTarget + gust - windCur) * 0.008 * dtf;

      const desired = targetCount();
      while (petals.length < desired) {
        petals.push(makePetal(rand(-30, w + 30), rand(-45, -10)));
      }
      if (petals.length > desired + 8) {
        petals.length = desired + 8;
      }

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        const swayForce = Math.sin(p.phase + time * p.swaySpeed) * p.sway;

        p.x += (p.vx + windCur * p.depth + swayForce * 0.55) * dtf;
        p.y += p.vy * dtf;
        p.rot += (p.vr + windCur * 0.004) * dtf;
        p.flip += p.vflip * dtf;

        if (p.alpha < p.baseAlpha) {
          p.alpha = Math.min(p.baseAlpha, p.alpha + 0.03 * dtf);
        }

        // Seamless wrap around viewport edges so flow never stalls or empties
        if (p.x > w + 40) p.x = -32;
        if (p.x < -40) p.x = w + 32;
        if (p.y > h + 32) {
          p.y = rand(-40, -12);
          p.x = rand(-20, w + 20);
          p.alpha = 0;
        }

        const sprite = sprites[p.sprite];
        const sx = Math.cos(p.flip);
        const scaleX = (sx < 0 ? -1 : 1) * Math.max(0.24, Math.abs(sx));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(scaleX, 1);
        ctx.globalAlpha = p.alpha;
        ctx.drawImage(sprite, -p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    };

    const onResize = () => {
      resize();
      for (const p of petals) {
        if (p.x > w + 40) p.x = rand(0, w);
        if (p.y > h + 40) p.y = rand(-20, h);
      }
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="sakura-field" aria-hidden="true" />;
}
