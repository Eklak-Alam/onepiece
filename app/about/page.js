import Link from "next/link";
import { about, me } from "@/lib/content";
import { aboutData, card } from "@/lib/seo";
import Avatar from "@/components/Avatar";
import CloseLink from "@/components/CloseLink";
import { DialogButton } from "@/components/Dialogs";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";

const title = `About ${me.name}`;
const description = `Who is ${me.name}? A full-stack developer in Patna, India, and CTO of Gaprio. Read about the work, studies and awards, and how to get in touch.`;

export const metadata = {
  title: { absolute: `${title}, ${me.role} and CTO of Gaprio` },
  description,
  alternates: { canonical: "/about" },
  openGraph: card({ title, description, path: "/about", type: "profile", firstName: me.first, lastName: me.last, username: "Eklak-Alam" }),
};

export default function About() {
  return (
    <main className="story about">
      <JsonLd data={aboutData()} />
      <CloseLink href="/" label="Back to home" />
      <div className="col">
        <Avatar />
        <h1 className="name big">{title} <span>{me.role} in {me.city}, India</span></h1>
        <div className="parts">
          {about.map((a) => <section key={a.title}><h2 className="strong">{a.title}</h2><p>{a.body}</p></section>)}
        </div>
        <div className="row links">
          <DialogButton name="work" className="pill">Work with me</DialogButton>
          <Link className="pill quiet" href="/work">See the work</Link>
        </div>
        <Footer />
      </div>
    </main>
  );
}
