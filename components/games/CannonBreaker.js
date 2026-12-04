"use client";

import { useEffect, useRef, useState } from "react";
import { buzz } from "@/lib/games/sound";
import { useGameCanvas, useLoop, useLatest, makeParticles, makeShake, rand, clamp, roundRect, F } from "@/lib/games/engine";

const W = 960;
const H = 600;
const PADDLE_Y = 560;
const COLS = 10;
const BW = 84;
const BH = 28;
const GAP = 6;
const LEFT = (W - (COLS * BW + (COLS - 1) * GAP)) / 2;
const HP_COLORS = ["", "#2b8a9a", "#f4b63f", "#e5533c"];

// Level layouts: return hp (0 = empty) for row r, col c
const LEVELS = [
  (r) => (r < 4 ? 1 : 0),
  (r, c) => (r < 5 ? (r === 0 ? 2 : 1 + ((c + r) % 2)) : 0),
  (r, c) => (r < 6 && Math.abs(c - 4.5) <= r + 0.5 ? (r < 2 ? 3 : 1 + (r % 2)) : 0),
  (r, c) => (r < 6 && (c + r) % 3 !== 0 ? 1 + (r % 3) : 0),
];

function buildLevel(n) {
  const f = LEVELS[n % LEVELS.length];
  const bricks = [];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < COLS; c++) {
      let hp = f(r, c);
      if (n >= LEVELS.length) hp = Math.min(3, hp + (hp ? 1 : 0));
      if (hp) bricks.push({ x: LEFT + c * (BW + GAP), y: 70 + r * (BH + GAP), hp, max: hp, hit: 0 });
    }
  return bricks;
}

