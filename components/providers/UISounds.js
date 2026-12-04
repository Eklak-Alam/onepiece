"use client";

import { useEffect } from "react";
import { preload, sfx } from "@/lib/games/sound";

/**
 * Site-wide interface sounds: a soft click on every button and link press.
 * Samples load after the first interaction (browsers require a gesture before audio).
 * Opt an element out with data-sound="off" (games handle their own sounds).
 */
export default function UISounds() {
  useEffect(() => {
    const first = () => preload();
    const down = (e) => {
      const t = e.target.closest?.("a, button, [role='tab'], [role='option'], label");
      if (!t || t.closest("[data-sound='off']")) return;
      sfx.click();
    };
    window.addEventListener("pointerdown", first, { once: true });
    window.addEventListener("keydown", first, { once: true });
    document.addEventListener("pointerdown", down);
    return () => {
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("keydown", first);
      document.removeEventListener("pointerdown", down);
    };
  }, []);
  return null;
}
