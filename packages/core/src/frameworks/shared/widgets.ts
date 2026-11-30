import { indent } from "../../engine/code";
import { getModule } from "../../modules";
import type { Ctx, ImportSpec, ProjectModel } from "../../types";
import { demoClasses } from "./demo";

/** Imports for the home page's widgets, from the components folder at `dir`. */
export function widgetImports(model: ProjectModel, dir: string): ImportSpec[] {
  return model.demo.widgets.map(({ component }) => ({
    from: `${dir}/${component}`,
    default: component,
  }));
}

/** The counter's heading: the state library it shows, when the project picked one. */
function counterTitle(ctx: Ctx): string {
  const state = ctx.modules
    .map((id) => getModule(id))
    .find((m) => m?.category === "state" && m.id !== "builtin");
  return state ? `Counter · ${state.name}` : "Counter";
}

/**
 * The counter and the modules' widgets. Alone, the counter stands as it is; with widgets,
 * each gets a heading saying what it shows, in a grid (two columns on wide screens).
 * `element` writes a component's tag in the framework's templates.
 */
export function demoSection(
  model: ProjectModel,
  ctx: Ctx,
  counter: string,
  element: (component: string) => string,
  attr: "className" | "class" = "class",
): string[] {
  if (!model.demo.widgets.length) return [element(counter)];
  const cls = demoClasses(model);
  const demos = [
    { component: counter, title: counterTitle(ctx) },
    ...model.demo.widgets,
  ];
  return [
    `<div ${attr}="${cls.demos}">`,
    ...demos.flatMap(({ component, title }) =>
      indent([
        `<section ${attr}="${cls.demo}">`,
        `  <h2 ${attr}="${cls.heading}">${title}</h2>`,
        `  ${element(component)}`,
        "</section>",
      ]),
    ),
    "</div>",
  ];
}

/** `<Widget />` elements after the counter, indented `depth` levels (JSX). */
export function widgetElements(model: ProjectModel, depth: number): string[] {
  return indent(
    model.demo.widgets.map(({ component }) => `<${component} />`),
    depth,
  );
}
