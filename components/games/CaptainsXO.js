"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function winner(b) {
  for (const l of LINES) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return { who: b[l[0]], line: l };
  return b.every(Boolean) ? { who: "draw", line: [] } : null;
}

function minimax(b, me, depth = 0) {
  const w = winner(b);
  if (w) return { s: w.who === "O" ? 10 - depth : w.who === "X" ? depth - 10 : 0 };
  let best = { s: me === "O" ? -Infinity : Infinity, i: -1 };
  b.forEach((v, i) => {
    if (v) return;
    b[i] = me;
    const r = minimax(b, me === "O" ? "X" : "O", depth + 1);
    b[i] = null;
    if (me === "O" ? r.s > best.s : r.s < best.s) best = { s: r.s, i };
  });
  return best;
}

function aiMove(b, level) {
  const empty = b.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  const smart = level === "Hard" ? 1 : level === "Medium" ? 0.6 : 0.15;
  if (Math.random() > smart) return empty[Math.floor(Math.random() * empty.length)];
  return minimax([...b], "O").i;
}

/** Tic-tac-toe against a minimax captain. Score = wins this session. */
export default function CaptainsXO({ onScore, sfx }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [level, setLevel] = useState("Medium");
  const [tally, setTally] = useState({ w: 0, l: 0, d: 0 });
  const [thinking, setThinking] = useState(false);
  const result = winner(board);

  // Captain's move
  useEffect(() => {
    if (!thinking) return;
    const t = setTimeout(() => {
      setBoard((b) => {
        if (winner(b)) return b;
        const n = [...b];
        n[aiMove(b, level)] = "O";
        sfx.flip();
        return n;
      });
      setThinking(false);
    }, 520);
    return () => clearTimeout(t);
  }, [thinking, level, sfx]);

  // Round end bookkeeping
  useEffect(() => {
    if (!result) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTally((t) => {
      const n = { ...t, [result.who === "X" ? "w" : result.who === "O" ? "l" : "d"]: t[result.who === "X" ? "w" : result.who === "O" ? "l" : "d"] + 1 };
      onScore(n.w);
      return n;
    });
    if (result.who === "X") sfx.win();
    else if (result.who === "O") sfx.over();
    else sfx.select();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.who, result?.line?.join()]);

  const play = (i) => {
    if (board[i] || result || thinking) return;
    sfx.click();
    const n = [...board];
    n[i] = "X";
    setBoard(n);
    if (!winner(n)) setThinking(true);
  };

  const next = () => {
    sfx.click();
    setBoard(Array(9).fill(null));
  };

  const msg = result
    ? result.who === "X"
      ? "You win! The captain bows."
      : result.who === "O"
        ? "The captain wins this round."
        : "A draw — evenly matched."
    : thinking
      ? "Captain is thinking…"
      : "Your move — you are X.";

  return (
    <div className="grid gap-6 bg-paper p-5 md:grid-cols-[1fr_280px] md:p-10">
      <div className="mx-auto w-full max-w-[460px]">
        <p className="mb-4 text-center font-display text-2xl font-light" aria-live="polite">
          {msg}
        </p>
        <div className="relative grid aspect-square grid-cols-3 grid-rows-3 gap-2 rounded-2xl border border-line bg-stone p-2 ">
          {board.map((v, i) => {
            const win = result?.line?.includes(i);
            return (
              <button
                key={i}
                onClick={() => play(i)}
                aria-label={`Cell ${i + 1}${v ? `, ${v}` : ""}`}
                className={cn(
                  "grid place-items-center rounded-xl bg-card transition-all duration-300",
                  !v && !result && !thinking && "hover:bg-paper",
                  win && "bg-accent-soft"
                )}
              >
                {v === "X" && (
                  <svg viewBox="0 0 60 60" className="size-3/5 animate-[draw_.35s_ease-out]">
                    <path d="M12 12 L48 48 M48 12 L12 48" stroke="#5b4cf0" strokeWidth="5" strokeLinecap="round" fill="none" pathLength="1" strokeDasharray="1" />
                  </svg>
                )}
                {v === "O" && (
                  <svg viewBox="0 0 60 60" className="size-3/5 animate-[draw_.35s_ease-out]">
                    <circle cx="30" cy="30" r="19" stroke="#1b1b1a" strokeWidth="5" fill="none" pathLength="1" strokeDasharray="1" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
        {result && (
          <button onClick={next} className="btn btn-primary mx-auto mt-5 flex">
            <span>Next round</span>
          </button>
        )}
      </div>

      <aside className="space-y-4">
        <div className="rounded-xl border border-line bg-card p-5 ">
          <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Difficulty</p>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {["Easy", "Medium", "Hard"].map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                className={cn("rounded-lg px-2 py-2 text-sm transition-colors", level === l ? "bg-ink text-white" : "bg-stone hover:bg-stone-2")}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Wins", tally.w, "text-accent"],
            ["Losses", tally.l, "text-ink"],
            ["Draws", tally.d, "text-mute"],
          ].map(([k, v, c]) => (
            <div key={k} className="rounded-xl border border-line bg-card p-3">
              <p className={cn("font-display text-3xl font-extralight", c)}>{v}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-mute">{k}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-mute">On Hard the captain plays perfectly — a draw is a victory.</p>
      </aside>
      <style>{`@keyframes draw{from{stroke-dashoffset:1;transform:scale(.6)}to{stroke-dashoffset:0;transform:scale(1)}}`}</style>
    </div>
  );
}
