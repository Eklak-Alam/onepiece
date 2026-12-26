import { Fragment } from "react";
import Link from "next/link";
import { Calendar, Mail } from "lucide-react";
import { description, education, experience, introStack, me, services, stack } from "@/lib/content";
import Avatar from "@/components/Avatar";
import Controls from "@/components/Controls";
import { DialogButton } from "@/components/Dialogs";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import { GithubMark, LinkedinMark, Logo, XMark } from "@/components/Logo";
import LogoFan from "@/components/LogoFan";
import HoverList from "@/components/HoverList";
import JsonLd from "@/components/JsonLd";
import { card, homeData } from "@/lib/seo";
import SelectedWork from "@/components/SelectedWork";

const Tip = ({ children }) => <span className="tip" aria-hidden="true">{children}</span>;

const social = [
  ["GitHub", me.github, <GithubMark key="g" />],
  ["LinkedIn", me.linkedin, <LinkedinMark key="l" />],
  ["X", me.x, <XMark key="x" />],
];

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: card({ title: `${me.name}, ${me.role} in ${me.city}`, description, path: "/", type: "profile", firstName: me.first, lastName: me.last, username: "Eklak-Alam" }),
};

export default function Home() {
  return (
    <main className="home">
      <JsonLd data={homeData()} />
      <header className="col intro">
        <div className="row between top">
          <Avatar />
          <Controls />
        </div>
        <h1 className="name">{me.name} <span>{me.role}</span></h1>

        <div className="row actions">
          <DialogButton name="work" className="pill">Work with me</DialogButton>
          {social.map(([label, href, icon]) => (
            <a key={label} className="icon-link" href={href} target="_blank" rel="me noreferrer" aria-label={label}>{icon}<Tip>{label}</Tip></a>
          ))}
          <a className="icon-link" href={`mailto:${me.email}`} aria-label="Email"><Mail size={16} /><Tip>Email</Tip></a>
          <DialogButton name="call" className="icon-link" aria-label="Book a call"><Calendar size={16} className="cal" /><Tip>Book a call</Tip></DialogButton>
        </div>

        <div className="prose">
          <p>
            Based in {me.city}, I build web apps from the first screen to the server. I mostly work with{" "}
            <LogoFan label={introStack.join(", ")}>
              {introStack.map((n) => <Fragment key={n}><Logo name={n} /><Tip>{n}</Tip></Fragment>)}
            </LogoFan>{" "}
            and I&apos;ve shipped 8 client projects.
          </p>
          <p>
            Right now I&apos;m building <span className="inline-logo"><Logo mark="Ga" color="#e8650a" /> Gaprio</span>, an AI that keeps teams in the loop, and working on GogalEdu&apos;s learning platform.{" "}
            <Link className="link" href="/work">See the work.</Link>
          </p>
          <p>Currently open to new work. <DialogButton name="work" className="link">Let&apos;s talk</DialogButton> or <Link className="link" href="/about">read about me.</Link></p>
        </div>
      </header>

      <SelectedWork />

      <div className="col">
        <section>
          <h2 className="label">Experience</h2>
          <HoverList className="jobs">
            {experience.map((j) => (
              <li key={j.name}>
                <Logo mark={j.mark} color={j.color} />
                <div>
                  <div className="leader"><h3 className="strong">{j.name}</h3><span className="muted">{j.role}</span><i /><span className="muted">{j.when}</span></div>
                  <p>{j.body}</p>
                </div>
              </li>
            ))}
          </HoverList>
        </section>

        <section>
          <h2 className="label">Services</h2>
          <HoverList className="services">
            {services.map((s) => <li key={s.title}><h3>{s.title}</h3><p className="muted">{s.body}</p></li>)}
          </HoverList>
        </section>

        <section>
          <h2 className="label">Stack</h2>
          <HoverList className="rows stack">
            {stack.map((s) => <li key={s.name} className="leader"><Logo name={s.name} /><span className="ink">{s.name}</span><i /><span className="muted">{s.use}</span></li>)}
          </HoverList>
        </section>

        <section>
          <h2 className="label">Education and awards</h2>
          <HoverList className="rows">
            {education.map((s) => <li key={s.name} className="leader"><span className="ink">{s.name}</span><i /><span className="muted">{s.use}</span></li>)}
          </HoverList>
        </section>

        <section>
          <h2 className="label">FAQ</h2>
          <Faq />
          <p className="ask">Still have a question? <a className="link" href={`mailto:${me.email}`}>Ask me directly.</a></p>
        </section>

        <Footer />
      </div>
    </main>
  );
}
