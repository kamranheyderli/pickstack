import type { Selection } from "../types";
import { generate } from "./generate";
import { sha256 } from "./hash";
import { MANIFEST_PATH, type Manifest } from "./manifest";

/**
 * What `add` does with one file, comparing the project now with the stack regenerated with the
 * new modules. The manifest's hashes tell a generated file the user never touched from one they
 * edited.
 */
export type FileAction =
  /** New in the regenerated stack: written. */
  | "create"
  /** Generated, never edited, and the new stack changes it: replaced. */
  | "update"
  /** Already what the new stack has. */
  | "unchanged"
  /** A package.json the user edited: the new dependencies and scripts go into it. */
  | "merge"
  /** Edited by the user (or theirs at a generated path), and the new stack changes it. */
  | "conflict"
  /** Generated, then deleted by the user: stays deleted. */
  | "skip"
  /** Generated, never edited, and gone from the new stack: deleted. */
  | "remove"
  /** Gone from the new stack, but the user edited it: left alone. */
  | "keep";

export interface PlannedFile {
  path: string;
  action: FileAction;
  /** The regenerated content, for every action but `remove` and `keep`. */
  content?: string;
}

export type AddPlan =
  | {
      ok: true;
      selection: Selection;
      /** Modules this pulled in besides the ones asked for. */
      autoAdded: string[];
      warnings: string[];
      files: PlannedFile[];
      /** The project's next pickstack.json. */
      manifest: string;
    }
  | { ok: false; errors: string[] };

const isPackageJson = (path: string) =>
  path === "package.json" || path.endsWith("/package.json");

/** Folders holding a package.json: the project's layout (root, web/ + server/, apps/web …). */
const layout = (paths: Iterable<string>) =>
  [...paths].filter(isPackageJson).sort().join(", ");

/**
 * Plans adding `modules` to a generated project. `read` returns a project file's content, or
 * `undefined` when it's missing; only paths the manifest or the regenerated stack name are read,
 * so the user's own files are never looked at.
 */
export async function planAdd(
  manifest: Manifest,
  read: (path: string) => string | undefined,
  modules: string[],
): Promise<AddPlan> {
  const picked = manifest.selection.modules;
  const fresh = modules.filter((id) => !picked.includes(id));
  if (!fresh.length)
    return {
      ok: false,
      errors: [`Already in the project: ${modules.join(", ")}.`],
    };
  const selection: Selection = {
    ...manifest.selection,
    modules: [...picked, ...fresh],
  };
  const result = await generate(selection);
  if (!result.ok)
    return { ok: false, errors: result.errors.map((e) => e.message) };

  // Adding a backend, a workspace or micro-frontends moves the app into a folder: that is a
  // new project, not an addition.
  const before = layout(Object.keys(manifest.files));
  const after = layout(result.files.keys());
  if (before !== after)
    return {
      ok: false,
      errors: [
        `Adding ${fresh.join(", ")} changes the project's layout (${before} → ${after}). Create a new project with it instead.`,
      ],
    };

  const files: PlannedFile[] = [];
  for (const [path, content] of result.files) {
    if (path === MANIFEST_PATH) continue;
    const now = read(path);
    const recorded = manifest.files[path];
    const action: FileAction =
      now === undefined
        ? recorded === undefined
          ? "create"
          : "skip"
        : now === content
          ? "unchanged"
          : recorded !== undefined && sha256(now) === recorded
            ? "update"
            : isPackageJson(path)
              ? "merge"
              : "conflict";
    files.push({ path, action, content });
  }
  for (const [path, recorded] of Object.entries(manifest.files)) {
    if (result.files.has(path)) continue;
    const now = read(path);
    if (now === undefined) continue;
    files.push({ path, action: sha256(now) === recorded ? "remove" : "keep" });
  }
  files.sort((a, b) => a.path.localeCompare(b.path));

  return {
    ok: true,
    selection,
    autoAdded: result.autoAdded,
    warnings: result.warnings,
    files,
    manifest: result.files.get(MANIFEST_PATH) ?? "",
  };
}
