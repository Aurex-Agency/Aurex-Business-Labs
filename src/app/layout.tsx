import { Suspense } from "react";
import { AttributionCapture } from "@/components/landing/attribution-capture";
import type { Metadata, Viewport } from "next";

import { site } from "@/lib/site-config";
import { AnalyticsScripts } from "@/components/landing/analytics-scripts";
import { MotionProvider } from "@/components/landing/motion-provider";
import {
  RevealObserver,
  motionScript,
} from "@/components/landing/reveal-observer";
import "./globals.css";
import "./owner.css";
import "./checkup.css";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  alternates: { types: { "application/rss+xml": "/rss.xml" } },
  title: { default: site.title, template: "%s | Aurex Business Labs" },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [
      {
        url: "/opengraph-image",
        width: 1640,
        height: 720,
        alt: "Aurex Business Labs. Kalob Adair, owner.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/opengraph-image"],
  },
};
export const viewport: Viewport = { themeColor: "#faf8f2" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionProvider>{children}</MotionProvider>
        <RevealObserver />
        <Suspense fallback={null}>
          <AttributionCapture />
        </Suspense>
        <AnalyticsScripts />
      </body>
    </html>
  );
}
