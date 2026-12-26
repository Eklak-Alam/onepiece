"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { play } from "@/lib/sound";

/** Round X in the corner of inner pages. Escape does the same. */
export default function CloseLink({ href, label }) {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      play("close");
      router.push(href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [href, router]);
  return <Link href={href} className="round close" aria-label={label}><X size={18} /></Link>;
}
