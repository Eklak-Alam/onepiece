"use client";

import { note } from "@/lib/sound";

/** The overlapping logos in the intro. Each one plays a note when the mouse reaches it. */
export default function LogoFan({ label, children }) {
  return (
    <span className="fan" role="img" aria-label={label}>
      {children.map((c, i) => <span key={i} className="fan-item" onPointerEnter={(e) => e.pointerType === "mouse" && note(i)}>{c}</span>)}
    </span>
  );
}
