"use client";

import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { projects } from "@/lib/content";
import { play } from "@/lib/sound";
import WorkCard from "./WorkCard";

const types = ["All", ...new Set(projects.map((p) => p.type))];
const of = (t) => (t === "All" ? projects : projects.filter((p) => p.type === t));

export default function WorkGrid() {
  const [type, setType] = useState("All");
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.5, bounce: 0.1 }}>
      <div className="filters" role="group" aria-label="Show">
        {types.map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => { setType(t); play("tap"); }}>
            {t} <span>{of(t).length}</span>
          </button>
        ))}
      </div>
      <div className="grid">
        <AnimatePresence mode="popLayout" initial={false}>
          {of(type).map((p) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
              <WorkCard project={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
