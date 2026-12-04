import {
  siReact, siNextdotjs, siTypescript, siTailwindcss, siGreensock, siNodedotjs, siOpenjdk, siSpringboot,
  siFastapi, siPython, siPostgresql, siMongodb, siRedis, siLangchain, siHuggingface, siDocker,
  siKubernetes, siGithubactions, siNginx,
} from "simple-icons";
import { Brain, Cloud, Database, OpenAiLogo } from "@phosphor-icons/react/ssr";

// Brand marks from simple-icons (CC0), drawn monochrome so the palette stays calm.
const BRAND = {
  React: siReact, "Next.js": siNextdotjs, TypeScript: siTypescript, "Tailwind CSS": siTailwindcss, Tailwind: siTailwindcss,
  GSAP: siGreensock, "Node.js": siNodedotjs, Java: siOpenjdk, "Spring Boot": siSpringboot, FastAPI: siFastapi,
  Python: siPython, PostgreSQL: siPostgresql, MongoDB: siMongodb, Redis: siRedis, LangChain: siLangchain,
  Embeddings: siHuggingface, Docker: siDocker, Kubernetes: siKubernetes, K8S: siKubernetes, "CI/CD": siGithubactions, Nginx: siNginx,
};
// No brand mark available → a meaningful Phosphor icon instead
const FALLBACK = { AWS: Cloud, "OpenAI APIs": OpenAiLogo, "RAG pipelines": Brain, "Vector DBs": Database };

/** A tool's logo (or a fitting icon), sized by className, coloured by currentColor. */
export default function TechIcon({ name, className }) {
  const b = BRAND[name];
  if (b)
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" role="img" aria-label={name}>
        <path d={b.path} />
      </svg>
    );
  const Icon = FALLBACK[name] || Database;
  return <Icon className={className} weight="regular" aria-label={name} />;
}
