"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { INTRO_EVENT, INTRO_KEY } from "@/hooks/useIntroGate";
import Hanko from "@/components/ui/Hanko";
import { clamp, lerp } from "@/lib/utils";

const SVG_NS = "http://www.w3.org/2000/svg";
const VIEW_W = 1000;
const VIEW_H = 460;

/**
 * Hand-authored cursive "Harsh" — capital H with looped stems and crossbar,
 * underlined by a long exit swash. Coordinates live in a 1000 × 460 box.
 */
const SIG_STROKES = [
  "M 94 332 C 98 272, 120 150, 148 86 C 158 66, 184 72, 182 100 C 176 160, 154 262, 140 328",
  "M 204 330 C 208 270, 228 158, 252 94 C 262 70, 288 80, 284 108 C 276 168, 244 272, 232 332 C 242 312, 274 254, 304 214",
  "M 120 240 C 166 210, 220 200, 276 204",
  "M 304 214 C 286 220, 258 246, 256 280 C 254 314, 282 336, 306 316 C 320 302, 322 256, 316 220 C 318 258, 316 296, 314 322 C 322 304, 338 270, 358 248",
  "M 358 248 C 364 230, 372 210, 382 204 C 392 198, 394 214, 388 236 C 382 264, 372 298, 376 326 C 382 300, 398 262, 416 246 C 424 238, 434 242, 430 254 C 438 250, 448 254, 456 266",
  "M 456 266 C 468 240, 486 210, 502 214 C 518 218, 512 244, 488 270 C 464 294, 458 318, 482 328 C 504 336, 520 314, 524 288 C 528 270, 532 252, 538 234",
  "M 538 234 C 548 196, 562 130, 576 86 C 584 64, 606 74, 600 102 C 588 160, 568 264, 560 330 C 568 294, 592 240, 618 238 C 638 236, 638 268, 628 296 C 620 318, 620 332, 632 334 C 658 338, 688 308, 724 274 C 764 236, 820 222, 862 248 C 900 270, 896 316, 852 326 C 820 332, 794 318, 800 298",
  // Sweeping gold-tipped calligraphic underline flourish
  "M 118 374 C 296 356, 538 352, 774 378 C 818 383, 856 378, 882 362",
];

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const easeInOutQuad = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

interface Segment {
  type: "draw" | "move";
  i: number;
  start: number;
  dur: number;
}

