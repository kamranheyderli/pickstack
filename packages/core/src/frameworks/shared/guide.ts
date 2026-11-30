import { categoryOrder } from "../../categories";
import { docsLinks } from "../../docs-links";
import { runCommand } from "../../engine/finalize";
import { getModule } from "../../modules";
import type { Ctx, ImportSpec, ProjectModel } from "../../types";
import { frameworkCatalog } from "../catalog";
import { demoClasses } from "./demo";
import { el, type El } from "./markup";

/** A tool in the stack and its documentation. */
export interface StackItem {
  name: string;
  url: string;
}

/**
 * The framework, TypeScript, then every module in the order the configurator lists them;
 * only what has docs to link (SEO tags and built-in state are pickstack's own setup).
 */
export function stackItems(ctx: Ctx): StackItem[] {
  const framework = frameworkCatalog.find(
    (f) => f.id === ctx.selection.framework,
  );
  const modules = ctx.modules
    .map((id) => getModule(id))
    .filter((m) => m !== undefined)
    .sort(
      (a, b) =>
        categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category),
    );
  const entries: [string, string][] = [
    [ctx.selection.framework, framework?.name ?? ctx.selection.framework],
    ...(ctx.isTs ? [["typescript", "TypeScript"] as [string, string]] : []),
    ...modules.map((m): [string, string] => [m.id, m.name]),
  ];
  return entries.flatMap(([id, name]) => {
    const url = docsLinks[id];
    return url ? [{ name, url }] : [];
  });
}

/** `const stack = [...]`: the list the guide renders, for the component's script. */
export function stackConst(ctx: Ctx, declare = "const stack ="): string[] {
  return [
    `${declare} [`,
    ...stackItems(ctx).map(
      ({ name, url }) =>
        `  { name: ${JSON.stringify(name)}, url: ${JSON.stringify(url)} },`,
    ),
    "];",
  ];
}

/** Text safe in JSX and in Vue, Svelte, Astro and Angular templates (`@`, `{`, `}`). */
const text = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("@", "&#64;")
    .replaceAll("{", "&#123;")
    .replaceAll("}", "&#125;");

/** The steps after creating the project: where to start editing, then its checks. */
function nextSteps(model: ProjectModel, ctx: Ctx, homeFile: string): string[] {
  const run = (script: string) =>
    runCommand(ctx.selection.packageManager, script);
  const scripts = model.pkg.scripts;
  return [
    `Edit <code>${text(homeFile)}</code> and save to see the change.`,
    ...(scripts["test"]
      ? [`Run the tests with <code>${text(run("test"))}</code>.`]
      : []),
    ...(scripts["lint"]
      ? [`Check the code with <code>${text(run("lint"))}</code>.`]
      : []),
    "Read <code>README.md</code> for the scripts and how to deploy.",
  ];
}

/** How each template language loops over `stack`. */
export type GuideSyntax =
  "jsx" | "preact" | "solid" | "astro" | "vue" | "svelte" | "angular";

/** The JSX frameworks' syntax: React and Next write `className`, Solid loops with `<For>`. */
export function jsxSyntax(framework: string): GuideSyntax {
  return framework === "solid"
    ? "solid"
    : framework === "preact"
      ? "preact"
      : "jsx";
}

/** Imports the guide needs in a JSX home page: Solid's `For`. */
export function jsxGuideImports(framework: string): ImportSpec[] {
  return framework === "solid" ? [{ from: "solid-js", named: ["For"] }] : [];
}

const indented = (lines: string[]) => lines.map((l) => `  ${l}`);

function stackLoop(syntax: GuideSyntax, chip: string): string[] {
  const item = (open: string, attr: string, href: string, name: string) => [
    open,
    `  <a ${attr}="${chip}" ${href} target="_blank" rel="noopener noreferrer">`,
    `    ${name}`,
    "  </a>",
    "</li>",
  ];
  switch (syntax) {
    case "jsx":
    case "preact":
    case "astro": {
      const attr = syntax === "jsx" ? "className" : "class";
      // React needs keys; Preact and Astro do without.
      const key = syntax === "jsx" ? " key={tool.name}" : "";
      return [
        "{stack.map((tool) => (",
        ...indented(item(`<li${key}>`, attr, "href={tool.url}", "{tool.name}")),
        "))}",
      ];
    }
    case "solid":
      // eslint-plugin-solid's prefer-for: <For> keeps the DOM nodes between updates.
      return [
        "<For each={stack}>",
        "  {(tool) => (",
        ...indented(
          indented(item("<li>", "class", "href={tool.url}", "{tool.name}")),
        ),
        "  )}",
        "</For>",
      ];
    case "vue":
      return item(
        '<li v-for="tool in stack" :key="tool.name">',
        "class",
        ':href="tool.url"',
        "{{ tool.name }}",
      );
    case "svelte":
      return [
        "{#each stack as tool (tool.name)}",
        ...indented(item("<li>", "class", "href={tool.url}", "{tool.name}")),
        "{/each}",
      ];
    case "angular":
      return [
        "@for (tool of stack; track tool.name) {",
        ...indented(
          item("<li>", "class", '[href]="tool.url"', "{{ tool.name }}"),
        ),
        "}",
      ];
  }
}

/**
 * The home page's guide, above the counter: the stack (the `stack` list, see `stackConst`),
 * each linked to its docs, and what to do next.
 */
export function stackGuide(
  model: ProjectModel,
  ctx: Ctx,
  syntax: GuideSyntax,
  homeFile: string,
): string[] {
  const cls = demoClasses(model);
  const attr = syntax === "jsx" ? "className" : "class";
  return [
    `<div ${attr}="${cls.guide}">`,
    `  <h2 ${attr}="${cls.heading}">Your stack</h2>`,
    `  <ul ${attr}="${cls.chips}">`,
    ...stackLoop(syntax, cls.chip).map((l) => `    ${l}`),
    "  </ul>",
    `  <h2 ${attr}="${cls.heading}">Next steps</h2>`,
    `  <ol ${attr}="${cls.steps}">`,
    ...nextSteps(model, ctx, homeFile).map((step) => `    <li>${step}</li>`),
    "  </ol>",
    "</div>",
  ];
}

/**
 * Astro's guide: the same content as plain HTML, so `printMarkup` can lay it out the way
 * Prettier and Biome print `.astro` files (core can't run their Astro formatters).
 */
export function astroGuide(
  model: ProjectModel,
  ctx: Ctx,
  homeFile: string,
): El {
  const cls = demoClasses(model);
  const attr = (name: string) => `class="${name}"`;
  return el(
    "div",
    [attr(cls.guide)],
    [
      el("h2", [attr(cls.heading)], "Your stack"),
      el(
        "ul",
        [attr(cls.chips)],
        stackItems(ctx).map(({ name, url }) =>
          el(
            "li",
            [],
            [
              el(
                "a",
                [
                  attr(cls.chip),
                  `href="${url}"`,
                  'target="_blank"',
                  'rel="noopener noreferrer"',
                ],
                text(name),
              ),
            ],
          ),
        ),
      ),
      el("h2", [attr(cls.heading)], "Next steps"),
      el(
        "ol",
        [attr(cls.steps)],
        nextSteps(model, ctx, homeFile).map((step) => el("li", [], step)),
      ),
    ],
  );
}
