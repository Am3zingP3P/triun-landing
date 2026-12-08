import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import Intro from "@/components/Intro";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "TRIUN MEDIA — Something new is coming",
  description:
    "TRIUN MEDIA is preparing its next chapter. Follow @triun.media on Instagram to see it first.",
  openGraph: {
    title: "TRIUN MEDIA — Something new is coming",
    description: "TRIUN MEDIA is preparing its next chapter.",
    images: ["/brand/triun-mark.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

/*
 * Runs before first paint. The intro plays once per tab session, never with
 * reduced motion, and never without JavaScript (no data-intro → CSS hides it).
 */
const introGate = `try{var d=document.documentElement,s=sessionStorage;if(s.getItem('triun-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='skip'}else{d.dataset.intro='play';s.setItem('triun-intro','1')}}catch(e){document.documentElement.dataset.intro='skip'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introGate }} />
      </head>
      <body>
        <Intro />
        {children}
      </body>
    </html>
  );
}
