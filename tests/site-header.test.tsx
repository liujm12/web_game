// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SiteHeader } from "@/components/site-header";

describe("SiteHeader", () => {
  afterEach(() => {
    cleanup();
    if (typeof window.localStorage?.removeItem === "function") {
      window.localStorage.removeItem("turboarcade-theme-v1");
    }
    delete document.documentElement.dataset.theme;
  });

  it("includes an All Games navigation link", () => {
    render(<SiteHeader brandName="TurboArcade" />);

    expect(screen.getAllByRole("link", { name: "All Games" })[0]).toHaveAttribute(
      "href",
      "/games",
    );
  });

  it("places All Games after Brain", () => {
    render(<SiteHeader brandName="TurboArcade" />);

    const nav = screen.getAllByRole("navigation")[0];
    const labels = Array.from(nav.querySelectorAll("a")).map((link) =>
      link.textContent?.trim(),
    );

    expect(labels).toEqual(["Home", "Arcade", "Brain", "All Games", "Guides", "My Games"]);
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
  });

  it("keeps core navigation reachable on mobile", () => {
    render(<SiteHeader brandName="TurboArcade" />);

    const mobileNav = screen.getByRole("navigation", { name: "Mobile quick links" });
    const labels = Array.from(mobileNav.querySelectorAll("a")).map((link) =>
      link.textContent?.trim(),
    );

    expect(labels).toEqual(["Arcade", "Brain", "All Games", "Guides", "My Games"]);
    expect(screen.getAllByRole("link", { name: "All Games" })[1]).toHaveAttribute(
      "href",
      "/games",
    );
  });

  it("defaults to light theme and toggles cleanly to dark theme", () => {
    render(<SiteHeader brandName="TurboArcade" />);

    const toggle = screen.getByRole("button", { name: "Switch to dark theme" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
