import type { Metadata } from "next";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { EDITORIAL_TEAM_NAME } from "@/lib/editorial";
import { getSiteContent } from "@/lib/site-content";
import { buildSocialMetadata } from "@/lib/social-metadata";

export const metadata: Metadata = buildSocialMetadata({
  title: "Contact TurboArcade",
  description:
    "Contact TurboArcade about gameplay issues, partnerships, advertising, privacy, or content corrections.",
  path: "/contact",
});

export default async function ContactPage() {
  const content = await getSiteContent();
  const email = content.site.supportEmail;

  const contactTopics = [
    {
      label: "Gameplay bug or broken control",
      subject: "Gameplay bug report - TurboArcade",
      detail: "Report a stuck board, mobile layout issue, or control mismatch.",
    },
    {
      label: "Guide or instruction correction",
      subject: "Content correction - TurboArcade",
      detail: "Flag an inaccurate rule, level step, or strategy note for review.",
    },
    {
      label: "Privacy or advertising question",
      subject: "Privacy & advertising inquiry - TurboArcade",
      detail: "Ask about cookies, Google AdSense placements, or data requests.",
    },
    {
      label: "Copyright / DMCA notice",
      subject: "DMCA notice - TurboArcade",
      detail: "Submit a formal intellectual property or takedown notice.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <SiteHeader brandName={content.site.brandName} />
      <main className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
        <div className="rounded-[36px] border border-white/10 bg-slate-900/75 p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-200/70">
            Support &amp; corrections
          </p>
          <h1 className="mt-3 text-4xl font-semibold">Contact</h1>
          <div className="mt-6 space-y-8 text-sm leading-8 text-slate-300">
            <p>
              For partnerships, ad operations, copyright notices, gameplay
              issues, or general site questions, email{" "}
              <a
                href={`mailto:${email}`}
                className="font-semibold text-cyan-200 underline hover:text-cyan-100"
              >
                {email}
              </a>
              . Content and gameplay reports are reviewed by{" "}
              {EDITORIAL_TEAM_NAME}.
            </p>

            <section>
              <h2 className="text-xl font-semibold text-white">Quick email topics</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {contactTopics.map((topic) => (
                  <a
                    key={topic.label}
                    href={`mailto:${email}?subject=${encodeURIComponent(topic.subject)}`}
                    className="rounded-2xl border border-white/10 bg-white/[0.045] p-4 transition hover:border-cyan-200/35 hover:bg-cyan-300/10"
                  >
                    <p className="font-bold text-white">{topic.label}</p>
                    <p className="mt-1 text-xs leading-6 text-slate-300">
                      {topic.detail}
                    </p>
                  </a>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white">Best ways to reach us</h2>
              <ul className="mt-3 list-disc space-y-2 pl-6">
                <li>Advertising and partnership inquiries</li>
                <li>Bug reports or broken game links</li>
                <li>Content corrections for instructions or strategy guides</li>
                <li>DMCA and intellectual property notices</li>
                <li>Privacy or policy questions</li>
              </ul>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-white">What to include</h2>
              <p className="mt-3">
                To help us respond faster, include the page URL, the game title,
                your device or browser, and a short description of the issue.
                For a gameplay or content problem, include a screenshot or steps
                to reproduce it when possible.
              </p>
            </section>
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
