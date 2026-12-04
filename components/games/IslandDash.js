"use client";

import { useEffect, useRef } from "react";
import { buzz } from "@/lib/games/sound";
import { useGameCanvas, useLoop, useLatest, loadImage, makeParticles, makeShake, rand, roundRect, F } from "@/lib/games/engine";

const W = 960;
const H = 540;
const GROUND = 440;
const GRAVITY = 2700;
const JUMP = -930;
const DOUBLE = -820;

/** Endless runner: jump (and double-jump) over barrels and crabs, collect coins. */
export default function IslandDash({ status, onScore, onOver, hero, sfx }) {
  const canvas = useRef(null);
  const { ctx } = useGameCanvas(canvas, W, H);
  const statusRef = useLatest(status);
  const cb = useLatest({ onScore, onOver, sfx });
  const img = loadImage(hero.src);

  const s = useRef(null);
  if (!s.current) {
    s.current = {
      p: { x: 150, y: GROUND, vy: 0, w: 74, h: 96, jumps: 0, squash: 0, onGround: true },
      speed: 400,
      dist: 0,
      coins: 0,
      obs: [],
      items: [],
      spawnIn: 1.2,
      coinIn: 0.8,
      t: 0,
      dead: false,
      lastScore: -1,
      fx: makeParticles(),
      shake: makeShake(),
    };
  }

  // Input: keyboard + pointer
  useEffect(() => {
    const jump = () => {
      const st = s.current;
      if (statusRef.current !== "playing" || st.dead) return;
      const p = st.p;
      if (p.onGround) {
        p.vy = JUMP;
        p.jumps = 1;
        p.onGround = false;
        p.squash = -0.25;
        cb.current.sfx.jump();
        st.fx.burst(p.x + p.w / 2, GROUND, "#d9c49b", 8, 160, 4);
      } else if (p.jumps < 2) {
        p.vy = DOUBLE;
        p.jumps = 2;
        cb.current.sfx.jump();
        st.fx.burst(p.x + p.w / 2, p.y, "#ffffff", 10, 180, 3, 0);
      }
    };
    const key = (e) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        jump();
      }
    };
    const c = canvas.current;
    const ptr = (e) => {
      e.preventDefault();
      jump();
    };
    window.addEventListener("keydown", key);
    c.addEventListener("pointerdown", ptr);
    return () => {
      window.removeEventListener("keydown", key);
      c.removeEventListener("pointerdown", ptr);
    };
  }, [statusRef, cb]);

  useLoop((dt, time) => {
    const g = ctx.current;
    if (!g) return;
    const st = s.current;
    const playing = statusRef.current === "playing" && !st.dead;
    const p = st.p;

    if (playing) {
      st.t += dt;
      st.speed = Math.min(920, 400 + st.t * 14);
      st.dist += st.speed * dt;

      // Player physics
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND) {
        if (!p.onGround) {
          if (playing) cb.current.sfx.land();
          p.squash = 0.22;
          st.fx.burst(p.x + p.w / 2, GROUND, "#d9c49b", 6, 120, 3);
        }
        p.y = GROUND;
        p.vy = 0;
        p.onGround = true;
        p.jumps = 0;
      }

      // Spawning
      st.spawnIn -= dt;
      if (st.spawnIn <= 0) {
        const crab = Math.random() < 0.4;
        const double = st.t > 12 && Math.random() < 0.25;
        st.obs.push(crab ? { kind: "crab", x: W + 40, w: 58, h: 36 } : { kind: "barrel", x: W + 40, w: 48, h: 56 });
        if (double) st.obs.push({ kind: "barrel", x: W + 92, w: 48, h: 56 });
        st.spawnIn = rand(0.85, 1.6) * (520 / st.speed) + 0.35;
      }
      st.coinIn -= dt;
      if (st.coinIn <= 0) {
        const n = Math.floor(rand(3, 6));
        const high = Math.random() < 0.5;
        for (let i = 0; i < n; i++) {
          st.items.push({ x: W + 40 + i * 46, y: high ? 250 + Math.sin(i / (n - 1) * Math.PI) * -50 : 380, r: 12, got: false });
        }
        st.coinIn = rand(1.6, 3.2);
      }

      // Move & collide
      const hb = { x: p.x + p.w * 0.22, y: p.y - p.h * 0.85, w: p.w * 0.56, h: p.h * 0.8 };
      for (const o of st.obs) {
        o.x -= st.speed * dt;
        const ob = { x: o.x + 6, y: GROUND - o.h + 6, w: o.w - 12, h: o.h - 6 };
        if (hb.x < ob.x + ob.w && hb.x + hb.w > ob.x && hb.y < ob.y + ob.h && hb.y + hb.h > ob.y) {
          st.dead = true;
          st.shake.kick(14);
          st.fx.burst(p.x + p.w / 2, p.y - p.h / 2, "#e5533c", 24, 320, 5);
          cb.current.sfx.hit();
          buzz(80);
          const final = Math.floor(st.dist / 10) + st.coins * 10;
          setTimeout(() => cb.current.onOver(final), 650);
        }
      }
      st.obs = st.obs.filter((o) => o.x > -100);
      for (const c of st.items) {
        c.x -= st.speed * dt;
        if (!c.got && Math.abs(c.x - (hb.x + hb.w / 2)) < hb.w / 2 + c.r && c.y > hb.y - c.r && c.y < hb.y + hb.h + c.r) {
          c.got = true;
          st.coins++;
          cb.current.sfx.coin();
          st.fx.burst(c.x, c.y, "#f4b63f", 8, 160, 3, 200);
          st.fx.text(c.x, c.y - 18, "+10", "#c9412b");
        }
      }
      st.items = st.items.filter((c) => c.x > -40 && !c.got);

      const score = Math.floor(st.dist / 10) + st.coins * 10;
      if (score !== st.lastScore) {
        st.lastScore = score;
        cb.current.onScore(score);
      }
    } else if (statusRef.current === "idle") {
      // Attract mode: scenery drifts behind the start screen
      st.dist += 120 * dt;
    }
    if (statusRef.current !== "paused") st.fx.update(dt);
    p.squash *= Math.pow(0.001, dt);

    // ── Draw ──
    g.save();
    st.shake.apply(g, dt);
    const d = st.dist;

    // Sky
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#bfe3ec");
    sky.addColorStop(0.7, "#f3ead8");
    g.fillStyle = sky;
    g.fillRect(-20, -20, W + 40, H + 40);

    // Sun
    g.fillStyle = "#f4b63f";
    g.beginPath();
    g.arc(800, 110, 52, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.25;
    g.beginPath();
    g.arc(800, 110, 80 + Math.sin(time * 2) * 4, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;

    // Clouds (parallax 0.1)
    g.fillStyle = "#ffffff";
    for (let i = 0; i < 4; i++) {
      const x = ((i * 300 - d * 0.1) % (W + 300) + W + 300) % (W + 300) - 150;
      const y = 70 + (i % 2) * 60;
      cloud(g, x, y, 1 + (i % 3) * 0.2);
    }

    // Far islands (0.25)
    for (let i = 0; i < 3; i++) {
      const x = ((i * 420 - d * 0.25) % (W + 420) + W + 420) % (W + 420) - 200;
      island(g, x, 345, i);
    }

    // Sea (0.5)
    g.fillStyle = "#8ccbd6";
    g.fillRect(-20, 340, W + 40, 120);
    g.strokeStyle = "rgba(255,255,255,0.7)";
    g.lineWidth = 3;
    g.beginPath();
    for (let x = -20; x <= W + 20; x += 10) {
      const y = 352 + Math.sin((x + d * 0.5) / 40 + time * 2) * 4;
      x === -20 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();

    // Sand ground (1.0)
    g.fillStyle = "#ead9b5";
    g.fillRect(-20, GROUND, W + 40, H - GROUND + 20);
    g.fillStyle = "#f6e9cc";
    g.fillRect(-20, GROUND, W + 40, 8);
    g.fillStyle = "rgba(160,120,70,0.25)";
    for (let i = 0; i < 30; i++) {
      const x = ((i * 53 - d) % (W + 60) + W + 60) % (W + 60) - 30;
      g.beginPath();
      g.arc(x, GROUND + 26 + (i % 4) * 18, 2.5, 0, Math.PI * 2);
      g.fill();
    }

    // Coins
    for (const c of st.items) {
      const sx = Math.abs(Math.sin(time * 5 + c.x / 60));
      g.fillStyle = "#c98a12";
      g.beginPath();
      g.ellipse(c.x, c.y, c.r * sx + 2, c.r, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#f4b63f";
      g.beginPath();
      g.ellipse(c.x, c.y, Math.max(1, c.r * sx - 1), c.r - 3, 0, 0, Math.PI * 2);
      g.fill();
    }

    // Obstacles
    for (const o of st.obs) (o.kind === "crab" ? crab : barrel)(g, o, time);

    // Player shadow
    const air = Math.min(1, (GROUND - p.y) / 260);
    g.fillStyle = `rgba(18,38,63,${0.22 * (1 - air * 0.6)})`;
    g.beginPath();
    g.ellipse(p.x + p.w / 2, GROUND + 4, (p.w / 2) * (1 - air * 0.4), 7, 0, 0, Math.PI * 2);
    g.fill();

    // Player
    if (img?.complete && img.naturalWidth) {
      const ratio = img.naturalHeight / img.naturalWidth;
      const pw = p.w * (1 + p.squash);
      const ph = Math.min(p.w * ratio, 130) * (1 - p.squash);
      const run = p.onGround && playing ? Math.sin(time * 22) * 3 : 0;
      g.save();
      g.translate(p.x + p.w / 2, p.y + run);
      g.rotate(st.dead ? 0.8 : p.onGround ? 0 : p.vy * 0.00018);
      g.drawImage(img, -pw / 2, -ph, pw, ph);
      g.restore();
      p.h = ph;
    }

    st.fx.draw(g);
    g.restore();

    // HUD: coins
    g.fillStyle = "rgba(251,247,239,0.9)";
    roundRect(g, 20, 20, 116, 40, 12);
    g.fill();
    g.fillStyle = "#f4b63f";
    g.beginPath();
    g.arc(44, 40, 10, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#12263f";
    g.font = `800 20px ${F()}`;
    g.textAlign = "left";
    g.fillText(`× ${st.coins}`, 62, 47);
  });

  return <canvas ref={canvas} className="block w-full touch-none select-none" />;
}

function cloud(g, x, y, s) {
  g.beginPath();
  g.arc(x, y, 22 * s, 0, Math.PI * 2);
  g.arc(x + 26 * s, y - 10 * s, 28 * s, 0, Math.PI * 2);
  g.arc(x + 56 * s, y, 22 * s, 0, Math.PI * 2);
  g.rect(x, y, 56 * s, 22 * s);
  g.fill();
}

function island(g, x, y, i) {
  g.fillStyle = ["#9cc9a5", "#7fb894", "#a8d1b0"][i % 3];
  g.beginPath();
  g.ellipse(x + 120, y, 130, 40 + i * 6, 0, Math.PI, 0);
  g.fill();
  // palm
  g.strokeStyle = "#8a6a43";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(x + 110, y - 30);
  g.quadraticCurveTo(x + 118, y - 70, x + 104, y - 96);
  g.stroke();
  g.fillStyle = "#4f9a6a";
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.ellipse(x + 104, y - 96, 30, 8, (k * Math.PI) / 5, 0, Math.PI * 2);
    g.fill();
  }
}

function barrel(g, o) {
  const y = GROUND - o.h;
  g.fillStyle = "#9b5a2e";
  roundRect(g, o.x, y, o.w, o.h, 10);
  g.fill();
  g.fillStyle = "#b8743f";
  roundRect(g, o.x + 6, y + 4, o.w - 12, o.h - 8, 8);
  g.fill();
  g.fillStyle = "#3d2a1a";
  g.fillRect(o.x, y + 12, o.w, 5);
  g.fillRect(o.x, y + o.h - 17, o.w, 5);
}

function crab(g, o, t) {
  const y = GROUND - o.h + Math.abs(Math.sin(t * 10 + o.x)) * -4;
  g.fillStyle = "#e5533c";
  g.beginPath();
  g.ellipse(o.x + o.w / 2, y + 22, o.w / 2, 15, 0, 0, Math.PI * 2);
  g.fill();
  // claws
  g.beginPath();
  g.arc(o.x + 4, y + 8, 9, 0, Math.PI * 2);
  g.arc(o.x + o.w - 4, y + 8, 9, 0, Math.PI * 2);
  g.fill();
  // legs
  g.strokeStyle = "#c9412b";
  g.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.moveTo(o.x + 14 + k * 14, y + 32);
    g.lineTo(o.x + 10 + k * 14, GROUND);
    g.stroke();
  }
  // eyes
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(o.x + o.w / 2 - 8, y + 6, 6, 0, Math.PI * 2);
  g.arc(o.x + o.w / 2 + 8, y + 6, 6, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#12263f";
  g.beginPath();
  g.arc(o.x + o.w / 2 - 9, y + 6, 3, 0, Math.PI * 2);
  g.arc(o.x + o.w / 2 + 7, y + 6, 3, 0, Math.PI * 2);
  g.fill();
}
