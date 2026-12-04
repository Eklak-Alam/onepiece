"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { INTRO_EVENT } from "@/lib/utils";
import { profile } from "@/lib/content";

const LOG = ["compiling interface", "starting services", "connecting the cloud", "ready on localhost:3000"];

/**
 * "Booting the dev server."
 * The word localhost sits centred with a live build log and a counter.
 * At 100% the log fades and the SAME word glides into its exact place in the hero
 * headline (the hero marks it with data-hero-word). Same paper colour underneath,
 * so the hand-off is seamless: the page you land on is built from the loader.
 */
export default function Preloader() {
  const root = useRef(null);
  const word = useRef(null);
  const count = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const finish = () =>
        requestAnimationFrame(() => {
          document.documentElement.dataset.intro = "done";
          window.dispatchEvent(new Event(INTRO_EVENT));
          window.__lenis?.start();
        });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(root.current, { display: "none" });
        finish();
        return;
      }

      const lines = q(".pl-log");
      const c = { v: 0 };
      gsap.set(lines, { opacity: 0, y: 8 });
      gsap.set(q(".pl-char"), { yPercent: 110 });

      const tl = gsap.timeline();
      tl.to(q(".pl-char"), { yPercent: 0, stagger: 0.045, duration: 1, ease: "power3.out" })
        .from(q(".pl-meta"), { opacity: 0, duration: 0.8 }, 0.2)
        .to(
          c,
          {
            v: 100,
            duration: 2.4,
            ease: "power2.inOut",
            onUpdate: () => {
              if (count.current) count.current.textContent = String(Math.round(c.v)).padStart(3, "0");
              const n = Math.min(LOG.length, Math.floor((c.v / 100) * LOG.length) + 1);
              lines.forEach((l, i) => i < n && !l.dataset.on && ((l.dataset.on = "1"), gsap.to(l, { opacity: 1, y: 0, duration: 0.5 })));
            },
          },
          0.5
        )
        .to(q(".pl-fade"), { opacity: 0, y: -6, duration: 0.5, stagger: 0.03, ease: "power2.in" }, "+=0.25")
        .add(() => {
          // Hand-off: fly the word onto the hero's word (if the hero is on this page)
          const target = document.querySelector("[data-hero-word]");
          const from = word.current.getBoundingClientRect();
          const done = () => {
            gsap.to(root.current, { opacity: 0, duration: 0.35, onComplete: () => gsap.set(root.current, { display: "none" }) });
            finish();
          };
          if (!target) {
            gsap.to(word.current, { opacity: 0, y: -20, duration: 0.6, ease: "power2.in", onComplete: done });
            return;
          }
          (document.fonts?.ready ?? Promise.resolve()).then(() => {
            const to = target.getBoundingClientRect();
            const scale = to.height / from.height;
            gsap.to(word.current, {
              // centre → centre, scaled by height (same typeface, so widths match too)
              x: to.left + to.width / 2 - (from.left + from.width / 2),
              y: to.top + to.height / 2 - (from.top + from.height / 2),
              scale,
              transformOrigin: "50% 50%",
              duration: 1.3,
              ease: "power3.inOut",
              onComplete: done,
            });
          });
        });
    },
    { scope: root }
  );

  return (
    <div ref={root} className="fixed inset-0 z-[95] bg-paper" aria-hidden>
      <div className="pl-meta pl-fade absolute left-5 top-6 font-display text-lg font-medium md:left-10">
        {profile.firstName} {profile.lastName}
      </div>
      <div className="pl-meta pl-fade absolute right-5 top-7 font-mono text-[11px] uppercase tracking-[0.14em] text-mute md:right-10">Portfolio · Index 00</div>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        <div className="relative">
          <span ref={word} className="hero-word-style inline-block whitespace-nowrap text-[clamp(3.2rem,11vw,8rem)]">
            {"localhost".split("").map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <span className="pl-char inline-block">{ch}</span>
              </span>
            ))}
          </span>
          <span ref={count} className="pl-fade absolute -right-2 top-0 translate-x-full font-mono text-sm tabular-nums text-accent">
            000
          </span>
        </div>

        <ul className="pl-fade mt-8 w-72 space-y-1.5 font-mono text-[12px] text-mute">
          {LOG.map((l, i) => (
            <li key={l} className={`pl-log flex gap-2 ${i === LOG.length - 1 ? "text-ink" : ""}`}>
              <span className={i === LOG.length - 1 ? "text-accent" : ""}>{i === LOG.length - 1 ? "✓" : "›"}</span>
              {l}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
