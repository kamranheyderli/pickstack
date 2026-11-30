import {
  getFramework,
  getModule,
  type Category,
  type Selection,
} from "@stackforge/core";

/** One box of the diagram: what it is, and the modules that make it up. */
export interface ArchNode {
  /** The module or framework id, for its icon. */
  id: string;
  name: string;
  parts: string[];
}

/**
 * A stack as a picture: the app in the browser, the API it calls (its own project next to the
 * app, or the framework's server routes), the database and sign-in behind it, the services
 * the app reports to, and where it deploys. Absent parts are left out.
 */
export interface Architecture {
  app: ArchNode;
  /** `proxied`: a separate server/ project the dev server proxies /api to. */
  api?: ArchNode & { kind: "proxied" | "routes" };
  database?: ArchNode;
  auth?: ArchNode;
  /** Error monitoring, analytics and AI models, which the app sends to. */
  services: ArchNode[];
  deploy?: ArchNode;
  /** Build-time tools: tests, linting, CI, AI agent files and the like. */
  tooling: string[];
}

/** Categories that end up in the browser bundle, in the order they read best. */
const APP_PARTS: readonly Category[] = [
  "ui",
  "style",
  "state",
  "routing",
  "data",
  "forms",
  "validation",
  "i18n",
];
const TOOLING: readonly Category[] = [
  "testing",
  "quality",
  "seo",
  "tooling",
  "ai",
];

const node = (m: { id: string; name: string }): ArchNode => ({
  id: m.id,
  name: m.name,
  parts: [],
});

/** The diagram for a selection; `modules` includes the ones pulled in automatically. */
export function architecture(
  selection: Selection,
  modules: readonly string[],
): Architecture {
  const framework = getFramework(selection.framework);
  const picked = [...new Set(modules)]
    .map((id) => getModule(id))
    .filter((m) => m !== undefined);
  const named = (categories: readonly Category[]) =>
    categories.flatMap((category) =>
      picked.filter((m) => m.category === category).map((m) => m.name),
    );
  const one = (category: Category) =>
    picked.find((m) => m.category === category);

  const server = one("backend");
  const database = one("database");
  const auth = one("auth");
  const deploy = one("deploy");
  // A chat route or database queries run in a meta framework's own server routes.
  const serverRoutes = (database || one("llm")) && framework?.kind === "meta";
  const frameworkName = framework?.name ?? selection.framework;

  const api: Architecture["api"] = server
    ? { id: server.id, name: server.name, parts: [], kind: "proxied" }
    : serverRoutes
      ? {
          id: selection.framework,
          name: frameworkName,
          parts: [],
          kind: "routes",
        }
      : undefined;

  return {
    app: {
      id: selection.framework,
      name: frameworkName,
      parts: named(APP_PARTS),
    },
    ...(api && { api }),
    ...(database && { database: node(database) }),
    ...(auth && { auth: node(auth) }),
    services: picked
      .filter((m) => ["monitoring", "analytics", "llm"].includes(m.category))
      .map(node),
    ...(deploy && { deploy: node(deploy) }),
    tooling: named(TOOLING),
  };
}
