import type { MetadataRoute } from "next";

import { guides } from "@/data/guides";
import {
  maxExactDate,
  parseExactDate,
  STATIC_PAGE_UPDATED_AT,
} from "@/lib/page-dates";
import { getPublicGames, getSiteContent } from "@/lib/site-content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const content = await getSiteContent();
  const baseUrl = "https://playturboarcade.com";
  const publicGames = getPublicGames(content);

  const staticRoutes: Array<{
    path: string;
    dateStr?: string;
  }> = [
    { path: "", dateStr: STATIC_PAGE_UPDATED_AT["/"] },
    { path: "/games", dateStr: STATIC_PAGE_UPDATED_AT["/games"] },
    { path: "/about" },
    { path: "/privacy", dateStr: STATIC_PAGE_UPDATED_AT["/privacy"] },
    { path: "/terms", dateStr: STATIC_PAGE_UPDATED_AT["/terms"] },
    { path: "/contact", dateStr: STATIC_PAGE_UPDATED_AT["/contact"] },
    { path: "/dmca", dateStr: STATIC_PAGE_UPDATED_AT["/dmca"] },
    {
      path: "/editorial-policy",
      dateStr: STATIC_PAGE_UPDATED_AT["/editorial-policy"],
    },
    {
      path: "/traffic-puzzle-games",
      dateStr: STATIC_PAGE_UPDATED_AT["/traffic-puzzle-games"],
    },
    {
      path: "/how-we-verify-puzzle-levels",
      dateStr: STATIC_PAGE_UPDATED_AT["/how-we-verify-puzzle-levels"],
    },
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const route of staticRoutes) {
    const parsed = parseExactDate(route.dateStr);
    entries.push(
      parsed
        ? { url: `${baseUrl}${route.path}`, lastModified: parsed }
        : { url: `${baseUrl}${route.path}` },
    );
  }

  const guidesLatest = maxExactDate(guides.map((guide) => guide.updatedAt));
  entries.push(
    guidesLatest
      ? { url: `${baseUrl}/guides`, lastModified: guidesLatest }
      : { url: `${baseUrl}/guides` },
  );

  for (const category of content.categories) {
    const categoryLatest = maxExactDate(
      publicGames
        .filter((game) => game.category === category.slug)
        .map((game) => game.updatedAt),
    );
    entries.push(
      categoryLatest
        ? {
            url: `${baseUrl}/categories/${category.slug}`,
            lastModified: categoryLatest,
          }
        : { url: `${baseUrl}/categories/${category.slug}` },
    );
  }

  for (const game of publicGames) {
    const parsed = parseExactDate(game.updatedAt);
    entries.push(
      parsed
        ? { url: `${baseUrl}/games/${game.slug}`, lastModified: parsed }
        : { url: `${baseUrl}/games/${game.slug}` },
    );
  }

  for (const guide of guides) {
    const parsed = parseExactDate(guide.updatedAt);
    entries.push(
      parsed
        ? { url: `${baseUrl}/guides/${guide.slug}`, lastModified: parsed }
        : { url: `${baseUrl}/guides/${guide.slug}` },
    );
  }

  return entries;
}
