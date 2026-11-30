import { existsSync, readFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";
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
}

/** `add <modules...> [--dir <path>] [--dry-run]`; modules may be space- or comma-separated. */
export function parseAddArgs(argv: string[]): AddArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      dir: { type: "string", short: "d", default: "." },
      "dry-run": { type: "boolean", default: false },
    },
  });
  const modules = positionals
    .flatMap((p) => p.split(","))
    .map((m) => m.trim())
    .filter(Boolean);
  if (!modules.length)
    throw new Error("Name the modules to add, e.g. `add zustand vitest`.");
  return { modules, dir: values.dir, dryRun: values["dry-run"] };
}

/** Reads a project file, refusing paths that would leave the project. */
function reader(root: string) {
  return (path: string): string | undefined => {
    const target = join(root, path);
    if (!target.startsWith(root + sep)) throw new Error(`Unsafe path: ${path}`);
    return existsSync(target) ? readFileSync(target, "utf8") : undefined;
  };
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
