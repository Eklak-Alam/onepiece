"use client";

import { useRef } from "react";
import { gsap, SplitText, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { philosophy } from "@/lib/content";

const CODE = `const ecosystem = architect({
  schema:   "postgres",            // the truth, normalised
  services: ["node", "spring-boot", "fastapi"],
  cache:    "redis",               // fast by default
  agents:   ["langchain", "rag"],  // a real brain
  pixels:   "next.js + gsap",      // instant, kinetic
  ships:    "docker → k8s → aws",  // never offline
  scale:    Infinity,
});

await deploy(ecosystem, {
  from: "localhost",
  to:   "the world",
  for:  "the people using it",
});`;

/**
 * Engineering philosophy, under an X-ray lens.
 * The statement fills the section; wherever you point, a circular lens reveals
 * the code behind the words in that exact spot. On touch screens the lens drifts on its own.
 */
export default function About() {
  const root = useRef(null);
  const stage = useRef(null);
  const ring = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const el = stage.current;
      const split = SplitText.create(q(".ab-statement"), { type: "lines", mask: "lines", linesClass: "split-line" });
      gsap.from(split.lines, { yPercent: 110, stagger: 0.08, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%" } });
      gsap.from(q(".ab-item"), { y: 30, opacity: 0, stagger: 0.12, duration: 1.3, scrollTrigger: { trigger: q(".ab-items")[0], start: "top 88%" } });

      // lens state → CSS variables (masks read them)
      const lens = { x: -400, y: -400, r: 0 };
      const apply = () => {
        el.style.setProperty("--lx", `${lens.x}px`);
        el.style.setProperty("--ly", `${lens.y}px`);
        el.style.setProperty("--lr", `${lens.r}px`);
        gsap.set(ring.current, { x: lens.x, y: lens.y, width: lens.r * 2, height: lens.r * 2 });
      };
      apply();
      const R = window.innerWidth < 768 ? 95 : 150;
      const xTo = gsap.quickTo(lens, "x", { duration: 0.5, ease: "power3.out", onUpdate: apply });
      const yTo = gsap.quickTo(lens, "y", { duration: 0.5, ease: "power3.out", onUpdate: apply });

      if (window.matchMedia("(pointer: fine)").matches) {
        const enter = (e) => {
          const r = el.getBoundingClientRect();
          gsap.set(lens, { x: e.clientX - r.left, y: e.clientY - r.top });
          gsap.to(lens, { r: R, duration: 0.6, ease: "power3.out", onUpdate: apply });
        };
        const move = (e) => {
          const r = el.getBoundingClientRect();
          xTo(e.clientX - r.left);
          yTo(e.clientY - r.top);
        };
        const leave = () => gsap.to(lens, { r: 0, duration: 0.5, ease: "power3.in", onUpdate: apply });
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          split.revert();
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      }

      // Touch: the lens drifts along a slow figure-of-eight while the section is on screen
      let t = 0;
      const tick = (_, dt) => {
        t += dt / 1000;
        const w = el.clientWidth;
        const h = el.clientHeight;
        lens.x = w / 2 + Math.sin(t * 0.5) * w * 0.32;
        lens.y = h / 2 + Math.sin(t) * h * 0.3;
        apply();
      };
      ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        end: "bottom 20%",
        onToggle: (s) => {
          if (s.isActive) {
            gsap.ticker.add(tick);
            gsap.to(lens, { r: R, duration: 0.8, onUpdate: apply });
          } else gsap.ticker.remove(tick);
        },
      });
      return () => {
        split.revert();
        gsap.ticker.remove(tick);
      };
    },
    { scope: root }
  );

  return (
    <section id="about" ref={root} className="sheet">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <span className="chip">{philosophy.eyebrow}</span>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
            <span className="[@media(pointer:coarse)]:hidden">Point anywhere to see the code behind the words</span>
            <span className="[@media(pointer:fine)]:hidden">The lens shows the code behind the words</span>
          </p>
        </div>

        {/* stage: statement and its code share one cell; the lens swaps between them */}
        <div ref={stage} className="relative mt-12 grid md:mt-16">
          <p
            className="ab-statement col-start-1 row-start-1 text-[clamp(2rem,4.8vw,4.6rem)] font-medium leading-[1.08] tracking-[-0.035em]"
            style={{
              fontFamily: "var(--font-body), system-ui, sans-serif",
              WebkitMaskImage: "radial-gradient(circle var(--lr,0px) at var(--lx,-999px) var(--ly,-999px), transparent 98%, #000 100%)",
              maskImage: "radial-gradient(circle var(--lr,0px) at var(--lx,-999px) var(--ly,-999px), transparent 98%, #000 100%)",
            }}
          >
            {philosophy.title[0]} {philosophy.title[1]} {philosophy.body}
          </p>
          <pre
            aria-hidden
            className="col-start-1 row-start-1 overflow-hidden whitespace-pre-wrap font-mono text-[clamp(0.95rem,1.9vw,1.6rem)] leading-[1.55] text-ink"
            style={{
              WebkitMaskImage: "radial-gradient(circle var(--lr,0px) at var(--lx,-999px) var(--ly,-999px), #000 98%, transparent 100%)",
              maskImage: "radial-gradient(circle var(--lr,0px) at var(--lx,-999px) var(--ly,-999px), #000 98%, transparent 100%)",
            }}
          >
            {CODE}
          </pre>
          {/* the lens rim */}
          <span ref={ring} className="pointer-events-none absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/25" />
        </div>

        <div className="ab-items mt-20 grid gap-8 border-t border-ink/15 pt-8 md:grid-cols-3">
          {philosophy.principles.map((p, i) => (
            <div key={p.title} className="ab-item">
              <p className="font-mono text-xs text-mute">0{i + 1}</p>
              <h3 className="mt-3 text-2xl font-medium tracking-[-0.02em]" style={{ fontFamily: "var(--font-body)" }}>
                {p.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
