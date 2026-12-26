"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/**
 * The first screen of a live site, building itself piece by piece. It shows the finished
 * picture and plays when the mouse is over the card. On touch screens it plays while the card is in the middle of the screen.
 * The video file is only downloaded once it is needed.
 */
export default function Clip({ slug, title, auto = false, priority = false, sizes }) {
  const box = useRef(null);
  const video = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = video.current;
    const card = box.current.closest("a, button") || box.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = () => {
      if (el.paused) el.currentTime = 0;
      el.play().catch(() => {});
    };
    const stop = () => {
      el.pause();
      setOn(false);
      // back to the first frame once the still has faded in
      setTimeout(() => el.paused && (el.currentTime = 0), 300);
    };

    if (auto || matchMedia("(hover: none)").matches) {
      const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.75 });
      seen.observe(box.current);
      return () => seen.disconnect();
    }
    // fetch the clip shortly before it is needed, so it starts at once
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.preload = "auto";
      near.disconnect();
    }, { rootMargin: "200px" });
    near.observe(box.current);
    const events = [["pointerenter", start], ["pointerleave", stop], ["focus", start], ["blur", stop]];
    events.forEach(([n, f]) => card.addEventListener(n, f));
    return () => {
      near.disconnect();
      events.forEach(([n, f]) => card.removeEventListener(n, f));
    };
  }, [auto]);

  return (
    <div className={`win clip${auto ? " auto" : ""}`} ref={box}>
      <Image src={`/shots/${slug}.webp`} alt={`${title} website, built by Eklak Alam`} fill sizes={sizes || "(max-width: 640px) 80vw, 430px"} priority={priority} draggable={false} />
      <video ref={video} src={`/shots/${slug}.mp4`} data-on={on} onPlaying={() => setOn(true)} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
    </div>
  );
}
