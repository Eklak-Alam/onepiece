"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { crew } from "@/lib/content";
import { cn } from "@/lib/utils";

const FACES = [crew.luffy, crew.zoroChibi, crew.nami, crew.sanji, crew.chopper, crew.robin, crew.franky, crew.brook];

function deal() {
  const cards = FACES.flatMap((src, i) => [
    { id: `${i}a`, face: i, src },
    { id: `${i}b`, face: i, src },
  ]);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

/** Memory match with the whole crew. Score = moves (fewer is better). */
export default function CrewMemory({ status, onScore, onOver, sfx }) {
  const [cards] = useState(() => deal());
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [secs, setSecs] = useState(0);
  const [peek, setPeek] = useState(true);
  const lock = useRef(false);

  // Brief peek at the start of each round
  useEffect(() => {
    if (status !== "playing") return;
    const t = setTimeout(() => setPeek(false), 1100);
    return () => clearTimeout(t);
  }, [status]);

  useEffect(() => {
    if (status !== "playing" || peek || matched.length === cards.length) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [status, peek, matched.length, cards.length]);

  const flip = (i) => {
    if (status !== "playing" || peek || lock.current) return;
    if (open.includes(i) || matched.includes(cards[i].face)) return;
    sfx.flip();
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      lock.current = true;
      const m = moves + 1;
      setMoves(m);
      onScore(m);
      const [a, b] = next;
      if (cards[a].face === cards[b].face) {
        setTimeout(() => {
          sfx.match();
          const done = [...matched, cards[a].face];
          setMatched(done);
          setOpen([]);
          lock.current = false;
          if (done.length === FACES.length) setTimeout(() => onOver(m), 700);
        }, 380);
      } else {
        setTimeout(() => {
          setOpen([]);
          lock.current = false;
        }, 850);
      }
    }
  };

  const stars = moves <= 12 ? 3 : moves <= 18 ? 2 : 1;

  return (
    <div className="bg-paper p-3 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <span className="rounded-lg border border-line bg-card px-3 py-1.5">⏱ {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
        <span className="rounded-lg border border-line bg-card px-3 py-1.5">
          Pairs {matched.length}/{FACES.length}
        </span>
        <span className="rounded-xl bg-paper px-3 py-1.5 text-accent" aria-label={`${stars} stars`}>
          {"★".repeat(stars)}
          <span className="text-stone-2">{"★".repeat(3 - stars)}</span>
        </span>
      </div>
      <div className="mx-auto grid max-w-2xl grid-cols-4 gap-2 sm:gap-3 [perspective:1000px]">
        {cards.map((c, i) => {
          const up = peek || open.includes(i) || matched.includes(c.face);
          const done = matched.includes(c.face);
          return (
            <button
              key={c.id}
              onClick={() => flip(i)}
              aria-label={up ? "Card face up" : "Hidden card"}
              className={cn("relative aspect-[3/4] transition-transform duration-500 [transform-style:preserve-3d]", up && "[transform:rotateY(180deg)]", done && "animate-[matchPop_.6s_var(--ease-back)]")}
            >
              {/* back */}
              <span className="absolute inset-0 grid place-items-center rounded-xl bg-ink [backface-visibility:hidden] sm:rounded-2xl">
                <span className="grid size-10 place-items-center rounded-full border-2 border-paper/30 font-display text-xl font-extralight text-white sm:size-14 sm:text-3xl">?</span>
                <span className="absolute inset-2 rounded-lg border border-dashed border-paper/15" />
              </span>
              {/* face */}
              <span
                className={cn("absolute inset-0 overflow-hidden rounded-xl border border-line bg-card [backface-visibility:hidden] [transform:rotateY(180deg)] sm:rounded-2xl", done && "border-accent/40 ")}
              >
                <Image src={c.src} alt="" fill sizes="160px" className="mascot object-contain object-bottom p-2" loading="eager" />
              </span>
            </button>
          );
        })}
      </div>
      <style>{`@keyframes matchPop{40%{transform:rotateY(180deg) scale(1.1)}100%{transform:rotateY(180deg) scale(1)}}`}</style>
    </div>
  );
}

