import { Suspense } from "react";
import { notFound } from "next/navigation";
import { projects } from "@/lib/content";
import ProjectStory from "@/components/project/ProjectStory";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary } : {};
}

// params are read inside a Suspense boundary so navigation stays instant
export default function ProjectPage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-paper" />}>
      <Story params={params} />
    </Suspense>
  );
}

async function Story({ params }) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const next = projects[(index + 1) % projects.length];
  // key → fresh animations when moving between case studies
  return <ProjectStory key={slug} project={projects[index]} index={index} next={next} />;
}
