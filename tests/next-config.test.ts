import { describe, expect, it } from "vitest";

import nextConfig from "@/next.config";

describe("next config", () => {
  it("allows local 127.0.0.1 access for dev assets", () => {
    expect(nextConfig.allowedDevOrigins).toContain("127.0.0.1");
  });

  it("permanently redirects www host requests to the apex domain with HTTP 301", async () => {
    const redirects = await nextConfig.redirects?.();

    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          source: "/:path*",
          has: [{ type: "host", value: "www.playturboarcade.com" }],
          destination: "https://playturboarcade.com/:path*",
          statusCode: 301,
        }),
      ]),
    );
  });

  it("applies the four baseline security headers across all routes without blocking same-origin embeds", async () => {
    const headerRules = await nextConfig.headers?.();

    expect(headerRules).toBeDefined();
    const globalRule = headerRules?.find((rule) => rule.source === "/:path*");
    expect(globalRule).toBeDefined();

    const headerMap = Object.fromEntries(
      (globalRule?.headers ?? []).map((h) => [h.key, h.value]),
    );
    expect(headerMap["X-Content-Type-Options"]).toBe("nosniff");
    expect(headerMap["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(headerMap["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(headerMap["X-Frame-Options"]).toBe("SAMEORIGIN");
    expect(headerMap["Content-Security-Policy"]).toBeUndefined();
  });
});
