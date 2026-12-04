"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { onIntro } from "@/lib/utils";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger
 * and the scroll position are always perfectly in sync.
 */
export default function SmoothScroll({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A story starts at the beginning — don't restore mid-page on reload
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (!location.hash) window.scrollTo(0, 0);

    const lenis = new Lenis({
      // gentle, continuous glide (lower lerp = smoother, Apple-like)
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: !reduce,
      touchMultiplier: 1.4,
    });
    window.__lenis = lenis;
    if (document.documentElement.dataset.intro !== "done") lenis.stop();

    lenis.on("scroll", ScrollTrigger.update);
    const resize = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", resize);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Same-page anchor links (#about or /#about while on "/") scroll through Lenis
    const onClick = (e) => {
      const a = e.target.closest?.("a[href*='#']");
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const el = document.querySelector(url.hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    };
    document.addEventListener("click", onClick);

    // Looping CSS animations (marquees, waves, floating islands) only run while their section is on screen,
    // so the page never paints work you can't see — scrolling stays light.
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)),
      { rootMargin: "200px 0px" }
    );
    const watch = () => document.querySelectorAll("main > section, footer").forEach((el) => io.observe(el));
    // start only after the intro, once React has hydrated every section (no attribute mismatches)
    const offIntro = onIntro(() => {
      watch();
      window.__watchSections = watch;
    });

    return () => {
      offIntro();
      io.disconnect();
      delete window.__watchSections;
      document.removeEventListener("click", onClick);
      ScrollTrigger.removeEventListener("refresh", resize);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  // New page → start at the top (or at the hash target) and re-measure triggers
  useEffect(() => {
    const lenis = window.__lenis;
    if (!lenis) return;
    const hash = location.hash && document.querySelector(location.hash);
    if (hash) lenis.scrollTo(hash, { immediate: true, offset: 0 });
    else lenis.scrollTo(0, { immediate: true });
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.__watchSections?.(); // new page → observe its sections
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return children;
}
