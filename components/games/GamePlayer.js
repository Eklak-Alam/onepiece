"use client";

import dynamic from "next/dynamic";
import GameShell from "./GameShell";

const Loading = () => <div className="grid aspect-video place-items-center bg-sand font-bold text-slate">Loading game…</div>;

// Games load only in the browser (canvas, audio, randomness)
const registry = {
  "island-dash": { C: dynamic(() => import("./IslandDash"), { ssr: false, loading: Loading }), heroSelect: true, touch: "jump" },
  "treasure-catch": { C: dynamic(() => import("./TreasureCatch"), { ssr: false, loading: Loading }), heroSelect: true, touch: "leftright" },
  "cannon-breaker": { C: dynamic(() => import("./CannonBreaker"), { ssr: false, loading: Loading }), touch: "breaker" },
  "sea-serpent": { C: dynamic(() => import("./SeaSerpent"), { ssr: false, loading: Loading }), touch: "dpad" },
  "crew-memory": { C: dynamic(() => import("./CrewMemory"), { ssr: false, loading: Loading }), lowerIsBetter: true, scoreLabel: "Moves" },
  "captains-xo": { C: dynamic(() => import("./CaptainsXO"), { ssr: false, loading: Loading }), mode: "board", scoreLabel: "Wins" },
};

export default function GamePlayer({ game }) {
  const entry = registry[game.slug];
  if (!entry) return null;
  const { C, ...opts } = entry;
  return (
    <GameShell game={game} {...opts}>
      {({ runId, ...props }) => <C key={runId} {...props} />}
    </GameShell>
  );
}
