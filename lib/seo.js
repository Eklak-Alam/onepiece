import { about, description, education, faq, me, projects, stack, updated } from "./content";

// Set NEXT_PUBLIC_SITE_URL to your own domain. On Vercel the project address is used until you do.
export const site = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/$/, "");

// What a shared link looks like. Pages pass their own title, text, address and picture.
export const card = ({ title, description, path, image, ...rest }) => ({
  type: "website",
  siteName: me.name,
  locale: "en_IN",
  title,
  description,
  url: path,
  images: [image || { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: `${me.name}, ${me.role} in ${me.city}` }],
  ...rest,
});

const id = (x) => `${site}/#${x}`;

const person = {
  "@type": "Person",
  "@id": id("me"),
  name: me.name,
  givenName: me.first,
  familyName: me.last,
  alternateName: me.aka,
  jobTitle: me.role,
  description,
  url: site,
  image: { "@type": "ImageObject", "@id": id("photo"), url: `${site}${me.photo}`, contentUrl: `${site}${me.photo}`, caption: me.name },
  email: `mailto:${me.email}`,
  address: { "@type": "PostalAddress", addressLocality: me.city, addressRegion: "Bihar", addressCountry: "IN" },
  sameAs: [me.github, me.linkedin, me.x],
  worksFor: { "@type": "Organization", name: "Gaprio", url: "https://www.gaprio.si/" },
  knowsAbout: stack.map((s) => s.name),
  affiliation: { "@type": "CollegeOrUniversity", name: "Maulana Mazharul Haque Arabic and Persian University" },
  hasOccupation: { "@type": "Occupation", name: me.role, occupationLocation: { "@type": "City", name: me.city }, skills: stack.map((s) => s.name).join(", ") },
  award: education.slice(1).map((e) => `${e.name}, ${e.use}`),
};

const work = (p) => ({
  "@type": p.type === "Website" ? "WebSite" : "WebApplication",
  "@id": `${site}/work/${p.slug}#project`,
  name: p.title,
  description: p.line,
  url: p.live || `${site}/work/${p.slug}`,
  creator: { "@id": id("me") },
  keywords: p.tags.join(", "),
  ...(p.clip && { image: `${site}/shots/${p.slug}.webp` }),
});

const graph = (...items) => ({ "@context": "https://schema.org", "@graph": items });

export const homeData = () =>
  graph(
    person,
    { "@type": "WebSite", "@id": id("site"), url: site, name: me.name, alternateName: me.aka[0], description, inLanguage: "en", publisher: { "@id": id("me") } },
    { "@type": "ProfilePage", "@id": id("page"), url: site, name: `${me.name}, ${me.role}`, dateModified: updated, mainEntity: { "@id": id("me") }, isPartOf: { "@id": id("site") } },
    { "@type": "FAQPage", "@id": id("faq"), mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
  );

const crumbs = (...list) => ({
  "@type": "BreadcrumbList",
  itemListElement: list.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: site + path })),
});

export const aboutData = () =>
  graph(
    person,
    { "@type": "AboutPage", "@id": `${site}/about`, url: `${site}/about`, name: `About ${me.name}`, text: about.map((a) => a.body).join(" "), dateModified: updated, mainEntity: { "@id": id("me") } },
    crumbs([me.name, ""], ["About", "/about"])
  );

export const workData = () =>
  graph(
    { "@type": "CollectionPage", url: `${site}/work`, name: `Work by ${me.name}`, mainEntity: { "@type": "ItemList", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${site}/work/${p.slug}`, name: p.title })) } },
    crumbs([me.name, ""], ["Work", "/work"])
  );

export const projectData = (p) => graph(person, work(p), crumbs([me.name, ""], ["Work", "/work"], [p.title, `/work/${p.slug}`]));
