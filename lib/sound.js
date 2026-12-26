"use client";

import { store } from "./store";

// Small sounds made in the browser. No audio files to download.
let ctx = null;

function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// One short tone that slides from one pitch to another and fades out
function tone(from, to, length, volume, delay = 0) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

// A soft click: a tiny burst of noise with a short falling note under it
function click() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime;
  const f = 2430 + Math.random() * 160;
  const buffer = a.createBuffer(1, a.sampleRate * 0.06, a.sampleRate);
  buffer.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  const noise = a.createBufferSource();
  const filter = a.createBiquadFilter();
  const soft = a.createGain();
  noise.buffer = buffer;
  filter.type = "bandpass";
  filter.frequency.value = f;
  soft.gain.setValueAtTime(0.1, t);
  soft.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  noise.connect(filter).connect(soft).connect(a.destination);
  noise.start(t);
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(f, t);
  osc.frequency.exponentialRampToValueAtTime(f * 0.74, t + 0.03);
  gain.gain.setValueAtTime(0.06, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + 0.06);
}

const LOUD = 0.11;
const up = () => (tone(660, 660, 0.066, LOUD), tone(990, 990, 0.09, LOUD, 0.07));
const down = () => (tone(990, 990, 0.066, LOUD), tone(660, 660, 0.09, LOUD, 0.07));

const SOUNDS = {
  open: up,
  close: down,
  light: () => tone(440, 880, 0.16, LOUD),
  dark: () => tone(880, 440, 0.16, LOUD),
  step: click,
  tap: () => tone(660, 660, 0.066, 0.07),
  done: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.16, 0.07, i * 0.08)),
};

export function play(name) {
  if (store.get("sound") === "off") return;
  try {
    SOUNDS[name]?.();
  } catch {
    // no sound is fine, a broken click is not
  }
}

// Moving over a list: a very short high tick, never quite the same twice.
export function hover() {
  if (store.get("sound") === "off" || !navigator.userActivation?.hasBeenActive) return;
  try {
    const f = 1480 + Math.random() * 60;
    tone(f, f * 0.933, 0.04, 0.045);
  } catch {}
}

// One note per logo, so running the mouse over the row plays a little tune.
// Browsers stay silent until the first click, so nothing is queued before that.
const NOTES = [523.25, 587.33, 659.25, 783.99];
export function note(i) {
  if (store.get("sound") === "off" || !navigator.userActivation?.hasBeenActive) return;
  try {
    const f = NOTES[i % NOTES.length];
    tone(f, f, 0.18, 0.04);
    tone(f * 4, f * 4, 0.05, 0.01);
  } catch {}
}
