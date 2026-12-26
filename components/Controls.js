"use client";

import { Moon, Sun, Volume2, VolumeX } from "lucide-react";
import { store, useSetting } from "@/lib/store";
import { play } from "@/lib/sound";

/** Sound on/off and light/dark, top right of the home page. */
export default function Controls() {
  const sound = useSetting("sound");
  const theme = useSetting("theme");

  const setTheme = (t) => {
    if (t === store.get("theme")) return;
    store.set("theme", t);
    play(t);
  };

  return (
    <div className="controls">
      <button
        type="button"
        className="icon-link"
        aria-label={sound === "on" ? "Turn sound off" : "Turn sound on"}
        onClick={() => {
          store.set("sound", sound === "on" ? "off" : "on");
          play("tap");
        }}
      >
        {sound === "on" ? <Volume2 size={16} /> : <VolumeX size={16} />}
      </button>
      <div className="theme" role="group" aria-label="Colour theme">
        <button type="button" aria-label="Light theme" aria-pressed={theme === "light"} onClick={() => setTheme("light")}><Sun size={13} /></button>
        <button type="button" aria-label="Dark theme" aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}><Moon size={13} /></button>
      </div>
    </div>
  );
}
