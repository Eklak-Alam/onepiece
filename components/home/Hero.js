"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntro } from "@/lib/utils";
import { collaborations, crew, profile } from "@/lib/content";

// Cutouts that trail the cursor
const TRAIL = [crew.luffyCool, crew.namiFace, crew.zoroChibi, crew.chopperBig, crew.usopp, crew.sanjiPose, crew.robinFull, crew.frankyPose, crew.brookFull, crew.strawHat, crew.luffyPunch, crew.ship];
const GLYPHS = "abcdefghijklmnopqrstuvwxyz<>/{}[]=+*#";

/** Decode an element's text from random glyphs to the real word. */
function scramble(el, { duration = 0.9, delay = 0 } = {}) {
  const final = el.dataset.text;
  // lock the word's width so changing glyphs never make the line jitter
  if (!el.style.width) el.style.width = `${el.getBoundingClientRect().width}px`;
  const o = { p: 0 };
  return gsap.to(o, {
    p: 1,
    duration,
    delay,
    ease: "power2.out",
    onUpdate: () => {
      const n = Math.floor(o.p * final.length);
      let s = final.slice(0, n);
      for (let i = n; i < final.length; i++) s += final[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = s;
    },
    onComplete: () => (el.textContent = final),
  });
}

function Line({ text, className }) {
  return (
    <div className={`h-row overflow-hidden pb-[0.08em] ${className}`}>
      <div className="h-line">
        {text.split(" ").map((w, i) => (
          <span key={i}>
            <span className="h-sc inline-block whitespace-nowrap" data-text={w}>
              {w}
            </span>
            {i < text.split(" ").length - 1 && " "}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Hero — "Building on localhost, deploying to the world."
 * A staircase headline that decodes itself from scrambled characters, then a photo trail:
 * move the cursor and the crew pops up behind the words, one after another, and drifts away.
 * The word localhost is where the preloader's word lands.
 */
export default function Hero() {
  const root = useRef(null);
  const stage = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const lines = q(".h-line");
      gsap.set(lines, { yPercent: 105 });
      gsap.set(q("[data-hero-word]"), { opacity: 0 });
      gsap.set(q(".h-foot"), { opacity: 0, y: 16 });

      const off = onIntro(() => {
        gsap.set(q("[data-hero-word]"), { opacity: 1 }); // the preloader's word landed here
        gsap.to(lines, { yPercent: 0, duration: 1.4, stagger: 0.1, ease: "power3.out" });
        q(".h-sc").forEach((el, i) => scramble(el, { duration: 1, delay: 0.1 + i * 0.08 }));
        gsap.to(q(".h-foot"), { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, delay: 0.6 });
      });

      // Passing over a word re-decodes it (no weight change)
      const busy = new WeakSet();
      q(".h-sc").forEach((el) =>
        el.addEventListener("pointerenter", () => {
          if (busy.has(el)) return;
          busy.add(el);
          scramble(el, { duration: 0.6 }).eventCallback("onComplete", () => {
            el.textContent = el.dataset.text;
            busy.delete(el);
          });
        })
      );

      // Scroll: the staircase unfolds — alternate lines drift apart
      const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 1.2 };
      q(".h-row, .h-word-row").forEach((row, i) => gsap.to(row, { xPercent: i % 2 ? 5 : -5, ease: "none", scrollTrigger: st }));

      // ── Photo trail ──
      if (!window.matchMedia("(pointer: fine)").matches) return off;
      const imgs = q(".h-trail");
      let k = 0;
      let lx = 0;
      let ly = 0;
      const move = (e) => {
        const r = stage.current.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (Math.hypot(x - lx, y - ly) < 90) return;
        lx = x;
        ly = y;
        const img = imgs[k++ % imgs.length];
        gsap.killTweensOf(img);
        gsap
          .timeline()
          .set(img, { x, y, xPercent: -50, yPercent: -50, rotate: gsap.utils.random(-12, 12), scale: 0.5, opacity: 1, zIndex: k })
          .to(img, { scale: 1, duration: 0.5, ease: "power3.out" })
          .to(img, { y: y + 60, scale: 0.6, opacity: 0, duration: 0.9, ease: "power2.in" }, 0.55);
      };
      stage.current.addEventListener("pointermove", move);
      const el = stage.current;
      return () => {
        off();
        el.removeEventListener("pointermove", move);
      };
    },
    { scope: root }
  );

  return (
    <section id="home" ref={root} className="sheet">
      <div ref={stage} className="relative mx-auto flex min-h-svh max-w-[1440px] flex-col px-5 pb-10 pt-32 md:px-10 md:pt-28">
        {/* photo trail layer (behind the words) */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden>
          {TRAIL.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" className="h-trail mascot absolute left-0 top-0 h-auto w-40 opacity-0 md:w-48" draggable={false} />
          ))}
        </div>

        <h1
          className="relative z-10 my-auto grid grid-cols-12 gap-x-4 py-10 text-[clamp(2.9rem,8.2vw,8.8rem)] leading-[0.98] tracking-[-0.045em]"
          style={{ fontFamily: "var(--font-body), system-ui, sans-serif", fontWeight: 500 }}
        >
          <span className="sr-only">Building on localhost, deploying to the world.</span>
          <Line text="Building on" className="col-span-12 md:col-span-8" />
          <div aria-hidden className="h-word-row col-span-12 pb-[0.08em] md:col-span-10 md:col-start-3">
            <span data-hero-word className="hero-word-style inline-block text-[0.92em]">
              localhost
            </span>
            ,
          </div>
          <Line text="deploying to" className="col-span-12 pl-[12vw] md:col-span-7 md:col-start-6 md:pl-0" />
          <Line text="the world." className="col-span-12 md:col-span-9 md:col-start-2" />
        </h1>

        {/* foot row */}
        <div className="relative z-10 grid gap-8 border-t border-ink/15 pt-6 md:grid-cols-12 md:gap-4">
          <p className="h-foot max-w-sm text-[15px] leading-relaxed text-ink/75 md:col-span-4">{profile.intro}</p>
          <div className="h-foot flex flex-wrap gap-x-8 gap-y-3 md:col-span-4 md:col-start-6">
            <Link href="/#work" className="group inline-flex items-center gap-2 text-[15px] font-medium" data-cursor="Explore">
              <span className="border-b border-ink pb-0.5">View projects</span>
              <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
            </Link>
            <Link href="/#contact" className="group inline-flex items-center gap-2 text-[15px] font-medium">
              <span className="border-b border-ink/25 pb-0.5 transition-colors duration-500 group-hover:border-ink">Get in touch</span>
            </Link>
          </div>
          <div className="h-foot flex items-center gap-2 text-[13px] text-mute md:col-span-3 md:col-start-10 md:justify-end">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            Open to new projects
            <span className="hidden text-ink/30 [@media(pointer:fine)]:inline">· move your cursor</span>
          </div>
        </div>
      </div>

      {/* collaborators */}
      <div className="h-foot mx-auto max-w-[1440px] px-5 pb-16 md:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">Projects &amp; collaborations</p>
        <div className="relative mt-5 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-[collab_40s_linear_infinite] gap-12">
            {[...collaborations, ...collaborations].map((c, i) => (
              <span key={i} className="whitespace-nowrap text-2xl font-medium tracking-[-0.03em] text-ink/40 md:text-3xl">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes collab{to{transform:translateX(-50%)}}`}</style>
    </section>
  );
}
