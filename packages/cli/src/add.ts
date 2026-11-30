import { existsSync, readFileSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { parseArgs } from "node:util";
import {
  MANIFEST_PATH,
  parseManifest,
  planAdd,
  type AddPlan,
  type FileAction,
} from "@stackforge/core";

export interface AddArgs {
  modules: string[];
  dir: string;
  dryRun: boolean;
  install: boolean;
  /** Write without asking. */
  yes: boolean;
}

/** `add <modules...> [--dir <path>] [--dry-run]`; modules may be space- or comma-separated. */
export function parseAddArgs(argv: string[]): AddArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    allowNegative: true,
    options: {
      dir: { type: "string", short: "d", default: "." },
      "dry-run": { type: "boolean", default: false },
      install: { type: "boolean", default: true },
      yes: { type: "boolean", short: "y", default: false },
    },
  });
  const modules = positionals
    .flatMap((p) => p.split(","))
    .map((m) => m.trim())
    .filter(Boolean);
  if (!modules.length)
    throw new Error("Name the modules to add, e.g. `add zustand vitest`.");
  return {
    modules,
    dir: values.dir,
    dryRun: values["dry-run"],
    install: values.install,
    yes: values.yes,
  };
}

/** A path inside the project; anything that would leave it is refused. */
function inside(root: string, path: string): string {
  const target = join(root, path);
  if (!target.startsWith(root + sep)) throw new Error(`Unsafe path: ${path}`);
  return target;
}

function reader(root: string) {
  return (path: string): string | undefined => {
    const target = inside(root, path);
    return existsSync(target) ? readFileSync(target, "utf8") : undefined;
  };
}

/** Where a conflicting file's new version goes, next to the user's. */
export const conflictPath = (path: string) => `${path}.pickstack`;

export interface Applied {
  /** Package folders whose package.json changed (install there). */
  packageDirs: string[];
  /** Files the user edited: their version stays, the new one is beside it. */
  conflicts: string[];
}

/** Writes the plan into the project and records the new state in pickstack.json. */
export async function applyPlan(
  dir: string,
  plan: Extract<AddPlan, { ok: true }>,
): Promise<Applied> {
  const root = resolve(dir);
  const write = async (path: string, content: string) => {
    const target = inside(root, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  };
  const applied: Applied = { packageDirs: [], conflicts: [] };
  for (const { path, action, content } of plan.files) {
    if (action === "remove") await rm(inside(root, path));
    if (content === undefined) continue;
    if (action === "create" || action === "update" || action === "merge") {
      await write(path, content);
      if (path === "package.json" || path.endsWith("/package.json"))
        applied.packageDirs.push(
          path === "package.json"
            ? "."
            : path.slice(0, -"/package.json".length),
        );
    } else if (action === "conflict") {
      await write(conflictPath(path), content);
      applied.conflicts.push(path);
    }
  }
  await write(MANIFEST_PATH, plan.manifest);
  return applied;
}

export async function planFor(args: AddArgs): Promise<AddPlan> {
  const root = resolve(args.dir);
  const manifestPath = join(root, MANIFEST_PATH);
  if (!existsSync(manifestPath))
    throw new Error(
      `No ${MANIFEST_PATH} in ${root}. \`add\` works in projects created with create-pickstack 0.8 or later.`,
    );
  const parsed = parseManifest(readFileSync(manifestPath, "utf8"));
  if (!parsed.ok) throw new Error(parsed.error);
  return planAdd(parsed.manifest, reader(root), args.modules);
}

const labels: Record<FileAction, string> = {
  create: "+ new",
  update: "~ updated",
  merge: "~ merged into your edits",
  conflict: "! edited by you: kept, new version saved beside it",
  skip: "- you deleted it: stays deleted",
  remove: "- removed (no longer used)",
  keep: "! no longer used, edited by you: kept",
  unchanged: "",
};

/** The plan as lines for the terminal: every file `add` would touch, and what happens to it. */
export function describePlan(plan: Extract<AddPlan, { ok: true }>): string[] {
  const touched = plan.files.filter((f) => f.action !== "unchanged");
  const width = Math.max(...touched.map((f) => f.path.length), 0);
  return touched.map((f) => `${f.path.padEnd(width)}  ${labels[f.action]}`);
}
