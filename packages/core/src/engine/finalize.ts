import { knownGoodVersion } from "../versions/known-good";
import type {
  Ctx,
  FederationSpec,
  ServerSpec,
  PackageManager,
  ProjectModel,
} from "../types";
import { file, json, sortRecord } from "./code";
import { APP_NAME, writeTurborepo } from "./monorepo";
import { renderServer } from "./server";

/** Repository files that cover every project in it, not just the app. */
const isRepoWide = (path: string) =>
  path.startsWith(".github/") || path === "LICENSE" || path === ".editorconfig";

/** Built-in pnpm commands that shadow scripts with the same name. */
const PNPM_COMMANDS = new Set(["deploy", "publish", "pack", "link", "update"]);

const commands: Record<
  PackageManager,
  { install: string; run: (script: string) => string }
> = {
  npm: { install: "npm install", run: (s) => `npm run ${s}` },
  // pnpm's own commands win over scripts of the same name (`pnpm deploy` is a workspace command).
  pnpm: {
    install: "pnpm install",
    run: (s) => (PNPM_COMMANDS.has(s) ? `pnpm run ${s}` : `pnpm ${s}`),
  },
  yarn: { install: "yarn", run: (s) => `yarn ${s}` },
  bun: { install: "bun install", run: (s) => `bun run ${s}` },
};

export function runCommand(pm: PackageManager, script: string): string {
  return commands[pm].run(script);
}

export function installCommand(pm: PackageManager): string {
  return commands[pm].install;
}

/**
 * Writes package.json, README and .gitignore from the model. With a monorepo, the app moves
 * to `apps/web` and the workspace root (with the README) is written around it.
 */
export function finalize(model: ProjectModel, ctx: Ctx): void {
  const { framework } = ctx.selection;
  const withVersions = (names: Set<string>) =>
    sortRecord(
      Object.fromEntries(
        [...names].map((n) => [n, knownGoodVersion(n, framework)]),
      ),
    );

  model.files.set(
    "package.json",
    json({
      name: model.monorepo
        ? APP_NAME
        : model.federation
          ? `${ctx.selection.name}-host`
          : ctx.selection.name,
      private: true,
      version: "0.1.0",
      type: "module",
      ...model.pkg.fields,
      scripts: model.pkg.scripts,
      ...(model.pkg.dependencies.size
        ? { dependencies: withVersions(model.pkg.dependencies) }
        : {}),
      devDependencies: withVersions(model.pkg.devDependencies),
    }),
  );

  const env = Object.entries(model.env);
  if (env.length) {
    model.files.set(".env.example", file(env.map(([k, v]) => `${k}=${v}`)));
  }
  if (model.demo.stackJson) {
    model.files.set(model.demo.stackJson, json(model.readme.stack));
  }
  model.files.set(
    ".gitignore",
    file([
      "node_modules",
      "dist",
      ...ctx.ignore,
      ...model.gitignore,
      ".env",
      ".env.local",
      ".DS_Store",
    ]),
  );
  if (model.monorepo) {
    const rootScripts = writeTurborepo(model, ctx, model.monorepo);
    for (const [path, content] of model.repoFiles)
      model.files.set(path, content);
    model.readme.sections.unshift({
      title: "Monorepo",
      body: `This is a Turborepo workspace: the app lives in \`apps/${APP_NAME}\` and \`packages/\` is ready for shared code. Root scripts run the app's tasks through turbo, which caches their results.`,
    });
    model.files.set("README.md", credited(readme(model, ctx, rootScripts)));
    return;
  }
  // Without a workspace root, repository files live with the app. With several projects in
  // the repository (an API next to it, or a federation host and remote), files about the whole
  // repository (CI, license, editor settings) go to the root, where GitHub reads them; the rest
  // move with the app into web/ or host/.
  const split = model.server !== null || model.federation !== null;
  const repoRoot = new Map<string, string>();
  for (const [path, content] of model.repoFiles) {
    if (split && isRepoWide(path)) repoRoot.set(path, content);
    else model.files.set(path, content);
  }
  if (model.federation) {
    writeFederation(model, ctx, model.federation);
    for (const [path, content] of repoRoot) model.files.set(path, content);
    return;
  }
  if (model.server) {
    writeServer(model, ctx, model.server);
    for (const [path, content] of repoRoot) model.files.set(path, content);
    return;
  }
  model.files.set(
    "README.md",
    credited(readme(model, ctx, Object.keys(model.pkg.scripts))),
  );
}

/** The repository's README ends with where the project came from. */
function credited(readme: string): string {
  return `${readme}\n---\n\nCreated with [pickstack](https://pickstack.online).\n`;
}

/**
 * Micro-frontends: the app goes to `host/` and the remote to `remote/`, two independent
 * projects (each with its own install and build) in one repository. A short root README
 * explains how to run them.
 */
