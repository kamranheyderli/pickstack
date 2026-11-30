import { describe, expect, it } from "vitest";
import {
  comparePages,
  renderCompare,
  renderCompareIndex,
} from "../seo/compare";
import { stackPages } from "../seo/pages";
import { frameworkPairs, modulePairs } from "../seo/pairs";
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
    expect(pages.length).toBe(modulePairs().length + frameworkPairs().length);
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

  it("compare frameworks of the same kind, with the modules each takes", async () => {
    const paths = frameworkPairs().map((p) => p.path);
    expect(paths).toContain("/compare/react-vs-vue/");
    expect(paths).toContain("/compare/next-vs-nuxt/");
    expect(paths).toContain("/compare/next-vs-astro/");
    // A single-page app framework and a meta-framework are not paired.
    expect(paths).not.toContain("/compare/react-vs-next/");
    expect(frameworkPairs()).toHaveLength(21);

    const page = pages.find((p) => p.path === "/compare/react-vs-vue/");
    if (!page) throw new Error("page missing");
    expect(page.title).toBe("React vs Vue for a new project | pickstack");
    const html = renderCompare(page, site);
    expect(html).toContain("The largest ecosystem");
    expect(html).toContain("<code>react-dom</code>");
    expect(html).toContain("<h3>Only with Vue</h3>");
    expect(html).toContain('href="/stacks/vue/pinia/"');
    expect(html).toContain('href="/stacks/react/zustand/"');

    const react = templates.find((p) => p.path === "/stacks/react/");
    if (!react) throw new Error("page missing");
    const reactHtml = await renderPage(react, site, async () => null);
    expect(reactHtml).toContain("<h2>Compare React with</h2>");
    expect(reactHtml).toContain('href="/compare/react-vs-vue/"');
    expect(renderCompareIndex(pages, site)).toContain("<h2>Frameworks</h2>");
  });
});
