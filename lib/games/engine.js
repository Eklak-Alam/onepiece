"use client";

import { useEffect, useRef } from "react";

/** Best-score persistence (per game). */
export function readBest(slug) {
  try {
    const v = localStorage.getItem(`arcade:best:${slug}`);
    return v == null ? null : Number(v);
  } catch {
    return null;
  }
}
export function writeBest(slug, v) {
  try {
    localStorage.setItem(`arcade:best:${slug}`, String(v));
  } catch {}
}

/**
 * Crisp high-DPI canvas with a fixed logical resolution (W×H).
 * The canvas fills its container's width; drawing always uses logical units.
 * Returns refs: ctx, scale (css px per logical unit) — and a toLogical(clientX, clientY) helper.
 */
export function useGameCanvas(canvasRef, W, H) {
  const ctx = useRef(null);
  const scale = useRef(1);

  useEffect(() => {
    const c = canvasRef.current;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = c.clientWidth;
      const cssH = (cssW * H) / W;
      c.style.height = `${cssH}px`;
      c.width = Math.round(cssW * dpr);
      c.height = Math.round(cssH * dpr);
      scale.current = cssW / W;
      const g = c.getContext("2d");
      g.setTransform((cssW * dpr) / W, 0, 0, (cssH * dpr) / H, 0, 0);
      g.imageSmoothingQuality = "high";
      ctx.current = g;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    return () => ro.disconnect();
  }, [canvasRef, W, H]);

  const toLogical = (clientX, clientY) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: ((clientX - r.left) / r.width) * W, y: ((clientY - r.top) / r.height) * H };
  };

  return { ctx, scale, toLogical };
}

/**
 * requestAnimationFrame loop with clamped delta-time (seconds).
 * `step(dt, t)` is always called; read your own status ref inside to pause logic.
 */
export function useLoop(step) {
  const fn = useRef(step);
  useEffect(() => {
    fn.current = step;
  });
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      fn.current(dt, now / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
}

/** Load an image once (for canvas drawing). */
const cache = new Map();
export function loadImage(src) {
  if (!src || typeof window === "undefined") return null;
  if (!cache.has(src)) {
    const img = new Image();
    img.src = src;
    cache.set(src, img);
  }
  return cache.get(src);
}

/** Keep a ref in sync with a value (for reading props inside the loop). */
export function useLatest(v) {
  const r = useRef(v);
  useEffect(() => {
    r.current = v;
  });
  return r;
}

/* ── Small drawing + math helpers ── */
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** Simple particle system. */
export function makeParticles() {
  const list = [];
  return {
    list,
    burst(x, y, color, n = 10, speed = 220, size = 4, gravity = 600) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.4 + Math.random() * 0.8);
        list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.3, life: 1, decay: rand(1.2, 2.2), color, size: size * rand(0.6, 1.3), gravity });
      }
    },
    text(x, y, text, color = "#12263f") {
      list.push({ x, y, vx: 0, vy: -70, life: 1, decay: 1.1, color, text, gravity: 0 });
    },
    update(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.life -= p.decay * dt;
        if (p.life <= 0) list.splice(i, 1);
      }
    },
    draw(g) {
      for (const p of list) {
        g.globalAlpha = Math.max(0, p.life);
        if (p.text) {
          g.fillStyle = p.color;
          g.font = `800 22px ${F()}`;
          g.textAlign = "center";
          g.fillText(p.text, p.x, p.y);
        } else {
          g.fillStyle = p.color;
          g.beginPath();
          g.arc(p.x, p.y, p.size * p.life + 0.5, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    },
  };
}

/** Screen shake helper: call kick(amount), then apply(g) before drawing. */
export function makeShake() {
  let s = 0;
  return {
    kick(v) {
      s = Math.max(s, v);
    },
    apply(g, dt) {
      s = Math.max(0, s - dt * 40);
      if (s > 0) g.translate(rand(-s, s), rand(-s, s));
    },
  };
}

/** Canvas font family from the site's next/font CSS variables (falls back to system fonts). */
const fontCache = {};
export function F(kind = "body") {
  if (fontCache[kind]) return fontCache[kind];
  let fam = "";
  if (typeof document !== "undefined") {
    fam = getComputedStyle(document.documentElement).getPropertyValue(kind === "display" ? "--font-display" : "--font-body").trim();
  }
  fontCache[kind] = fam ? `${fam}, ${kind === "display" ? "Georgia, serif" : "system-ui, sans-serif"}` : kind === "display" ? "Georgia, serif" : "system-ui, sans-serif";
  return fontCache[kind];
}
