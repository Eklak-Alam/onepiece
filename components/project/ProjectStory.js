"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Lightbulb, Flag, Hammer, Trophy, BookOpen, Globe2, GitBranch } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import BrowserMock from "@/components/ui/BrowserMock";
import SplitReveal from "@/components/ui/SplitReveal";

const chapters = [
  { id: "challenge", label: "The challenge", icon: Flag },
  { id: "idea", label: "The idea", icon: Lightbulb },
  { id: "process", label: "How it was made", icon: Hammer },
  { id: "result", label: "The result", icon: Trophy },
  { id: "lesson", label: "The lesson", icon: BookOpen },
];

/** A project case study told as a five-chapter story. */
export default function ProjectStory({ project: p, index, next }) {
  const root = useRef(null);
  const [active, setActive] = useState("challenge");
  const dark = true; // project colours are ink or accent → light text

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      // Hero entrance
      gsap
        .timeline({ delay: 0.2 })
        .from(q(".ps-hero-in"), { y: 40, opacity: 0, stagger: 0.08, duration: 1.1 })
        .from(q(".ps-mock"), { y: 160, rotate: 6, opacity: 0, duration: 1.6, ease: "power3.out" }, 0.2);

      // Hero mock tilts back as you scroll away
      gsap.to(q(".ps-mock"), {
        rotateX: 18,
        scale: 0.86,
        y: -60,
        ease: "none",
        scrollTrigger: { trigger: q(".ps-hero")[0], start: "top top", end: "bottom top", scrub: true },
      });

      // Chapter tracker + progress
      chapters.forEach((c) => {
        ScrollTrigger.create({
          trigger: q(`#${c.id}`)[0],
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && setActive(c.id),
        });
      });
      gsap.to(q(".ps-progress"), {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: q(".ps-body")[0], start: "top 55%", end: "bottom 55%", scrub: true },
      });

      // Process steps draw in one by one
      gsap.from(q(".ps-step"), {
        x: -40,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        scrollTrigger: { trigger: q(".ps-steps")[0], start: "top 75%" },
      });
      gsap.from(q(".ps-step-line"), {
        scaleY: 0,
        ease: "none",
        scrollTrigger: { trigger: q(".ps-steps")[0], start: "top 70%", end: "bottom 60%", scrub: true },
      });
      gsap.from(q(".ps-feature"), {
        scale: 0.8,
        opacity: 0,
        stagger: 0.08,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".ps-features")[0], start: "top 85%" },
      });

      gsap.from(q(".ps-result"), {
        y: 60,
        rotate: (i) => (i - 1) * 4,
        opacity: 0,
        stagger: 0.1,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: { trigger: q(".ps-results")[0], start: "top 85%" },
      });

      // Next project panel grows
      gsap.from(q(".ps-next"), {
        clipPath: "inset(10% 10% 0% 10% round 48px)",
        ease: "none",
        scrollTrigger: { trigger: q(".ps-next")[0], start: "top bottom", end: "top 40%", scrub: true },
      });
    },
    { scope: root }
  );

  const jump = (id) => window.__lenis?.scrollTo(`#${id}`, { offset: -120, duration: 1.4 });

  return (
    <main ref={root} className="sheet">
      {/* ── Hero ── */}
      <section className="ps-hero relative overflow-hidden pb-24 pt-32 md:pt-40">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Link href="/#work" className="ps-hero-in inline-flex items-center gap-2 rounded-xl bg-paper px-3.5 py-2 text-sm font-medium ring-1 ring-line transition-colors hover:bg-sand">
            <ArrowLeft className="size-4" /> All projects
          </Link>
          <p className="ps-hero-in eyebrow mt-10" style={{ color: p.color }}>
            Case study {String(index + 1).padStart(2, "0")} · {p.category}
          </p>
          <h1 className="ps-hero-in mt-4 max-w-4xl text-6xl font-medium leading-[0.95] md:text-8xl">{p.title}</h1>
          <p className="ps-hero-in mt-6 max-w-2xl text-xl text-slate md:text-2xl">{p.tagline}</p>

          <dl className="ps-hero-in mt-10 grid max-w-3xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["Role", p.role],
              ["Type", p.category],
              ["Product", p.tagline],
              ["Stack", p.stack.slice(0, 3).join(", ")],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line bg-card p-4 ">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-mute">{k}</dt>
                <dd className="mt-1">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="ps-hero-in mt-8 flex flex-wrap gap-2">
            <a href={p.links.live} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Globe2 className="size-4" /> <span>Live</span>
            </a>
            <a href={p.links.source} target="_blank" rel="noreferrer" className="btn btn-ghost">
              <GitBranch className="size-4" /> <span>Source</span>
            </a>
          </div>

          <div className="mt-16 [perspective:1400px]">
            <BrowserMock project={p} variant={index} className="ps-mock mx-auto max-w-5xl origin-top" />
          </div>
        </div>
      </section>

      {/* ── Story body ── */}
      <div className="ps-body relative mx-auto grid max-w-7xl gap-12 px-6 pb-28 md:px-10 lg:grid-cols-[240px_1fr] lg:gap-20">
        {/* Chapter nav */}
        <aside className="hidden lg:block">
          <div className="sticky top-32">
            <p className="eyebrow text-slate">The story</p>
            <div className="relative mt-5 pl-5">
              <div className="absolute bottom-0 left-0 top-0 w-0.5 rounded bg-sand-2" />
              <div className="ps-progress absolute left-0 top-0 h-full w-0.5 origin-top scale-y-0 rounded" style={{ background: p.color }} />
              <ul className="space-y-1">
                {chapters.map((c, i) => (
                  <li key={c.id}>
                    <button
                      onClick={() => jump(c.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-300 ${active === c.id ? "bg-paper text-navy ring-1 ring-line" : "text-slate hover:text-navy"}`}
                    >
                      <span className="text-xs opacity-60">0{i + 1}</span> {c.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        <article className="space-y-28 md:space-y-36">
          <Chapter id="challenge" n="01" icon={Flag} title="The challenge" color={p.color}>
            <SplitReveal className="text-2xl leading-relaxed text-navy md:text-3xl md:leading-snug">{p.story.challenge}</SplitReveal>
          </Chapter>

          <Chapter id="idea" n="02" icon={Lightbulb} title="The idea" color={p.color}>
            <div className="relative overflow-hidden rounded-3xl p-8 md:p-12" style={{ background: p.color, color: dark ? "var(--paper)" : "var(--navy)" }}>
              <span className="pointer-events-none absolute -right-4 -top-10 font-display text-[12rem] leading-none opacity-15">“</span>
              <SplitReveal className="relative font-display text-3xl leading-snug md:text-4xl">{p.story.idea}</SplitReveal>
            </div>
          </Chapter>

          <Chapter id="process" n="03" icon={Hammer} title="How it was made" color={p.color}>
            <ol className="ps-steps relative space-y-6 pl-10">
              <span className="ps-step-line absolute bottom-4 left-[15px] top-4 w-0.5 origin-top rounded" style={{ background: p.color }} />
              {p.story.process.map((s, i) => (
                <li key={s.title} className="ps-step relative">
                  <span className="absolute -left-10 top-4 grid size-8 place-items-center rounded-lg text-sm font-medium text-paper" style={{ background: p.color }}>
                    {i + 1}
                  </span>
                  <div className="rounded-xl border border-line bg-card p-6 transition-transform duration-500 ">
                    <h3 className="text-2xl font-medium">{s.title}</h3>
                    <p className="mt-1.5 text-slate">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="ps-features mt-10">
              <p className="eyebrow text-slate">Key features</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {p.story.features.map((f) => (
                  <li key={f} className="ps-feature flex items-center gap-3 rounded-lg border border-line bg-card px-4 py-3.5">
                    <span className="grid size-7 place-items-center rounded-md bg-accent-soft text-accent">
                      <Check className="size-4" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <ul className="mt-6 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-md border border-line bg-paper px-2.5 py-1 text-[13px]">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </Chapter>

          <Chapter id="result" n="04" icon={Trophy} title="The result" color={p.color}>
            <div className="ps-results grid gap-4 sm:grid-cols-3">
              {p.story.highlights.map((h, i) => (
                <div key={h} className="ps-result rounded-2xl bg-ink p-7 text-white ">
                  <p className="font-mono text-xs text-accent-soft">0{i + 1}</p>
                  <p className="mt-8 text-3xl font-medium leading-tight">{h}</p>
                </div>
              ))}
            </div>
          </Chapter>

          <Chapter id="lesson" n="05" icon={BookOpen} title="The lesson" color={p.color}>
            <blockquote className="border-l-4 pl-6 font-display text-3xl leading-snug md:text-4xl" style={{ borderColor: p.color }}>
              {p.story.learning}
            </blockquote>
          </Chapter>
        </article>
      </div>

      {/* ── Next project ── */}
      <section className="px-3 pb-6 md:px-6">
        <Link
          href={`/projects/${next.slug}`}
          data-cursor="Next"
          className="ps-next group relative block overflow-hidden rounded-[2.5rem] px-6 py-20 md:px-14 md:py-28"
          style={{ background: next.color, color: "#fff" }}
        >
          <p className="eyebrow opacity-80">Next story</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-6xl font-medium leading-none md:text-8xl">{next.title}</h2>
            <span className="grid size-16 place-items-center rounded-2xl bg-paper text-navy transition-transform duration-500 ease-[var(--ease-back)] ">
              <ArrowRight className="size-6" />
            </span>
          </div>
          <p className="mt-4 max-w-xl text-lg opacity-85">{next.tagline}</p>
        </Link>
      </section>
    </main>
  );
}

function Chapter({ id, n, icon: Icon, title, color, children }) {
  return (
    <section id={id} className="scroll-mt-32">
      <div className="mb-8 flex items-center gap-4">
        <span className="grid size-12 place-items-center rounded-xl text-paper" style={{ background: color }}>
          <Icon className="size-5" />
        </span>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Chapter {n}</p>
          <h2 className="text-4xl font-medium md:text-5xl">{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}
