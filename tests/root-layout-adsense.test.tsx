import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import RootLayout from "@/app/layout";

describe("RootLayout AdSense verification snippet", () => {
  const originalClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const originalCfToken = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

  afterEach(() => {
    if (originalClient === undefined) {
      delete process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
    } else {
      process.env.NEXT_PUBLIC_ADSENSE_CLIENT = originalClient;
    }
    if (originalCfToken === undefined) {
      delete process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;
    } else {
      process.env.NEXT_PUBLIC_CF_BEACON_TOKEN = originalCfToken;
    }
  });

  it("renders a real AdSense script tag when the publisher client is configured", () => {
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT = "ca-pub-1015999676044681";

    const html = renderToStaticMarkup(
      <RootLayout>
        <main>TurboArcade</main>
      </RootLayout>,
    );

    expect(html).toContain(
      '<script async="" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1015999676044681" crossorigin="anonymous">',
    );
  });

  it("declares the global smooth-scroll behavior for Next.js navigation", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <main>TurboArcade</main>
      </RootLayout>,
    );

    expect(html).toContain('data-scroll-behavior="smooth"');
  });

  it("renders the Cloudflare Web Analytics beacon script and respects NEXT_PUBLIC_CF_BEACON_TOKEN", () => {
    const defaultHtml = renderToStaticMarkup(
      <RootLayout>
        <main>TurboArcade</main>
      </RootLayout>,
    );
    expect(defaultHtml).toContain("https://static.cloudflareinsights.com/beacon.min.js");
    expect(defaultHtml).toContain("0ad0381482ba42deaddc8f09d7ec5521");

    process.env.NEXT_PUBLIC_CF_BEACON_TOKEN = "";
    const disabledHtml = renderToStaticMarkup(
      <RootLayout>
        <main>TurboArcade</main>
      </RootLayout>,
    );
    expect(disabledHtml).not.toContain("static.cloudflareinsights.com/beacon.min.js");
  });
});
