import {
  frameworkTradeoffs,
  getTradeoffs,
  modules,
  type FrameworkInfo,
  type Module,
  type Tradeoffs,
} from "@stackforge/core";
import { withArticle, type StackPage } from "./pages";
import {
  frameworkPairs,
  modulePairs,
  supports,
  type FrameworkPair,
  type ModulePair,
} from "./pairs";
import { escape, layout } from "./render";

type Link = { label: string; path: string };

/** One half of a comparison: its trade-offs and the template page that shows what it adds. */
interface Side {
  name: string;
  tradeoffs: Tradeoffs | undefined;
  template: StackPage;
  /** Files to list: what a module adds or changes, or every file of a framework's starter. */
  files: string[];
}

/** `/compare/a-vs-b/`: two modules, or two frameworks, side by side. */
export interface ComparePage {
  path: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  /** Groups the index: a module category, or "frameworks". */
  group: string;
  /** Heading of the section showing what each side brings. */
  addsHeading: string;
  sides: [Side, Side];
  /** Extra HTML after that section (which modules work with each framework). */
  extra: string;
  templates: Link[];
  related: Link[];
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

/** Module comparisons, from the module pages already generated for the template list. */
function moduleComparisons(
  byPath: Map<string, StackPage>,
  pairs: ModulePair[],
): ComparePage[] {
  const pages: ComparePage[] = [];
  for (const pair of pairs) {
    const framework = pair.frameworks.find(
      (fw) =>
        byPath.has(`/stacks/${fw.id}/${pair.a.id}/`) &&
        byPath.has(`/stacks/${fw.id}/${pair.b.id}/`),
    );
    if (!framework) continue;
    const side = (module: Module): Side => {
      const template = byPath.get(
        `/stacks/${framework.id}/${module.id}/`,
      ) as StackPage;
      return {
        name: module.name,
        tradeoffs: getTradeoffs(module.id),
        template,
        files: [
          ...template.added.map((f) => f.path),
          ...template.changed.map((f) => `${f.path} (changed)`),
        ],
      };
    };
    const { a, b } = pair;
    pages.push({
      path: pair.path,
      title: titleFor(pair),
      description: `${a.name} or ${b.name}? Pros and cons, the packages and files each adds to ${withArticle(framework.name)} project, and one command to create either.`,
      heading: `${a.name} vs ${b.name}`,
      intro: `Both work with ${names(pair.frameworks)} in pickstack, and every combination is installed, built, linted and tested. ${a.name}: ${a.description.en} ${b.name}: ${b.description.en}`,
      group: a.category,
      addsHeading: `What each adds to ${withArticle(framework.name)} project`,
      sides: [side(a), side(b)],
      extra: "",
      templates: pair.frameworks.flatMap((fw) =>
        [a, b].map((m) => ({
          label: `${fw.name} + ${m.name}`,
          path: `/stacks/${fw.id}/${m.id}/`,
        })),
      ),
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

const moduleLinks = (list: Module[], framework: FrameworkInfo) =>
  list.length
    ? `<ul class="related">${list
        .map(
          (m) =>
            `<li><a href="/stacks/${framework.id}/${m.id}/">${escape(m.name)}</a></li>`,
        )
        .join("")}</ul>`
    : "<p>None.</p>";

/** Which modules work with both frameworks, and which with only one of them. */
function modulesSection(a: FrameworkInfo, b: FrameworkInfo): string {
  const both = modules.filter((m) => supports(m, a) && supports(m, b));
  const onlyA = modules.filter((m) => supports(m, a) && !supports(m, b));
  const onlyB = modules.filter((m) => supports(m, b) && !supports(m, a));
  return `<h2>Modules you can add</h2>
<p>${both.length} of pickstack's modules work with both. ${escape(a.name)} has ${onlyA.length} of its own, ${escape(b.name)} ${onlyB.length}.</p>
<div class="tradeoffs"><div><h3>Only with ${escape(a.name)}</h3>${moduleLinks(onlyA, a)}</div><div><h3>Only with ${escape(b.name)}</h3>${moduleLinks(onlyB, b)}</div></div>`;
}

/** Framework comparisons, from the framework pages (the bare starters). */
function frameworkComparisons(
  byPath: Map<string, StackPage>,
  pairs: FrameworkPair[],
): ComparePage[] {
  return pairs.flatMap((pair) => {
    const pageA = byPath.get(`/stacks/${pair.a.id}/`);
    const pageB = byPath.get(`/stacks/${pair.b.id}/`);
    if (!pageA || !pageB) return [];
    const side = (fw: FrameworkInfo, template: StackPage): Side => ({
      name: fw.name,
      tradeoffs: frameworkTradeoffs[fw.id],
      template,
      files: template.files,
    });
    const { a, b } = pair;
    const kind =
      a.kind === "meta"
        ? "meta-frameworks: routing, server rendering and a build for production in one"
        : "frameworks for single-page apps";
    return [
      {
        path: pair.path,
        title: `${a.name} vs ${b.name} for a new project | pickstack`,
        description: `${a.name} or ${b.name}? Pros and cons, what a new project gets from each, and which modules work with both, all built and tested.`,
        heading: `${a.name} vs ${b.name}`,
        intro: `Both are ${kind}. pickstack creates either with its official tooling and the current versions, and every combination is installed, built, linted and tested. Below: the trade-offs, what each starter contains, and the modules you can add to each.`,
        group: "frameworks",
        addsHeading: "What a new project gets",
        sides: [side(a, pageA), side(b, pageB)],
        extra: modulesSection(a, b),
        templates: [
          { label: `${a.name} starter`, path: pageA.path },
          { label: `${b.name} starter`, path: pageB.path },
        ],
        related: pairs
          .filter(
            (other) =>
              other !== pair &&
              [other.a, other.b].some((fw) => fw === a || fw === b),
          )
          .map((other) => ({
            label: `${other.a.name} vs ${other.b.name}`,
            path: other.path,
          })),
      },
    ];
  });
}

/** Every comparison page: frameworks first, then modules. */
export function comparePages(templates: StackPage[]): ComparePage[] {
  const byPath = new Map(templates.map((p) => [p.path, p]));
  return [
    ...frameworkComparisons(byPath, frameworkPairs()),
    ...moduleComparisons(byPath, modulePairs()),
  ];
}

const list = (points: { en: string }[] | undefined) =>
  points?.length
    ? `<ul>${points.map((p) => `<li>${escape(p.en)}</li>`).join("")}</ul>`
    : "<p>None noted.</p>";

function sideCard(side: Side): string {
  return `<div><h3>${escape(side.name)}</h3><h4>Pros</h4>${list(side.tradeoffs?.pros)}<h4>Cons</h4>${list(side.tradeoffs?.cons)}</div>`;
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
  return `<div><h3>${escape(side.name)}</h3>${packages}${
    side.files.length
      ? `<h4>Files</h4><ul class="paths">${side.files.map((f) => `<li><code>${escape(f)}</code></li>`).join("")}</ul>`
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

const links = (items: Link[]) =>
  `<ul class="related">${items.map((r) => `<li><a href="${r.path}">${escape(r.label)}</a></li>`).join("")}</ul>`;

export function renderCompare(page: ComparePage, site: string): string {
  const [a, b] = page.sides;
  const body = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/compare/">Comparisons</a> / <span aria-current="page">${escape(page.heading)}</span></nav>
<h1>${escape(page.heading)}</h1>
<p class="lead">${escape(page.intro)}</p>
<h2>Pros and cons</h2>
<div class="tradeoffs">${sideCard(a)}${sideCard(b)}</div>
<h2>${escape(page.addsHeading)}</h2>
<div class="tradeoffs">${addsCard(a)}${addsCard(b)}</div>
${page.extra}
<h2>Templates</h2>${links(page.templates)}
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

const groupLabels: Record<string, string> = {
  frameworks: "Frameworks",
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

/** `/compare/`: every comparison, grouped by what is being picked. */
export function renderCompareIndex(pages: ComparePage[], site: string): string {
  const groups = new Map<string, ComparePage[]>();
  for (const page of pages)
    groups.set(page.group, [...(groups.get(page.group) ?? []), page]);
  const sections = [...groups]
    .map(
      ([group, list]) =>
        `<section><h2>${escape(groupLabels[group] ?? group)}</h2><ul class="related">${list
          .map((p) => `<li><a href="${p.path}">${escape(p.heading)}</a></li>`)
          .join("")}</ul></section>`,
    )
    .join("");
  return layout({
    site,
    path: "/compare/",
    title: "Frontend framework and library comparisons | pickstack",
    description:
      "React vs Vue, Next.js vs Nuxt, Zustand vs Redux Toolkit, Vercel vs Netlify and more: pros, cons and what each brings to a real, tested project.",
    body: `<h1>Comparisons</h1>
<p class="lead">${pages.length} side-by-side comparisons of frameworks and tools that do the same job. Each shows the pros and cons, what each one brings to a project, and a command to create either.</p>
${sections}`,
  });
}
