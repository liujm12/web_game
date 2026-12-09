import { describe, expect, it } from "vitest";

import { metadata as aboutMetadata } from "@/app/about/page";
import { metadata as contactMetadata } from "@/app/contact/page";
import { metadata as dmcaMetadata } from "@/app/dmca/page";
import {
  generateMetadata as generateCategoryMetadata,
  generateStaticParams as generateCategoryStaticParams,
} from "@/app/categories/[slug]/page";
import {
  generateMetadata as generateGameMetadata,
  generateStaticParams as generateGameStaticParams,
} from "@/app/games/[slug]/page";
import { metadata as gamesMetadata } from "@/app/games/page";
import { metadata as guidesMetadata } from "@/app/guides/page";
import { generateMetadata as generateGuideMetadata } from "@/app/guides/[slug]/page";
import { metadata as rootMetadata } from "@/app/layout";
import { metadata as homeMetadata } from "@/app/page";
import { metadata as myGamesMetadata } from "@/app/my-games/page";
import { metadata as privacyMetadata } from "@/app/privacy/page";
import sitemap from "@/app/sitemap";
import { metadata as termsMetadata } from "@/app/terms/page";
import { metadata as trafficPuzzleMetadata } from "@/app/traffic-puzzle-games/page";
import { buildGamePageMetadata } from "@/lib/game-page-metadata";
import { guides } from "@/data/guides";
import { buildSocialMetadata } from "@/lib/social-metadata";
import { getSiteContent } from "@/lib/site-content";

describe("social sharing metadata", () => {
  it("builds complete Open Graph and Twitter cards without an invented X account", () => {
    const metadata = buildSocialMetadata({
      title: "Patrol Escape - Free Traffic Puzzle Game | TurboArcade",
      description: "Slide cars aside and clear a route for the patrol car.",
      path: "/games/patrol-escape",
      image: "/games/patrol-escape/opengraph-image",
      imageAlt: "Patrol Escape traffic puzzle social card",
    });

    expect(metadata.alternates?.canonical).toBe("/games/patrol-escape");
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "en_US",
      siteName: "TurboArcade",
      url: "/games/patrol-escape",
      title: "Patrol Escape - Free Traffic Puzzle Game | TurboArcade",
      description: "Slide cars aside and clear a route for the patrol car.",
      images: [
        {
          url: "/games/patrol-escape/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Patrol Escape traffic puzzle social card",
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Patrol Escape - Free Traffic Puzzle Game | TurboArcade",
      description: "Slide cars aside and clear a route for the patrol car.",
      images: [
        {
          url: "/games/patrol-escape/opengraph-image",
          alt: "Patrol Escape traffic puzzle social card",
        },
      ],
    });
    expect(metadata.twitter).not.toHaveProperty("site");
  });

  it("marks editorial guides as articles", () => {
    const metadata = buildSocialMetadata({
      title: "2048 Corner Strategy | TurboArcade Guides",
      description: "Keep your largest tile anchored and preserve open cells.",
      path: "/guides/2048-corner-strategy",
      type: "article",
    });

    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "/guides/2048-corner-strategy",
    });
  });
});

