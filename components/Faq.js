"use client";

import { useId, useState } from "react";
import { ChevronRight } from "lucide-react";
import { faq } from "@/lib/content";
import { play } from "@/lib/sound";

export default function Faq() {
  const [open, setOpen] = useState(-1);
  const id = useId();
  return (
    <div className="faq">
      {faq.map(({ q, a }, i) => {
        const on = open === i;
        return (
          <div key={q} className="faq-item" data-open={on}>
            <h3>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`${id}-${i}`}
                onClick={() => {
                  setOpen(on ? -1 : i);
                  play(on ? "close" : "open");
                }}
              >
                {q} <ChevronRight size={16} aria-hidden="true" />
              </button>
            </h3>
            <div className="fold" id={`${id}-${i}`} inert={!on}><p>{a}</p></div>
          </div>
        );
      })}
    </div>
  );
}
