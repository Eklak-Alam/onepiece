import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { games } from "@/lib/content";
import GamePlayer from "@/components/games/GamePlayer";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const g = games.find((x) => x.slug === slug);
  return g ? { title: `${g.title} — Play`, description: g.blurb } : {};
}

// params are read inside a Suspense boundary so navigation stays instant
export default function GamePage({ params }) {
  return (
    <Suspense fallback={<main className="sheet min-h-svh" />}>
      <Game params={params} />
    </Suspense>
  );
}

async function Game({ params }) {
  const { slug } = await params;
  const game = games.find((g) => g.slug === slug);
  if (!game) notFound();
  const others = games.filter((g) => g.slug !== slug).slice(0, 5);

  return (
    <main className="sheet min-h-svh px-5 pb-32 pt-10 md:px-10 md:pt-14">
      <GamePlayer key={slug} game={game} />

      <section className="mx-auto mt-24 max-w-[1400px] border-t border-line pt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-4xl font-medium tracking-[-0.03em]">More games</h2>
          <Link href="/games" className="text-sm text-mute transition-colors duration-500 hover:text-ink">
            All games →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {others.map((g) => (
            <Link key={g.slug} href={`/games/${g.slug}`} data-cursor="Play" className="relative flex aspect-[4/5] flex-col justify-end rounded-2xl border border-line bg-stone p-4 transition-colors duration-500 hover:border-ink">
              <div className="absolute inset-x-5 bottom-16 top-5">
                <Image src={g.image} alt="" fill sizes="180px" className="mascot object-contain object-bottom" />
              </div>
              <p className="relative font-mono text-[10px] uppercase tracking-wider text-mute">{g.genre}</p>
              <p className="relative text-xl font-medium leading-tight">{g.title}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
