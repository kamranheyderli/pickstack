import {
  getTradeoffs,
  type FrameworkInfo,
  type Module,
  type Tradeoffs,
} from "@stackforge/core";
import { withArticle, type StackPage } from "./pages";
import { modulePairs, type ModulePair } from "./pairs";
import { escape, layout } from "./render";

/** One module's half of a comparison, as generated on the pair's first shared framework. */
interface Side {
  module: Module;
  tradeoffs: Tradeoffs | undefined;
  template: StackPage;
}

/** `/compare/a-vs-b/`: two alternatives side by side. */
export interface ComparePage {
  path: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  /** Where both sides were generated to show what each adds. */
  framework: FrameworkInfo;
  frameworks: FrameworkInfo[];
  sides: [Side, Side];
  related: { label: string; path: string }[];
}

const names = (list: FrameworkInfo[]) =>
  list.length === 1
    ? (list[0]?.name ?? "")
    : `${list
        .slice(0, -1)
        .map((f) => f.name)
        .join(", ")} and ${list.at(-1)?.name ?? ""}`;

/** "for React and Next.js" when it narrows things down, nothing when most frameworks fit. */
function titleFor(pair: ModulePair): string {
  const base = `${pair.a.name} vs ${pair.b.name}`;
  const suffix = " | pickstack";
  const scoped =
    pair.frameworks.length <= 2
      ? `${base} for ${names(pair.frameworks)}${suffix}`
      : "";
  return scoped && scoped.length <= 70 ? scoped : `${base}${suffix}`;
}

/** Builds every comparison from the module pages already generated for the template list. */
export function comparePages(templates: StackPage[]): ComparePage[] {
  const byPath = new Map(templates.map((p) => [p.path, p]));
  const pairs = modulePairs();
  const pages: ComparePage[] = [];
  for (const pair of pairs) {
    const framework = pair.frameworks.find(
      (fw) =>
        byPath.has(`/stacks/${fw.id}/${pair.a.id}/`) &&
        byPath.has(`/stacks/${fw.id}/${pair.b.id}/`),
    );
    if (!framework) continue;
    const side = (module: Module): Side => ({
      module,
      tradeoffs: getTradeoffs(module.id),
      template: byPath.get(
        `/stacks/${framework.id}/${module.id}/`,
      ) as StackPage,
    });
    const { a, b } = pair;
    pages.push({
      path: pair.path,
      title: titleFor(pair),
      description: `${a.name} or ${b.name}? Pros and cons, the packages and files each adds to ${withArticle(framework.name)} project, and one command to create either.`,
      heading: `${a.name} vs ${b.name}`,
      intro: `Both work with ${names(pair.frameworks)} in pickstack, and every combination is installed, built, linted and tested. ${a.name}: ${a.description.en} ${b.name}: ${b.description.en}`,
      framework,
      frameworks: pair.frameworks,
      sides: [side(a), side(b)],
      related: pairs
        .filter(
          (other) =>
            other !== pair &&
            other.a.category === a.category &&
            other.frameworks.some((fw) => pair.frameworks.includes(fw)),
        )
        .map((other) => ({
          label: `${other.a.name} vs ${other.b.name}`,
          path: other.path,
        })),
    });
  }
  return pages;
}

const list = (points: { en: string }[] | undefined) =>
  points?.length
    ? `<ul>${points.map((p) => `<li>${escape(p.en)}</li>`).join("")}</ul>`
    : "<p>None noted.</p>";

function sideCard(side: Side): string {
  return `<div><h3>${escape(side.module.name)}</h3><h4>Pros</h4>${list(side.tradeoffs?.pros)}<h4>Cons</h4>${list(side.tradeoffs?.cons)}</div>`;
}

