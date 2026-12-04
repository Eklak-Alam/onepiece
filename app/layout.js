import { Roboto_Slab, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/lib/content";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Preloader from "@/components/ui/Preloader";
import Cursor from "@/components/ui/Cursor";
import Dock from "@/components/ui/Dock";
import Scrollbar from "@/components/ui/Scrollbar";
import Footer from "@/components/ui/Footer";
import UISounds from "@/components/providers/UISounds";

// Light, upright slab serif for headlines (classic, never italic)
const display = Roboto_Slab({
  variable: "--font-display",
  subsets: ["latin"],
  // variable font (100–900) so weights can animate
  display: "swap",
});

// Clean grotesk for reading, mono for small labels
const body = Geist({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

export const metadata = {
  title: {
    default: `${profile.firstName} ${profile.lastName} — ${profile.role}`,
    template: `%s · ${profile.firstName} ${profile.lastName}`,
  },
  description: profile.intro,
};

export const viewport = {
  themeColor: "#f8f7f3",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SmoothScroll>
          <Preloader />
          <Cursor />
          <UISounds />
          <Dock />
          <Scrollbar />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
