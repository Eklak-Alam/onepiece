import CloseLink from "@/components/CloseLink";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import WorkGrid from "@/components/WorkGrid";
import { workData } from "@/lib/seo";

export const metadata = {
  title: "Work",
  description: "Websites and products built by Eklak Alam, including Gaprio, Greggantic, Saran Ventures, Diffusion Solar and Shanaya Training.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <main className="work-page">
      <JsonLd data={workData()} />
      <CloseLink href="/" label="Back to home" />
      <header>
        <h1 className="name">Work</h1>
        <p className="muted">Products and websites I&apos;ve built.</p>
      </header>
      <WorkGrid />
      <div className="col"><Footer /></div>
    </main>
  );
}
