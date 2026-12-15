import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: "TRIUN MEDIA — The agency behind your favorite small business",
  description:
    "TRIUN MEDIA is preparing its next chapter. Follow @triun.media on Instagram to see it first.",
  openGraph: {
    title: "TRIUN MEDIA — The agency behind your favorite small business",
    description: "TRIUN MEDIA is preparing its next chapter.",
    images: ["/brand/triun-mark.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{`.hero [data-anim]{animation:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
