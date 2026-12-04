"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Masked line-by-line text reveal on scroll.
 * <SplitReveal as="h2" className="...">Some text</SplitReveal>
 */
export default function SplitReveal({ as: Tag = "p", children, className, delay = 0, type = "lines", start = "top 85%" }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const split = SplitText.create(ref.current, {
        type: type === "chars" ? "lines,chars" : type,
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          const targets = type === "chars" ? self.chars : type === "words" ? self.words : self.lines;
          return gsap.from(targets, {
            yPercent: 110,
            duration: 1.5,
            stagger: type === "chars" ? 0.025 : 0.09,
            delay,
            ease: "power3.out",
            scrollTrigger: { trigger: ref.current, start, once: true },
          });
        },
      });
      return () => split.revert();
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
