import { site } from "@/lib/seo";

// Open to everyone, including AI assistants such as ChatGPT, Claude and Perplexity.
export default function robots() {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${site}/sitemap.xml` };
}
