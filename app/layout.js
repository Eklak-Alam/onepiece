import { Geist } from "next/font/google";
import "./globals.css";
import { description, me } from "@/lib/content";
import { site } from "@/lib/seo";
import { settingsScript } from "@/lib/settings-script";
import Dialogs from "@/components/Dialogs";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });

const title = `${me.name}, ${me.role} in ${me.city}`;

export const metadata = {
  metadataBase: new URL(site),
  title: { default: title, template: `%s · ${me.name}` },
  description,
  applicationName: me.name,
  category: "technology",
  authors: [{ name: me.name, url: site }],
  creator: me.name,
  openGraph: { type: "website", siteName: me.name, title, description, url: "/", locale: "en_IN" },
  twitter: { card: "summary_large_image", creator: "@eklak__alam" },
  // Paste the codes from Google Search Console and Bing Webmaster Tools into these two settings
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION && { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }),
  },
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};

export const viewport = { themeColor: "#fafafa" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: settingsScript }} />
      </head>
      <body>
        <Dialogs>{children}</Dialogs>
      </body>
    </html>
  );
}
