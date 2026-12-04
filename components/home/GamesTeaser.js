"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { games } from "@/lib/content";
import { sfx } from "@/lib/games/sound";
import SectionHead from "./SectionHead";

const TONES = ["bg-stone", "bg-accent-soft", "bg-stone", "bg-stone", "bg-stone", "bg-accent-soft"];

/**
 * The arcade: every game is a card. Pick one and it opens on its own page.
 * Cards tip up off the table one after another as the grid comes into view.
 */
export default function GamesTeaser() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".gm-card"), {
        y: 90,
        rotateX: -35,
        opacity: 0,
        transformOrigin: "50% 100%",
        duration: 1.4,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".gm-grid")[0], start: "top 82%", once: true },
      });
      gsap.from(q(".gm-art"), {
        yPercent: 30,
        duration: 1.6,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".gm-grid")[0], start: "top 82%", once: true },
      });
    },
    { scope: root }
  );

  return (
    <section id="arcade" ref={root} className="sheet">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead label="Arcade" title="Take a break. | Play one." />
          <Link href="/games" className="group inline-flex items-center gap-2 text-[15px] font-medium">
            <span className="border-b border-ink pb-0.5">Open the arcade</span>
            <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="gm-grid mt-14 grid gap-4 [perspective:1400px] sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g, i) => (
            <Link
              key={g.slug}
              href={`/games/${g.slug}`}
              onClick={() => sfx.select()}
              data-cursor="Play"
              className={`gm-card group relative flex flex-col overflow-hidden rounded-3xl border border-ink/10 ${TONES[i % TONES.length]}`}
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <span className="absolute left-5 top-5 z-10 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                  {String(i + 1).padStart(2, "0")} · {g.genre}
                </span>
                <span className="absolute right-5 top-5 z-10 rounded-full border border-ink/15 bg-paper px-2.5 py-1 text-[11px]">{g.difficulty}</span>
                <div className="gm-art absolute inset-x-[12%] bottom-0 top-[14%]">
                  <Image src={g.image} alt="" fill sizes="(max-width: 640px) 80vw, (max-width: 1024px) 40vw, 380px" className="mascot object-contain object-bottom" />
                </div>
              </div>
              <div className="flex flex-1 flex-col border-t border-ink/10 bg-paper/60 p-5 md:p-6">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-medium tracking-[-0.03em] md:text-[1.7rem]" style={{ fontFamily: "var(--font-body)" }}>
                    {g.title}
                  </h3>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/20 transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{g.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
