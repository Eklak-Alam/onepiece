import Link from "next/link";
import Cover from "./Cover";

export default function WorkCard({ project }) {
  return (
    <Link href={`/work/${project.slug}`} className="work-card">
      <div className="tile"><Cover project={project} /></div>
      <span className="row between">
        <span className="strong">{project.title}</span>
        <span className="muted">{[project.type, project.year].filter(Boolean).join(" · ")}</span>
      </span>
    </Link>
  );
}
