"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Copy, X } from "lucide-react";
import { me } from "@/lib/content";
import { play } from "@/lib/sound";

const Ctx = createContext(() => {});
/** const open = useDialog(); open("work") or open("call") */
export const useDialog = () => useContext(Ctx);

export function DialogButton({ name, className, children, ...rest }) {
  const open = useDialog();
  return (
    <button type="button" className={className} onClick={() => open(name)} {...rest}>
      {children}
    </button>
  );
}

const mail = (subject, lines) => {
  window.location.href = `mailto:${me.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.filter((l) => l != null).join("\n"))}`;
};

export default function Dialogs({ children }) {
  const work = useRef(null);
  const call = useRef(null);
  const open = useMemo(
    () => (name) => {
      const el = name === "call" ? call.current : work.current;
      if (!el || el.open) return;
      play("open");
      el.showModal();
    },
    []
  );
  return (
    <Ctx value={open}>
      {children}
      <Dialog ref={work} title="Work with me"><WorkForm /></Dialog>
      <Dialog ref={call} title="Book a call"><CallForm /></Dialog>
    </Ctx>
  );
}

function Dialog({ ref, title, children }) {
  const [round, setRound] = useState(0);
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-label={title}
      onClick={(e) => e.target === e.currentTarget && close()}
      onClose={() => {
        play("close");
        // give the closing animation time, then hand out a fresh form
        setTimeout(() => setRound((r) => r + 1), 300);
      }}
    >
      <div className="dialog-body">
        <div className="row between">
          <h2 className="name">{title}</h2>
          <button type="button" className="round small" onClick={close} aria-label="Close"><X size={15} /></button>
        </div>
        <div key={round}>{children}</div>
      </div>
    </dialog>
  );
}

function Sent({ what }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="sent" role="status">
      <p className="strong">Your mail app should be open now.</p>
      <p>{what} is written out for you. Press send there and it reaches me.</p>
      <p>Nothing opened? Copy my address and write from anywhere.</p>
      <button
        type="button"
        className="pill quiet"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(me.email);
            setCopied(true);
            play("done");
          } catch {}
        }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : me.email}
      </button>
    </div>
  );
}

function Select({ label, name, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="select">
        <select name={name} required defaultValue="">
          <option value="" disabled>Select…</option>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown size={15} aria-hidden="true" />
      </span>
    </label>
  );
}

function WorkForm() {
  const [sent, setSent] = useState(false);
  if (sent) return <Sent what="Your message" />;
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        mail(`${f.type} from ${f.name}`, [`Hi ${me.first},`, "", f.about, "", `Project: ${f.type}`, `When: ${f.when}`, "", f.name, f.email]);
        play("done");
        setSent(true);
      }}
    >
      <label className="field"><span>Full name</span><input name="name" required autoComplete="name" placeholder="Riya Sharma" /></label>
      <label className="field"><span>Email</span><input name="email" type="email" required autoComplete="email" placeholder="riya@company.com" /></label>
      <div className="two">
        <Select label="Project type" name="type" options={["New web app", "Existing product", "API or backend", "AI feature", "A job", "Something else"]} />
        <Select label="Timeline" name="when" options={["As soon as possible", "Next month", "In a few months", "Not sure yet"]} />
      </div>
      <label className="field"><span>About the project</span><textarea name="about" required rows={5} placeholder="What are you building, and when should it go live?" /></label>
      <div className="row between">
        <p className="small-text">Prefer email? <a className="link" href={`mailto:${me.email}`}>Write to me</a></p>
        <button className="pill">Send request</button>
      </div>
    </form>
  );
}

const TIMES = ["10:00", "12:00", "15:00", "17:00", "19:00", "21:00"];

function CallForm() {
  const [days, setDays] = useState([]);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState(null);
  const [sent, setSent] = useState(false);

  // The next six weekdays. Worked out in the browser, since the page itself is built ahead of time.
  useEffect(() => {
    const list = [];
    const d = new Date();
    while (list.length < 6) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() % 6) list.push(new Date(d));
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDays(list);
  }, []);

  if (sent) return <Sent what="Your call request" />;
  const long = day != null && days[day]?.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget));
        mail(`Call on ${long}, ${time} IST`, [`Hi ${me.first},`, "", `Can we talk on ${long} at ${time} India time?`, "", f.about, "", f.name]);
        play("done");
        setSent(true);
      }}
    >
      <p>Thirty minutes, on whatever you like to use. Pick a time and I&apos;ll confirm it by email.</p>
      <fieldset className="field">
        <legend>Day</legend>
        <div className="options three">
          {days.map((d, i) => (
            <button type="button" key={i} aria-pressed={day === i} onClick={() => { setDay(i); play("tap"); }}>
              {d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Time in India</legend>
        <div className="options three">
          {TIMES.map((t) => (
            <button type="button" key={t} aria-pressed={time === t} onClick={() => { setTime(t); play("tap"); }}>{t}</button>
          ))}
        </div>
      </fieldset>
      <label className="field"><span>Your name</span><input name="name" required autoComplete="name" placeholder="Riya Sharma" /></label>
      <label className="field"><span>What should we talk about?</span><input name="about" required placeholder="A booking app for my clinic" /></label>
      <div className="row end"><button className="pill" disabled={day == null || !time}>Ask for this time</button></div>
    </form>
  );
}
