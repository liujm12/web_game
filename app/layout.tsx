import type { Metadata } from "next";
import "./globals.css";

import { buildSocialMetadata, SITE_URL } from "@/lib/social-metadata";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...buildSocialMetadata({
    title: "TurboArcade | Free Browser Games",
    description:
      "TurboArcade offers fast, mobile-friendly browser games for quick breaks, simple rules, and repeat play.",
    path: "/",
  }),
};

const themeInitScript = `try{var t=localStorage.getItem("turboarcade-theme-v1");document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}`;
const DEFAULT_CF_BEACON_TOKEN = "0ad0381482ba42deaddc8f09d7ec5521";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  const cfBeaconToken = (
    process.env.NEXT_PUBLIC_CF_BEACON_TOKEN ?? DEFAULT_CF_BEACON_TOKEN
  ).trim();

  return (
    <html
      lang="en"
      className="h-full antialiased"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {adsenseClient ? (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        {cfBeaconToken ? (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: cfBeaconToken })}
          />
        ) : null}
      </body>
    </html>
  );
}

