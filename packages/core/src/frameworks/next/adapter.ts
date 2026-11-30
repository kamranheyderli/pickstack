import {
  file,
  indent,
  json,
  jsLiteral,
  renderImports,
} from "../../engine/code";
import { createModel } from "../../engine/model";
import type {
  CounterSpec,
  Ctx,
  FrameworkAdapter,
  ProjectModel,
  TestingSpec,
} from "../../types";
import {
  aboutText,
  demoClasses,
  globalCss,
  styleExt,
  type DemoClasses,
} from "../shared/demo";
import { stackConst, stackGuide } from "../shared/guide";
import { jsxCounter, wrapProviders } from "../shared/jsx";
import { writePostcssConfig } from "../shared/postcss";
import { jsxCounterTest, testBlock } from "../shared/testing";

const localCounter: CounterSpec = {
  imports: [{ from: "react", named: ["useState"] }],
  setup: ["const [count, setCount] = useState(0);"],
  value: "count",
  increment: "() => setCount((n) => n + 1)",
  decrement: "() => setCount((n) => n - 1)",
};

const routes = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
];

/**
 * Next.js App Router, following `create-next-app --empty` (no src dir, `@/*` alias).
 * Pages are server components; the counter is a client component. Routing is file-based,
 * so routing modules are not offered.
 */
export const nextAdapter: FrameworkAdapter = {
  id: "next",
  name: "Next.js",
  kind: "meta",
  languages: ["js", "ts"],
  srcDir: "",
  publicEnv: (name) => {
    const key = `NEXT_PUBLIC_${name}`;
    return { key, read: `process.env.${key}` };
  },
  ignore: [".next", "out", "next-env.d.ts", "*.tsbuildinfo"],
  componentExt: (language) => (language === "ts" ? "tsx" : "jsx"),

  base(ctx) {
    const model = createModel();
    const { pkg } = model;
    pkg.dependencies.add("next").add("react").add("react-dom");
    pkg.scripts["dev"] = "next dev";
    pkg.scripts["build"] = "next build";
    pkg.scripts["start"] = "next start";
    if (ctx.isTs) {
      pkg.devDependencies
        .add("typescript")
        .add("@types/node")
        .add("@types/react")
        .add("@types/react-dom");
      // `next typegen` writes next-env.d.ts and the route types used by `LayoutProps`.
      pkg.scripts["typecheck"] = "next typegen && tsc --noEmit";
      model.files.set("tsconfig.json", json(tsconfig()));
    } else {
      model.files.set(
        "jsconfig.json",
        json({ compilerOptions: { paths: { "@/*": ["./*"] } } }),
      );
    }
    model.readme.stack.push(
      "Next.js (App Router)",
      "React 19",
      ...(ctx.isTs ? ["TypeScript"] : []),
    );
    return model;
  },

  render(model, ctx) {
    writePostcssConfig(model);
    model.files.set(
      ctx.isTs ? "next.config.ts" : "next.config.mjs",
      nextConfig(model, ctx),
    );
    const cls = demoClasses(model);
    const x = ctx.ext.component;
    model.files.set(`app/globals.${styleExt(model)}`, globalCss(model));
    model.files.set(`app/layout.${x}`, layout(model, ctx, cls));
    model.files.set(`app/page.${x}`, homePage(model, ctx, cls));
    model.files.set(`app/about/page.${x}`, aboutPage(model, ctx, cls));
    model.files.set(
      `components/Counter.${x}`,
      // Hooks and onClick need a client component.
      `"use client";\n\n${jsxCounter(model.demo.counter ?? localCounter, cls, "className", model.demo.view)}`,
    );
    if (model.testing) {
      model.files.set(
        `vitest.config.${ctx.isTs ? "mts" : "mjs"}`,
        vitestConfig(model.testing, ctx),
      );
      model.files.set(
        `components/Counter.test.${x}`,
        jsxCounterTest(model, "react"),
      );
    }
  },
};

/**
 * Next's Vitest guide: the React plugin, `@/*` resolved from tsconfig paths (a plain alias for
 * JS projects, which have no tsconfig) and jsdom.
 */
function vitestConfig(testing: TestingSpec, ctx: Ctx): string {
  const resolve = ctx.isTs
    ? ["resolve: {", "  tsconfigPaths: true,", "},"]
    : [
        "resolve: {",
        "  alias: {",
        '    "@": fileURLToPath(new URL("./", import.meta.url)),',
        "  },",
        "},",
      ];
  return file([
    ...renderImports([
      { from: "@vitejs/plugin-react", default: "react" },
      ...(ctx.isTs ? [] : [{ from: "node:url", named: ["fileURLToPath"] }]),
      { from: "vitest/config", named: ["defineConfig"] },
    ]),
    "",
    "export default defineConfig({",
    "  plugins: [react()],",
    ...indent(resolve),
    ...indent(testBlock(testing)),
    "});",
  ]);
}

