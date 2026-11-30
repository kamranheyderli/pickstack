import type { ProjectModel } from "../../types";
import plainCss from "./templates/plain-css";
import plainScss from "./templates/plain-scss";

/** Style slots used by every framework's demo app (counter card, nav, pages). */
export type ClassKey =
  | "main"
  | "title"
  | "nav"
  | "link"
  | "page"
  | "text"
  | "card"
  | "count"
  | "row"
  | "btn"
  | "guide"
  | "heading"
  | "chips"
  | "chip"
  | "steps"
  | "demos"
  | "demo";

export type DemoClasses = Record<ClassKey, string>;

const tailwindClasses: DemoClasses = {
  main: "flex min-h-screen flex-col items-center justify-center gap-8 bg-slate-50 p-8 text-slate-900",
  title: "text-3xl font-bold tracking-tight",
  nav: "flex gap-4 text-sm font-medium",
  link: "text-slate-600 hover:text-slate-900",
  page: "flex flex-col items-center gap-6",
  text: "max-w-md text-center text-slate-600",
  card: "rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200",
  count: "text-5xl font-bold tabular-nums",
  row: "mt-6 flex justify-center gap-3",
  btn: "rounded-lg bg-slate-900 px-4 py-2 text-white hover:bg-slate-700",
  guide: "flex w-full max-w-xl flex-col gap-3",
  heading: "text-xs font-semibold tracking-wider text-slate-500 uppercase",
  chips: "flex flex-wrap gap-2",
  chip: "inline-block rounded-full bg-white px-3 py-1 text-sm text-slate-700 ring-1 ring-slate-200 hover:text-slate-900 hover:ring-slate-400",
  steps: "list-decimal space-y-1 pl-5 text-slate-600",
  demos: "grid w-full max-w-4xl gap-10 md:grid-cols-2",
  demo: "flex flex-col items-center gap-3",
};

/** Class names matching `templates/plain-css.ts`. */
const plainClasses: DemoClasses = {
  main: "app",
  title: "title",
  nav: "nav",
  link: "link",
  page: "page",
  text: "text",
  card: "card",
  count: "count",
  row: "row",
  btn: "btn",
  guide: "guide",
  heading: "heading",
  chips: "chips",
  chip: "chip",
  steps: "steps",
  demos: "demos",
  demo: "demo",
};

export function demoClasses(model: ProjectModel): DemoClasses {
  return model.styles.mode === "tailwind" ? tailwindClasses : plainClasses;
}

/**
 * Extension of the global stylesheet. With Sass it is SCSS, except when Tailwind is the
 * stylesheet's entry: Tailwind v4 is not meant to run through a preprocessor, so that file
 * stays CSS (Sass is still available for component styles).
 */
export function styleExt(model: ProjectModel): "css" | "scss" {
  return model.styles.sass && model.styles.mode === "plain" ? "scss" : "css";
}

/** Global stylesheet: module `@import`s, the demo's plain CSS (unless utility-first), module CSS. */
export function globalCss(model: ProjectModel): string {
  const demo = styleExt(model) === "scss" ? plainScss : plainCss;
  const blocks = [
    model.styles.globalImports.join("\n"),
    model.styles.mode === "plain" ? demo.trimEnd() : "",
    model.styles.globalCss.join("\n\n"),
  ].filter(Boolean);
  return blocks.join("\n\n") + "\n";
}

export function aboutText(model: ProjectModel): string {
  return `Built with ${model.readme.stack.join(", ")}.`;
}
