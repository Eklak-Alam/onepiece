"use client";

import { useEffect, useState } from "react";
import { me } from "@/lib/content";
import { play } from "@/lib/sound";

export default function Footer() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 10000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="footer">
      <span>
        {me.city}
        {now && ` • ${now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: me.timeZone })}`}
      </span>
      <span>© {now?.getFullYear()} {me.name}</span>
      <button
        type="button"
        className="link"
        onClick={() => {
          play("tap");
          const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
        }}
      >
        Back to top ↑
      </button>
    </footer>
  );
}
