import Image from "next/image";
import { crewNames } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * A character cutout — no box, no background, just a soft contact shadow
 * and a small hand-placed name tag (like a label on a sketch).
 */
export default function Mascot({ src, width, height, className, imgClassName, tag = true, tagSide = "right", tagClassName, priority, sizes = "300px", float = false, alt = "" }) {
  const name = crewNames[src];
  return (
    <div className={cn("relative", className)}>
      <div className={cn(float && "animate-float")}>
        <Image src={src} alt={alt} width={width} height={height} sizes={sizes} priority={priority} className={cn("mascot h-auto w-full", imgClassName)} />
      </div>
      {tag && name && (
        <span
          className={cn(
            "pointer-events-none absolute top-[18%] flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-accent",
            tagSide === "right" ? "left-[92%]" : "right-[92%] flex-row-reverse",
            tagClassName
          )}
        >
          <svg width="22" height="10" viewBox="0 0 22 10" className={cn("shrink-0", tagSide === "left" && "-scale-x-100")} aria-hidden>
            <path d="M1 8 C 7 1, 14 1, 21 5" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          {name}
        </span>
      )}
    </div>
  );
}
