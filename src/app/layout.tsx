import type { Metadata, Viewport } from "next";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Navbar from "@/components/ui/Navbar";
import CustomCursor from "@/components/ui/CustomCursor";
import SakuraField from "@/components/ui/SakuraField";
import ScrollScribes from "@/components/ui/ScrollScribes";
import SignatureIntro from "@/components/intro/SignatureIntro";
import MotionProvider from "@/components/ui/MotionProvider";
import { profile } from "@/data/content";

const siteUrl = "https://mrharshprasad-portfolio.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Harsh Prasad — Creative Developer & CS Undergraduate",
  description:
    "Portfolio of Harsh Prasad — computer science undergraduate, creative developer and 1st Dan Taekwondo black belt from Ghaziabad, India. Building interfaces where logic meets art.",
  keywords: [
    "Harsh Prasad",
    "Mr Harsh Prasad",
    "portfolio",
    "creative developer",
    "full stack developer",
    "computer science",
    "Next.js",
    "React",
    "Taekwondo",
    "Ghaziabad",
  ],
  authors: [{ name: profile.name }],
  creator: profile.name,
  alternates: { canonical: siteUrl },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    title: "Harsh Prasad — Creative Developer & CS Undergraduate",
    description:
      "Ink, blossom and code. The interactive portfolio of Harsh Prasad — CS undergraduate, creative developer and 1st Dan black belt.",
    siteName: "Harsh Prasad — Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Harsh Prasad — Creative Developer & CS Undergraduate",
    description:
      "Ink, blossom and code. The interactive portfolio of Harsh Prasad.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preconnect"
          href="https://fonts.googleapis.com"
          crossOrigin=""
        />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital,wght@0,400;1,400&family=Manrope:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body>
        <noscript>
          <style>{`
            .hero-letter-anim { transform: none !important; opacity: 1 !important; }
            .intro { display: none !important; }
          `}</style>
        </noscript>
        <SmoothScroll>
          <MotionProvider>
            <Navbar />
            <main>{children}</main>
            <ScrollScribes />
            <SakuraField />
            <div className="grain" aria-hidden="true" />
            <CustomCursor />
            <SignatureIntro />
          {/* Hide the intro before first paint on repeat visits without mutating React-managed nodes. */}
            <script
              dangerouslySetInnerHTML={{
                __html:
                  "try{if(sessionStorage.getItem('hp-intro-v2')==='1'){window.__introSkipped=true;var s=document.createElement('style');s.textContent='.intro{display:none!important}';document.head.appendChild(s)}}catch(e){}",
              }}
            />
          </MotionProvider>
        </SmoothScroll>
      </body>
    </html>
  );
}
