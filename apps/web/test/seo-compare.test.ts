import { describe, expect, it } from "vitest";
import {
  comparePages,
  renderCompare,
  renderCompareIndex,
} from "../seo/compare";
import { stackPages } from "../seo/pages";
import { modulePairs } from "../seo/pairs";
import { renderPage } from "../seo/render";

const templates = await stackPages();
const pages = comparePages(templates);
const site = "https://example.dev";

describe("comparison pages", () => {
  it("pair alternatives that share a framework, not technical conflicts", () => {
    const paths = modulePairs().map((p) => p.path);
    expect(paths).toContain("/compare/redux-toolkit-vs-zustand/");
    expect(paths).toContain("/compare/eslint-vs-biome/");
    expect(paths).toContain("/compare/vercel-vs-netlify/");
    // Different categories, or no framework in common.
    expect(paths).not.toContain("/compare/turborepo-vs-vercel/");
    expect(paths).not.toContain("/compare/pinia-vs-zustand/");
    expect(paths).not.toContain("/compare/redux-toolkit-vs-pinia/");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("build a page for every pair, within snippet limits", () => {
    expect(pages.length).toBe(modulePairs().length);
    for (const page of pages) {
      expect(page.title.length).toBeLessThanOrEqual(70);
      expect(page.description.length).toBeLessThanOrEqual(160);
    }
  });

  it("show both sides' pros, cons, packages and commands", () => {
    const page = pages.find(
      (p) => p.path === "/compare/redux-toolkit-vs-zustand/",
    );
    if (!page) throw new Error("page missing");
    expect(page.title).toBe(
      "Redux Toolkit vs Zustand for React and Next.js | pickstack",
    );
    const html = renderCompare(page, site);
    expect(html).toContain(
      '<link rel="canonical" href="https://example.dev/compare/redux-toolkit-vs-zustand/">',
    );
    expect(html).toContain("Tiny and simple: a hook, no Provider.");
    expect(html).toContain("<code>@reduxjs/toolkit</code>");
    expect(html).toContain("<code>zustand</code>");
    expect(html).toContain("--modules zustand --yes");
    expect(html).toContain('href="/stacks/next/zustand/"');
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  it("link module pages to their comparisons, and list them all", async () => {
    const zustand = templates.find((p) => p.path === "/stacks/react/zustand/");
    if (!zustand) throw new Error("page missing");
    const html = await renderPage(zustand, site, async () => null);
    expect(html).toContain("<h2>Compare Zustand with</h2>");
    expect(html).toContain('href="/compare/redux-toolkit-vs-zustand/"');
    expect(renderCompareIndex(pages, site)).toContain(
      'href="/compare/eslint-vs-biome/"',
    );
  });
});
