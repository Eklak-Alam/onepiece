"use client";

import { useEffect, useRef, useState } from "react";
import { buzz } from "@/lib/games/sound";
import { useGameCanvas, useLoop, useLatest, makeParticles, makeShake, lerp, roundRect, F } from "@/lib/games/engine";

const COLS = 24;
const ROWS = 15;
const CELL = 40;
const W = COLS * CELL;
const H = ROWS * CELL;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function freeCell(snake) {
  for (let tries = 0; tries < 500; tries++) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    if (!snake.some((s) => s.x === x && s.y === y)) return { x, y };
  }
  return { x: 0, y: 0 };
}

/** Classic snake mechanics, smoothly interpolated, with golden fish bonuses. */
export default function SeaSerpent({ status, onScore, onOver, sfx }) {
  const canvas = useRef(null);
  const { ctx } = useGameCanvas(canvas, W, H);
  const statusRef = useLatest(status);
  const cb = useLatest({ onScore, onOver, sfx });

  const [st] = useState(() => {
    const snake = [
      { x: 8, y: 7 },
      { x: 7, y: 7 },
      { x: 6, y: 7 },
      { x: 5, y: 7 },
    ];
    return {
      snake,
      prev: snake.map((s) => ({ ...s })),
      dir: "right",
      queue: [],
      acc: 0,
      interval: 0.13,
      food: { x: 15, y: 7 },
      gold: null,
      goldIn: 8,
      grow: 0,
      score: 0,
      dead: false,
      fx: makeParticles(),
      shake: makeShake(),
    };
  });

  useEffect(() => {
    const map = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    const push = (d) => {
      if (statusRef.current !== "playing") return;
      const last = st.queue[st.queue.length - 1] || st.dir;
      const [lx, ly] = DIRS[last];
      const [nx, ny] = DIRS[d];
      if (lx + nx === 0 && ly + ny === 0) return; // no reversing
      if (d === last) return;
      if (st.queue.length < 3) st.queue.push(d);
    };
    const key = (e) => {
      const d = map[e.key];
      if (d) {
        e.preventDefault();
        push(d);
      }
    };
    // Swipe
    const c = canvas.current;
    let sx = 0;
    let sy = 0;
    const td = (e) => {
      sx = e.clientX;
      sy = e.clientY;
    };
    const tu = (e) => {
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    };
    window.addEventListener("keydown", key);
    c.addEventListener("pointerdown", td);
    c.addEventListener("pointerup", tu);
    return () => {
      window.removeEventListener("keydown", key);
      c.removeEventListener("pointerdown", td);
      c.removeEventListener("pointerup", tu);
    };
  }, [st, statusRef]);

  const tick = () => {
    if (st.queue.length) st.dir = st.queue.shift();
    const [dx, dy] = DIRS[st.dir];
    const head = st.snake[0];
    const nh = { x: head.x + dx, y: head.y + dy };
    st.prev = st.snake.map((s) => ({ ...s }));
    const body = st.grow > 0 ? st.snake : st.snake.slice(0, -1);
    if (nh.x < 0 || nh.y < 0 || nh.x >= COLS || nh.y >= ROWS || body.some((s) => s.x === nh.x && s.y === nh.y)) {
      st.dead = true;
      st.shake.kick(14);
      st.fx.burst(head.x * CELL + CELL / 2, head.y * CELL + CELL / 2, "#e5533c", 26, 300, 5, 0);
      cb.current.sfx.hit();
      buzz(80);
      setTimeout(() => cb.current.onOver(st.score), 600);
      return;
    }
    st.snake.unshift(nh);
    // keep prev aligned: new head interpolates from old head
    st.prev.unshift({ ...head });
    if (st.grow > 0) st.grow--;
    else {
      st.snake.pop();
      st.prev.pop();
    }
    if (nh.x === st.food.x && nh.y === st.food.y) {
      st.score += 1;
      st.grow += 1;
      st.interval = Math.max(0.065, st.interval - 0.0025);
      st.fx.burst(nh.x * CELL + CELL / 2, nh.y * CELL + CELL / 2, "#f4b63f", 12, 180, 4, 0);
      st.fx.text(nh.x * CELL + CELL / 2, nh.y * CELL, "+1", "#fbf7ef");
      cb.current.sfx.eat();
      cb.current.onScore(st.score);
      st.food = freeCell(st.snake);
    }
    if (st.gold && nh.x === st.gold.x && nh.y === st.gold.y) {
      st.score += 5;
      st.grow += 2;
      st.fx.burst(nh.x * CELL + CELL / 2, nh.y * CELL + CELL / 2, "#f4b63f", 24, 260, 5, 0);
      st.fx.text(nh.x * CELL + CELL / 2, nh.y * CELL, "+5", "#f4b63f");
      cb.current.sfx.gem();
      cb.current.onScore(st.score);
      st.gold = null;
      st.goldIn = 10;
    }
  };

  useLoop((dt, time) => {
    const g = ctx.current;
    if (!g) return;
    const playing = statusRef.current === "playing" && !st.dead;
    if (playing) {
      st.acc += dt;
      while (st.acc >= st.interval && !st.dead) {
        st.acc -= st.interval;
        tick();
      }
      st.goldIn -= dt;
      if (!st.gold && st.goldIn <= 0) st.gold = { ...freeCell(st.snake), life: 6 };
      if (st.gold) {
        st.gold.life -= dt;
        if (st.gold.life <= 0) {
          st.gold = null;
          st.goldIn = 10;
        }
      }
    }
    if (statusRef.current !== "paused") st.fx.update(dt);
    const t = playing ? Math.min(1, st.acc / st.interval) : 1;

    // ── Draw ──
    g.save();
    st.shake.apply(g, dt);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2b8a9a");
    bg.addColorStop(1, "#1c5f70");
    g.fillStyle = bg;
    g.fillRect(-20, -20, W + 40, H + 40);
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if ((x + y) % 2 === 0) {
          g.fillStyle = "rgba(255,255,255,0.04)";
          g.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
    // bubbles
    g.fillStyle = "rgba(255,255,255,0.15)";
    for (let i = 0; i < 12; i++) {
      const bx = (i * 97) % W;
      const by = H - (((time * 30 + i * 70) % (H + 40)) - 20);
      g.beginPath();
      g.arc(bx + Math.sin(time + i) * 8, by, 3 + (i % 3), 0, Math.PI * 2);
      g.fill();
    }

    fish(g, st.food.x * CELL + CELL / 2, st.food.y * CELL + CELL / 2, "#e5533c", time, 1);
    if (st.gold) {
      const blink = st.gold.life < 2 && Math.sin(time * 20) > 0;
      if (!blink) fish(g, st.gold.x * CELL + CELL / 2, st.gold.y * CELL + CELL / 2, "#f4b63f", time, 1.25);
    }

    // Serpent: interpolated segments
    const n = st.snake.length;
    const pts = st.snake.map((s, i) => {
      const p = st.prev[i] || s;
      return { x: lerp(p.x, s.x, t) * CELL + CELL / 2, y: lerp(p.y, s.y, t) * CELL + CELL / 2 };
    });
    for (let i = n - 1; i >= 0; i--) {
      const k = i / Math.max(1, n - 1);
      const r = CELL * (0.46 - k * 0.14);
      g.fillStyle = i === 0 ? "#f4b63f" : `hsl(${150 - k * 40}, 45%, ${62 - k * 22}%)`;
      g.beginPath();
      g.arc(pts[i].x, pts[i].y, r, 0, Math.PI * 2);
      g.fill();
      if (i > 0 && i % 2 === 0) {
        g.fillStyle = "rgba(255,255,255,0.18)";
        g.beginPath();
        g.arc(pts[i].x - r * 0.25, pts[i].y - r * 0.3, r * 0.35, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Eyes
    const [dx, dy] = DIRS[st.dir];
    const h = pts[0];
    for (const s of [-1, 1]) {
      const ex = h.x + dx * 6 + -dy * s * 8;
      const ey = h.y + dy * 6 + dx * s * 8;
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ex, ey, 6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#12263f";
      g.beginPath();
      g.arc(ex + dx * 2, ey + dy * 2, st.dead ? 1 : 3, 0, Math.PI * 2);
      g.fill();
    }

    st.fx.draw(g);
    g.restore();

    g.fillStyle = "rgba(18,38,63,0.55)";
    roundRect(g, 16, 16, 150, 36, 10);
    g.fill();
    g.fillStyle = "#fbf7ef";
    g.font = `800 16px ${F()}`;
    g.textAlign = "left";
    g.fillText(`Length ${n}`, 30, 40);
  });

  return <canvas ref={canvas} className="block w-full touch-none select-none" />;
}

function fish(g, x, y, color, t, s) {
  g.save();
  g.translate(x, y + Math.sin(t * 4 + x) * 3);
  g.scale(s, s);
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(-10, 0);
  g.lineTo(-20, -8 + Math.sin(t * 12) * 2);
  g.lineTo(-20, 8 + Math.sin(t * 12) * 2);
  g.closePath();
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(6, -2, 3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#12263f";
  g.beginPath();
  g.arc(7, -2, 1.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
