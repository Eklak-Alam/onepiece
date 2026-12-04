"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { profile } from "@/lib/content";
import { onIntro, cn } from "@/lib/utils";
import { isMuted, setMuted } from "@/lib/games/sound";

// Every link, always visible
const LINKS = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "services", label: "Services", href: "/#services" },
  { id: "skills", label: "Stack", href: "/#skills" },
  { id: "work", label: "Work", href: "/#work" },
  { id: "arcade", label: "Arcade", href: "/games" },
  { id: "journey", label: "Journey", href: "/#journey" },
  { id: "contact", label: "Contact", href: "/#contact" },
  { id: "blogs", label: "Blogs", href: "#", soon: true },
];

/**
 * Top navigation — every link visible at once.
 * A hairline underline slides to the section you're in; a progress line runs along the bottom
 * edge as you scroll. On phones the links sit on their own swipeable row.
 */
export default function Dock() {
  const root = useRef(null);
  const bar = useRef(null);
  const ink = useRef(null);
  const refs = useRef({});
  const pathname = usePathname();
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const [muted, setMute] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMute(isMuted());
    const on = (e) => setMute(e.detail);
    window.addEventListener("sound:mute", on);
    return () => window.removeEventListener("sound:mute", on);
  }, []);

  useGSAP(
    () => {
      gsap.set(".nv", { yPercent: -100, opacity: 0 });
      const off = onIntro(() => gsap.to(".nv", { yPercent: 0, opacity: 1, duration: 1.2, delay: 0.3, ease: "power3.out" }));
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (s) => {
          gsap.set(bar.current, { scaleX: s.progress });
          setScrolled(s.scroll() > 24);
        },
      });
      return off;
    },
    { scope: root }
  );

  // Section in view (home page)
  useEffect(() => {
    if (pathname !== "/") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActive(pathname.startsWith("/games") ? "arcade" : pathname.startsWith("/projects") ? "work" : "");
      return;
    }
    const ids = LINKS.filter((l) => !l.soon).map((l) => l.id);
    const els = ids.map((id) => document.getElementById(id));
    const sync = () => {
      const mid = window.innerHeight * 0.45;
      let cur = "home";
      els.forEach((el, i) => el && el.getBoundingClientRect().top <= mid && (cur = ids[i]));
      setActive((a) => (a === cur ? a : cur));
    };
    const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync });
    return () => st.kill();
  }, [pathname]);

  // Slide the underline to the active link (desktop row)
  useLayoutEffect(() => {
    const el = refs.current[active];
    if (!ink.current) return;
    if (!el || el.offsetParent === null) {
      gsap.to(ink.current, { opacity: 0, duration: 0.3 });
      return;
    }
    gsap.to(ink.current, { x: el.offsetLeft + 10, width: el.offsetWidth - 20, opacity: 1, duration: 0.7, ease: "power3.out" });
  }, [active]);

  const linkCls = (l) =>
    cn(
      "relative whitespace-nowrap px-2.5 py-2 text-[14px] transition-colors duration-500",
      active === l.id ? "text-ink" : "text-ink/55 hover:text-ink",
      l.soon && "cursor-default"
    );

  return (
    <header ref={root} className="nv fixed inset-x-0 top-0 z-[80]">
      <div className={cn("border-b transition-colors duration-500", scrolled ? "border-ink/10 bg-paper" : "border-transparent bg-paper/0")}>
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 md:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Home">
            <span className="grid size-8 place-items-center rounded-lg bg-ink text-[12px] font-semibold tracking-tight text-paper">EA</span>
            <span className="text-[15px] font-medium">
              {profile.firstName} {profile.lastName}
            </span>
          </Link>

          <nav className="relative hidden items-center lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <Link
                key={l.id}
                ref={(n) => (refs.current[l.id] = n)}
                href={l.href}
                onClick={(e) => l.soon && e.preventDefault()}
                aria-current={active === l.id ? "true" : undefined}
                className={linkCls(l)}
              >
                {l.label}
                {l.soon && <sup className="ml-0.5 font-mono text-[9px] uppercase text-mute">soon</sup>}
              </Link>
            ))}
            <span ref={ink} className="absolute bottom-0.5 left-0 h-px bg-ink opacity-0" style={{ width: 0 }} />
          </nav>

          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => setMuted(!muted)}
              className="grid size-9 place-items-center rounded-lg text-ink/60 transition-colors duration-500 hover:text-ink"
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              aria-pressed={!muted}
            >
              {muted ? <SpeakerSlash className="size-[18px]" /> : <SpeakerHigh className="size-[18px]" />}
            </button>
            <a href={profile.resume} target="_blank" rel="noreferrer" className="hidden items-center gap-1 px-2.5 py-2 text-[14px] text-ink/70 transition-colors hover:text-ink sm:inline-flex">
              Resume <ArrowUpRight className="size-3.5" />
            </a>
            <Link href="/#contact" className="rounded-lg bg-ink px-3.5 py-2 text-[14px] font-medium text-paper transition-colors duration-500 hover:bg-accent">
              Let&apos;s talk
            </Link>
          </div>
        </div>

        {/* phones / tablets: every link on a swipeable row */}
        <nav className="overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:hidden" aria-label="Sections">
          <div className="flex w-max gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.id}
                href={l.href}
                onClick={(e) => l.soon && e.preventDefault()}
                className={cn(
                  "rounded-full border px-3 py-1 text-[13px] transition-colors duration-500",
                  active === l.id ? "border-ink bg-ink text-paper" : "border-ink/10 text-ink/70"
                )}
              >
                {l.label}
                {l.soon && <span className="ml-1 font-mono text-[9px] uppercase opacity-60">soon</span>}
              </Link>
            ))}
          </div>
        </nav>
      </div>
      <span ref={bar} className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent" />
    </header>
  );
}
