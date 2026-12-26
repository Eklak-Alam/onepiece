import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { me, projects } from "@/lib/content";
import Avatar from "@/components/Avatar";
import CloseLink from "@/components/CloseLink";
import Cover from "@/components/Cover";
import { DialogButton } from "@/components/Dialogs";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { card, projectData } from "@/lib/seo";
import WorkCard from "@/components/WorkCard";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return { title: "Page not found" };
  const description = `${p.line} Built by ${me.name}, ${me.role} in ${me.city}.`;
  const path = `/work/${slug}`;
  return {
    title: p.title,
    description,
    alternates: { canonical: path },
    openGraph: card({
      title: `${p.title} by ${me.name}`,
      description,
      path,
      image: p.clip && { url: `/shots/${slug}.webp`, width: 1200, height: 800, alt: `${p.title} website, built by ${me.name}` },
    }),
  };
}

export default function ProjectPage({ params }) {
  return (
    <Suspense fallback={<div style={{ minHeight: "100svh" }} />}>
      <Story params={params} />
    </Suspense>
  );
}

async function Story({ params }) {
  const { slug } = await params;
  const at = projects.findIndex((p) => p.slug === slug);
  if (at === -1) notFound();
  const p = projects[at];
  const more = [1, 2].map((n) => projects[(at + n) % projects.length]);

  return (
    <main className="story" key={slug}>
      <JsonLd data={projectData(p)} />
      <CloseLink href="/work" label="Back to all work" />
      <div className="story-cover">
        <div className="tile"><Cover project={p} auto priority sizes="(max-width: 1096px) 90vw, 870px" /></div>
        {!p.clip && <p className="small-text">Drawing of the interface, with sample data.</p>}
      </div>
      <div className="col">
        <h1 className="name big">{p.title} <span>{p.line}</span></h1>
        <div className="parts">
          {p.story.map((s) => <section key={s.title}><h2 className="strong">{s.title}</h2><p>{s.body}</p></section>)}
        </div>
        <p className="byline">Built by <Link className="link" href="/about">{me.name}</Link></p>
        <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        {(p.live || p.github) && (
          <div className="row links">
            {p.live && <a className="pill" href={p.live} target="_blank" rel="noreferrer">Visit the site</a>}
            {p.github && <a className="pill quiet" href={p.github} target="_blank" rel="noreferrer">See the code</a>}
          </div>
        )}
        <aside className="cta">
          <Avatar size={44} dot />
          <div><p className="strong">Have something to build?</p><p className="small-text">{me.first} is open to new work.</p></div>
          <DialogButton name="work" className="pill">Work with me</DialogButton>
        </aside>
        <div className="row between more"><h2 className="label">More work</h2><Link className="label more-link" href="/work">All work <ChevronRight size={13} aria-hidden="true" /></Link></div>
        <div className="stackup">{more.map((m) => <WorkCard key={m.slug} project={m} />)}</div>
        <Footer />
      </div>
    </main>
  );
}
