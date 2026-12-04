"use client";

import { useEffect, useRef, useState } from "react";
import { buzz } from "@/lib/games/sound";
import { useGameCanvas, useLoop, useLatest, loadImage, makeParticles, makeShake, rand, clamp, lerp, roundRect, F } from "@/lib/games/engine";

const W = 960;
const H = 540;
const BOAT_Y = 470;

const TYPES = {
  coin: { pts: 1, r: 15, w: 60 },
  gem: { pts: 5, r: 16, w: 12 },
  chest: { pts: 15, r: 22, w: 4 },
  heart: { pts: 0, r: 15, w: 3 },
  bomb: { pts: 0, r: 18, w: 18 },
};

function pickType(t) {
  const bombBoost = Math.min(20, t * 0.4);
  const entries = Object.entries(TYPES).map(([k, v]) => [k, k === "bomb" ? v.w + bombBoost : v.w]);
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let r = Math.random() * total;
  for (const [k, w] of entries) if ((r -= w) <= 0) return k;
  return "coin";
}

/** Catch falling treasure with your boat — dodge the bombs. 3 lives. */
export default function TreasureCatch({ status, onScore, onOver, hero, sfx }) {
  const canvas = useRef(null);
  const { ctx, toLogical } = useGameCanvas(canvas, W, H);
  const statusRef = useLatest(status);
  const cb = useLatest({ onScore, onOver, sfx });
  const img = loadImage(hero.src);
  const [st] = useState(() => ({
    x: W / 2,
    target: W / 2,
    vx: 0,
    w: 150,
    items: [],
    spawnIn: 0.5,
    t: 0,
    score: 0,
    lives: 3,
    combo: 0,
    dead: false,
    keys: { l: false, r: false },
    fx: makeParticles(),
    shake: makeShake(),
    hurt: 0,
  }));

  useEffect(() => {
    const c = canvas.current;
    const move = (e) => {
      st.target = clamp(toLogical(e.clientX, e.clientY).x, st.w / 2, W - st.w / 2);
      st.keys.l = st.keys.r = false;
    };
    const down = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") st.keys.l = true;
      if (e.key === "ArrowRight" || e.key === "d") st.keys.r = true;
    };
    const up = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") st.keys.l = false;
      if (e.key === "ArrowRight" || e.key === "d") st.keys.r = false;
    };
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerdown", move);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", move);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [st, toLogical]);

  useLoop((dt, time) => {
    const g = ctx.current;
    if (!g) return;
    const playing = statusRef.current === "playing" && !st.dead;

    if (playing) {
      st.t += dt;
      if (st.keys.l) st.target = clamp(st.target - 760 * dt, st.w / 2, W - st.w / 2);
      if (st.keys.r) st.target = clamp(st.target + 760 * dt, st.w / 2, W - st.w / 2);
      const px = st.x;
      st.x = lerp(st.x, st.target, 1 - Math.pow(0.0005, dt));
      st.vx = (st.x - px) / Math.max(dt, 0.001);

      st.spawnIn -= dt;
      if (st.spawnIn <= 0) {
        const type = pickType(st.t);
        st.items.push({ type, x: rand(40, W - 40), y: -30, vy: rand(170, 230) + st.t * 6, rot: rand(0, 6), spin: rand(-3, 3) });
        st.spawnIn = Math.max(0.28, 0.85 - st.t * 0.012) * rand(0.7, 1.2);
      }

      for (const it of st.items) {
        it.y += it.vy * dt;
        it.rot += it.spin * dt;
        const T = TYPES[it.type];
        const inX = Math.abs(it.x - st.x) < st.w / 2 + T.r * 0.4;
        if (!it.done && inX && it.y + T.r > BOAT_Y - 18 && it.y < BOAT_Y + 20) {
          it.done = true;
          if (it.type === "bomb") {
            st.lives--;
            st.combo = 0;
            st.hurt = 1;
            st.shake.kick(16);
            st.fx.burst(it.x, it.y, "#12263f", 26, 360, 6);
            st.fx.burst(it.x, it.y, "#e5533c", 16, 260, 5);
            cb.current.sfx.bomb();
            buzz(70);
            if (st.lives <= 0) {
              st.dead = true;
              setTimeout(() => cb.current.onOver(st.score), 700);
            }
          } else if (it.type === "heart") {
            st.lives = Math.min(3, st.lives + 1);
            st.fx.text(it.x, it.y - 20, "+1 ♥", "#e5533c");
            cb.current.sfx.heart();
          } else {
            st.combo++;
            const mult = st.combo >= 20 ? 3 : st.combo >= 10 ? 2 : 1;
            const gain = T.pts * mult;
            st.score += gain;
            st.fx.burst(it.x, it.y, it.type === "gem" ? "#2b8a9a" : "#f4b63f", it.type === "chest" ? 22 : 10, 200, 4);
            st.fx.text(it.x, it.y - 22, `+${gain}`, mult > 1 ? "#e5533c" : "#12263f");
            it.type === "coin" ? cb.current.sfx.coin() : cb.current.sfx.gem();
            cb.current.onScore(st.score);
          }
        } else if (!it.done && it.y > H + 30) {
          it.done = true;
          if (it.type === "coin" || it.type === "gem" || it.type === "chest") st.combo = 0;
        }
      }
      st.items = st.items.filter((i) => !i.done);
    }
    if (statusRef.current !== "paused") st.fx.update(dt);
    st.hurt = Math.max(0, st.hurt - dt * 2);

    // ── Draw ──
    g.save();
    st.shake.apply(g, dt);
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#f9d9a7");
    sky.addColorStop(0.55, "#f6c08a");
    sky.addColorStop(0.56, "#5bb2c0");
    sky.addColorStop(1, "#2b8a9a");
    g.fillStyle = sky;
    g.fillRect(-20, -20, W + 40, H + 40);
    // sunset sun
    g.fillStyle = "#f4b63f";
    g.beginPath();
    g.arc(W / 2, 300, 90, Math.PI, 0);
    g.fill();
    // waves
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(255,255,255,${0.35 - k * 0.07})`;
      g.lineWidth = 3;
      g.beginPath();
      for (let x = -10; x <= W + 10; x += 12) {
        const y = 320 + k * 48 + Math.sin(x / 50 + time * (1.5 + k * 0.3) + k) * 5;
        x === -10 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }

    // items
    for (const it of st.items) drawItem(g, it, time);

    // boat + hero
    const tilt = clamp(st.vx / 3000, -0.18, 0.18);
    g.save();
    g.translate(st.x, BOAT_Y + Math.sin(time * 3) * 3);
    g.rotate(tilt);
    if (img?.complete && img.naturalWidth) {
      const h = 92;
      const w = (h * img.naturalWidth) / img.naturalHeight;
      g.drawImage(img, -w / 2, -h - 4, w, h);
    }
    g.fillStyle = st.hurt > 0 ? "#12263f" : "#e5533c";
    g.beginPath();
    g.moveTo(-st.w / 2 - 10, -14);
    g.lineTo(st.w / 2 + 10, -14);
    g.lineTo(st.w / 2 - 14, 22);
    g.lineTo(-st.w / 2 + 14, 22);
    g.closePath();
    g.fill();
    g.fillStyle = "#fbf7ef";
    g.fillRect(-st.w / 2 - 4, -14, st.w + 8, 6);
    g.restore();

    st.fx.draw(g);
    g.restore();

    // HUD
    g.fillStyle = "rgba(251,247,239,0.92)";
    roundRect(g, 20, 20, 150, 42, 12);
    g.fill();
    for (let i = 0; i < 3; i++) heart(g, 46 + i * 40, 41, 11, i < st.lives ? "#e5533c" : "rgba(18,38,63,0.15)");
    if (st.combo >= 5) {
      const mult = st.combo >= 20 ? 3 : st.combo >= 10 ? 2 : 1;
      g.fillStyle = "rgba(18,38,63,0.85)";
      roundRect(g, W - 190, 20, 170, 42, 12);
      g.fill();
      g.fillStyle = "#f4b63f";
      g.font = `800 18px ${F()}`;
      g.textAlign = "center";
      g.fillText(`Combo ${st.combo}${mult > 1 ? `  ×${mult}` : ""}`, W - 105, 47);
    }
  });

  return <canvas ref={canvas} className="block w-full touch-none select-none" />;
}

function heart(g, x, y, s, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
  g.fill();
}

function drawItem(g, it, t) {
  const r = TYPES[it.type].r;
  g.save();
  g.translate(it.x, it.y);
  if (it.type === "coin") {
    const sx = Math.abs(Math.sin(t * 4 + it.x));
    g.fillStyle = "#c98a12";
    g.beginPath();
    g.ellipse(0, 0, r * sx + 2, r, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f4b63f";
    g.beginPath();
    g.ellipse(0, 0, Math.max(1, r * sx - 2), r - 3, 0, 0, Math.PI * 2);
    g.fill();
  } else if (it.type === "gem") {
    g.rotate(it.rot * 0.3);
    g.fillStyle = "#2b8a9a";
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r, -r * 0.2);
    g.lineTo(0, r);
    g.lineTo(-r, -r * 0.2);
    g.closePath();
    g.fill();
    g.fillStyle = "#9fe0e8";
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(r * 0.4, -r * 0.2);
    g.lineTo(-r * 0.4, -r * 0.2);
    g.closePath();
    g.fill();
  } else if (it.type === "chest") {
    g.rotate(Math.sin(t * 3) * 0.1);
    g.fillStyle = "#9b5a2e";
    roundRect(g, -r, -r * 0.7, r * 2, r * 1.4, 6);
    g.fill();
    g.fillStyle = "#f4b63f";
    g.fillRect(-r, -r * 0.15, r * 2, 5);
    g.fillRect(-4, -r * 0.3, 8, 12);
  } else if (it.type === "heart") {
    heart(g, 0, 0, r * 0.9, "#e5533c");
  } else {
    g.fillStyle = "#12263f";
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.beginPath();
    g.arc(-5, -6, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#9b5a2e";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(4, -r);
    g.quadraticCurveTo(10, -r - 10, 6, -r - 14);
    g.stroke();
    g.fillStyle = Math.sin(t * 30) > 0 ? "#f4b63f" : "#e5533c";
    g.beginPath();
    g.arc(6, -r - 15, 4, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
