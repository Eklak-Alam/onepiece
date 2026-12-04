"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/**
 * The cursor is Luffy's straw hat.
 * - It glides after the pointer and tilts with your horizontal speed, like it's catching the wind.
 * - Over anything clickable it "tips" (lifts and tilts, like a greeting).
 * - Elements with data-cursor="Label" show that label beside the hat.
 * - Pressing squashes it a little. Over text fields it steps aside for the normal text caret.
 */
export default function Cursor() {
  const hat = useRef(null);
  const inner = useRef(null);
  const label = useRef(null);
  const dot = useRef(null);
  const rings = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const el = hat.current;
    // hat floats just above the pointer; a tiny dot marks the exact hotspot
    gsap.set(el, { xPercent: -50, yPercent: -100, opacity: 0 });
    gsap.set(dot.current, { xPercent: -50, yPercent: -50, opacity: 0 });
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const dx = gsap.quickSetter(dot.current, "x", "px");
    const dy = gsap.quickSetter(dot.current, "y", "px");
    // tilt lives on the image; the hover "tip" lives on its wrapper — so they never fight
    const tilt = gsap.quickTo(inner.current.firstElementChild, "rotation", { duration: 0.8, ease: "power3.out" });

    let lastX = 0;
    let settle;
    let tipped = false;
    const move = (e) => {
      gsap.to([el, dot.current], { opacity: 1, duration: 0.3, overwrite: "auto" });
      x(e.clientX);
      y(e.clientY - 6);
      dx(e.clientX);
      dy(e.clientY);
      if (!tipped) tilt(gsap.utils.clamp(-22, 22, (e.clientX - lastX) * 1.4));
      lastX = e.clientX;
      clearTimeout(settle);
      settle = setTimeout(() => !tipped && tilt(0), 120);
    };

    const clickable = "a, button, [data-cursor], label, select";
    const over = (e) => {
      if (e.target.closest?.("input, textarea")) {
        gsap.to([el, dot.current], { opacity: 0, duration: 0.2 });
        return;
      }
      const t = e.target.closest?.(clickable);
      if (!t) return;
      gsap.to(dot.current, { scale: 1.8, backgroundColor: "#5b4cf0", duration: 0.4 });
      tipped = true;
      gsap.to(inner.current, { rotate: -18, y: -10, scale: 1.15, duration: 0.6, ease: "power3.out" });
      const text = t.getAttribute("data-cursor");
      if (text) {
        label.current.textContent = text;
        gsap.to(label.current, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" });
      }
    };
    const out = (e) => {
      if (e.target.closest?.("input, textarea")) {
        gsap.to([el, dot.current], { opacity: 1, duration: 0.2 });
        return;
      }
      const t = e.target.closest?.(clickable);
      if (!t || t.contains(e.relatedTarget)) return;
      gsap.to(dot.current, { scale: 1, backgroundColor: "#1b1b1a", duration: 0.4 });
      tipped = false;
      gsap.to(inner.current, { rotate: 0, y: 0, scale: 1, duration: 0.7, ease: "power3.out" });
      gsap.to(label.current, { opacity: 0, x: -6, duration: 0.3 });
    };
    const down = (e) => {
      gsap.to(inner.current, { scaleY: 0.82, scaleX: 1.08, duration: 0.15 });
      // click ripple
      const r = document.createElement("span");
      r.className = "pointer-events-none absolute size-8 rounded-full border-2 border-accent";
      rings.current.appendChild(r);
      gsap.fromTo(r, { x: e.clientX, y: e.clientY, xPercent: -50, yPercent: -50, scale: 0.2, opacity: 1 }, { scale: 1.8, opacity: 0, duration: 0.7, ease: "power2.out", onComplete: () => r.remove() });
    };
    const up = () => gsap.to(inner.current, { scaleY: 1, scaleX: tipped ? 1.15 : 1, duration: 0.5, ease: "power3.out" });
    const leave = () => gsap.to([el, dot.current], { opacity: 0, duration: 0.3 });

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      clearTimeout(settle);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
    <div ref={rings} aria-hidden className="pointer-events-none fixed inset-0 z-[99] hidden [@media(pointer:fine)]:block" />
    <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[101] hidden size-1.5 rounded-full bg-ink [@media(pointer:fine)]:block" />
    <div ref={hat} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100] hidden items-center [@media(pointer:fine)]:flex">
      <div ref={inner} className="origin-bottom">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/crew/straw-hat.png" alt="" width={44} height={18} className="block h-auto w-11 select-none" draggable={false} />
      </div>
      <span ref={label} className="ml-2 -translate-x-1.5 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-xs font-medium text-white opacity-0" />
    </div>
    </>
  );
}
