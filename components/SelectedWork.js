"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { projects as everything } from "@/lib/content";
import { play } from "@/lib/sound";
import Cover from "./Cover";

const projects = everything.filter((p) => p.clip);

/** Cards you can swipe or step through. Click one and it opens over the whole screen. */
export default function SelectedWork() {
  const track = useRef(null);
  const [edge, setEdge] = useState("start");
  const [view, setView] = useState(null);

  const go = (d) => {
    const el = track.current;
    const [a, b] = el.children;
    const step = b.offsetLeft - a.offsetLeft;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: (Math.round(el.scrollLeft / step) + d) * step, behavior: calm ? "auto" : "smooth" });
  };
  const onScroll = ({ currentTarget: el }) =>
    setEdge(el.scrollLeft < 8 ? "start" : el.scrollLeft > el.scrollWidth - el.clientWidth - 8 ? "end" : "");

  return (
    <MotionConfig reducedMotion="user">
      <section className="work" aria-labelledby="work-title">
        <div className="col row between work-head">
          <h2 id="work-title" className="label">Selected work</h2>
          <div className="row arrows">
            <button type="button" className="round small" disabled={edge === "start"} onClick={() => go(-1)} aria-label="Previous project"><ChevronLeft size={15} /></button>
            <button type="button" className="round small" disabled={edge === "end"} onClick={() => go(1)} aria-label="Next project"><ChevronRight size={15} /></button>
          </div>
        </div>
        <div className="track" ref={track} onScroll={onScroll}>
          {projects.map((p, i) => (
            <button key={p.slug} type="button" className="card" aria-label={`Open ${p.title}`} onClick={() => { play("open"); setView(i); }}>
              <div className="tile"><Cover project={p} priority={i === 0} /></div>
            </button>
          ))}
          <Link href="/work" className="card all">
            <span className="strong">All work</span>
            <span>Products and websites, all in one place.</span>
            <span className="round"><ArrowUpRight size={16} /></span>
          </Link>
        </div>
      </section>
      <AnimatePresence>
        {view != null && <Viewer key="viewer" at={view} setAt={setView} />}
      </AnimatePresence>
    </MotionConfig>
  );
}

// One project leaves the way it was pushed, the next one settles in from the other side
const slide = {
  enter: ({ dir }) => ({ opacity: 0, x: dir * 36, scale: dir ? 1.05 : 0.98 }),
  rest: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", duration: 0.55, bounce: 0.1, opacity: { duration: 0.25 } } },
  leave: ({ dir, from }) => ({ opacity: 0, x: from - dir * 40, transition: { duration: 0.18, ease: "easeOut" } }),
};

function Viewer({ at, setAt }) {
  const ref = useRef(null);
  const dragged = useRef(false);
  const [way, setWay] = useState({ dir: 0, from: 0 });
  const project = projects[at];

  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
  }, []);

  const close = () => {
    play("close");
    setAt(null);
  };
  const show = (to, dir, from = 0) => {
    play("step");
    setWay({ dir, from });
    setAt((to + projects.length) % projects.length);
  };

  return (
    <motion.dialog
      ref={ref}
      className="viewer"
      aria-label={`${project.title}, full screen`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.22 }}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") show(at + 1, 1);
        if (e.key === "ArrowLeft") show(at - 1, -1);
      }}
    >
      <button type="button" className="round close" onClick={close} aria-label="Close"><X size={18} /></button>
      {/* Click the right half for the next project, the left half for the one before, or drag */}
      <div
        className="viewer-stage"
        onPointerDown={() => (dragged.current = false)}
        onClick={(e) => {
          if (dragged.current) return;
          const dir = e.clientX < window.innerWidth / 2 ? -1 : 1;
          show(at + dir, dir);
        }}
      >
        <AnimatePresence mode="wait" custom={way}>
          <motion.div
            key={project.slug}
            className="tile"
            custom={way}
            variants={slide}
            initial="enter"
            animate="rest"
            exit="leave"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            dragMomentum={false}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={(e, { offset, velocity }) => {
              if (Math.abs(offset.x) < 60 && Math.abs(velocity.x) < 400) return;
              const dir = offset.x < 0 ? 1 : -1;
              show(at + dir, dir, offset.x);
            }}
          >
            <Cover project={project} auto sizes="(max-width: 960px) 100vw, 800px" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="viewer-foot">
        <Link className="viewer-title" href={`/work/${project.slug}`} aria-label={`Read about ${project.title}`}>{project.title} <ArrowUpRight size={14} aria-hidden="true" /></Link>
        <div className="dots">
          {projects.map((p, i) => (
            <button key={p.slug} type="button" aria-label={p.title} aria-current={i === at} onClick={() => i !== at && show(i, i > at ? 1 : -1)}><i /></button>
          ))}
        </div>
      </div>
    </motion.dialog>
  );
}