describe("SEO metadata", () => {
  it.each([
    ["home", homeMetadata, "/"],
    ["about", aboutMetadata, "/about"],
    ["contact", contactMetadata, "/contact"],
    ["games", gamesMetadata, "/games"],
    ["guides", guidesMetadata, "/guides"],
    ["traffic puzzle hub", trafficPuzzleMetadata, "/traffic-puzzle-games"],
    ["privacy", privacyMetadata, "/privacy"],
    ["terms", termsMetadata, "/terms"],
    ["dmca", dmcaMetadata, "/dmca"],
    ["my games", myGamesMetadata, "/my-games"],
  ])("keeps complete social fields aligned on the %s page", (_name, metadata, path) => {
    expect(metadata.alternates?.canonical).toBe(path);
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: "en_US",
      siteName: "TurboArcade",
      url: path,
      title: metadata.title,
      description: metadata.description,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: expect.any(String),
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: metadata.title,
      description: metadata.description,
      images: [
        {
          url: "/opengraph-image",
          alt: expect.any(String),
        },
      ],
    });
    expect(metadata.twitter).not.toHaveProperty("site");
  });

  it("publishes a complete site-level social fallback", () => {
    expect(rootMetadata.openGraph).toMatchObject({
      type: "website",
      locale: "en_US",
      siteName: "TurboArcade",
      title: "TurboArcade | Free Browser Games",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
        },
      ],
    });
    expect(rootMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "TurboArcade | Free Browser Games",
    });
    expect(rootMetadata.twitter).not.toHaveProperty("site");
  });

  it("publishes homepage social metadata with a self-referencing URL", () => {
    expect(homeMetadata.openGraph).toMatchObject({
      url: "/",
      title: "TurboArcade | Free Browser Games",
      siteName: "TurboArcade",
    });
    expect(homeMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "TurboArcade | Free Browser Games",
    });
  });

  it("keeps the device-specific My Games page noindex with its own share URL", () => {
    expect(myGamesMetadata.robots).toMatchObject({
      index: false,
      follow: true,
    });
    expect(myGamesMetadata.openGraph).toMatchObject({
      url: "/my-games",
      title: "My Games | TurboArcade",
    });
    expect(myGamesMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "My Games | TurboArcade",
    });
  });

  it("publishes self-referencing canonicals for core static pages", () => {
    expect(homeMetadata.alternates?.canonical).toBe("/");
    expect(aboutMetadata.alternates?.canonical).toBe("/about");
    expect(contactMetadata.alternates?.canonical).toBe("/contact");
    expect(gamesMetadata.alternates?.canonical).toBe("/games");
    expect(guidesMetadata.alternates?.canonical).toBe("/guides");
    expect(trafficPuzzleMetadata.alternates?.canonical).toBe("/traffic-puzzle-games");
    expect(privacyMetadata.alternates?.canonical).toBe("/privacy");
    expect(termsMetadata.alternates?.canonical).toBe("/terms");
    expect(dmcaMetadata.alternates?.canonical).toBe("/dmca");
  });

  it("gives About and Contact distinct search metadata", () => {
    expect(aboutMetadata.title).toBe("About TurboArcade | Free Browser Games");
    expect(contactMetadata.title).toBe("Contact TurboArcade");
    expect(aboutMetadata.description).not.toBe(contactMetadata.description);
  });

  it("publishes self-referencing canonicals for dynamic game and category pages", async () => {
    const gameMetadata = await generateGameMetadata({
      params: Promise.resolve({ slug: "pattern-pulse" }),
    });
    const categoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ slug: "brain" }),
    });

    expect(gameMetadata.alternates?.canonical).toBe("/games/pattern-pulse");
    expect(categoryMetadata.alternates?.canonical).toBe("/categories/brain");
  });

  it("publishes distinct social metadata for games and categories", async () => {
    const gameMetadata = await generateGameMetadata({
      params: Promise.resolve({ slug: "pattern-pulse" }),
    });
    const categoryMetadata = await generateCategoryMetadata({
      params: Promise.resolve({ slug: "brain" }),
    });

    expect(gameMetadata.openGraph).toMatchObject({
      type: "website",
      url: "/games/pattern-pulse",
      siteName: "TurboArcade",
      images: [
        {
          url: "/games/pattern-pulse/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Pattern Pulse free browser game social card",
        },
      ],
    });
    expect(gameMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: [
        {
          url: "/games/pattern-pulse/opengraph-image",
          alt: "Pattern Pulse free browser game social card",
        },
      ],
    });
    expect(categoryMetadata.openGraph).toMatchObject({
      type: "website",
      url: "/categories/brain",
      title: "Brain Games | TurboArcade",
    });
  });

  it("does not publish social metadata for draft games", async () => {
    const content = await getSiteContent();
    const draftGame = content.games.find((game) => game.slug === "signal-sweep");

    expect(draftGame).toBeDefined();
    expect(draftGame?.status).toBe("draft");
    expect(buildGamePageMetadata(draftGame!)).toEqual({
      title: "Game not found | TurboArcade",
    });
  });

  it("publishes article cards for guide pages", async () => {
    const guideMetadata = await generateGuideMetadata({
      params: Promise.resolve({ slug: "2048-corner-strategy" }),
    });

    expect(guideMetadata.openGraph).toMatchObject({
      type: "article",
      url: "/guides/2048-corner-strategy",
      title: "2048 Corner Strategy | TurboArcade Guides",
      siteName: "TurboArcade",
    });
    expect(guideMetadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "2048 Corner Strategy | TurboArcade Guides",
    });
  });
});

