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
});
