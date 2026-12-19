import { describe, expect, it } from "vitest";
import { announcement, githubOrg, nav, urls } from "./site";

describe("site config", () => {
  it("exposes absolute external urls and a github org", () => {
    expect(githubOrg).toBeTruthy();
    expect(urls.github).toMatch(/^https:\/\/github\.com\//);
    expect(urls.discord).toMatch(/^https?:\/\//);
    expect(urls.docs).toBe("/docs");
  });

  it("has a non-empty nav; internal items are root-relative, external are absolute", () => {
    expect(nav.length).toBeGreaterThan(0);
    for (const item of nav) {
      expect(item.label).toBeTruthy();
      if (item.external) expect(item.href).toMatch(/^https?:\/\//);
      else expect(item.href.startsWith("/") || item.href.startsWith("#")).toBe(true);
      for (const child of item.children ?? []) {
        expect(child.label).toBeTruthy();
        expect(child.href).toBeTruthy();
      }
    }
  });

  it("links Strategies (the Strategy Library) and Learn (Education) out to Botcamp", () => {
    const strategies = nav.find((i) => i.label === "Strategies");
    expect(strategies?.href).toBe(urls.strategyLibrary);
    expect(strategies?.external).toBe(true);
    const learn = nav.find((i) => i.label === "Learn");
    expect(learn?.href).toBe(urls.education);
    expect(learn?.external).toBe(true);
  });

  it("puts Reporting and Solutions in the header, and Blog under About", () => {
    expect(nav.find((i) => i.label === "Reporting")?.href).toBe("/reporting");
    expect(nav.find((i) => i.label === "Solutions")?.href).toBe(urls.solutions);
    const blog = nav.find((i) => i.label === "About")?.children?.find((c) => c.label === "Blog");
    expect(blog?.href).toBe("/blog");
    expect(urls.blog).toBe("/blog");
  });

  it("announcement has display text and a link", () => {
    expect(announcement.text).toBeTruthy();
    // internal (root-relative) or absolute external both valid
    expect(announcement.href.startsWith("/") || /^https?:\/\//.test(announcement.href)).toBe(true);
  });
});
