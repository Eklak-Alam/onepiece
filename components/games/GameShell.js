"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import confetti from "canvas-confetti";
import { ArrowCounterClockwise, ArrowLeft, CornersOut, Pause, Play, SpeakerHigh, SpeakerSlash, Trophy } from "@phosphor-icons/react";
import { crew } from "@/lib/content";
import { readBest, writeBest } from "@/lib/games/engine";
import { isMuted, setMuted, sfx } from "@/lib/games/sound";
import { cn } from "@/lib/utils";

export const heroes = [
  { id: "luffy", name: "Luffy", src: crew.luffy },
  { id: "chopper", name: "Chopper", src: crew.chopper },
  { id: "zoro", name: "Zoro", src: crew.zoroChibi },
  { id: "nami", name: "Nami", src: crew.nami },
  { id: "brook", name: "Brook", src: crew.brook },
];

/**
 * Shared layout for every game page — calm and professional:
 * left: the game in a flat frame with a slim toolbar (score · best · controls)
 * right: a sidebar with the character, how to play (keycaps), best score and hero select.
 * Overlays (start / pause / game over) are solid and simple — no blur, no shadows.
 *
 * `children` is a function receiving { status, onScore, onOver, hero, sfx, runId, setStatus }.
 * mode "arcade" → start + game-over screens. mode "board" → always playing.
 */
