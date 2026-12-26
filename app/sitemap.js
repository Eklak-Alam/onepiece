import { projects } from "@/lib/content";
import { site } from "@/lib/seo";

export default function sitemap() {
  return [
    { url: site, priority: 1 },
    { url: `${site}/work`, priority: 0.8 },
    ...projects.map((p) => ({ url: `${site}/work/${p.slug}`, priority: 0.7, ...(p.clip && { images: [`${site}/shots/${p.slug}.webp`] }) })),
  ];
}
