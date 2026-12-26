import * as si from "simple-icons";

// Drawn here because the icon set has no AWS or Codex logo
const aws = { path: "M4 6.2h1.9l2.3 7.6H6.4L6 12.300H4L3.600 13.800H1.800zM4.950 8.200 4.350 10.800h1.200zM9 6.200h1.700l.9 5 1.100-5h1.500l1.100 5 .9-5h1.700l-1.700 7.600h-1.700l-1.050-4.600-1.050 4.600h-1.700zM22.100 7.900c-.6-.3-1.100-.4-1.600-.4-.6 0-.9.200-.9.500 0 1.100 3 .7 3 3.200 0 1.600-1.200 2.700-3 2.700-.9 0-1.700-.2-2.200-.5v-1.700c.7.400 1.400.6 2 .6s1-.3 1-.7c0-1.200-3-.8-3-3.300 0-1.500 1.200-2.400 2.900-2.400.7 0 1.300.1 1.800.3zM2 16.200c6 3.500 13.500 3.600 19 .8.500-.3.900.3.500.7-5 4-14.300 4-19.800-.7-.4-.4-.1-1 .3-.8z" };
const codex = { path: "M4.300 5.300 11 12l-6.700 6.700-1.900-1.900L7.200 12 2.400 7.200zM12 16h9.600v2.700H12z" };

const LOGOS = {
  "Next.js": [si.siNextdotjs, "#000"],
  React: [si.siReact, "#1b6f8c"],
  TypeScript: [si.siTypescript, "#3178c6"],
  JavaScript: [si.siJavascript, "#f0db4f", "#1b1b1a"],
  Java: [si.siOpenjdk, "#c4531c"],
  Python: [si.siPython, "#3776ab"],
  "Tailwind CSS": [si.siTailwindcss, "#0b94b8"],
  "Framer Motion": [si.siFramer, "#0055ff"],
  GSAP: [si.siGsap, "#0e100f", "#0ae448"],
  "Node.js": [si.siNodedotjs, "#3c873a"],
  Express: [si.siExpress, "#141414"],
  "Spring Boot": [si.siSpringboot, "#5da531"],
  FastAPI: [si.siFastapi, "#05998b"],
  Kafka: [si.siApachekafka, "#231f20"],
  MySQL: [si.siMysql, "#3f6e93"],
  Redis: [si.siRedis, "#e0342a"],
  Prisma: [si.siPrisma, "#2d3748"],
  AWS: [aws, "#232f3e", "#ff9900"],
  Cloudflare: [si.siCloudflare, "#f38020"],
  Vercel: [si.siVercel, "#000"],
  Docker: [si.siDocker, "#1d7fd6"],
  Kubernetes: [si.siKubernetes, "#326ce5"],
  Jenkins: [si.siJenkins, "#d24939"],
  "GitHub Actions": [si.siGithubactions, "#2088ff"],
  Linux: [si.siLinux, "#fcc624", "#1b1b1a"],
  Postman: [si.siPostman, "#ff6c37"],
  Claude: [si.siClaude, "#d97757"],
  Codex: [codex, "#0d0d0d"],
};

/** Rounded tile with a brand logo, or with letters when there is no logo. */
export function Logo({ name, mark, color }) {
  const [icon, bg, ink = "#fff"] = LOGOS[name] || [];
  return (
    <span className="logo" style={{ background: color || bg }} aria-hidden="true">
      {icon ? <svg viewBox="0 0 24 24" fill={ink}><path d={icon.path} /></svg> : mark}
    </span>
  );
}

const Mark = ({ icon, size = 15 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={icon.path} /></svg>
);
export const GithubMark = () => <Mark icon={si.siGithub} />;
export const XMark = () => <Mark icon={si.siX} size={14} />;

export function LinkedinMark() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" /><path d="M7.500 11v6M7.500 7.200v.01M11.500 17v-6m0 3a2.600 2.600 0 0 1 5.200 0v3" />
    </svg>
  );
}
