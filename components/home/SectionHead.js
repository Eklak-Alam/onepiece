"use client";

import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const INDEX = { About: "01", Services: "02", Stack: "03", "Selected Work": "04", Arcade: "05", Journey: "06", Contact: "07" };

/**
 * Section opener: a numbered label whose rule draws itself in, then the title rises line by line.
 * Put "|" in the title to set the rest of it in the quieter tone: "Every great ship | needs a crew."
 */
export default function SectionHead({ label, title, className }) {
  const ref = useRef(null);
  const [lead, rest] = title.split("|").map((s) => s.trim());

  useGSAP(
    () => {
      const q = gsap.utils.selector(ref);
      const split = SplitText.create(q(".sh-title"), { type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true });
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 85%", once: true } });
      tl.from(q(".sh-rule"), { scaleX: 0, transformOrigin: "0% 50%", duration: 1.2, ease: "power3.inOut" })
        .from(q(".sh-label"), { yPercent: 100, duration: 1, ease: "power3.out" }, 0.2)
        .from(split.lines, { yPercent: 105, duration: 1.4, stagger: 0.1, ease: "power3.out" }, 0.25);
      return () => split.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={cn("max-w-4xl", className)}>
      <div className="flex items-center gap-3 overflow-hidden font-mono text-[12px] uppercase tracking-[0.14em]">
        <span className="sh-label inline-block text-ink">{INDEX[label] ?? "00"}</span>
        <span className="sh-rule block h-px w-12 bg-ink/40" />
        <span className="sh-label inline-block text-mute">{label}</span>
      </div>
      <h2
        className="sh-title mt-6 text-[clamp(2.5rem,6vw,5.6rem)] font-medium leading-[1] tracking-[-0.045em]"
        style={{ fontFamily: "var(--font-body), system-ui, sans-serif" }}
      >
        {lead}
        {rest && (
          <>
            {" "}
            <span className="text-ink/40">{rest}</span>
          </>
        )}
      </h2>
    </div>
  );
}
