"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { services } from "@/lib/content";
import SectionHead from "./SectionHead";

/**
 * "Every great ship needs a crew."
 * Four cards, one specialist per layer. They arrive wrapped around a curved 3D wall
 * and unroll flat as you scroll in (scrubbed), each crewmate standing inside their card.
 */
export default function Services() {
  const root = useRef(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const cards = q(".sv-card");
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        cards.forEach((c, i) => {
          const left = i % 2 === 0;
          gsap.fromTo(
            c,
            { rotateY: left ? 28 : -28, rotateX: 8, z: -220, xPercent: left ? 12 : -12, opacity: 0.4 },
            {
              rotateY: 0,
              rotateX: 0,
              z: 0,
              xPercent: 0,
              opacity: 1,
              ease: "none",
              scrollTrigger: { trigger: c, start: "top bottom", end: "top 45%", scrub: 1.2 },
            }
          );
          gsap.fromTo(c.querySelector(".sv-mate"), { y: 80 }, { y: 0, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "top 35%", scrub: 1.2 } });
        });
      });
      mm.add("(max-width: 767px)", () => {
        cards.forEach((c) => gsap.from(c, { y: 60, opacity: 0, duration: 1.3, scrollTrigger: { trigger: c, start: "top 90%" } }));
      });
      return () => mm.revert();
    },
    { scope: root }
  );

  return (
    <section id="services" ref={root} className="sheet">
      <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-36">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead label="Services" title="Every great ship | needs a crew." />
          <p className="max-w-sm text-lg text-mute">Four disciplines, one system — each with the specialist who runs it.</p>
        </div>

        <div className="mt-16 grid gap-4 [perspective:1600px] md:grid-cols-2">
          {services.map((s) => (
            <article key={s.n} className="sv-card relative flex min-h-[460px] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-stone p-7 [transform-style:preserve-3d] md:min-h-[520px] md:p-10">
              <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                <span>
                  {s.n} — {s.layer}
                </span>
              </div>
              <div className="relative z-10 mt-auto max-w-[62%]">
                <h3 className="text-3xl font-medium leading-[1.05] tracking-[-0.03em] md:text-[2.6rem]" style={{ fontFamily: "var(--font-body)" }}>
                  {s.title}
                </h3>
                <p className="mt-4 text-[15px] leading-relaxed text-ink/70">{s.body}</p>
                <p className="mt-5 border-l-2 border-accent pl-3 text-[14px] leading-relaxed">{s.role}</p>
                <ul className="mt-6 flex flex-wrap gap-1.5">
                  {s.stack.map((t) => (
                    <li key={t} className="rounded-full border border-ink/15 bg-paper px-2.5 py-1 text-[12px]">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="sv-mate pointer-events-none absolute bottom-0 right-0 top-10 w-[46%]">
                <Image src={s.mate} alt="" fill sizes="(max-width: 768px) 45vw, 320px" className="mascot object-contain object-right-bottom" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
