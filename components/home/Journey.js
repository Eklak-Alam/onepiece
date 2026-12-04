"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { crew, journey } from "@/lib/content";
import { cn } from "@/lib/utils";
import Mascot from "@/components/ui/Mascot";
import SectionHead from "./SectionHead";

/**
 * Zoro rides the line down the left; a bubble names the chapter he's in.
 * Each chapter is a clean editorial row — year · story · a crewmate —
 * the current one in full ink, the rest gently receded. Everything is scrubbed
 * with a soft lag so it glides rather than snaps.
 */
export default function Journey() {
  const root = useRef(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const list = q(".jr-list")[0];
      const st = { trigger: list, start: "top 60%", end: "bottom 60%", scrub: 1.2 };
      gsap.fromTo(q(".jr-fill"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: st });
      gsap.fromTo(q(".jr-rider"), { top: "0%" }, { top: "100%", ease: "none", scrollTrigger: st });

      const items = q(".jr-item");
      const sync = () => {
        const mid = window.innerHeight * 0.6;
        let idx = 0;
        items.forEach((el, i) => el.getBoundingClientRect().top <= mid && (idx = i));
        setActive((a) => (a === idx ? a : idx));
      };
      ScrollTrigger.create({ trigger: list, start: "top bottom", end: "bottom top", onUpdate: sync, onRefresh: sync });

      // Each crewmate drifts up a little as its row passes (parallax)
      items.forEach((el) => {
        gsap.fromTo(el.querySelector(".jr-art"), { y: 60 }, { y: -40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } });
      });
    },
    { scope: root }
  );

  // Zoro hops softly each time the chapter changes
  useGSAP(
    () => {
      gsap.timeline().to(".jr-body", { y: -14, duration: 0.35, ease: "power2.out" }).to(".jr-body", { y: 0, duration: 0.6, ease: "power2.in" });
    },
    { scope: root, dependencies: [active] }
  );

  return (
    <section id="journey" ref={root} className="sheet">
      <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-10 md:py-36">
        <SectionHead label="Journey" title="Building on localhost, | one chapter at a time." />

        <div className="jr-list relative mt-24 md:ml-[4%]">
          <div className="absolute bottom-0 left-[7px] top-0 w-px bg-line">
            <div className="jr-fill absolute inset-0 origin-top bg-ink" />
            <div className="jr-rider absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full">
              <div className="jr-body relative">
                <Mascot src={crew.zoroChibi} width={500} height={796} className="w-12 md:w-16" tag={false} />
                <span className="absolute bottom-[70%] left-[110%] whitespace-nowrap rounded-md rounded-bl-none border border-line bg-paper px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-accent">
                  {journey[active].place}
                </span>
              </div>
            </div>
          </div>

          <ol>
            {journey.map((j, i) => {
              const on = i === active;
              return (
                <li
                  key={j.year}
                  className={cn(
                    "jr-item relative grid gap-6 border-b border-line py-14 pl-14 transition-opacity duration-700 ease-[var(--ease-apple)] first:pt-0 md:grid-cols-[200px_1fr_200px] md:gap-12 md:pl-20 md:py-20",
                    on ? "opacity-100" : "opacity-35"
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0 top-[4.25rem] size-[15px] rounded-full border-[3px] border-paper transition-colors duration-700 md:top-[5.5rem]",
                      i === 0 && "!top-1",
                      i <= active ? "bg-accent" : "bg-stone-2"
                    )}
                  />
                  <div>
                    <p className="font-display text-6xl font-normal leading-none tracking-[-0.05em] md:text-7xl">{j.year}</p>
                    <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-accent">
                      {String(i + 1).padStart(2, "0")} · {j.place}
                    </p>
                  </div>
                  <div className="md:pt-1">
                    <h3 className="text-3xl font-normal leading-tight md:text-4xl">{j.title}</h3>
                    <p className="mt-4 max-w-lg text-lg leading-relaxed text-mute">{j.body}</p>
                    <p className="mt-6 font-mono text-xs uppercase tracking-wider text-mute">
                      Learned <span className="mx-1.5 text-ink/20">/</span>
                      <span className="text-ink">{j.learned.join("  ·  ")}</span>
                    </p>
                  </div>
                  <div className="relative hidden h-48 md:block">
                    <div className="jr-art absolute inset-0">
                      <Image src={j.art} alt="" fill sizes="200px" className="mascot object-contain object-bottom" />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
