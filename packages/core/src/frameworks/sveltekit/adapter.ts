import { file, json, renderImports } from "../../engine/code";
import { createModel } from "../../engine/model";
import type { Ctx, FrameworkAdapter, ProjectModel } from "../../types";
import { demoClasses, globalCss, styleExt } from "../shared/demo";
import { viteEnv } from "../shared/env";
import {
  localSvelteCounter,
  svelteAbout,
  svelteComponent,
  svelteCounter,
  svelteHome,
} from "../shared/svelte";
import { stackConst, stackGuide } from "../shared/guide";
import { svelteCounterTest } from "../shared/testing";

/**
 * SvelteKit 3, following `sv create --template minimal`: kit options live in `vite.config`,
 * `#lib` is a package.json import alias. adapter-static + `prerender = true` gives a deployable
 * build without picking a host (adapter-auto builds nothing deployable without one). When a
 * module needs a server, the adapter follows the deploy module (see `kitAdapter`).
 */
export const sveltekitAdapter: FrameworkAdapter = {
  id: "sveltekit",
  name: "SvelteKit",
  kind: "meta",
  languages: ["js", "ts"],
  srcDir: "src",
  publicEnv: viteEnv,
  ignore: [".svelte-kit", "build"],
  componentExt: () => "svelte",

  base(ctx) {
    const model = createModel();
    const { pkg } = model;
    pkg.devDependencies
      .add("@sveltejs/kit")
      .add("@sveltejs/adapter-static")
      .add("@sveltejs/vite-plugin-svelte")
      .add("svelte")
      .add("vite");
    pkg.fields["imports"] = {
      "#lib": "./src/lib/index.js",
      "#lib/*": "./src/lib/*",
    };
    pkg.scripts["dev"] = "vite dev";
    pkg.scripts["build"] = "vite build";
    pkg.scripts["preview"] = "vite preview";
    pkg.scripts["prepare"] = "svelte-kit sync || echo ''";
    if (ctx.isTs) {
      pkg.devDependencies.add("typescript").add("svelte-check");
      pkg.scripts["typecheck"] =
        "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json";
      model.files.set(
        "src/app.d.ts",
        file([
          "// See https://svelte.dev/docs/kit/types#app.d.ts",
          "declare global {",
          "  namespace App {",
          "    // interface Error {}",
          "    // interface Locals {}",
          "    // interface PageData {}",
          "    // interface PageState {}",
          "    // interface Platform {}",
          "  }",
          "}",
          "",
          "export {};",
        ]),
      );
    }
    model.files.set(
      ctx.isTs ? "tsconfig.json" : "jsconfig.json",
      json({
        extends: "$app/tsconfig",
        compilerOptions: { strict: true },
        include: ["src", `vite.config.${ctx.ext.script}`],
      }),
    );
    model.files.set(
      "src/app.html",
      file([
        "<!doctype html>",
        '<html lang="en">',
        "  <head>",
        '    <meta charset="utf-8" />',
        '    <meta name="viewport" content="width=device-width, initial-scale=1" />',
        "    %sveltekit.head%",
        "  </head>",
        '  <body data-sveltekit-preload-data="hover">',
        '    <div style="display: contents">%sveltekit.body%</div>',
        "  </body>",
        "</html>",
      ]),
    );
    model.files.set(
      `src/lib/index.${ctx.ext.script}`,
      file([
        "// Place files you want to import through the `#lib` alias in this folder.",
      ]),
    );
    model.files.set(
      `src/routes/+layout.${ctx.ext.script}`,
      file(["export const prerender = true;"]),
    );
    model.files.set(
      "static/robots.txt",
      file([
        "# allow crawling everything by default",
        "User-agent: *",
        "Disallow:",
      ]),
    );
    model.readme.stack.push(
      "SvelteKit",
      "Svelte 5",
      ...(ctx.isTs ? ["TypeScript"] : []),
    );
    return model;
  },

  render(model, ctx) {
    const kit = kitAdapter(model, ctx);
    if (kit !== "@sveltejs/adapter-static") {
      model.pkg.devDependencies.delete("@sveltejs/adapter-static");
      model.pkg.devDependencies.add(kit);
    }
    // Build output of the host adapters; linters and formatters skip what .gitignore lists.
    const hostOutput: Record<string, string> = {
      "@sveltejs/adapter-vercel": ".vercel",
      "@sveltejs/adapter-netlify": ".netlify",
    };
    const output = hostOutput[kit];
    if (output) model.gitignore.push(output);
    const cls = demoClasses(model);
    const env = Object.entries(model.kitEnv);
    if (env.length) {
      model.files.set(
        `src/env.${ctx.ext.script}`,
        file([
          'import { defineEnvVars } from "@sveltejs/kit/env";',
          "",
          "export const variables = defineEnvVars({",
          ...env.flatMap(([name, options]) => [
            `  ${name}: {`,
            ...options.map((o) => `    ${o}`),
            "  },",
          ]),
          "});",
        ]),
      );
    }
    model.files.set(
      `vite.config.${ctx.ext.script}`,
      viteConfig(model, ctx, kit),
    );
    model.files.set(`src/routes/layout.${styleExt(model)}`, globalCss(model));
    model.files.set(
      "src/lib/Counter.svelte",
      svelteCounter(
        model.demo.counter ?? localSvelteCounter,
        ctx,
        cls,
        model.demo.view,
      ),
    );
    if (model.testing) {
      // `.svelte.test` files run in the jsdom "client" project of vite.config.
      model.files.set(
        `src/lib/Counter.svelte.test.${ctx.ext.script}`,
        svelteCounterTest(model),
      );
    }
    model.files.set(
      "src/routes/+layout.svelte",
      svelteComponent(
        ctx,
        [
          { from: `./layout.${styleExt(model)}` },
          { from: "$app/paths", named: ["resolve"] },
          ...(model.seo
            ? [
                { from: "$app/env/public", named: ["SITE_URL"] },
                { from: "$app/state", named: ["page"] },
              ]
            : []),
          ...(ctx.isTs ? [{ from: "./$types", types: ["LayoutProps"] }] : []),
        ],
        [
          ctx.isTs
            ? "let { children }: LayoutProps = $props();"
            : "let { children } = $props();",
          ...(model.seo
            ? [
                "",
                `const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "${ctx.selection.name}", url: SITE_URL });`,
                "// The closing tag is split so it neither ends this block nor trips svelte-eslint-parser.",
                'const jsonLdScript = `<script type="application/ld+json">${jsonLd}</${"script"}>`;',
              ]
            : []),
        ],
        [
          ...(model.seo
            ? [
                "<svelte:head>",
                `  <meta name="description" content="${model.seo.description}" />`,
                '  <link rel="canonical" href={SITE_URL + page.url.pathname} />',
                '  <meta property="og:type" content="website" />',
                `  <meta property="og:site_name" content="${ctx.selection.name}" />`,
                '  <meta property="og:url" content={SITE_URL + page.url.pathname} />',
                '  <meta name="twitter:card" content="summary" />',
                ...(model.linter === "eslint"
                  ? [
                      "  <!-- eslint-disable-next-line svelte/no-at-html-tags -->",
                    ]
                  : []),
                "  {@html jsonLdScript}",
                "</svelte:head>",
                "",
              ]
            : []),
          `<main class="${cls.main}">`,
          `  <nav class="${cls.nav}">`,
          `    <a class="${cls.link}" href={resolve("/")}>Home</a>`,
          `    <a class="${cls.link}" href={resolve("/about")}>About</a>`,
          ...model.demo.links.map(
            (l) =>
              `    <a class="${cls.link}" href={resolve("${l.path}")}>${l.label}</a>`,
          ),
          "  </nav>",
          "  {@render children()}",
          "</main>",
        ],
      ),
    );
    model.files.set(
      "src/routes/+page.svelte",
      svelteHome(
        ctx,
        cls,
        "#lib/Counter.svelte",
        "section",
        model.seo ? `Home | ${ctx.selection.name}` : undefined,
        {
          setup: stackConst(ctx),
          guide: stackGuide(model, ctx, "svelte", "src/routes/+page.svelte"),
        },
      ),
    );
    model.files.set(
      "src/routes/about/+page.svelte",
      svelteAbout(
        model,
        ctx,
        cls,
        model.seo ? `About | ${ctx.selection.name}` : undefined,
      ),
    );
  },
};

