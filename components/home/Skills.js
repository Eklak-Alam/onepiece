"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Compass } from "@phosphor-icons/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { crew, islands } from "@/lib/content";
import { cn } from "@/lib/utils";
import TechIcon from "@/components/ui/TechIcon";
import SectionHead from "./SectionHead";

/* ───────── Chart layouts ───────── */
// Landscape (tablet/desktop): islands left→right, the ship sails a channel through the middle.
const WIDE = {
  W: 1200,
  H: 700,
  axis: "x",
  pos: islands.map((i) => ({ x: i.x, y: i.y, rx: i.rx, ry: i.ry })),
  route: [[20, 360], [170, 386], [305, 372], [440, 338], [565, 372], [690, 404], [805, 380], [920, 340], [990, 372], [1060, 418], [1190, 380]],
  ship: "5.2%",
  font: 22,
};
// Portrait (phones): islands zig-zag down both sides, the channel runs down the middle.
const TALL = {
  W: 600,
  H: 1060,
  axis: "y",
  pos: [
    { x: 150, y: 130, rx: 118, ry: 56 },
    { x: 450, y: 330, rx: 118, ry: 56 },
    { x: 150, y: 530, rx: 118, ry: 56 },
    { x: 450, y: 730, rx: 118, ry: 56 },
    { x: 160, y: 930, rx: 118, ry: 56 },
  ],
  route: [[300, 10], [306, 130], [296, 330], [306, 530], [296, 730], [306, 930], [300, 1050]],
  ship: "12%",
  font: 30,
};

