"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarBlank, EnvelopeSimple } from "@phosphor-icons/react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { profile } from "@/lib/content";
import { sfx } from "@/lib/games/sound";
import { cn } from "@/lib/utils";

const purposes = ["a new project", "a collaboration", "a role on my team", "consulting", "just saying hi"];
const WAVE = "M0 20 Q 60 8 120 20 T 240 20 T 360 20 T 480 20 T 600 20 T 720 20 T 840 20 T 960 20 T 1080 20 T 1200 20 T 1320 20 T 1440 20 V40 H0 Z";

/** The bottle. `level` (0..1) is how full of message it is. */
function Bottle({ level }) {
  const y = 330 - level * 210; // water surface
  return (
    <svg viewBox="0 0 200 360" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <clipPath id="bottle-body">
          <path d="M78 40 h44 v62 q46 28 46 82 v130 q0 22 -22 22 h-92 q-22 0 -22 -22 v-130 q0 -54 46 -82 z" />
        </clipPath>
      </defs>
      {/* the rolled message inside */}
      <g clipPath="url(#bottle-body)">
        <rect className="bt-water" x="0" y={y} width="200" height="360" fill="var(--accent-soft)" style={{ transition: "y 1s cubic-bezier(.28,.11,.32,1)" }} />
        <path d={`M0 ${y} q 25 -8 50 0 t 50 0 t 50 0 t 50 0`} fill="none" stroke="var(--accent)" strokeWidth="1.5" style={{ transition: "d 1s" }} />
        <g style={{ opacity: level > 0.2 ? 1 : 0, transition: "opacity .8s" }}>
          <rect x="72" y="190" width="56" height="110" rx="8" fill="#fff" stroke="var(--ink)" strokeWidth="1.5" transform="rotate(-12 100 245)" />
          <path d="M84 214 h30 M84 228 h34 M84 242 h26 M84 256 h32" stroke="var(--stone-2)" strokeWidth="3" strokeLinecap="round" transform="rotate(-12 100 245)" />
        </g>
      </g>
      {/* glass */}
      <path d="M78 40 h44 v62 q46 28 46 82 v130 q0 22 -22 22 h-92 q-22 0 -22 -22 v-130 q0 -54 46 -82 z" fill="none" stroke="var(--ink)" strokeWidth="2" />
      <path d="M52 200 q-4 50 0 100" fill="none" stroke="var(--stone-2)" strokeWidth="5" strokeLinecap="round" />
      <path d="M74 40 h52" stroke="var(--ink)" strokeWidth="2" />
      {/* cork */}
      <g className="bt-cork">
        <rect x="80" y="12" width="40" height="34" rx="6" fill="#d9b38c" stroke="var(--ink)" strokeWidth="2" />
        <path d="M88 22 h4 M100 30 h4 M108 20 h4" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/**
 * Let's Connect — a message in a bottle.
 * You write on a parchment scroll; the bottle beside it fills as each part is completed.
 * "Cork it & send" rolls the parchment up, the cork pops in, and the bottle floats off on the waves.
 */
export default function Contact() {
  const root = useRef(null);
  const scroll = useRef(null);
  const bottle = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [purpose, setPurpose] = useState(purposes[0]);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fill = (e) => setForm((f) => ({ ...f, message: e.detail }));
    window.addEventListener("prefill-contact", fill);
    return () => window.removeEventListener("prefill-contact", fill);
  }, []);

  const level = (form.name.trim() ? 0.25 : 0) + (/\S+@\S+\.\S+/.test(form.email) ? 0.25 : 0) + (form.message.trim().length > 10 ? 0.4 : form.message.trim() ? 0.2 : 0) + (form.phone.trim() ? 0.1 : 0);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q(".ct-title"), { type: "words,chars", mask: "chars", charsClass: "sc" });
      gsap.from(split.chars, { yPercent: 110, stagger: 0.03, duration: 1.5, scrollTrigger: { trigger: root.current, start: "top 70%" } });
      gsap.from(scroll.current, { y: 80, opacity: 0, duration: 1.8, scrollTrigger: { trigger: scroll.current, start: "top 90%" } });
      gsap.from(bottle.current, { y: 120, rotate: -10, opacity: 0, duration: 1.8, scrollTrigger: { trigger: scroll.current, start: "top 85%" } });
      return () => split.revert();
    },
    { scope: root }
  );

  const submit = (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const subject = encodeURIComponent(`Message in a bottle: ${purpose} — ${form.name}`);
    const body = encodeURIComponent(`Ahoy Eklak,\n\nI'd like to talk about ${purpose}.\n\n${form.message}\n\n— ${form.name}\n${form.email}${form.phone ? `\n${form.phone}` : ""}`);
    const q = gsap.utils.selector(root);
    gsap
      .timeline({
        onComplete: () => {
          window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
          setSent(true);
          setSending(false);
          gsap.set([scroll.current, bottle.current], { clearProps: "all" });
          gsap.from(bottle.current, { y: 100, opacity: 0, duration: 1.4, delay: 0.4 });
        },
      })
      // roll the parchment up
      .to(q(".ct-paper"), { scaleY: 0.02, transformOrigin: "50% 50%", duration: 0.7, ease: "power2.in" })
      .to(scroll.current, { x: "40%", scale: 0.2, opacity: 0, duration: 0.6, ease: "power2.in" })
      // cork it
      .fromTo(q(".bt-cork"), { y: -50 }, { y: 0, duration: 0.35, ease: "power3.in", onStart: () => sfx.select() })
      // set it adrift
      .add(() => sfx.whoosh())
      .to(bottle.current, { rotate: 70, y: 40, duration: 0.6, ease: "power2.inOut" })
      .to(bottle.current, { x: "120vw", y: 10, duration: 2, ease: "power1.in" });
  };

  const blank =
    "mx-1 inline-block max-w-full border-b-2 border-ink/20 bg-transparent px-1 align-baseline text-accent outline-none transition-colors duration-500 placeholder:text-ink/25 focus:border-accent";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section id="contact" ref={root} className="sheet">
      <div className="mx-auto max-w-[1400px] px-5 py-24 md:px-10 md:py-36">
        <span className="chip">Get In Touch</span>
        <h2 className="ct-title mt-6 text-[clamp(3.2rem,9vw,8.5rem)] font-medium leading-[0.95] tracking-[-0.05em]" style={{ fontFamily: "var(--font-body)" }}>Let&apos;s Connect.</h2>
        <p className="mt-4 max-w-md text-lg text-mute">Write it down, cork it, and send it out to sea. It always finds me.</p>

        <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16">
          {/* ── the parchment scroll ── */}
          {sent ? (
            <div className="flex min-h-[520px] flex-col justify-center rounded-3xl border border-ink/15 bg-card p-8 md:p-12">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent">Out at sea</p>
              <h3 className="mt-3 text-5xl font-medium tracking-[-0.03em] md:text-6xl" style={{ fontFamily: "var(--font-body)" }}>Your bottle is on its way.</h3>
              <p className="mt-4 max-w-md text-lg text-mute">Your mail app opened with the message written out — press send there and it&apos;ll wash up on my shore. I reply within a day.</p>
              <button
                onClick={() => {
                  setSent(false);
                  setForm({ name: "", email: "", phone: "", message: "" });
                }}
                className="btn btn-ghost mt-8 self-start"
              >
                Write another
              </button>
            </div>
          ) : (
            <form ref={scroll} onSubmit={submit} className="relative">
              <div className="ct-paper rounded-3xl border border-ink/10 bg-card p-6 md:p-10">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-mute">
                  <span>New message</span>
                  <span>Fill in the blanks</span>
                </div>

                {/* the letter: a sentence you complete */}
                <div className="mt-8 text-[clamp(1.35rem,2.4vw,2.1rem)] font-medium leading-[1.9] tracking-[-0.02em]" style={{ fontFamily: "var(--font-body)" }}>
                  Hi Eklak, my name is{" "}
                  <input required value={form.name} onChange={set("name")} autoComplete="name" placeholder="your name" aria-label="Your name" className={blank} size={Math.max(9, form.name.length + 1)} />
                  {" "}and I&apos;d like to talk about{" "}
                  <span className="text-accent">{purpose}</span>. You can reach me at{" "}
                  <input required type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@email.com" aria-label="Your email" className={blank} size={Math.max(13, form.email.length + 1)} />
                  {" "}or on{" "}
                  <input type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="phone (optional)" aria-label="Your phone, optional" className={blank} size={Math.max(14, form.phone.length + 1)} />.
                </div>

                <div className="mt-8 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Topic">
                  {purposes.map((p) => (
                    <button
                      type="button"
                      key={p}
                      role="radio"
                      aria-checked={purpose === p}
                      onClick={() => setPurpose(p)}
                      className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-500", purpose === p ? "border-ink bg-ink text-paper" : "border-ink/15 hover:border-ink/40")}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <label className="mt-8 block">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-mute">A few words about it</span>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={set("message")}
                    placeholder="Goals, timeline, anything that helps…"
                    className="mt-3 w-full resize-none rounded-2xl border border-ink/10 bg-paper p-4 text-lg leading-relaxed outline-none transition-colors duration-500 placeholder:text-mute/60 focus:border-ink/40"
                  />
                </label>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button type="submit" disabled={sending} className="btn btn-primary" data-cursor="Send it">
                    <span>Cork it &amp; send</span> <ArrowUpRight className="size-4" />
                  </button>
                  <a href={profile.meeting} target="_blank" rel="noreferrer" className="btn btn-ghost">
                    <CalendarBlank className="size-4" /> <span>Book a Meeting</span>
                  </a>
                  <span className="ml-auto hidden text-sm text-mute sm:inline">I reply within a day.</span>
                </div>
              </div>
            </form>
          )}

          {/* ── the bottle + direct links ── */}
          <div className="flex flex-col gap-10">
            <div className="relative">
              <div ref={bottle} className="relative mx-auto h-72 w-40 md:h-96 md:w-52">
                <Bottle level={sent ? 1 : level} />
              </div>
              <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-wider text-mute">
                {sent ? "Bottle sent" : `${Math.round(level * 100)}% written`}
              </p>
              {/* sea */}
              <div className="relative mt-4 h-8 overflow-hidden rounded-full" aria-hidden>
                <div className="flex h-full w-[200%] animate-[ctSea_14s_linear_infinite]">
                  {[0, 1].map((i) => (
                    <svg key={i} viewBox="0 0 1440 40" preserveAspectRatio="none" className="h-full w-1/2">
                      <path d={WAVE} fill="var(--accent-soft)" />
                    </svg>
                  ))}
                </div>
              </div>
            </div>

            <ul className="divide-y divide-line border-y border-line">
              {[{ label: "Email Me", href: `mailto:${profile.email}`, mail: true }, ...profile.socials].map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target={l.mail ? undefined : "_blank"}
                    rel={l.mail ? undefined : "noreferrer"}
                    className="flex items-center justify-between py-4 transition-colors duration-500 hover:text-accent"
                  >
                    <span className="flex items-center gap-3 text-xl font-medium">
                      {l.mail && <EnvelopeSimple className="size-5 text-accent" weight="duotone" />}
                      {l.label}
                    </span>
                    <ArrowUpRight className="size-4 text-mute" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="font-mono text-[11px] uppercase tracking-wider text-mute">Base of operations · {profile.location}</p>
          </div>
        </div>
      </div>
      <style>{`@keyframes ctSea{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </section>
  );
}
