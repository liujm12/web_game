import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { STATIC_PAGE_UPDATED_AT } from "@/lib/page-dates";
import { getSiteContent } from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";

export const metadata: Metadata = buildSocialMetadata({
  title: "Privacy Policy | TurboArcade",
  description:
    "Read how TurboArcade handles browser storage, analytics, Google AdSense advertising cookies, and user privacy choices.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const content = await getSiteContent();
  const updatedAt = STATIC_PAGE_UPDATED_AT["/privacy"];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <SiteHeader brandName={content.site.brandName} />
      <main className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
        <div className="rounded-[36px] border border-white/10 bg-slate-900/75 p-8">
          <h1 className="text-4xl font-semibold">Privacy Policy</h1>
          <p className="mt-4 text-sm uppercase tracking-[0.24em] text-cyan-200/70">
            Last updated {updatedAt}
          </p>
          <div className="mt-6 space-y-8 text-sm leading-8 text-slate-300">
            <section>
              <h2 className="text-xl font-semibold text-white">What this policy covers</h2>
              <p className="mt-3">
                This policy explains how TurboArcade handles on-device browser
                storage, server logs, Google AdSense advertising cookies, and
                support emails. It applies to the homepage, game pages, category
                pages, strategy guides, and policy pages on playturboarcade.com.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">
                On-device browser storage (no account required)
              </h2>
              <p className="mt-3">
                TurboArcade does not require user registration or login. Features
                such as recently played games, saved favorites, personal best
                scores, Patrol Escape level bests, and your Sound On/Off toggle
                are stored locally inside your browser&apos;s{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                  localStorage
                </code>
                . This local gameplay data stays on your device, is not sent to a
                TurboArcade account server, and can be cleared at any time
                through your browser&apos;s site-data settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">
                Advertising, Google AdSense, and cookies
              </h2>
              <p className="mt-3">
                TurboArcade uses Google AdSense to serve advertisements.
                Third-party vendors, including Google, use cookies to serve ads
                based on a user&apos;s prior visits to this website or other
                websites on the Internet.
              </p>
              <p className="mt-3">
                Google&apos;s use of advertising cookies enables it and its
                partners to serve ads to users based on their visit to
                TurboArcade and/or other sites on the Internet. You can learn how
                Google collects and processes data on partner sites at{" "}
                <a
                  href="https://policies.google.com/technologies/partner-sites"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-cyan-200 underline hover:text-cyan-100"
                >
                  How Google uses information from sites or apps that use our
                  services
                </a>
                .
              </p>
              <p className="mt-3">
                You may opt out of personalized advertising at any time by
                visiting{" "}
                <a
                  href="https://adssettings.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-cyan-200 underline hover:text-cyan-100"
                >
                  Google Ads Settings
                </a>
                . You can also opt out of a third-party vendor&apos;s use of
                cookies for personalized advertising by visiting{" "}
                <a
                  href="https://optout.aboutads.info"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-cyan-200 underline hover:text-cyan-100"
                >
                  www.aboutads.info
                </a>
                . Where required by applicable law (such as EEA, UK, or Swiss
                regulations), TurboArcade displays consent choices through
                Google&apos;s Privacy &amp; messaging tools.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">
                Web analytics (cookieless performance and traffic metrics)
              </h2>
              <p className="mt-3">
                TurboArcade uses Cloudflare Web Analytics (loaded from{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-100">
                  static.cloudflareinsights.com/beacon.min.js
                </code>
                ) to measure aggregate page views, referrer domains, country-level
                traffic distribution, and Core Web Vitals performance metrics
                (such as Largest Contentful Paint, Interaction to Next Paint, and
                Cumulative Layout Shift). Cloudflare Web Analytics does not set
                client-side cookies, does not record URL query parameters, and is
                not used to build cross-site personal profiles.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">
                Technical logs and how information is used
              </h2>
              <p className="mt-3">
                Standard hosting infrastructure may process basic request
                metadata (such as IP address, browser user agent, requested URL,
                and response status) to deliver pages reliably, prevent abuse,
                and diagnose outages. If you email us for support or content
                corrections, we use your message only to investigate and respond
                to your request. We do not sell personal information directly
                from this site.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">Children and age guidance</h2>
              <p className="mt-3">
                TurboArcade is built for a general audience and is not directed
                to children under 13. If you believe a child has provided
                personal information through a support email, contact us and we
                will review and remove the message promptly.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">Contact and privacy requests</h2>
              <p className="mt-3">
                For privacy questions, data deletion requests, or
                advertising-related concerns, email{" "}
                <a
                  href={`mailto:${content.site.supportEmail}?subject=${encodeURIComponent("Privacy inquiry - TurboArcade")}`}
                  className="font-semibold text-cyan-200 underline hover:text-cyan-100"
                >
                  {content.site.supportEmail}
                </a>
                . Include the page URL and enough detail for us to identify the
                request quickly.
              </p>
            </section>

            <p>
              This policy may be updated as the catalog, analytics setup, or
              advertising configuration changes. Material updates will be
              reflected on this page with a new effective date.
            </p>
          </div>
        </div>
      </main>
      <SiteFooter
        brandName={content.site.brandName}
        supportEmail={content.site.supportEmail}
      />
    </div>
  );
}