describe("sitemap", () => {
  it("uses page-specific non-future dates and omits lastModified when exact dates are unavailable", async () => {
    const entries = await sitemap();
    const guideUrls = new Set(
      guides.map(
        (guide) => `https://playturboarcade.com/guides/${guide.slug}`,
      ),
    );
    const catalogEntries = entries.filter(
      (entry) => !guideUrls.has(entry.url),
    );
    const nowMs = Date.now() + 86_400_000;

    expect(entries.length).toBeGreaterThan(20);
    expect(entries.some((entry) => entry.url === "https://playturboarcade.com/traffic-puzzle-games")).toBe(true);
    expect(entries.some((entry) => entry.url === "https://playturboarcade.com/how-we-verify-puzzle-levels")).toBe(true);
    expect(
      new Set(
        catalogEntries
          .filter((entry) => entry.lastModified)
          .map((entry) => new Date(entry.lastModified!).toISOString().slice(0, 10)),
      ).size,
    ).toBeGreaterThan(3);
    expect(
      catalogEntries.every(
        (entry) =>
          !entry.lastModified || new Date(entry.lastModified).getTime() <= nowMs,
      ),
    ).toBe(true);
    expect(
      entries
        .filter((entry) => guideUrls.has(entry.url))
        .every(
          (entry) => {
            const guide = guides.find(
              (candidate) =>
                entry.url ===
                `https://playturboarcade.com/guides/${candidate.slug}`,
            );

            return Boolean(
              guide &&
                entry.lastModified &&
                new Date(entry.lastModified).toISOString().slice(0, 10) ===
                  new Date(`${guide.updatedAt} 12:00:00 UTC`)
                    .toISOString()
                    .slice(0, 10),
            );
          },
        ),
    ).toBe(true);
    expect(
      entries.some(
        (entry) =>
          entry.lastModified &&
          new Date(entry.lastModified).toISOString() ===
            new Date("2026-07-04").toISOString(),
      ),
    ).toBe(false);
  });

  it("excludes draft games from the public sitemap", async () => {
    const entries = await sitemap();
    const urls = new Set(entries.map((entry) => entry.url));

    expect(urls).toContain("https://playturboarcade.com/games");
    expect(urls).toContain("https://playturboarcade.com/games/meteor-sprint");
    expect(urls).toContain("https://playturboarcade.com/games/pattern-pulse");
    expect(urls).not.toContain("https://playturboarcade.com/games/orbit-hopper");
    expect(urls).not.toContain("https://playturboarcade.com/games/neon-drift");
    expect(urls).not.toContain("https://playturboarcade.com/games/signal-sweep");
  });

  it("generates static params for all public games and categories while excluding drafts", async () => {
    const [content, gameParams, categoryParams] = await Promise.all([
      getSiteContent(),
      generateGameStaticParams(),
      generateCategoryStaticParams(),
    ]);
    const gameSlugs = new Set(gameParams.map((entry) => entry.slug));
    const categorySlugs = new Set(categoryParams.map((entry) => entry.slug));

    expect(gameSlugs).toContain("patrol-escape");
    expect(gameSlugs).toContain("meteor-sprint");
    expect(gameSlugs).not.toContain("orbit-hopper");
    expect(gameSlugs).not.toContain("neon-drift");
    expect(gameSlugs).not.toContain("signal-sweep");
    expect(categorySlugs).toEqual(
      new Set(content.categories.map((category) => category.slug)),
    );
  });
});
