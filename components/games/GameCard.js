import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";

/** Flat game card: character on a stone panel, title and details below. No tilt, no shadow. */
export default function GameCard({ game, index, best, className }) {
  return (
    <Link
      href={`/games/${game.slug}`}
      data-cursor="Play"
      className={cn("gc group flex flex-col overflow-hidden rounded-2xl border border-line bg-card transition-colors duration-500 hover:border-ink", className)}
    >
      <div className="relative h-60 bg-stone">
        <span className="absolute left-4 top-4 font-mono text-xs text-mute">{String(index + 1).padStart(2, "0")}</span>
        <span className="absolute right-4 top-4 rounded-md bg-paper px-2 py-0.5 font-mono text-[11px] text-mute">{game.genre}</span>
        <div className="absolute inset-x-10 bottom-0 top-10">
          <Image src={game.image} alt="" fill sizes="(max-width: 768px) 70vw, 340px" className="mascot object-contain object-bottom" />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-3xl font-extralight leading-none tracking-[-0.02em]">{game.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-mute">{game.blurb}</p>
        <div className="mt-auto flex items-center justify-between pt-6 font-mono text-[11px] uppercase tracking-wider text-mute">
          <span>{game.difficulty}</span>
          {best !== undefined && <span>Best {best ?? "—"}</span>}
        </div>
      </div>
    </Link>
  );
}
