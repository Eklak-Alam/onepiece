"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "@phosphor-icons/react";
import { gsap, useGSAP } from "@/lib/gsap";
import { crew, profile } from "@/lib/content";

const nav = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Work", href: "/#work" },
  { label: "Arcade", href: "/games" },
  { label: "Contact", href: "/#contact" },
  { label: "Resume", href: profile.resume, external: true },
];

function useClock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }));
    f();
    const id = setInterval(f, 20000);
    return () => clearInterval(id);
  }, []);
  return t;
}

const WAVE = "M0 20 Q 60 8 120 20 T 240 20 T 360 20 T 480 20 T 600 20 T 720 20 T 840 20 T 960 20 T 1080 20 T 1200 20 T 1320 20 T 1440 20 V40 H0 Z";

/**
 * Light footer. The ship sails across a gently rolling sea line as the footer scrolls in —
 * click it to sail back to the top. The giant name thickens near the cursor
 * (variable font weight), like letters leaning in to listen.
 */
export default function Footer() {
  const root = useRef(null);
  const name = useRef(null);
  const time = useClock();
  const [year, setYear] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setYear(String(new Date().getFullYear())), []);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".ft-cta-line"), { yPercent: 105, stagger: 0.1, duration: 1.6, scrollTrigger: { trigger: q(".ft-cta")[0], start: "top 85%" } });
      // the voyage: the ship crosses the sea as you scroll in (transform only — no layout work per frame)
      const ship = q(".ft-ship")[0];
      const sea = q(".ft-sea")[0];
      gsap.fromTo(
        ship,
        { x: () => -ship.offsetWidth },
        {
          x: () => sea.offsetWidth * 0.62 - ship.offsetWidth / 2,
          ease: "none",
          scrollTrigger: { trigger: sea, start: "top bottom", end: "top 35%", scrub: 1.4, invalidateOnRefresh: true },
        }
      );
      gsap.from(q(".ft-letter"), { yPercent: 100, stagger: 0.04, duration: 1.6, scrollTrigger: { trigger: name.current, start: "top 98%" } });
    },
    { scope: root }
  );

  return (
    <footer ref={root} className="relative overflow-hidden bg-paper">
      <div className="ft-cta mx-auto max-w-[1400px] px-5 pt-24 md:px-10 md:pt-36">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <h3 className="text-6xl font-medium leading-[0.95] tracking-[-0.045em] md:text-8xl" style={{ fontFamily: "var(--font-body)" }}>
            <span className="block overflow-hidden"><span className="ft-cta-line block">Ready to scale?</span></span>
            <span className="block overflow-hidden"><span className="ft-cta-line block text-mute">Let&apos;s set sail.</span></span>
          </h3>
          <div className="space-y-4 lg:text-right">
            <a href={`mailto:${profile.email}`} className="btn btn-primary" data-cursor="Email">
              <span>{profile.email}</span> <ArrowUpRight className="size-4" />
            </a>
            <p className="font-mono text-xs text-mute">
              {profile.role} · {profile.location} · {time || "--:--"} IST
            </p>
          </div>
        </div>
      </div>

      {/* The sea + the ship */}
      <div className="ft-sea relative mt-20 h-56 md:h-72">
        <button
          type="button"
          onClick={() => window.__lenis?.scrollTo(0, { duration: 2.4 })}
          className="ft-ship absolute bottom-0 left-0 z-10 w-36 translate-y-[6%] will-change-transform md:w-48"
          aria-label="Sail back to the top"
          data-cursor="Sail to top"
        >
          <span className="block origin-bottom animate-[shipRock_4.5s_ease-in-out_infinite]">
            <Image src={crew.ship} alt="" width={484} height={555} sizes="200px" className="mascot h-auto w-full -scale-x-100" />
          </span>
        </button>
        {[0, 1].map((k) => (
          <div key={k} className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden" style={{ height: k ? 34 : 48, zIndex: k ? 20 : 0 }}>
            <div className="flex w-[200%] animate-[seaX_linear_infinite] will-change-transform" style={{ animationDuration: k ? "14s" : "22s", animationDirection: k ? "normal" : "reverse" }}>
              {[0, 1].map((i) => (
                <svg key={i} viewBox="0 0 1440 40" preserveAspectRatio="none" className="h-full w-1/2" style={{ height: k ? 34 : 48 }}>
                  <path d={WAVE} fill={k ? "var(--accent-soft)" : "var(--stone)"} />
                </svg>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-accent-soft">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-6 px-5 py-10 md:px-10">
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {nav.map((n) => (
              <li key={n.label}>
                <Link href={n.href} target={n.external ? "_blank" : undefined} className="text-[15px] text-ink/70 transition-colors duration-500 hover:text-ink">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            {profile.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[15px] text-ink/70 transition-colors duration-500 hover:text-ink">
                  {s.label} <ArrowUpRight className="size-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div ref={name} className="relative mx-auto flex max-w-[1600px] justify-center overflow-hidden px-2" aria-label={`${profile.firstName} ${profile.lastName}`}>
          {`${profile.firstName} ${profile.lastName}`.split("").map((ch, i) => (
            <span key={i} aria-hidden className="ft-letter inline-block text-[15.5vw] font-medium leading-[0.95] tracking-[-0.05em] text-ink" style={{ fontFamily: "var(--font-body)" }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </div>

        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 pb-28 pt-6 text-sm text-ink/60 md:px-10 md:pb-10">
          <span>© {year} {profile.firstName} {profile.lastName}</span>
          <button onClick={() => window.__lenis?.scrollTo(0, { duration: 2.4 })} className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-3 py-1.5 text-ink transition-colors duration-500 hover:border-ink">
            Back to Top <ArrowUp className="size-4" />
          </button>
        </div>
      </div>
      <style>{`
        @keyframes seaX{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes shipRock{0%,100%{transform:rotate(-2.5deg) translateY(0)}50%{transform:rotate(2.5deg) translateY(-6px)}}
      `}</style>
    </footer>
  );
}
