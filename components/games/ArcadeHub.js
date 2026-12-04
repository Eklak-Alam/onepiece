"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Play } from "@phosphor-icons/react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { onIntro, cn } from "@/lib/utils";
import { crew, games } from "@/lib/content";
import { readBest } from "@/lib/games/engine";
import { sfx } from "@/lib/games/sound";
import { heroes } from "./GameShell";
import GameCard from "./GameCard";

// The featured game runs live (attract mode) as the banner
const IslandDash = dynamic(() => import("./IslandDash"), { ssr: false });
const noop = () => {};
const genres = ["All", ...new Set(games.map((g) => g.genre))];

export default function ArcadeHub() {
  const root = useRef(null);
  const [filter, setFilter] = useState("All");
  const [bests, setBests] = useState({});

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBests(Object.fromEntries(games.map((g) => [g.slug, readBest(g.slug)])));
  }, []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q(".ah-title"), { type: "words", mask: "words", wordsClass: "sw" });
      const fades = q(".ah-fade");
      gsap.set(split.words, { yPercent: 110 });
      gsap.set(fades, { y: 30, opacity: 0 });
      const off = onIntro(() => {
        gsap
          .timeline()
          .to(split.words, { yPercent: 0, stagger: 0.07, duration: 1.5 })
          .to(fades, { y: 0, opacity: 1, stagger: 0.1, duration: 1.5 }, 0.3);
      });
      q(".gc").forEach((c, i) => gsap.from(c, { y: 60, opacity: 0, duration: 1.5, delay: (i % 3) * 0.1, scrollTrigger: { trigger: c, start: "top 92%" } }));
      return () => {
        off();
        split.revert();
      };
    },
    { scope: root }
  );

  const shown = games.filter((g) => filter === "All" || g.genre === filter);
  const featured = games[0];

  return (
    <main ref={root} className="sheet">
      <section className="mx-auto max-w-[1400px] px-5 pt-16 md:px-10 md:pt-24">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <span className="chip ah-fade">Arcade</span>
            <h1 className="ah-title mt-6 max-w-3xl text-6xl font-extralight leading-[0.95] tracking-[-0.04em] md:text-8xl">Pick a game. Set a record.</h1>
          </div>
          <p className="ah-fade max-w-sm text-lg text-mute">
            Six original 2D games built from scratch. Your <span className="mark">best scores</span> stay on this device.
          </p>
        </div>

        {/* Featured game, running live */}
        <div className="ah-fade relative mt-40">
          <div className="pointer-events-none absolute -top-[7.5rem] right-[8%] z-10 w-48 md:-top-[9.4rem] md:w-60">
            <Image src={crew.luffyPeek} alt="" width={1100} height={800} sizes="240px" className="mascot h-auto w-full" />
          </div>
          <div className="grid overflow-hidden rounded-3xl border border-ink/15 bg-card lg:grid-cols-[1.5fr_1fr]">
            <div className="pointer-events-none relative border-b border-line bg-paper lg:border-b-0 lg:border-r">
              <IslandDash status="idle" onScore={noop} onOver={noop} hero={heroes[0]} sfx={sfx} />
            </div>
            <div className="flex flex-col justify-between gap-8 p-8 md:p-10">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Featured · {featured.genre}</p>
                <p className="mt-3 font-display text-5xl font-extralight tracking-[-0.03em]">{featured.title}</p>
                <p className="mt-3 leading-relaxed text-mute">{featured.blurb}</p>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs uppercase tracking-wider text-mute">Best {bests[featured.slug] ?? "—"}</span>
                <Link href={`/games/${featured.slug}`} className="btn btn-primary" data-cursor="Play">
                  <Play className="size-4" weight="fill" /> <span>Play now</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-5 pb-32 pt-24 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-4xl font-extralight tracking-[-0.03em]">All games</h2>
          <div className="flex flex-wrap gap-1.5">
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => setFilter(g)}
                className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-500", filter === g ? "border-ink bg-ink text-white" : "border-line")}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((g) => (
            <GameCard key={g.slug} game={g} index={games.indexOf(g)} best={bests[g.slug] ?? null} />
          ))}
        </div>
      </section>
    </main>
  );
}
