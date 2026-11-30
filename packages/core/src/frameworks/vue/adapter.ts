import { file, indent, json, renderImports } from "../../engine/code";
import { stackConst, stackGuide } from "../shared/guide";
import { demoSection } from "../shared/widgets";
import { createModel } from "../../engine/model";
import type {
  Ctx,
  FrameworkAdapter,
  ProjectModel,
  RouteSpec,
  TestingSpec,
} from "../../types";
import {
  aboutText,
  demoClasses,
  globalCss,
  styleExt,
  type DemoClasses,
} from "../shared/demo";
import { viteEnv } from "../shared/env";
import { spaIndexHtml } from "../shared/index-html";
import { proxyBlock } from "../shared/vite";
import { testBlock, vueCounterTest } from "../shared/testing";
import { counterCard, localVueCounter, sfc, withAppShell } from "../shared/vue";

/**
 * Vue 3 + Vite, following the layout of the official `create-vue` scaffold:
 * `src/assets/main.css`, `src/views/*View.vue`, `@` alias to `src`, `vue-tsc --build`.
 *
 * Counter specs from modules use Vue template syntax: `value` is interpolated in
 * `{{ }}`, `increment`/`decrement` are `@click` handler statements.
 */
/** Prettier's default print width, and the indentation of nav links inside `<template>`. */
const PRINT_WIDTH = 80;
const LINK_INDENT = 6;

export const vueAdapter: FrameworkAdapter = {
  id: "vue",
  name: "Vue",
  kind: "spa",
  languages: ["js", "ts"],
  srcDir: "src",
  publicEnv: viteEnv,
  componentExt: () => "vue",

  base(ctx) {
    const model = createModel();
    const { pkg } = model;

    pkg.dependencies.add("vue");
    pkg.devDependencies.add("vite").add("@vitejs/plugin-vue");
    pkg.scripts["dev"] = "vite";
    pkg.scripts["build"] = ctx.isTs
      ? "vue-tsc --build && vite build"
      : "vite build";
    pkg.scripts["preview"] = "vite preview";

    if (ctx.isTs) {
      pkg.devDependencies
        .add("typescript")
        .add("vue-tsc")
        .add("@vue/tsconfig")
        .add("@tsconfig/node24")
        .add("@types/node");
      pkg.scripts["typecheck"] = "vue-tsc --build";
      model.files.set(
        "env.d.ts",
        file(['/// <reference types="vite/client" />']),
      );
    } else {
      model.files.set(
        "jsconfig.json",
        json({
          compilerOptions: { paths: { "@/*": ["./src/*"] } },
          exclude: ["node_modules", "dist"],
        }),
      );
    }

    model.bundler.plugins.push({
      import: { from: "@vitejs/plugin-vue", default: "vue" },
      call: "vue()",
    });
    model.entry.imports.push(
      { from: "vue", named: ["createApp"] },
      { from: "./App.vue", default: "App" },
    );
    model.readme.stack.push(
      "Vue 3",
      "Vite",
      ...(ctx.isTs ? ["TypeScript"] : []),
    );
    return model;
  },

  render(model, ctx) {
    model.files.set(
      "index.html",
      spaIndexHtml(model, ctx, "app", `main.${ctx.ext.script}`),
    );
    const cls = demoClasses(model);
    model.files.set(`vite.config.${ctx.ext.script}`, viteConfig(model));
    // tsconfigs depend on the test setup, so they are written here rather than in base().
    if (ctx.isTs) writeTsconfigs(model);
    if (model.testing) {
      model.files.set(
        `vitest.config.${ctx.ext.script}`,
        vitestConfig(
          model.testing,
          ctx,
          model.demo.view?.testHarness?.inlineDeps ?? [],
        ),
      );
      model.files.set(
        `src/components/__tests__/CounterCard.spec.${ctx.ext.script}`,
        vueCounterTest(model, "vue"),
      );
    }
    model.files.set(`src/main.${ctx.ext.script}`, mainEntry(model));
    model.files.set(`src/assets/main.${styleExt(model)}`, globalCss(model));
    model.files.set(
      "src/components/CounterCard.vue",
      counterCard(
        model.demo.counter ?? localVueCounter,
        ctx,
        cls,
        model.demo.view,
      ),
    );

    if (model.routing && model.routes.length) {
      for (const route of model.routes) {
        model.files.set(
          `src/views/${route.component}.vue`,
          view(route, model, ctx, cls),
        );
      }
      model.files.set("src/App.vue", routedApp(model, ctx, cls));
    } else {
      model.files.set(
        "src/App.vue",
        sfc(
          ctx,
          [
            // Sorted like the formatters sort them (Biome's organizeImports checks it).
            ...renderImports(
              [
                "CounterCard",
                ...model.demo.widgets.map((w) => w.component),
              ].map((name) => ({
                from: `./components/${name}.vue`,
                default: name,
              })),
            ),
            "",
            ...stackConst(ctx),
          ],
          withAppShell(model.demo.view, [
            `<main class="${cls.main}">`,
            `  <h1 class="${cls.title}">${ctx.selection.name}</h1>`,
            ...indent(stackGuide(model, ctx, "vue", "src/App.vue")),
            ...indent(
              demoSection(model, ctx, "CounterCard", (c) => `<${c} />`),
            ),
            "</main>",
          ]),
        ),
      );
    }
  },
};