export default function GameShell({ game, children, mode = "arcade", heroSelect = false, lowerIsBetter = false, scoreLabel = "Score", touch = null }) {
  const frame = useRef(null);
  const [status, setStatus] = useState(mode === "board" ? "playing" : "idle");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(null);
  const [record, setRecord] = useState(false);
  const [hero, setHero] = useState(heroes[0]);
  const [runId, setRunId] = useState(0);
  const [muted, setMute] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBest(readBest(game.slug));
    setMute(isMuted());
  }, [game.slug]);

  // keep the mute button in sync with the dock's sound toggle
  useEffect(() => {
    const on = (e) => setMute(e.detail);
    window.addEventListener("sound:mute", on);
    return () => window.removeEventListener("sound:mute", on);
  }, []);

  // Start: fresh run, then a 3·2·1·Go countdown (arcade games), then play
  const [count, setCount] = useState(0);
  const timers = useRef([]);
  const start = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setScore(0);
    setRecord(false);
    setRunId((r) => r + 1);
    if (mode !== "arcade") return setStatus("playing");
    setStatus("countdown");
    [3, 2, 1, 0].forEach((n, i) =>
      timers.current.push(
        setTimeout(() => {
          setCount(n);
          if (n) sfx.count();
          else {
            sfx.go();
            setStatus("playing");
          }
        }, i * 650)
      )
    );
  }, [mode]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const overAt = useRef(0);
  const onOver = useCallback(
    (final) => {
      overAt.current = Date.now();
      setScore(final);
      setStatus("over");
      const prev = readBest(game.slug);
      const better = prev == null || (lowerIsBetter ? final < prev : final > prev);
      if (better && (final > 0 || lowerIsBetter)) {
        writeBest(game.slug, final);
        setBest(final);
        setRecord(true);
        sfx.win();
        const r = frame.current.getBoundingClientRect();
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight },
          colors: ["#5b4cf0", "#e7e4ff", "#1b1b1a", "#efede7"],
        });
      } else sfx.over();
    },
    [game.slug, lowerIsBetter]
  );

  const togglePause = useCallback(() => {
    setStatus((s) => {
      if (s === "playing") sfx.pause();
      if (s === "paused") sfx.resume();
      return s === "playing" ? "paused" : s === "paused" ? "playing" : s;
    });
  }, []);

  // Keyboard: Enter/Space start, P/Esc pause; game keys don't scroll the page
  useEffect(() => {
    const onKey = (e) => {
      const keys = [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
      if (keys.includes(e.key) && mode === "arcade") e.preventDefault();
      // short grace period so a frantic jump doesn't instantly restart after game over
      if ((e.key === "Enter" || e.key === " ") && (status === "idle" || (status === "over" && Date.now() - overAt.current > 700))) start();
      else if ((e.key === "p" || e.key === "P" || e.key === "Escape") && mode === "arcade") togglePause();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, start, togglePause, mode]);

  useEffect(() => {
    const vis = () => document.hidden && setStatus((s) => (s === "playing" && mode === "arcade" ? "paused" : s));
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [mode]);

  const toggleMute = () => {
    setMuted(!muted);
    setMute(!muted);
  };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else frame.current.requestFullscreen?.();
  };

  const controls = game.controls.split("·").map((c) => c.trim());

  return (
    <div className="mx-auto grid max-w-[1400px] gap-8 lg:grid-cols-[1fr_320px] lg:gap-10">
      {/* ── Game column ── */}
      <div className="min-w-0">
        <div className="mb-4 flex items-center gap-3 text-sm">
          <Link href="/games" className="inline-flex items-center gap-1.5 text-mute transition-colors duration-500 hover:text-ink">
            <ArrowLeft className="size-4" /> Arcade
          </Link>
          <span className="text-ink/20">/</span>
          <span>{game.title}</span>
        </div>

        {/* Width capped by viewport height so the whole game always fits on screen */}
        <div ref={frame} data-lenis-prevent className="overflow-hidden rounded-2xl border border-ink/15 bg-card fullscreen:flex fullscreen:flex-col fullscreen:justify-center fullscreen:rounded-none fullscreen:bg-paper" style={{ maxWidth: "min(100%, max(340px, calc((100svh - 230px) * 1.75)))" }}>
          {/* toolbar */}
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
            <div className="flex items-center gap-5 font-mono text-xs uppercase tracking-wider">
              <span>
                <span className="text-mute">{scoreLabel}</span> <span className="ml-1 text-base tabular-nums text-ink">{score}</span>
              </span>
              <span>
                <span className="text-mute">Best</span> <span className="ml-1 text-base tabular-nums text-accent">{best ?? "—"}</span>
              </span>
            </div>
            <div className="flex items-center gap-1">
              {mode === "arcade" && (
                <ToolBtn onClick={togglePause} label={status === "paused" ? "Resume" : "Pause"} disabled={status !== "playing" && status !== "paused"}>
                  {status === "paused" ? <Play className="size-4" /> : <Pause className="size-4" />}
                </ToolBtn>
              )}
              <ToolBtn onClick={start} label="Restart">
                <ArrowCounterClockwise className="size-4" />
              </ToolBtn>
              <ToolBtn onClick={toggleMute} label={muted ? "Unmute" : "Mute"}>
                {muted ? <SpeakerSlash className="size-4" /> : <SpeakerHigh className="size-4" />}
              </ToolBtn>
              <ToolBtn onClick={fullscreen} label="Fullscreen" className="hidden sm:grid">
                <CornersOut className="size-4" />
              </ToolBtn>
            </div>
          </div>

          <div className="relative w-full bg-paper" data-sound="off">
            {children({ status, onScore: setScore, onOver, hero, sfx, runId, setStatus })}

            {status === "countdown" && (
              <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
                <span key={count} className="font-display text-[clamp(5rem,18vw,12rem)] font-extralight leading-none text-ink animate-[gsCount_.65s_var(--ease-apple)]">
                  {count || "Go!"}
                </span>
              </div>
            )}

            {mode === "arcade" && status !== "playing" && status !== "countdown" && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-paper/92 p-6 text-center animate-[gsFade_.6s_var(--ease-apple)]">
                <div className="max-w-sm animate-[gsRise_.8s_var(--ease-apple)]">
                  {status === "idle" && (
                    <>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Ready, {hero.name}?</p>
                      <h2 className="mt-2 text-5xl font-extralight tracking-[-0.03em]">{game.title}</h2>
                      <button onClick={start} className="btn btn-primary mt-7">
                        <Play className="size-4" weight="fill" /> <span>Start game</span>
                      </button>
                      <p className="mt-4 font-mono text-[11px] text-mute">or press Enter</p>
                    </>
                  )}
                  {status === "paused" && (
                    <>
                      <h2 className="text-5xl font-extralight tracking-[-0.03em]">Paused</h2>
                      <button onClick={togglePause} className="btn btn-primary mt-7">
                        <Play className="size-4" weight="fill" /> <span>Resume</span>
                      </button>
                      <p className="mt-4 font-mono text-[11px] text-mute">or press P</p>
                    </>
                  )}
                  {status === "over" && (
                    <>
                      {record ? (
                        <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm text-accent-2">
                          <Trophy className="size-4" weight="fill" /> New best
                        </p>
                      ) : (
                        <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Game over</p>
                      )}
                      <p className="mt-3 font-display text-8xl font-extralight leading-none tabular-nums">{score}</p>
                      <p className="mt-2 text-sm text-mute">
                        {scoreLabel} · Best {best ?? "—"}
                      </p>
                      <div className="mt-7 flex justify-center gap-2">
                        <button onClick={start} className="btn btn-primary">
                          <ArrowCounterClockwise className="size-4" /> <span>Play again</span>
                        </button>
                        <Link href="/games" className="btn btn-ghost">
                          Other games
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        {touch && <TouchPad layout={touch} />}
      </div>

      {/* ── Sidebar ── */}
      <aside className="lg:pt-9">
        <div className="relative h-44">
          <Image src={game.image} alt="" fill sizes="200px" className="mascot object-contain object-left-bottom" />
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-wider text-mute">
          {game.genre} · {game.difficulty}
        </p>
        <h1 className="mt-2 text-4xl font-extralight leading-tight tracking-[-0.03em]">{game.title}</h1>
        <p className="mt-3 leading-relaxed text-mute">{game.blurb}</p>

        <div className="mt-8 border-t border-line pt-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-mute">How to play</p>
          <ul className="mt-3 space-y-2">
            {controls.map((c) => (
              <li key={c} className="text-[15px]">
                {c.split(/(\s\/\s)/).map((part, i) =>
                  part.trim() === "/" ? (
                    <span key={i} className="mx-1 text-ink/25">/</span>
                  ) : isKey(part.trim()) ? (
                    <kbd key={i} className="rounded-md border border-ink/15 bg-card px-1.5 py-0.5 font-mono text-[12px]">
                      {part.trim()}
                    </kbd>
                  ) : (
                    <span key={i} className="text-mute">{part.trim()}</span>
                  )
                )}
              </li>
            ))}
            <li className="pt-1 text-sm text-mute">
              <kbd className="rounded-md border border-ink/15 bg-card px-1.5 py-0.5 font-mono text-[12px]">Enter</kbd> start ·{" "}
              <kbd className="rounded-md border border-ink/15 bg-card px-1.5 py-0.5 font-mono text-[12px]">P</kbd> pause
            </li>
          </ul>
        </div>

        {heroSelect && (
          <div className="mt-8 border-t border-line pt-6">
            <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Your hero</p>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {heroes.map((h) => (
                <button
                  key={h.id}
                  onClick={() => {
                    sfx.flip();
                    setHero(h);
                  }}
                  className={cn("relative aspect-square rounded-lg border transition-colors duration-500", hero.id === h.id ? "border-ink bg-card" : "border-line bg-stone")}
                  aria-label={h.name}
                  aria-pressed={hero.id === h.id}
                >
                  <Image src={h.src} alt="" fill sizes="56px" className="mascot object-contain object-bottom p-1" />
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-mute">
              Playing as <span className="text-ink">{hero.name}</span>
            </p>
          </div>
        )}
      </aside>
      <style>{`@keyframes gsCount{0%{opacity:0;transform:scale(1.6)}30%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.85)}}@keyframes gsFade{from{opacity:0}}@keyframes gsRise{from{opacity:0;transform:translateY(16px)}}`}</style>
    </div>
  );
}

/**
 * On-screen controls for touch devices. Each button sends the same key events the
 * games already listen for, so every game works with touch without special code.
 */
const sendKey = (type, key) => window.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true }));

function PadBtn({ k, children, className }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        sendKey("keydown", k);
        navigator.vibrate?.(8);
      }}
      onPointerUp={() => sendKey("keyup", k)}
      onPointerCancel={() => sendKey("keyup", k)}
      data-sound="off"
      className={cn("grid touch-none select-none place-items-center rounded-2xl border border-ink/15 bg-card text-lg active:bg-stone", className)}
    >
      {children}
    </button>
  );
}

function TouchPad({ layout }) {
  const Btn = PadBtn;
  return (
    <div className="mt-4 [@media(pointer:fine)]:hidden" aria-label="Touch controls">
      {layout === "jump" && <Btn k=" " className="h-20 w-full font-mono text-sm uppercase tracking-wider">Tap to jump</Btn>}
      {layout === "leftright" && (
        <div className="grid grid-cols-2 gap-3">
          <Btn k="ArrowLeft" className="h-20">◀</Btn>
          <Btn k="ArrowRight" className="h-20">▶</Btn>
        </div>
      )}
      {layout === "breaker" && (
        <div className="grid grid-cols-3 gap-3">
          <Btn k="ArrowLeft" className="h-20">◀</Btn>
          <Btn k=" " className="h-20 font-mono text-xs uppercase tracking-wider">Launch</Btn>
          <Btn k="ArrowRight" className="h-20">▶</Btn>
        </div>
      )}
      {layout === "dpad" && (
        <div className="mx-auto grid w-60 grid-cols-3 gap-2">
          <span />
          <Btn k="ArrowUp" className="h-16">▲</Btn>
          <span />
          <Btn k="ArrowLeft" className="h-16">◀</Btn>
          <span className="grid place-items-center font-mono text-[10px] uppercase text-mute">swipe too</span>
          <Btn k="ArrowRight" className="h-16">▶</Btn>
          <span />
          <Btn k="ArrowDown" className="h-16">▼</Btn>
          <span />
        </div>
      )}
    </div>
  );
}

// Keys get keycaps; phrases ("Tap to jump") stay plain text
const isKey = (t) => !t.includes(" ") || /[←→↑↓]/.test(t);

function ToolBtn({ children, onClick, label, disabled, className }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn("grid size-9 place-items-center rounded-lg text-ink transition-colors duration-500 hover:bg-stone disabled:opacity-30", className)}
    >
      {children}
    </button>
  );
}
