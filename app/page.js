import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import Services from "@/components/home/Services";
import Skills from "@/components/home/Skills";
import Work from "@/components/home/Work";
import GamesTeaser from "@/components/home/GamesTeaser";
import Journey from "@/components/home/Journey";
import Contact from "@/components/home/Contact";

// Light and dark sections alternate so the page has rhythm
export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <Services />
      <Skills />
      <Work />
      <GamesTeaser />
      <Journey />
      <Contact />
    </main>
  );
}