function writeFederation(
  model: ProjectModel,
  ctx: Ctx,
  spec: FederationSpec,
): void {
  const { name, packageManager: pm } = ctx.selection;
  const hostName = `${name}-host`;
  const remoteName = `${name}-remote`;
  model.files.set(
    "README.md",
    readme(model, ctx, Object.keys(model.pkg.scripts), hostName),
  );
  const host = [...model.files];
  model.files.clear();
  for (const [path, content] of host) model.files.set(`host/${path}`, content);
  for (const [path, content] of spec.remote) {
    model.files.set(`remote/${path}`, content);
  }
  model.files.set(
    "remote/README.md",
    file([
      `# ${remoteName}`,
      "",
      `Module Federation remote. It exposes \`./Counter\` at \`http://localhost:${spec.remotePort}/remoteEntry.js\`, which the host loads at runtime.`,
      "",
      "```bash",
      installCommand(pm),
      runCommand(pm, "dev"),
      "```",
      "",
      "Before deploying, set `REMOTE_ORIGIN` in vite.config to the URL the remote is served from, and serve it with CORS headers so the host's origin can load it.",
    ]),
  );
  const start = (dir: string) =>
    `cd ${dir} && ${installCommand(pm)} && ${runCommand(pm, "dev")}`;
  model.files.set(
    "README.md",
    file([
      `# ${name}`,
      "",
      "Micro-frontends with Module Federation, as two independent projects:",
      "",
      `- \`host/\` (${hostName}): the app, on port ${spec.hostPort}. It loads \`Counter\` from the remote at runtime.`,
      `- \`remote/\` (${remoteName}): exposes \`./Counter\`, on port ${spec.remotePort}.`,
      "",
      "Each has its own dependencies and can live in its own repository and deploy on its own schedule.",
      "",
      "## Getting started",
      "",
      "Start the remote, then the host, in two terminals:",
      "",
      "```bash",
      start("remote"),
      "```",
      "",
      "```bash",
      start("host"),
      "```",
      "",
      `Open http://localhost:${spec.hostPort}. If the remote is not running, the host page stays blank.`,
    ]),
  );
  model.files.set("README.md", credited(model.files.get("README.md") ?? ""));
}

/**
 * App and API as two projects: the app goes to `web/`, the server to `server/`, and a root
 * README explains how to run both.
 */
function writeServer(model: ProjectModel, ctx: Ctx, spec: ServerSpec): void {
  const { name, packageManager: pm } = ctx.selection;
  model.files.set(
    "README.md",
    readme(model, ctx, Object.keys(model.pkg.scripts)),
  );
  const web = [...model.files];
  model.files.clear();
  for (const [path, content] of web) model.files.set(`web/${path}`, content);
  for (const [path, content] of renderServer(spec, ctx))
    model.files.set(`server/${path}`, content);
  for (const [path, content] of spec.rootFiles) model.files.set(path, content);
  const start = (dir: string) =>
    `cd ${dir} && ${installCommand(pm)} && ${runCommand(pm, "dev")}`;
  model.files.set(
    "server/README.md",
    file([
      `# ${name}-server`,
      "",
      `${spec.summary}. Copy \`.env.example\` to \`.env\` to change settings.`,
      "",
      "```bash",
      installCommand(pm),
      runCommand(pm, "dev"),
      "```",
    ]),
  );
  model.files.set(
    "README.md",
    file([
      `# ${name}`,
      "",
      "A web app and its API, as two projects:",
      "",
      "- `web/`: the app. In development its dev server proxies `/api` to the API.",
      `- \`server/\`: ${spec.summary}.`,
      "",
      "## Getting started",
      "",
      ...spec.setup.flatMap((step) => [step, ""]),
      "Start the API, then the app, in two terminals:",
      "",
      "```bash",
      start("server"),
      "```",
      "",
      "```bash",
      start("web"),
      "```",
    ]),
  );
  model.files.set("README.md", credited(model.files.get("README.md") ?? ""));
}

function readme(
  model: ProjectModel,
  ctx: Ctx,
  scriptNames: string[],
  title = ctx.selection.name,
): string {
  const { packageManager: pm } = ctx.selection;
  const name = title;
  const scripts = scriptNames.filter((s) => s !== "dev");
  return file([
    `# ${name}`,
    "",
    `Stack: ${model.readme.stack.join(", ")}.`,
    "",
    "## Getting started",
    "",
    "```bash",
    installCommand(pm),
    runCommand(pm, "dev"),
    "```",
    "",
    "## Scripts",
    "",
    ...scripts.map((s) => `- \`${runCommand(pm, s)}\``),
    ...model.readme.sections.flatMap((section) => [
      "",
      `## ${section.title}`,
      "",
      section.body,
    ]),
    "",
    "## Push to GitHub",
    "",
    "Create an empty repository on GitHub, then:",
    "",
    "```bash",
    "git init",
    "git add .",
    'git commit -m "Initial commit"',
    "git branch -M main",
    `git remote add origin https://github.com/<your-username>/${name}.git`,
    "git push -u origin main",
    "```",
  ]);
}
