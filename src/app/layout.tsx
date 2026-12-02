import SmoothScroll from "@/components/layout/SmoothScroll";
import type { Metadata } from "next";
import { siteConfig } from "@/data/siteConfig";
import "@/styles/index.css";
import "lenis/dist/lenis.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://intellectualerasolutions.com"),
  title: siteConfig.metadata["/"].title,
  description: siteConfig.description,
  icons: {
    icon: { url: "/logo/logo-ies-monogram-trimmed.webp", type: "image/webp" },
    apple: "/logo/logo-ies-monogram-trimmed.webp",
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          href="https://res.cloudinary.com/dj4rfocct/raw/upload/v1792582017/wazemtech/veyra/dbf061b2c7-ZgNQjPxGPbbJUZemjC38-4c90df055c79.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://res.cloudinary.com/dj4rfocct/raw/upload/v1792582017/wazemtech/veyra/c2bef016fb-gyBhhwUxId8gMGYQMKR3pzfaWI_RnOM4nQ-abb4c4e12e5a.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="https://res.cloudinary.com/dj4rfocct/raw/upload/v1792582017/wazemtech/veyra/ef48ccba10-fdNX9tyHsnVPjW9trmV7wQ0stdwRBYclCsCdzOb1-cd1E8tgjw-da2ee0751de9.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