/**
 * Kit options live in `vite.config`. With Vitest it follows `sv add vitest`: a jsdom "client"
 * project (browser build of Svelte) for `.svelte.test` files and a node "server" project.
 */
/**
 * A static site unless a module needs a server; then the deploy target's adapter, or
 * adapter-node for Docker and self-hosting.
 */
function kitAdapter(model: ProjectModel, ctx: Ctx): string {
  if (!model.needsServer) return "@sveltejs/adapter-static";
  const { modules } = ctx.selection;
  if (modules.includes("vercel")) return "@sveltejs/adapter-vercel";
  if (modules.includes("netlify")) return "@sveltejs/adapter-netlify";
  if (modules.includes("cloudflare")) return "@sveltejs/adapter-cloudflare";
  return "@sveltejs/adapter-node";
}

function viteConfig(model: ProjectModel, ctx: Ctx, kit: string): string {
  const plugins = model.bundler.plugins;
  const self = `./vite.config.${ctx.ext.script}`;
  const test = model.testing
    ? [
        "  test: {",
        "    expect: { requireAssertions: true },",
        "    projects: [",
        "      {",
        `        extends: "${self}",`,
        '        resolve: { conditions: ["browser"] },',
        "        test: {",
        '          name: "client",',
        '          environment: "jsdom",',
        '          include: ["src/**/*.svelte.{test,spec}.{js,ts}"],',
        "        },",
        "      },",
        "      {",
        `        extends: "${self}",`,
        "        test: {",
        '          name: "server",',
        '          environment: "node",',
        '          include: ["src/**/*.{test,spec}.{js,ts}"],',
        '          exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"],',
        "        },",
        "      },",
        "    ],",
        "  },",
      ]
    : [];
  return file([
    ...renderImports([
      { from: kit, default: "adapter" },
      { from: "@sveltejs/kit/vite", named: ["sveltekit"] },
      {
        from: model.testing ? "vitest/config" : "vite",
        named: ["defineConfig"],
      },
      ...plugins.map((p) => p.import),
    ]),
    "",
    "export default defineConfig({",
    "  plugins: [",
    // Other plugins (e.g. Tailwind) go before sveltekit(), as `sv add` does.
    ...plugins.map((p) => `    ${p.call},`),
    "    sveltekit({",
    "      compilerOptions: {",
    "        // Force runes mode for the project, except for libraries. Can be removed in svelte 6.",
    "        runes: ({ filename }) =>",
    '          filename.split(/[/\\\\]/).includes("node_modules") ? undefined : true,',
    "      },",
    "      adapter: adapter(),",
    "    }),",
    "  ],",
    ...test,
    "});",
  ]);
}
