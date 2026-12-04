"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollTrigger } from "@/lib/gsap";
import { sections } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * A real scrollbar, done well:
 * - the thumb is sized to how much of the page you can see (like a native one)
 * - it fades in while you scroll or when the pointer nears the right edge, then hides
 * - drag the thumb, or click the track to jump
 * - while visible, a label next to the thumb names the section you're in
 * - an ink thumb with a light ring stays visible on light and dark sections alike
 */
export default function Scrollbar() {
  const track = useRef(null);
  const thumb = useRef(null);
  const tag = useRef(null);
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [drag, setDrag] = useState(false);
  const [label, setLabel] = useState("");
  const hideT = useRef(0);

  useEffect(() => {
    const show = () => {
      setVisible(true);
      clearTimeout(hideT.current);
      hideT.current = setTimeout(() => setVisible(false), 1100);
    };
    const update = () => {
      const t = track.current;
      if (!t) return;
      const max = ScrollTrigger.maxScroll(window) || 1;
      const doc = max + window.innerHeight;
      const h = Math.max(48, (window.innerHeight / doc) * t.clientHeight);
      const y = (window.scrollY / max) * (t.clientHeight - h);
      thumb.current.style.height = `${h}px`;
      thumb.current.style.transform = `translateY(${y}px)`;
      tag.current.style.transform = `translateY(${y + h / 2}px) translateY(-50%)`;
      const mid = window.innerHeight * 0.5;
      let cur = "";
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= mid) cur = s.label;
      }
      setLabel(cur || `${Math.round((window.scrollY / max) * 100)}%`);
    };
    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: () => {
        update();
        show();
      },
      onRefresh: update,
    });
    const near = (e) => e.clientX > window.innerWidth - 28 && show();
    window.addEventListener("pointermove", near);
    update();
    return () => {
      st.kill();
      window.removeEventListener("pointermove", near);
      clearTimeout(hideT.current);
    };
  }, [pathname]);

  // Drag + click-to-jump
  useEffect(() => {
    const t = track.current;
    const th = thumb.current;
    let offset = 0;
    let dragging = false;
    const scrollTo = (clientY, immediate) => {
      const r = t.getBoundingClientRect();
      const h = th.offsetHeight;
      const p = Math.min(1, Math.max(0, (clientY - r.top - offset) / (r.height - h)));
      window.__lenis?.scrollTo(p * ScrollTrigger.maxScroll(window), immediate ? { immediate: true } : { duration: 1.2 });
    };
    const down = (e) => {
      if (e.target === th) {
        dragging = true;
        setDrag(true);
        offset = e.clientY - th.getBoundingClientRect().top;
        th.setPointerCapture(e.pointerId);
      } else {
        offset = th.offsetHeight / 2;
        scrollTo(e.clientY, false);
      }
      e.preventDefault();
    };
    const move = (e) => dragging && scrollTo(e.clientY, true);
    const up = () => {
      dragging = false;
      setDrag(false);
    };
    t.addEventListener("pointerdown", down);
    th.addEventListener("pointermove", move);
    th.addEventListener("pointerup", up);
    return () => {
      t.removeEventListener("pointerdown", down);
      th.removeEventListener("pointermove", move);
      th.removeEventListener("pointerup", up);
    };
  }, []);

  const on = visible || drag;

  return (
    <div
      className={cn(
        "group fixed bottom-3 right-1.5 top-3 z-[85] hidden w-4 transition-opacity duration-500 [@media(pointer:fine)]:block",
        on ? "opacity-100" : "opacity-0 hover:opacity-100"
      )}
    >
      <div ref={track} className="relative h-full w-full cursor-pointer">
        <div
          ref={thumb}
          className={cn(
            "absolute right-1 top-0 w-1.5 cursor-grab rounded-full bg-ink/75 transition-[width] duration-300 active:cursor-grabbing group-hover:w-2",
            drag && "w-2"
          )}
        />
        {/* label lives outside the blended thumb so it keeps its own colours */}
        <span
          ref={tag}
          className={cn(
            "pointer-events-none absolute right-6 top-0 whitespace-nowrap rounded-md bg-ink px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-white transition-opacity duration-300",
            on ? "opacity-100" : "opacity-0"
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