function tsconfig() {
  return {
    compilerOptions: {
      target: "ES2017",
      lib: ["dom", "dom.iterable", "esnext"],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: "esnext",
      moduleResolution: "bundler",
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: "react-jsx",
      incremental: true,
      plugins: [{ name: "next" }],
      paths: { "@/*": ["./*"] },
    },
    include: [
      "next-env.d.ts",
      "**/*.ts",
      "**/*.tsx",
      ".next/types/**/*.ts",
      ".next/dev/types/**/*.ts",
      "**/*.mts",
    ],
    exclude: ["node_modules"],
  };
}

function layout(model: ProjectModel, ctx: Ctx, cls: DemoClasses): string {
  const links = [...routes, ...model.demo.links].flatMap((r) => [
    `<Link className="${cls.link}" href="${r.path}">`,
    `  ${r.label}`,
    "</Link>",
  ]);
  const content = [
    `<main className="${cls.main}">`,
    `  <nav className="${cls.nav}">`,
    ...indent(links, 2),
    "  </nav>",
    "  {children}",
    "</main>",
  ];
  const seo = model.seo;
  // openGraph.url is left to pages: set in the layout it would be inherited by every route.
  const metadata = seo
    ? [
        "  metadataBase: new URL(siteUrl),",
        "  title: { default: siteName, template: `%s | ${siteName}` },",
        "  description: siteDescription,",
        '  alternates: { canonical: "/" },',
        '  openGraph: { type: "website", siteName },',
        '  twitter: { card: "summary" },',
      ]
    : [
        `  title: "${ctx.selection.name}",`,
        '  description: "Generated by pickstack",',
      ];
  const jsonLd = seo
    ? [
        "<script",
        '  type="application/ld+json"',
        ...(model.linter === "biome"
          ? [
              "  // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD as in the Next.js docs; `<` is escaped.",
            ]
          : []),
        '  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}',
        "/>",
      ]
    : [];
  return file([
    ...renderImports([
      ...(ctx.isTs ? [{ from: "next", types: ["Metadata"] }] : []),
      { from: "next/link", default: "Link" },
      ...(seo
        ? [
            {
              from: "@/lib/site",
              named: ["siteDescription", "siteName", "siteUrl"],
            },
          ]
        : []),
      ...model.entry.providers.flatMap((p) => p.imports),
      { from: `./globals.${styleExt(model)}` },
    ]),
    "",
    `export const metadata${ctx.isTs ? ": Metadata" : ""} = {`,
    ...metadata,
    "};",
    ...(seo
      ? [
          "",
          'const jsonLd = { "@context": "https://schema.org", "@type": "WebSite", name: siteName, url: siteUrl };',
        ]
      : []),
    "",
    `export default function RootLayout({ children }${ctx.isTs ? ': LayoutProps<"/">' : ""}) {`,
    "  return (",
    `    <html ${['lang="en"', ...model.entry.htmlAttrs].join(" ")}>`,
    ...(model.entry.head.length
      ? ["      <head>", ...indent(model.entry.head, 4), "      </head>"]
      : []),
    "      <body>",
    ...indent(jsonLd, 4),
    ...indent(wrapProviders(model, content), 4),
    "      </body>",
    "    </html>",
    "  );",
    "}",
  ]);
}

function homePage(model: ProjectModel, ctx: Ctx, cls: DemoClasses): string {
  return file([
    'import Counter from "@/components/Counter";',
    "",
    ...stackConst(ctx),
    "",
    "export default function Home() {",
    "  return (",
    `    <section className="${cls.page}">`,
    `      <h1 className="${cls.title}">${ctx.selection.name}</h1>`,
    ...indent(
      stackGuide(model, ctx, "jsx", `app/page.${ctx.ext.component}`),
      3,
    ),
    "      <Counter />",
    "    </section>",
    "  );",
    "}",
  ]);
}

function aboutPage(model: ProjectModel, ctx: Ctx, cls: DemoClasses): string {
  return file([
    ...(model.seo
      ? [
          ...(ctx.isTs ? ['import type { Metadata } from "next";', ""] : []),
          `export const metadata${ctx.isTs ? ": Metadata" : ""} = {`,
          '  title: "About",',
          '  alternates: { canonical: "/about" },',
          '  openGraph: { url: "/about" },',
          "};",
          "",
        ]
      : []),
    "export default function About() {",
    "  return (",
    `    <section className="${cls.page}">`,
    `      <h1 className="${cls.title}">About</h1>`,
    `      <p className="${cls.text}">${aboutText(model)}</p>`,
    "    </section>",
    "  );",
    "}",
  ]);
}

/** next.config with the keys modules asked for (e.g. `output: "standalone"` for Docker). */
function nextConfig(model: ProjectModel, ctx: Ctx): string {
  const value = jsLiteral(model.bundler.config);
  return file([
    ...(ctx.isTs
      ? [
          'import type { NextConfig } from "next";',
          "",
          `const nextConfig: NextConfig = ${value};`,
        ]
      : [
          '/** @type {import("next").NextConfig} */',
          `const nextConfig = ${value};`,
        ]),
    "",
    "export default nextConfig;",
  ]);
}
