"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, GitBranch, Globe } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { sfx } from "@/lib/games/sound";
import { projects } from "@/lib/content";
import { cn } from "@/lib/utils";
import BrowserMock from "@/components/ui/BrowserMock";
import SectionHead from "./SectionHead";

const pad = (n) => String(n).padStart(2, "0");
const firstSentence = (t) => t.split(/(?<=\.)\s/)[0];
const TONES = ["bg-card", "bg-stone", "bg-accent-soft", "bg-card"];

function Card({ p, i, total }) {
  const beats = [
    ["Problem", firstSentence(p.story.challenge)],
    ["Built", firstSentence(p.story.idea)],
    ["Result", p.story.highlights.join(" · ")],
  ];
  return (
    <div className={cn("grid h-full gap-8 rounded-[28px] border border-ink/10 p-6 md:grid-cols-[1fr_1.05fr] md:p-10", TONES[i % TONES.length])}>
      <div className="wk-fade flex min-h-0 flex-col">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
          <span>{p.category}</span>
          <span>
            {pad(i + 1)} / {pad(total)}
          </span>
        </div>
        <h3 className="mt-6 text-5xl font-medium leading-[0.95] tracking-[-0.045em] md:text-7xl" style={{ fontFamily: "var(--font-body)" }}>
          {p.title}
        </h3>
        <p className="mt-3 text-lg text-ink/70">{p.tagline}</p>
        <dl className="mt-6 space-y-3 md:mt-8">
          {beats.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[76px_1fr] gap-3 border-t border-ink/10 pt-3">
              <dt className="pt-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mute">{k}</dt>
              <dd className="line-clamp-2 text-[15px] leading-relaxed">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <Link href={`/projects/${p.slug}`} className="btn btn-primary !py-2.5" data-cursor="Read">
            <span>Case Study</span> <ArrowUpRight className="size-4" />
          </Link>
          <a href={p.links.live} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2.5">
            <Globe className="size-4" /> <span>Live</span>
          </a>
          <a href={p.links.source} target="_blank" rel="noreferrer" className="btn btn-ghost !py-2.5">
            <GitBranch className="size-4" /> <span>Source</span>
          </a>
        </div>
      </div>
      <div className="wk-fade hidden flex-col justify-center md:flex">
        <BrowserMock project={p} variant={i} />
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {p.stack.slice(0, 6).map((t) => (
            <li key={t} className="rounded-full border border-ink/15 bg-paper px-2.5 py-1 text-[12px]">
              {t}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Selected work as a deck of cards.
 * The deck is dealt onto the table as you arrive; drag (or throw) the top card away
 * and it slides to the back of the pile. Arrows and ← → keys work too.
 */
export default function Work() {
  const root = useRef(null);
  const deck = useRef(null);
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const top = order[0];

  // lay the pile out whenever the order changes
  useEffect(() => {
    const cards = deck.current.querySelectorAll(".wk-card");
    order.forEach((idx, depth) => {
      // stacking lives on the outer wrapper (its deal-in transform makes it a stacking context)
      gsap.set(cards[idx].parentElement, { zIndex: order.length - depth });
      gsap.to(cards[idx], {
        x: 0,
        y: depth * 22,
        scale: 1 - depth * 0.045,
        rotation: depth === 0 ? 0 : depth % 2 ? -1.6 : 1.6,
        opacity: depth > 3 ? 0 : 1,
        duration: 0.9,
        ease: "power3.out",
        overwrite: "auto",
      });
      // only the front card shows its contents; the pile behind reads as clean card edges
      gsap.to(cards[idx].querySelectorAll(".wk-fade"), { opacity: depth ? 0 : 1, duration: depth ? 0.3 : 0.7, delay: depth ? 0 : 0.2 });
    });
  }, [order]);

  // deal the cards in: they fan across the table, then gather into one pile
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const deals = q(".wk-deal");
      gsap.from(deals, {
        x: (i) => (i - (deals.length - 1) / 2) * 260,
        y: 140,
        rotation: (i) => (i - (deals.length - 1) / 2) * 9,
        opacity: 0,
        duration: 1.6,
        stagger: { each: 0.12, from: "end" },
        ease: "power3.out",
        scrollTrigger: { trigger: deck.current, start: "top 80%", once: true },
      });
    },
    { scope: root }
  );

  const cycle = (dir) => {
    sfx.page();
    setOrder((o) => (dir > 0 ? [...o.slice(1), o[0]] : [o[o.length - 1], ...o.slice(0, -1)]));
  };

  // throw the top card off to one side, then tuck it at the back
  const throwTop = (dir) => {
    const card = deck.current.querySelectorAll(".wk-card")[top];
    gsap.to(card, {
      x: dir * window.innerWidth * 0.7,
      rotation: dir * 14,
      duration: 0.45,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => cycle(1),
    });
  };

  useEffect(() => {
    const el = root.current;
    const key = (e) => {
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.5 || r.bottom < window.innerHeight * 0.5) return;
      if (e.key === "ArrowRight") cycle(1);
      if (e.key === "ArrowLeft") cycle(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  // drag the top card
  const drag = useRef(null);
  const down = (e, idx) => {
    if (idx !== top || e.target.closest("a,button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x0: e.clientX, dx: 0 };
  };
  const move = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x0;
    drag.current.dx = dx;
    gsap.set(e.currentTarget, { x: dx, rotation: dx * 0.03 });
  };
  const up = (e) => {
    if (!drag.current) return;
    const { dx } = drag.current;
    drag.current = null;
    if (Math.abs(dx) > 110) throwTop(Math.sign(dx));
    else gsap.to(e.currentTarget, { x: 0, rotation: 0, duration: 0.6, ease: "power3.out" });
  };

  return (
    <section id="work" ref={root} className="sheet overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead label="Selected Work" title="Things I've | shipped." />
          <div className="flex items-center gap-3">
            <p className="mr-2 hidden text-sm text-mute md:block">Drag the card, or use the arrows</p>
            <button onClick={() => cycle(-1)} aria-label="Previous project" className="grid size-12 place-items-center rounded-full border border-ink/20 transition-colors duration-500 hover:border-ink">
              <ArrowLeft className="size-5" />
            </button>
            <button onClick={() => throwTop(1)} aria-label="Next project" className="grid size-12 place-items-center rounded-full bg-ink text-paper">
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>

        <div ref={deck} className="relative mx-auto mt-14 h-[640px] max-w-[1200px] md:mt-20 md:h-[600px]">
          {projects.map((p, i) => (
            <div key={p.slug} className="wk-deal absolute inset-x-0 top-0 h-[580px] md:h-[530px]">
              <div
                className={cn("wk-card h-full touch-pan-y select-none", i === top ? "cursor-grab active:cursor-grabbing" : "pointer-events-none")}
                style={{ transformOrigin: "50% 100%" }}
                onPointerDown={(e) => down(e, i)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                aria-hidden={i !== top}
              >
                <Card p={p} i={i} total={projects.length} />
              </div>
            </div>
          ))}
        </div>

        {/* index of the deck */}
        <div className="mx-auto mt-4 flex max-w-[1200px] flex-wrap gap-x-8 gap-y-2">
          {projects.map((p, i) => (
            <button
              key={p.slug}
              onClick={() => {
                if (i === top) return;
                sfx.page();
                setOrder((o) => [i, ...o.filter((x) => x !== i)]);
              }}
              className={cn("text-left text-[15px] transition-colors duration-500", i === top ? "text-ink" : "text-mute hover:text-ink")}
            >
              <span className="mr-2 font-mono text-[11px]">{pad(i + 1)}</span>
              {p.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