/** create-vue's tsconfigs; with Vitest, tests and their setup get their own project. */
function writeTsconfigs(model: ProjectModel): void {
  const testing = model.testing;
  const testFiles = ["src/**/__tests__/*", ...(testing?.setupFiles ?? [])];
  model.files.set(
    "tsconfig.json",
    json({
      files: [],
      // The shadcn-vue CLI reads the `@` alias from the root tsconfig.
      ...(model.files.has("components.json")
        ? { compilerOptions: { paths: { "@/*": ["./src/*"] } } }
        : {}),
      references: [
        { path: "./tsconfig.node.json" },
        { path: "./tsconfig.app.json" },
        ...(testing ? [{ path: "./tsconfig.vitest.json" }] : []),
      ],
    }),
  );
  if (testing) {
    model.files.set(
      "tsconfig.vitest.json",
      json({
        extends: "./tsconfig.app.json",
        include: [...testFiles, "env.d.ts"],
        exclude: [],
        compilerOptions: {
          lib: [],
          types: ["node", "jsdom"],
          tsBuildInfoFile: "./node_modules/.tmp/tsconfig.vitest.tsbuildinfo",
        },
      }),
    );
  }
  model.files.set(
    "tsconfig.app.json",
    json({
      extends: "@vue/tsconfig/tsconfig.dom.json",
      include: ["env.d.ts", "src/**/*", "src/**/*.vue"],
      exclude: testFiles,
      compilerOptions: {
        noUncheckedIndexedAccess: true,
        paths: { "@/*": ["./src/*"] },
        tsBuildInfoFile: "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
      },
    }),
  );
  model.files.set(
    "tsconfig.node.json",
    json({
      extends: "@tsconfig/node24/tsconfig.json",
      include: ["vite.config.*", "vitest.config.*", "eslint.config.*"],
      compilerOptions: {
        module: "preserve",
        moduleResolution: "bundler",
        allowImportingTsExtensions: true,
        types: ["node"],
        noEmit: true,
        tsBuildInfoFile: "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
      },
    }),
  );
}

function viteConfig(model: ProjectModel): string {
  const plugins = model.bundler.plugins;
  return file([
    ...renderImports([
      { from: "node:url", named: ["fileURLToPath", "URL"] },
      { from: "vite", named: ["defineConfig"] },
      ...plugins.map((p) => p.import),
    ]),
    "",
    "export default defineConfig({",
    `  plugins: [${plugins.map((p) => p.call).join(", ")}],`,
    "  resolve: {",
    "    alias: {",
    '      "@": fileURLToPath(new URL("./src", import.meta.url)),',
    "    },",
    "  },",
    ...indent(proxyBlock(model)),
    "});",
  ]);
}

