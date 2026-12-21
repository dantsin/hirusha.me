import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";

import { Analytics } from "@vercel/analytics/next";
import { person } from "@/lib/person";
import Loader from "@/components/Loader";
import Cursor from "@/components/Cursor";
import HUD from "@/components/HUD";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
});

export const metadata: Metadata = {
  title: "Hirusha Danthasinghe",
  description: "Backend & DevOps developer. Linux, systems, infrastructure.",
  metadataBase: new URL("https://itshirusha.me"),
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
};

// Runs before paint: skip the intro loader for repeat visits in a session
// and for people who prefer reduced motion.
const bootScript = `try{var d=document.documentElement;if(sessionStorage.getItem('hd-seen')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.skip='';d.dataset.ready=''}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    url: person.url,
    sameAs: person.sameAs,
  };

  return (
    <html
      lang="en"
      className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`#loader{display:none}.rise{transform:none}.fade-in,.inview{opacity:1;transform:none}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
      </head>
      <body>
        <Loader />
        <Cursor />
        <HUD />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
