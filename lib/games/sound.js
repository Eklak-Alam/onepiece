"use client";

/**
 * Site-wide sound engine.
 * Real CC0 samples (see /public/sounds/CREDITS.txt) played through Web Audio for
 * zero-latency, overlapping playback. Samples load once, after the first user gesture
 * (browsers block audio before that). If a sample can't load, a tiny synth beep plays instead.
 */

const FILES = [
  "click", "toggle", "page", "jump", "land", "coin", "gem", "power", "heart", "hit", "bomb",
  "bounce", "brick", "cannon", "eat", "flip", "select", "match", "win", "over",
  "pause", "resume", "count", "go", "whoosh",
];
// Per-sound volume so nothing is jarring
const VOL = { click: 0.35, toggle: 0.35, page: 0.5, flip: 0.5, coin: 0.45, bounce: 0.4, brick: 0.5, count: 0.5, whoosh: 0.5, win: 0.6, over: 0.55 };

let ctx = null;
let master = null;
let muted = false;
const buffers = {};
let loading = null;

try {
  muted = typeof localStorage !== "undefined" && localStorage.getItem("arcade:muted") === "1";
} catch {}

export function isMuted() {
  return muted;
}

export function setMuted(v) {
  muted = v;
  try {
    localStorage.setItem("arcade:muted", v ? "1" : "0");
  } catch {}
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("sound:mute", { detail: v }));
}

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

/** Load every sample (once). Safe to call many times. */
export function preload() {
  const a = ac();
  if (!a || loading) return loading;
  loading = Promise.all(
    FILES.map((n) =>
      fetch(`/sounds/${n}.wav`)
        .then((r) => r.arrayBuffer())
        .then((b) => a.decodeAudioData(b))
        .then((buf) => (buffers[n] = buf))
        .catch(() => {})
    )
  );
  return loading;
}

// Fallback synth (used only if a sample is missing)
function beep(f = 660, d = 0.08) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + d + 0.02);
}

/** Play a sound by name. rate lets games vary pitch slightly so repeats don't feel robotic. */
export function play(name, { rate = 1, volume } = {}) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  if (!loading) preload();
  const buf = buffers[name];
  if (!buf) return beep();
  const src = a.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = a.createGain();
  g.gain.value = volume ?? VOL[name] ?? 0.6;
  src.connect(g).connect(master);
  src.start();
}

const vary = (n) => () => play(n, { rate: 0.94 + Math.random() * 0.12 });

/** Named effects used by the site and every game. */
export const sfx = {
  click: () => play("click"),
  toggle: () => play("toggle"),
  page: () => play("page"),
  select: () => play("select"),
  jump: vary("jump"),
  land: () => play("land", { volume: 0.35 }),
  coin: vary("coin"),
  gem: () => play("gem"),
  power: () => play("power"),
  heart: () => play("heart"),
  hit: () => play("hit"),
  bomb: () => play("bomb"),
  bounce: vary("bounce"),
  brick: vary("brick"),
  cannon: () => play("cannon"),
  eat: vary("eat"),
  flip: vary("flip"),
  match: () => play("match"),
  win: () => play("win"),
  over: () => play("over"),
  pause: () => play("pause"),
  resume: () => play("resume"),
  count: () => play("count"),
  go: () => play("go"),
  whoosh: () => play("whoosh"),
};

/** Short vibration on phones that support it (game hits, etc.). */
export function buzz(ms = 30) {
  if (muted) return;
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