/** Urushi-lacquer fountain pen with gold trim and a tiny sakura maki-e inlay. */
function FountainPen() {
  return (
    <svg viewBox="0 0 320 100" width="320" height="100" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id="penBarrel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a3341" />
          <stop offset="22%" stopColor="#1d1a24" />
          <stop offset="55%" stopColor="#0a090d" />
          <stop offset="82%" stopColor="#16131c" />
          <stop offset="100%" stopColor="#050507" />
        </linearGradient>
        <linearGradient id="penGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fbebc2" />
          <stop offset="30%" stopColor="#e2bf7c" />
          <stop offset="55%" stopColor="#a57a36" />
          <stop offset="78%" stopColor="#e8c98a" />
          <stop offset="100%" stopColor="#7c5a25" />
        </linearGradient>
        <linearGradient id="penNib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3cf" />
          <stop offset="38%" stopColor="#e6c37f" />
          <stop offset="70%" stopColor="#a8803d" />
          <stop offset="100%" stopColor="#f1d79b" />
        </linearGradient>
        <linearGradient id="penGrip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a4352" />
          <stop offset="35%" stopColor="#191620" />
          <stop offset="100%" stopColor="#060509" />
        </linearGradient>
        <radialGradient id="penGlint" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      {/* shadowed under-face */}
      <path d="M 8 52 C 26 58, 50 64, 74 66 L 128 72 L 300 72 C 310 72, 316 64, 316 56 L 316 40 L 74 34 Z" fill="rgba(0,0,0,0.22)" />

      {/* nib */}
      <path
        d="M 6 50 C 17 46.5, 28 43, 40 40 L 74 34 L 74 66 L 40 60 C 28 57, 17 53.5, 6 50 Z"
        fill="url(#penNib)"
        stroke="#6d4f22"
        strokeWidth="0.7"
      />
      <path d="M 12 50 C 22 47.4, 30 45.2, 40 43 L 72 37.5 L 72 44 L 34 48.6 Z" fill="rgba(255,255,255,0.35)" />
      <line x1="7.5" y1="50" x2="58" y2="50" stroke="#3d2c13" strokeWidth="1.15" />
      <circle cx="53" cy="50" r="2.5" fill="#18110a" />
      <path d="M 32 41 C 40 46, 40 54, 32 59" fill="none" stroke="rgba(87,62,26,0.7)" strokeWidth="0.8" />
      <path d="M 62 36.5 L 62 63.5" fill="none" stroke="rgba(87,62,26,0.55)" strokeWidth="0.8" />
      <path d="M 6 50 C 12 48, 18 46.2, 24 44.8 L 24 55.2 C 18 53.8, 12 52, 6 50 Z" fill="#2a2017" opacity="0.85" />

      {/* grip */}
      <path d="M 72 34.5 L 130 29 L 130 71 L 72 65.5 Z" fill="url(#penGrip)" />
      <rect x="72" y="36.5" width="56" height="2.4" fill="rgba(255,255,255,0.14)" />
      <rect x="126" y="27.5" width="8" height="45" rx="2" fill="url(#penGold)" />
      <rect x="127.5" y="29.5" width="1.6" height="41" fill="rgba(255,255,255,0.5)" />

      {/* barrel */}
      <rect x="134" y="27" width="178" height="46" rx="23" fill="url(#penBarrel)" />
      <rect x="134" y="27" width="8" height="46" rx="2" fill="url(#penGold)" />
      <rect x="150" y="34" width="142" height="3.2" rx="1.6" fill="rgba(255,255,255,0.16)" />
      <rect x="152" y="62" width="130" height="4" rx="2" fill="rgba(0,0,0,0.35)" />
      <circle cx="307" cy="50" r="7.5" fill="url(#penGold)" />
      <circle cx="307" cy="50" r="3" fill="#15121a" />

      {/* maki-e sakura inlay */}
      <g transform="translate(206 52)" opacity="0.95">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-6.5" rx="3.4" ry="6.4" fill="#f6c4d0" transform={`rotate(${angle})`} />
        ))}
        <circle r="2.4" fill="url(#penGold)" />
      </g>
      <g transform="translate(236 42) scale(0.62)" opacity="0.9">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-6.5" rx="3.4" ry="6.4" fill="#e8c98a" transform={`rotate(${angle})`} />
        ))}
        <circle r="2.4" fill="#f1d79b" />
      </g>
      <g transform="translate(258 58) scale(0.5)" opacity="0.85">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-6.5" rx="3.4" ry="6.4" fill="#f6c4d0" transform={`rotate(${angle})`} />
        ))}
        <circle r="2.4" fill="#e8c98a" />
      </g>
      <ellipse cx="246" cy="39" rx="30" ry="4" fill="url(#penGlint)" opacity="0.5" />
    </svg>
  );
}

/**
 * Opening sequence: paper → pen writes "Harsh" → vermilion seal → ink flood into hero.
 * Skipped automatically on repeat visits in a session and for reduced-motion users.
 */