function addsCard(side: Side): string {
  const { template } = side;
  const packages = template.packages.length
    ? `<table><thead><tr><th>Package</th><th>Version</th></tr></thead><tbody>${template.packages
        .map(
          (p) =>
            `<tr><td><a href="https://www.npmjs.com/package/${p.name}"><code>${escape(p.name)}</code></a>${p.dev ? " <small>dev</small>" : ""}</td><td><code>${escape(p.version)}</code></td></tr>`,
        )
        .join("")}</tbody></table>`
    : "<p>No packages: only config files.</p>";
  const files = [
    ...template.added.map((f) => f.path),
    ...template.changed.map((f) => `${f.path} (changed)`),
  ];
  return `<div><h3>${escape(side.module.name)}</h3>${packages}${
    files.length
      ? `<h4>Files</h4><ul class="paths">${files.map((f) => `<li><code>${escape(f)}</code></li>`).join("")}</ul>`
      : ""
  }<pre class="command"><b>$</b> ${escape(template.command)}</pre><p><a href="${template.path}">See every file</a> · <a href="${template.configurator}">Open in the configurator</a></p></div>`;
}

function breadcrumbLd(page: ComparePage, site: string): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Comparisons", item: `${site}/compare/` },
      { name: page.heading, item: `${site}${page.path}` },
    ].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      ...crumb,
    })),
  }).replaceAll("</", "<\\/");
}

export function renderCompare(page: ComparePage, site: string): string {
  const [a, b] = page.sides;
  const templates = page.frameworks.flatMap((fw) =>
    page.sides.map((s) => ({
      label: `${fw.name} + ${s.module.name}`,
      path: `/stacks/${fw.id}/${s.module.id}/`,
    })),
  );
  const links = (items: { label: string; path: string }[]) =>
    `<ul class="related">${items.map((r) => `<li><a href="${r.path}">${escape(r.label)}</a></li>`).join("")}</ul>`;
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/compare/">Comparisons</a> / <span aria-current="page">${escape(page.heading)}</span></nav>
<h1>${escape(page.heading)}</h1>
<p class="lead">${escape(page.intro)}</p>
<h2>Pros and cons</h2>
<div class="tradeoffs">${sideCard(a)}${sideCard(b)}</div>
<h2>What each adds to ${escape(withArticle(page.framework.name))} project</h2>
<div class="tradeoffs">${addsCard(a)}${addsCard(b)}</div>
<h2>Templates</h2>${links(templates)}
${page.related.length ? `<h2>More comparisons</h2>${links(page.related)}` : ""}`;
  return layout({
    site,
    path: page.path,
    title: page.title,
    description: page.description,
    body,
    jsonLd: breadcrumbLd(page, site),
  });
}

/** `/compare/`: every comparison, grouped by what is being picked. */
export function renderCompareIndex(pages: ComparePage[], site: string): string {
  const groups = new Map<string, ComparePage[]>();
  for (const page of pages) {
    const category = page.sides[0].module.category;
    groups.set(category, [...(groups.get(category) ?? []), page]);
  }
  const labels: Record<string, string> = {
    ui: "UI kits",
    state: "State",
    routing: "Routing",
    forms: "Forms",
    validation: "Validation",
    i18n: "Translations",
    backend: "Backend",
    database: "Database",
    auth: "Auth",
    monitoring: "Monitoring",
    analytics: "Analytics",
    quality: "Linting and formatting",
    deploy: "Deploy",
    ai: "AI agents",
  };
  const sections = [...groups]
    .map(
      ([category, list]) =>
        `<section><h2>${escape(labels[category] ?? category)}</h2><ul class="related">${list
          .map((p) => `<li><a href="${p.path}">${escape(p.heading)}</a></li>`)
          .join("")}</ul></section>`,
    )
    .join("");
  return layout({
    site,
    path: "/compare/",
    title: "Frontend library comparisons | pickstack",
    description:
      "Zustand vs Redux Toolkit, Vercel vs Netlify, ESLint vs Biome and more: pros, cons and what each adds to a real, tested project.",
    body: `<h1>Comparisons</h1>
<p class="lead">${pages.length} side-by-side comparisons of tools that do the same job. Each shows the pros and cons, the exact packages and files each one adds, and a command to create either.</p>
${sections}`,
  });
}