function smooth(pts) {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function blob(cx, cy, rx, ry, seed) {
  const n = 10;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + Math.sin(i * 2.3 + seed) * 0.12;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  let d = "";
  for (let i = 0; i < n; i++) {
    const c = pts[(i + 1) % n];
    const m = [(pts[i][0] + c[0]) / 2, (pts[i][1] + c[1]) / 2];
    const m2 = [(c[0] + pts[(i + 2) % n][0]) / 2, (c[1] + pts[(i + 2) % n][1]) / 2];
    if (i === 0) d += `M ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    d += ` Q ${c[0].toFixed(1)} ${c[1].toFixed(1)}, ${m2[0].toFixed(1)} ${m2[1].toFixed(1)}`;
  }
  return d + " Z";
}

/** The sea chart itself. Reports which island the ship has reached via onReach(index). */
function Chart({ L, shown, reached, onReach, onPick }) {
  const wrap = useRef(null);
  const route = useRef(null);
  const ship = useRef(null);
  const d = smooth(L.route);

  useGSAP(
    () => {
      const path = route.current;
      const len = path.getTotalLength();
      // where along the route each island is passed
      const marks = L.pos.map((p) => {
        let best = 0;
        let bd = Infinity;
        for (let s = 0; s <= 240; s++) {
          const pt = path.getPointAtLength((s / 240) * len);
          const dist = Math.abs(L.axis === "x" ? pt.x - p.x : pt.y - p.y);
          if (dist < bd) {
            bd = dist;
            best = s / 240;
          }
        }
        return best;
      });
      let last = -2;
      const place = (p) => {
        const a = path.getPointAtLength(p * len);
        const b = path.getPointAtLength(Math.min(len, p * len + 4));
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        gsap.set(ship.current, { left: `${(a.x / L.W) * 100}%`, top: `${(a.y / L.H) * 100}%`, rotate: L.axis === "x" ? gsap.utils.clamp(-10, 10, ang * 0.6) : 0 });
        gsap.set(wrap.current.querySelector(".sk-ink"), { drawSVG: `0% ${p * 100}%` });
        let r = -1;
        marks.forEach((m, i) => p >= m - 0.02 && (r = i));
        if (r !== last) {
          last = r;
          onReach(r);
        }
      };
      place(0);

      // Entrance: ripples spread, then each island rises out of the water — scattered order, not a sweep
      const order = [2, 0, 4, 1, 3].filter((i) => i < L.pos.length);
      const q = gsap.utils.selector(wrap);
      gsap.set(q(".sk-isle"), { scale: 0, opacity: 0, transformOrigin: "50% 60%" });
      gsap.set(q(".sk-route, .sk-ink"), { opacity: 0 });
      const intro = gsap.timeline({ scrollTrigger: { trigger: wrap.current, start: "top 80%", once: true } });
      order.forEach((i, n) => {
        const at = n * 0.28;
        q(`.sk-ripple-${i}`).forEach((r, j) =>
          intro.fromTo(r, { scale: 0.2, opacity: 0.9, transformOrigin: "50% 50%" }, { scale: 1.6, opacity: 0, duration: 1.6, ease: "power2.out" }, at + j * 0.18)
        );
        intro.to(q(`.sk-isle-${i}`), { scale: 1, opacity: 1, duration: 1.2, ease: "power3.out" }, at + 0.25);
      });
      intro.to(q(".sk-route, .sk-ink"), { opacity: 1, duration: 1 }, ">-0.6");

      const prog = { p: 0 };
      gsap.to(prog, {
        p: 1,
        ease: "none",
        onUpdate: () => place(prog.p),
        scrollTrigger: { trigger: wrap.current, start: "top 75%", end: "bottom 30%", scrub: 1.4 },
      });
    },
    { scope: wrap }
  );

  return (
    <div ref={wrap} className="relative">
      <div className="relative w-full" style={{ aspectRatio: `${L.W} / ${L.H}` }}>
        <svg viewBox={`0 0 ${L.W} ${L.H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="Sea chart of skill islands">
          <path ref={route} className="sk-route" d={d} fill="none" stroke="rgba(27,27,26,0.25)" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" />
          <path className="sk-ink" d={d} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />

          {islands.map((isl, k) => {
            const p = L.pos[k];
            const visited = k <= reached;
            const on = k === shown;
            return (
              <g key={isl.id}>
              {/* pond ripples the island rises out of */}
              {[0, 1, 2].map((r) => (
                <ellipse key={r} className={`sk-ripple sk-ripple-${k}`} cx={p.x} cy={p.y + 6} rx={p.rx * 1.25} ry={p.ry * 1.35} fill="none" stroke="var(--accent)" strokeWidth="1.2" opacity="0" />
              ))}
              <g
                className={`sk-isle sk-isle-${k} cursor-pointer outline-none`}
                onClick={() => onPick(k)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(k)}
                role="button"
                tabIndex={0}
                aria-label={`${isl.name}, ${isl.tools.length} tools`}
                aria-pressed={on}
              >
                <g className="sk-float" style={{ animation: `skFloat ${5 + (k % 3)}s ease-in-out ${-k * 1.3}s infinite`, transformBox: "fill-box", transformOrigin: "center" }}>
                <path d={blob(p.x, p.y + 6, p.rx * 1.2, p.ry * 1.3, k * 1.7)} fill="none" stroke={on ? "var(--accent)" : "var(--stone-2)"} strokeWidth="1.5" strokeDasharray="3 6" style={{ transition: "stroke .8s" }} />
                <path
                  d={blob(p.x, p.y, p.rx, p.ry, k * 1.7)}
                  fill={on ? "var(--accent-soft)" : visited ? "#ffffff" : "var(--stone)"}
                  stroke="var(--ink)"
                  strokeWidth="1.5"
                  style={{ transition: "fill .8s cubic-bezier(.28,.11,.32,1)" }}
                />
                <path d={`M ${p.x - p.rx * 0.5} ${p.y + 4} q 4 -26 -4 -44`} stroke="var(--ink)" strokeWidth="1.5" fill="none" />
                <path
                  d={`M ${p.x - p.rx * 0.5 - 4} ${p.y - 40} q -16 -4 -22 8 M ${p.x - p.rx * 0.5 - 4} ${p.y - 40} q 14 -10 22 2 M ${p.x - p.rx * 0.5 - 4} ${p.y - 40} q -4 -14 8 -18`}
                  stroke="var(--ink)"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <g style={{ opacity: visited ? 1 : 0, transition: "opacity .8s" }}>
                  <path d={`M ${p.x + p.rx * 0.45} ${p.y + 2} V ${p.y - 46}`} stroke="var(--ink)" strokeWidth="1.5" />
                  <path d={`M ${p.x + p.rx * 0.45} ${p.y - 46} l 22 7 l -22 7 z`} fill="var(--accent)" />
                </g>
                <text x={p.x} y={p.y + 8} textAnchor="middle" className="fill-ink font-medium" style={{ fontSize: L.font, fontFamily: "var(--font-body)" }}>
                  {isl.name}
                </text>
                <text x={p.x} y={p.y + 8 + L.font} textAnchor="middle" className="fill-mute font-mono uppercase tracking-[0.12em]" style={{ fontSize: L.font * 0.5 }}>
                  {isl.tools.length} tools
                </text>
                </g>
              </g>
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-mute">
          <Compass className="size-6 text-ink" weight="duotone" />
          Scroll to sail · tap an island
        </div>
        <div ref={ship} className="pointer-events-none absolute -translate-x-1/2 -translate-y-full" style={{ width: L.ship }}>
          <div className="animate-[skBob_3.5s_ease-in-out_infinite]">
            <Image src={crew.ship} alt="" width={484} height={555} sizes="90px" className="mascot h-auto w-full -scale-x-100" />
          </div>
        </div>
      </div>
    </div>
  );
}

const ALL = islands.flatMap((i) => i.tools.map(([t]) => t));

/**
 * The stack as a voyage: scroll and the ship sails a sea chart; each island lights up when reached.
 * Below, that island's "chart card": every tool with its real logo and level.
 * Phones get a portrait chart; the full arsenal scrolls past as a logo strip at the end.
 */
export default function Skills() {
  const root = useRef(null);
  const [mobile, setMobile] = useState(false);
  const [reached, setReached] = useState(-1);
  const [pick, setPick] = useState(null);
  const shown = pick ?? Math.max(0, reached);
  const isl = islands[shown];

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const onReach = (r) => {
    setReached(r);
    setPick(null); // scrolling to a new island takes over from a manual pick
  };

  useGSAP(
    () => {
      gsap.fromTo(".sk-tile", { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 1 });
      gsap.fromTo(".sk-head > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 1 });
    },
    { scope: root, dependencies: [shown] }
  );

  useEffect(() => ScrollTrigger.refresh(), [mobile]);

  return (
    <section id="skills" ref={root} className="sheet">
      <div className="mx-auto max-w-[1440px] px-5 pt-24 md:px-10 md:pt-36">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead label="Stack" title="The Grand Line | of my stack." />
          <p className="max-w-sm text-lg text-mute">Scroll and the ship sails the route. Tap any island to drop anchor and open its chart.</p>
        </div>

        <div className="mt-12 md:mt-14">
          <Chart key={mobile ? "tall" : "wide"} L={mobile ? TALL : WIDE} shown={shown} reached={reached} onReach={onReach} onPick={setPick} />
        </div>

        {/* The chosen island and what grows there */}
        <div className="mt-6 grid items-start gap-10 md:grid-cols-[0.9fr_1.4fr] md:gap-16">
          <div className="sk-head">
            <div className="flex flex-wrap gap-1.5">
              {islands.map((x, k) => (
                <button
                  key={x.id}
                  onClick={() => setPick(k)}
                  className={cn("rounded-full border px-3 py-1 text-sm transition-colors duration-500", k === shown ? "border-ink bg-ink text-paper" : "border-ink/15")}
                >
                  {x.name}
                </button>
              ))}
            </div>
            <h3 className="mt-8 text-4xl font-medium tracking-[-0.035em] md:text-6xl" style={{ fontFamily: "var(--font-body)" }}>
              {isl.name}
            </h3>
            <p className="mt-3 max-w-sm text-lg leading-relaxed text-mute">{isl.note}</p>
          </div>
          <ul className="flex flex-wrap gap-3 md:pt-12">
            {isl.tools.map(([t]) => (
              <li key={t} className="sk-tile flex items-center gap-3 rounded-2xl border border-ink/10 bg-card px-5 py-4">
                <TechIcon name={t} className="size-7 text-ink" />
                <span className="text-lg font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* The full arsenal — two logo rows drifting in opposite directions */}
      <div className="mt-8 space-y-6 overflow-hidden border-y border-ink/10 py-10 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        {[0, 1].map((row) => {
          const items = row ? [...ALL].reverse() : ALL;
          return (
            <div key={row} className="flex w-max items-center gap-14" style={{ animation: `skRow ${row ? 70 : 60}s linear infinite ${row ? "reverse" : ""}` }}>
              {[...items, ...items].map((t, i) => (
                <span key={i} className="flex items-center gap-4 whitespace-nowrap">
                  <TechIcon name={t} className="size-9 text-ink" />
                  <span className="text-3xl font-medium tracking-[-0.03em] md:text-4xl">{t}</span>
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes skBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-4px) rotate(2deg)}}
        @keyframes skFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
        @keyframes skRow{from{transform:translateX(0)}to{transform:translateX(-50%)}}
      `}</style>
    </section>
  );
}
