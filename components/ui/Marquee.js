"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Infinite marquee whose speed + skew react to scroll velocity,
 * so it feels physically connected to the page.
 */
export default function Marquee({ items, reverse = false, className, itemClassName }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const track = root.current.querySelector(".mq-track");
      const loop = gsap.fromTo(
        track,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, ease: "none", duration: 30, repeat: -1 }
      );
      const skewTo = gsap.quickTo(track, "skewX", { duration: 0.6, ease: "power3" });
      let settle;

      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
        onUpdate: (self) => {
          const v = self.getVelocity();
          const boost = 1 + Math.min(Math.abs(v) / 250, 8);
          gsap.to(loop, { timeScale: boost, duration: 0.25, overwrite: true });
          skewTo(gsap.utils.clamp(-10, 10, (v / -200) * (reverse ? -1 : 1)));
          clearTimeout(settle);
          settle = setTimeout(() => {
            gsap.to(loop, { timeScale: 1, duration: 1.2, ease: "power2.out", overwrite: true });
            skewTo(0);
          }, 120);
        },
      });
      return () => clearTimeout(settle);
    },
    { scope: root }
  );

  const row = (hidden) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <span key={i} className={cn("flex items-center", itemClassName)}>
          {it}
          <span className="mx-[0.45em] inline-block size-[0.12em] rounded-full bg-accent" />
        </span>
      ))}
    </div>
  );

  return (
    <div ref={root} className={cn("overflow-hidden whitespace-nowrap", className)}>
      <div className="mq-track flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
