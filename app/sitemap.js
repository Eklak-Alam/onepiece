import { me, projects, updated } from "@/lib/content";
import { site } from "@/lib/seo";

const page = (path, priority, images) => ({ url: site + path, lastModified: updated, priority, ...(images && { images: images.map((i) => site + i) }) });

export default function sitemap() {
  return [
    page("", 1, [me.photo]),
    page("/about", 0.9, [me.photo]),
    page("/work", 0.8),
    ...projects.map((p) => page(`/work/${p.slug}`, 0.7, p.clip && [`/shots/${p.slug}.webp`])),
  ];
}