/** Brick breaker with a raft paddle, crates, power-ups and endless levels. */
export default function CannonBreaker({ status, onScore, onOver, sfx }) {
  const canvas = useRef(null);
  const { ctx, toLogical } = useGameCanvas(canvas, W, H);
  const statusRef = useLatest(status);
  const cb = useLatest({ onScore, onOver, sfx });

  const [st] = useState(() => ({
    px: W / 2,
    pw: 130,
    wideT: 0,
    slowT: 0,
    balls: [{ x: W / 2, y: PADDLE_Y - 12, vx: 0, vy: 0, r: 9, stuck: true }],
    bricks: buildLevel(0),
    drops: [],
    level: 0,
    score: 0,
    lives: 3,
    dead: false,
    keys: { l: false, r: false },
    fx: makeParticles(),
    shake: makeShake(),
    banner: 1.5,
  }));

  useEffect(() => {
    const c = canvas.current;
    const launch = () => {
      if (statusRef.current !== "playing") return;
      for (const b of st.balls)
        if (b.stuck) {
          b.stuck = false;
          const a = rand(-0.5, 0.5);
          b.vx = Math.sin(a) * 470;
          b.vy = -Math.cos(a) * 470;
          cb.current.sfx.cannon();
        }
    };
    const move = (e) => (st.px = clamp(toLogical(e.clientX, e.clientY).x, st.pw / 2, W - st.pw / 2));
    const down = (e) => {
      move(e);
      launch();
    };
    const kd = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") st.keys.l = true;
      if (e.key === "ArrowRight" || e.key === "d") st.keys.r = true;
      if (e.key === " " || e.key === "ArrowUp") launch();
    };
    const ku = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") st.keys.l = false;
      if (e.key === "ArrowRight" || e.key === "d") st.keys.r = false;
    };
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerdown", down);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [st, toLogical, statusRef, cb]);

  const resetBall = () => {
    st.balls = [{ x: st.px, y: PADDLE_Y - 12, vx: 0, vy: 0, r: 9, stuck: true }];
  };

  useLoop((dt, time) => {
    const g = ctx.current;
    if (!g) return;
    const playing = statusRef.current === "playing" && !st.dead;

    if (playing) {
      if (st.keys.l) st.px -= 820 * dt;
      if (st.keys.r) st.px += 820 * dt;
      st.wideT = Math.max(0, st.wideT - dt);
      st.slowT = Math.max(0, st.slowT - dt);
      st.banner = Math.max(0, st.banner - dt);
      const targetW = st.wideT > 0 ? 200 : 130;
      st.pw += (targetW - st.pw) * Math.min(1, dt * 10);
      st.px = clamp(st.px, st.pw / 2, W - st.pw / 2);
      const speedMul = (st.slowT > 0 ? 0.7 : 1) * (1 + st.level * 0.06);

      // Sub-step for robust collisions
      const steps = 4;
      for (let k = 0; k < steps; k++) {
        const h = dt / steps;
        for (const b of st.balls) {
          if (b.stuck) {
            b.x = st.px;
            b.y = PADDLE_Y - 12;
            continue;
          }
          b.x += b.vx * h * speedMul;
          b.y += b.vy * h * speedMul;
          if (b.x < b.r) (b.x = b.r), (b.vx = Math.abs(b.vx)), cb.current.sfx.bounce();
          if (b.x > W - b.r) (b.x = W - b.r), (b.vx = -Math.abs(b.vx)), cb.current.sfx.bounce();
          if (b.y < b.r) (b.y = b.r), (b.vy = Math.abs(b.vy)), cb.current.sfx.bounce();

          // Paddle
          if (b.vy > 0 && b.y + b.r >= PADDLE_Y - 8 && b.y < PADDLE_Y + 10 && Math.abs(b.x - st.px) < st.pw / 2 + b.r) {
            const off = (b.x - st.px) / (st.pw / 2);
            const sp = Math.min(720, Math.hypot(b.vx, b.vy) * 1.012);
            const a = off * 1.05;
            b.vx = Math.sin(a) * sp;
            b.vy = -Math.cos(a) * sp;
            b.y = PADDLE_Y - 8 - b.r;
            cb.current.sfx.bounce();
          }

          // Bricks
          for (const br of st.bricks) {
            if (br.hp <= 0) continue;
            const cx = clamp(b.x, br.x, br.x + BW);
            const cy = clamp(b.y, br.y, br.y + BH);
            const dx = b.x - cx;
            const dy = b.y - cy;
            if (dx * dx + dy * dy < b.r * b.r) {
              const ox = Math.min(b.x + b.r - br.x, br.x + BW - (b.x - b.r));
              const oy = Math.min(b.y + b.r - br.y, br.y + BH - (b.y - b.r));
              if (ox < oy) b.vx = b.x < br.x + BW / 2 ? -Math.abs(b.vx) : Math.abs(b.vx);
              else b.vy = b.y < br.y + BH / 2 ? -Math.abs(b.vy) : Math.abs(b.vy);
              br.hp--;
              br.hit = 1;
              st.score += 10;
              cb.current.onScore(st.score);
              cb.current.sfx.brick();
              if (br.hp <= 0) {
                st.fx.burst(br.x + BW / 2, br.y + BH / 2, HP_COLORS[br.max], 14, 240, 4);
                st.shake.kick(4);
                if (Math.random() < 0.13) st.drops.push({ x: br.x + BW / 2, y: br.y + BH / 2, kind: ["wide", "multi", "slow"][Math.floor(Math.random() * 3)] });
              }
              break;
            }
          }
        }
      }
      st.bricks = st.bricks.filter((b) => b.hp > 0 || b.hit > 0);
      for (const b of st.bricks) b.hit = Math.max(0, b.hit - dt * 6);

      // Lost balls
      st.balls = st.balls.filter((b) => b.y < H + 30);
      if (st.balls.length === 0) {
        st.lives--;
        st.shake.kick(12);
        cb.current.sfx.over();
        buzz(60);
        if (st.lives <= 0) {
          st.dead = true;
          setTimeout(() => cb.current.onOver(st.score), 500);
        } else resetBall();
      }

      // Power-ups
      for (const d of st.drops) {
        d.y += 190 * dt;
        if (!d.got && d.y > PADDLE_Y - 14 && d.y < PADDLE_Y + 14 && Math.abs(d.x - st.px) < st.pw / 2 + 14) {
          d.got = true;
          cb.current.sfx.power();
          st.fx.text(d.x, d.y - 20, d.kind === "wide" ? "WIDE!" : d.kind === "multi" ? "MULTI!" : "SLOW-MO", "#e5533c");
          if (d.kind === "wide") st.wideT = 12;
          if (d.kind === "slow") st.slowT = 8;
          if (d.kind === "multi") {
            const src = st.balls.find((b) => !b.stuck) || st.balls[0];
            for (const s of [-0.6, 0.6]) {
              const sp = Math.max(420, Math.hypot(src.vx, src.vy));
              st.balls.push({ x: src.x, y: src.y, vx: Math.sin(s) * sp, vy: -Math.cos(s) * sp, r: 9, stuck: false });
            }
          }
        }
      }
      st.drops = st.drops.filter((d) => !d.got && d.y < H + 20);

      // Level clear
      if (st.bricks.every((b) => b.hp <= 0)) {
        st.level++;
        st.score += 100;
        cb.current.onScore(st.score);
        cb.current.sfx.win();
        st.bricks = buildLevel(st.level);
        st.drops = [];
        st.banner = 1.8;
        resetBall();
      }
    }
    if (statusRef.current !== "paused") st.fx.update(dt);

    // ── Draw ──
    g.save();
    st.shake.apply(g, dt);
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#f8f7f3");
    bg.addColorStop(1, "#ece8de");
    g.fillStyle = bg;
    g.fillRect(-20, -20, W + 40, H + 40);
    g.fillStyle = "rgba(27,27,26,0.06)";
    for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) g.fillRect(x, y, 2, 2);

    for (const br of st.bricks) {
      if (br.hp <= 0) continue;
      const lift = br.hit * 3;
      g.fillStyle = "rgba(0,0,0,0.25)";
      roundRect(g, br.x, br.y + 4, BW, BH, 7);
      g.fill();
      g.fillStyle = br.hit > 0 ? "#ffffff" : HP_COLORS[br.hp];
      roundRect(g, br.x, br.y - lift, BW, BH, 7);
      g.fill();
      g.strokeStyle = "rgba(18,38,63,0.25)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(br.x + 10, br.y + BH / 2 - lift);
      g.lineTo(br.x + BW - 10, br.y + BH / 2 - lift);
      g.stroke();
    }

    for (const d of st.drops) {
      const col = d.kind === "wide" ? "#f4b63f" : d.kind === "multi" ? "#e5533c" : "#2b8a9a";
      g.fillStyle = col;
      roundRect(g, d.x - 24, d.y - 12, 48, 24, 8);
      g.fill();
      g.fillStyle = "#12263f";
      g.font = `800 12px ${F()}`;
      g.textAlign = "center";
      g.fillText(d.kind === "wide" ? "↔" : d.kind === "multi" ? "×3" : "⏱", d.x, d.y + 4);
    }

    // Raft paddle
    g.fillStyle = "#9b5a2e";
    roundRect(g, st.px - st.pw / 2, PADDLE_Y - 8, st.pw, 18, 9);
    g.fill();
    g.fillStyle = "#c08350";
    for (let x = st.px - st.pw / 2 + 12; x < st.px + st.pw / 2 - 8; x += 18) g.fillRect(x, PADDLE_Y - 6, 3, 14);
    g.fillStyle = "#e5533c";
    roundRect(g, st.px - 12, PADDLE_Y - 30, 24, 22, 4);
    g.fill();

    // Cannonballs
    for (const b of st.balls) {
      g.fillStyle = "rgba(91,76,240,0.18)";
      g.beginPath();
      g.arc(b.x - b.vx * 0.02, b.y - b.vy * 0.02, b.r, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1b1b1a";
      g.beginPath();
      g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      g.fill();
    }

    st.fx.draw(g);
    g.restore();

    // HUD
    g.fillStyle = "#1b1b1a";
    g.font = `800 16px ${F()}`;
    g.textAlign = "left";
    g.fillText(`LEVEL ${st.level + 1}`, 20, 34);
    g.textAlign = "right";
    g.fillText("●".repeat(Math.max(0, st.lives)) + "○".repeat(Math.max(0, 3 - st.lives)), W - 20, 34);
    if (st.balls.some((b) => b.stuck) && statusRef.current === "playing") {
      g.textAlign = "center";
      g.fillStyle = `rgba(27,27,26,${0.6 + Math.sin(time * 5) * 0.3})`;
      g.fillText("Click / Space to launch", W / 2, PADDLE_Y - 60);
    }
    if (st.banner > 0 && statusRef.current === "playing") {
      g.globalAlpha = Math.min(1, st.banner);
      g.fillStyle = "#5b4cf0";
      g.font = `400 56px ${F("display")}`;
      g.textAlign = "center";
      g.fillText(`Level ${st.level + 1}`, W / 2, H / 2 + 40);
      g.globalAlpha = 1;
    }
  });

  return <canvas ref={canvas} className="block w-full touch-none select-none" />;
}
