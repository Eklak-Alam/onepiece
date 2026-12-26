"use client";

import { useRef } from "react";
import { hover } from "@/lib/sound";

/** A list where the row under the mouse stays sharp, the others step back, and each new row makes a soft tick. */
export default function HoverList({ className = "", quiet = false, children }) {
  const last = useRef(null);
  return (
    <ul
      className={`dim ${className}`}
      onPointerOver={(e) => {
        if (quiet || e.pointerType !== "mouse") return;
        const row = e.target.closest("li");
        if (row && row !== last.current) hover();
        last.current = row;
      }}
      onPointerLeave={() => (last.current = null)}
    >
      {children}
    </ul>
  );
}