/** create-vue's `vitest.config`: the Vite config merged with the test options. */
function vitestConfig(
  testing: TestingSpec,
  ctx: Ctx,
  inlineDeps: string[],
): string {
  return file([
    'import { fileURLToPath } from "node:url";',
    'import { defineConfig, mergeConfig } from "vitest/config";',
    `import viteConfig from "./vite.config.${ctx.ext.script}";`,
    "",
    "export default mergeConfig(",
    "  viteConfig,",
    "  defineConfig({",
    ...indent(
      [
        ...testBlock(testing).slice(0, -1),
        '  root: fileURLToPath(new URL("./", import.meta.url)),',
        ...(inlineDeps.length
          ? [`  server: { deps: { inline: ${JSON.stringify(inlineDeps)} } },`]
          : []),
        "},",
      ],
      2,
    ),
    "  }),",
    ");",
  ]);
}

function mainEntry(model: ProjectModel): string {
  const uses = model.entry.appUses;
  return file([
    ...renderImports([
      ...model.entry.imports,
      { from: `./assets/main.${styleExt(model)}` },
    ]),
    "",
    ...model.entry.setup,
    ...(model.entry.setup.length ? [""] : []),
    ...(uses.length
      ? [
          "const app = createApp(App);",
          "",
          ...uses.map((u) => `app.use(${u});`),
          "",
          'app.mount("#app");',
        ]
      : ['createApp(App).mount("#app");']),
  ]);
}

function routedApp(model: ProjectModel, ctx: Ctx, cls: DemoClasses): string {
  const routing = model.routing;
  if (!routing) throw new Error("routedApp requires model.routing");
  return sfc(
    ctx,
    renderImports(routing.imports),
    withAppShell(model.demo.view, [
      `<main class="${cls.main}">`,
      `  <nav class="${cls.nav}">`,
      ...model.routes.flatMap((route) => {
        const open = `<${routing.link} class="${cls.link}" ${routing.linkProp}="${route.path}">`;
        const close = `</${routing.link}>`;
        // Prettier treats router links as inline: glued text stays clean only while the line
        // fits; longer links need the label on its own line or it splits at `>Home</RouterLink`.
        const glued = `${open}${route.label}${close}`;
        return LINK_INDENT + glued.length <= PRINT_WIDTH
          ? [`    ${glued}`]
          : [`    ${open}`, `      ${route.label}`, `    ${close}`];
      }),
      "  </nav>",
      ...indent(routing.outlet),
      "</main>",
    ]),
  );
}

function view(
  route: RouteSpec,
  model: ProjectModel,
  ctx: Ctx,
  cls: DemoClasses,
): string {
  if (route.page === "home") {
    return sfc(
      ctx,
      [
        // Sorted like the formatters sort them (Biome's organizeImports checks it).
        ...renderImports(
          ["CounterCard", ...model.demo.widgets.map((w) => w.component)].map(
            (name) => ({
              from: `../components/${name}.vue`,
              default: name,
            }),
          ),
        ),
        "",
        ...stackConst(ctx),
      ],
      [
        `<section class="${cls.page}">`,
        `  <h1 class="${cls.title}">${ctx.selection.name}</h1>`,
        ...indent(
          stackGuide(model, ctx, "vue", `src/views/${route.component}.vue`),
        ),
        ...indent(demoSection(model, ctx, "CounterCard", (c) => `<${c} />`)),
        "</section>",
      ],
    );
  }
  return sfc(
    ctx,
    [],
    [
      `<section class="${cls.page}">`,
      `  <h1 class="${cls.title}">${route.label}</h1>`,
      `  <p class="${cls.text}">${aboutText(model)}</p>`,
      "</section>",
    ],
  );
}