export default function SignatureIntro() {
  const [mounted, setMounted] = useState(true);
  const [captionOn, setCaptionOn] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [flooding, setFlooding] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const introRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const penRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const shouldRunRef = useRef(false);
  const cancelRef = useRef<(() => void) | null>(null);

  // Decide whether the intro should play, before first paint.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === "1";
    } catch {
      seen = false;
    }
    if (window.__introSkipped || seen || reduced || root.dataset.introDone === "1") {
      if (introRef.current) introRef.current.style.display = "none";
      return;
    }
    shouldRunRef.current = true;
    root.classList.add("intro-active");
    return () => {
      root.classList.remove("intro-active");
    };
  }, []);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* storage unavailable — fine */
    }
    const root = document.documentElement;
    root.dataset.introDone = "1";
    root.classList.remove("intro-active");
    window.dispatchEvent(new Event(INTRO_EVENT));
    // welcome the hero with a handful of petals
    window.setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("hp:petals:burst", {
          detail: { x: window.innerWidth * 0.5, y: window.innerHeight * 0.44, count: 16 },
        })
      );
    }, 480);
  }, []);

  const skip = useCallback(() => {
    if (doneRef.current) return;
    cancelRef.current?.();
    setLeaving(true);
    window.setTimeout(() => {
      finish();
      setMounted(false);
    }, 360);
  }, [finish]);

  // The ink animation engine
  useEffect(() => {
    if (!shouldRunRef.current) return;
    const canvas = canvasRef.current;
    const pen = penRef.current;
    const introEl = introRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !pen || !introEl || !ctx) return;

    let cancelled = false;
    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Hidden probe SVG so we can measure path lengths and sample points.
    const probe = document.createElementNS(SVG_NS, "svg");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
    document.body.appendChild(probe);
    const strokes = SIG_STROKES.map((d) => {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      probe.appendChild(path);
      return { path, len: path.getTotalLength() };
    });

    let W = 0;
    let H = 0;
    let scale = 1;
    let ox = 0;
    let oy = 0;
    let sigW = 0;
    let sigH = 0;
    let penScale = 0.9;

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      sigW = Math.min(W * (W < 700 ? 0.92 : 0.74), 1000);
      sigH = sigW * (VIEW_H / VIEW_W);
      ox = (W - sigW) / 2;
      oy = H * 0.5 - sigH * 0.62;
      scale = sigW / VIEW_W;
      penScale = clamp(W / 1150, 0.52, 0.94);

      introEl.style.setProperty("--sig-left", `${ox}px`);
      introEl.style.setProperty("--sig-top", `${oy}px`);
      introEl.style.setProperty("--sig-w", `${sigW}px`);
      introEl.style.setProperty("--sig-h", `${sigH}px`);
    };
    layout();

    const toScreen = (p: { x: number; y: number }) => ({
      x: ox + p.x * scale,
      y: oy + p.y * scale,
    });
    const ptAt = (i: number, dist: number) => {
      const d = clamp(dist, 0, strokes[i].len);
      const p = strokes[i].path.getPointAtLength(d);
      return { x: p.x, y: p.y };
    };

    // ----- Timeline ----------------------------------------------------
    const T_ENTER = 0.62;
    const drawBudget = W < 700 ? 2.0 : 2.15;
    const totalLen = strokes.reduce((acc, s) => acc + s.len, 0);
    const gap = 0.085;
    const segs: Segment[] = [];
    let cursor = T_ENTER;
    strokes.forEach((s, i) => {
      const dur = Math.max(0.14, (drawBudget * s.len) / totalLen);
      segs.push({ type: "draw", i, start: cursor, dur });
      cursor += dur;
      if (i < strokes.length - 1) {
        segs.push({ type: "move", i, start: cursor, dur: gap });
        cursor += gap;
      }
    });
    const T_WRITE_END = cursor;
    const T_SEAL = T_WRITE_END + 0.2;
    const T_EXIT = T_SEAL + 0.62;
    const T_EXIT_END = T_EXIT + 0.5;
    const T_FLOOD = T_EXIT_END + 0.12;
    const T_COMPLETE = T_FLOOD + 0.7;
    const T_UNMOUNT = T_FLOOD + 1.58;

    const firstScreen = toScreen(ptAt(0, 0));
    const lastIdx = strokes.length - 1;
    const lastScreen = toScreen(ptAt(lastIdx, strokes[lastIdx].len));

    // ----- Ink drawing helpers ----------------------------------------
    const drawn = strokes.map(() => 0);
    let pooledLast = -1;
    const isFlourish = (i: number) => i === strokes.length - 1;

    const pool = (x: number, y: number, r: number, gold = false) => {
      ctx.beginPath();
      ctx.arc(x, y, r * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = gold ? "rgba(214, 166, 86, 0.14)" : "rgba(28, 20, 32, 0.085)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = gold ? "rgba(182, 128, 52, 0.92)" : "rgba(15, 12, 18, 0.95)";
      ctx.fill();
    };

    const flickDroplet = (x: number, y: number, dx: number, dy: number, gold = false) => {
      const spread = (Math.random() - 0.5) * 18 * scale;
      const dist = (6 + Math.random() * 14) * scale;
      const px = x + dx * dist - dy * spread;
      const py = y + dy * dist + dx * spread;
      const r = Math.max(0.7, (0.8 + Math.random() * 1.8) * scale);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = gold
        ? `rgba(212, 158, 72, ${0.28 + Math.random() * 0.4})`
        : `rgba(24, 18, 26, ${0.14 + Math.random() * 0.28})`;
      ctx.fill();
    };

    const drawStroke = (i: number, from: number, to: number) => {
      const step = 2.1;
      const flourish = isFlourish(i);
      const total = strokes[i].len;
      let d = from;
      while (d < to) {
        const d2 = Math.min(to, d + step);
        const a = ptAt(i, d);
        const b = ptAt(i, d2);
        const A = toScreen(a);
        const B = toScreen(b);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dl = Math.hypot(dx, dy) || 0.0001;
        const tNorm = d / Math.max(total, 1);

        let lw: number;
        if (flourish) {
          // Graceful tapering calligraphic underline
          const taper = Math.sin(Math.pow(tNorm, 0.72) * Math.PI);
          lw = Math.max(1.2, (1.4 + 4.8 * taper) * scale);
        } else {
          const down = clamp(dy / dl, 0, 1);
          const horiz = 1 - Math.min(1, Math.abs(dy / dl));
          const wobble = 0.5 + 0.5 * Math.sin(d * 0.022 + i * 1.9);
          const wUnits = 4.0 + 9.2 * Math.pow(down, 1.08) + 1.15 * horiz + 1.05 * wobble;
          lw = Math.max(1.6, wUnits * scale);
        }

        // Subtle warm paper bleed / wet halo
        ctx.strokeStyle = flourish
          ? "rgba(214, 166, 86, 0.16)"
          : "rgba(32, 22, 34, 0.075)";
        ctx.lineWidth = lw + Math.max(2.6, 4.4 * scale);
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();

        // Main rich ink (vermilion-gold lacquer for the final underline flourish)
        ctx.strokeStyle = flourish
          ? "rgba(186, 128, 52, 0.94)"
          : "rgba(15, 12, 18, 0.94)";
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();

        // Delicate specular wet-ink highlight along thick downstrokes
        if (!flourish && lw > 5 * scale) {
          ctx.strokeStyle = "rgba(255, 240, 215, 0.14)";
          ctx.lineWidth = Math.max(0.7, lw * 0.22);
          ctx.beginPath();
          ctx.moveTo(A.x - lw * 0.18, A.y - lw * 0.08);
          ctx.lineTo(B.x - lw * 0.18, B.y - lw * 0.08);
          ctx.stroke();
        }

        // Occasional delicate micro-splatter on fast curves & flourish
        if (Math.random() < (flourish ? 0.055 : 0.022)) {
          flickDroplet(B.x, B.y, dx / dl, dy / dl, flourish);
        }

        d = d2;
      }
    };

    // ----- Loop --------------------------------------------------------
    let startTime = -1;
    let rotCur = -34;
    let prevPenY = firstScreen.y;
    let velY = 0;
    const flags = { seal: false, caption: false, flood: false };

    const loop = (now: number) => {
      if (cancelled) return;
      if (startTime < 0) startTime = now + 110;
      const t = Math.max(0, (now - startTime) / 1000);

      // 1 — reveal ink along the timeline
      for (const seg of segs) {
        if (seg.type !== "draw") continue;
        if (t <= seg.start) break;
        const s = strokes[seg.i];
        const local = Math.min(1, (t - seg.start) / seg.dur);
        const eased = local * 0.6 + easeInOutQuad(local) * 0.4;
        const target = eased * s.len;
        if (target > drawn[seg.i]) {
          if (drawn[seg.i] === 0) {
            const p0 = toScreen(ptAt(seg.i, 0));
            pool(p0.x, p0.y, Math.max(1.3, 3.3 * scale), isFlourish(seg.i));
          }
          drawStroke(seg.i, drawn[seg.i], target);
          drawn[seg.i] = target;
        }
        if (local >= 1 && pooledLast !== seg.i) {
          pooledLast = seg.i;
          const pe = toScreen(ptAt(seg.i, s.len));
          pool(pe.x, pe.y, Math.max(1.3, 2.5 * scale), isFlourish(seg.i));
        }
      }

      // 2 — move the pen
      let penX = firstScreen.x;
      let penY = firstScreen.y;
      let rot = -34;
      let opacity = 1;
      let lifted = false;
      let showPen = true;

      if (t < T_ENTER) {
        const u = clamp(t / T_ENTER, 0, 1);
        const e = easeOutCubic(u);
        const sx = firstScreen.x + sigW * 0.42 + 70;
        const sy = firstScreen.y - sigH * 1.2 - 60;
        const arc = Math.sin(Math.PI * e) * -sigH * 0.26;
        penX = lerp(sx, firstScreen.x, e);
        penY = lerp(sy, firstScreen.y, e) + arc;
        rot = lerp(10, -34, e);
        opacity = Math.min(1, u * 4);
        lifted = true;
      } else if (t < T_WRITE_END) {
        let active: Segment | null = null;
        for (const seg of segs) {
          if (t >= seg.start && t <= seg.start + seg.dur) {
            active = seg;
            break;
          }
        }
        if (active && active.type === "draw") {
          const local = Math.min(1, (t - active.start) / active.dur);
          const eased = local * 0.6 + easeInOutQuad(local) * 0.4;
          const p = toScreen(ptAt(active.i, eased * strokes[active.i].len));
          penX = p.x + Math.sin(t * 37 + active.i) * 0.45 * scale;
          penY = p.y + Math.cos(t * 29) * 0.32 * scale;
          lifted = false;
        } else if (active && active.type === "move") {
          const local = easeInOutCubic(clamp((t - active.start) / active.dur, 0, 1));
          const from = toScreen(ptAt(active.i, strokes[active.i].len));
          const to = toScreen(ptAt(active.i + 1, 0));
          penX = lerp(from.x, to.x, local);
          penY = lerp(from.y, to.y, local) - Math.sin(Math.PI * local) * sigH * 0.055;
          lifted = true;
          opacity = 1;
        }
        const dy = penY - prevPenY;
        velY = velY * 0.78 + dy * 0.22;
        const rotTarget = -34 + clamp(velY * 1.4, -11, 12);
        rotCur += (rotTarget - rotCur) * 0.14;
        rot = rotCur;
      } else if (t < T_EXIT) {
        const u = easeOutCubic(clamp((t - T_WRITE_END) / 0.24, 0, 1));
        penX = lastScreen.x + 7 * u;
        penY = lastScreen.y - 11 * u;
        rotCur = lerp(rotCur, -37, u);
        rot = rotCur;
        lifted = true;
      } else if (t < T_EXIT_END) {
        const u = clamp((t - T_EXIT) / (T_EXIT_END - T_EXIT), 0, 1);
        const e = easeInCubic(u);
        const ex = lastScreen.x + sigW * 0.5 + 90;
        const ey = lastScreen.y - sigH * 1.4 - 70;
        const arc = Math.sin(Math.PI * e) * -sigH * 0.12;
        penX = lerp(lastScreen.x + 7, ex, e);
        penY = lerp(lastScreen.y - 11, ey, e) + arc;
        rot = lerp(rotCur, 20, easeOutCubic(u));
        opacity = 1 - Math.pow(u, 2.4);
        lifted = true;
      } else {
        showPen = false;
      }

      prevPenY = penY;
      pen.style.opacity = showPen ? String(opacity) : "0";
      if (showPen) {
        pen.style.transform = `translate3d(${penX}px, ${penY}px, 0) rotate(${rot}deg) scale(${penScale * (lifted ? 1.015 : 1)}) translate(-6px, -50px)`;
      }

      // 3 — phase flags
      if (!flags.seal && t >= T_SEAL) {
        flags.seal = true;
        setSealed(true);
      }
      if (!flags.caption && t >= T_WRITE_END + 0.06) {
        flags.caption = true;
        setCaptionOn(true);
      }
      if (!flags.flood && t >= T_FLOOD) {
        flags.flood = true;
        setFlooding(true);
      }
      if (t >= T_COMPLETE) {
        setLeaving(true);
        finish();
      }
      if (t >= T_UNMOUNT) {
        setMounted(false);
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", layout);

    cancelRef.current = () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      probe.remove();
      cancelRef.current = null;
    };
  }, [finish]);

  // Esc skips
  useEffect(() => {
    if (!shouldRunRef.current) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skip]);

  if (!mounted) return null;

  return (
    <div
      ref={introRef}
      className={`intro ${flooding ? "is-flooding" : ""} ${leaving ? "is-leaving" : ""}`}
      role="dialog"
      aria-label="Opening sequence — Harsh's handwritten signature"
    >
      <div className="intro-paper" />
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />

      <div ref={penRef} className="intro-pen" style={{ opacity: 0 }} aria-hidden="true">
        <FountainPen />
      </div>

      <div className={`intro-caption ${captionOn ? "is-visible" : ""}`} aria-hidden="true">
        Harsh Prasad — Creative Developer
      </div>

      <div className={`intro-seal ${sealed ? "is-stamped" : ""}`} aria-hidden="true">
        <Hanko />
      </div>

      <div className="intro-chrome">
        <div className="intro-top">
          <span>Harsh Prasad — Portfolio</span>
          <span>Ink · Code · Blossom — MMXXVI</span>
        </div>
        <div className="intro-bottom">
          <span>Ghaziabad, India — 28.67° N</span>
          <button type="button" className="intro-skip" onClick={skip}>
            Skip intro
            <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="intro-flood" aria-hidden="true" />
    </div>
  );
}
