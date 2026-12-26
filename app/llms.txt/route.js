import { about, description, education, experience, faq, me, projects, services, stack } from "@/lib/content";
import { site } from "@/lib/seo";

// A plain text version of the site for AI assistants. It follows lib/content.js, so it is never out of date.
export function GET() {
  const text = `# ${me.name}

> ${description}

- Also written as: ${me.aka.join(", ")}
- Role: ${me.role}
- Based in: ${me.city}, India
- Email: ${me.email}
- GitHub: ${me.github}
- LinkedIn: ${me.linkedin}
- X: ${me.x}

## About

${about.map((a) => a.body).join("\n\n")}

More: ${site}/about

## Projects

${projects.map((p) => `- [${p.title}](${site}/work/${p.slug}): ${p.line}${p.live ? ` Live at ${p.live}` : ""}`).join("\n")}

## Experience

${experience.map((e) => `- ${e.name}, ${e.role} (${e.when}): ${e.body}`).join("\n")}

## Services

${services.map((s) => `- ${s.title}: ${s.body}`).join("\n")}

## Stack

${stack.map((s) => s.name).join(", ")}

## Education and awards

${education.map((e) => `- ${e.name}, ${e.use}`).join("\n")}

## FAQ

${faq.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
