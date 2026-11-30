import { getFramework } from "../frameworks";
import type { Ctx, GenerateResult, Selection } from "../types";
import { writeSeoFiles } from "../frameworks/shared/seo-files";
import { finalize } from "./finalize";
import { formatFiles } from "./format";
import { MANIFEST_PATH, manifestFile } from "./manifest";
import { validate } from "./validate";

export interface GenerateOptions {
  /** Run Prettier over the output (default: true). */
  format?: boolean;
  /** Write `pickstack.json` with the selection and file hashes (default: true). */
  manifest?: boolean;
}

export function createCtx(
  selection: Selection,
  moduleIds: readonly string[],
): Ctx {
  const framework = getFramework(selection.framework);
  if (!framework) throw new Error(`Unknown framework "${selection.framework}"`);
  const ids = new Set(moduleIds);
  const isTs = selection.language === "ts";
  return {
    selection,
    modules: [...ids],
    has: (id) => ids.has(id),
    isTs,
    ext: {
      script: isTs ? "ts" : "js",
      component: framework.componentExt(selection.language),
    },
    srcDir: framework.srcDir,
    src: (path) => (framework.srcDir ? `${framework.srcDir}/${path}` : path),
    env: (name) => framework.publicEnv(name),
    ignore: framework.ignore ?? [],
  };
}

export async function generate(
  selection: Selection,
  options: GenerateOptions = {},
): Promise<GenerateResult> {
  const validation = validate(selection);
  if (!validation.ok) return validation;

  const framework = getFramework(selection.framework);
  if (!framework)
    throw new Error("unreachable: validated framework is missing");

  const moduleIds = validation.modules.map((m) => m.id);
  const ctx = createCtx(selection, moduleIds);

  const model = framework.base(ctx);
  for (const mod of validation.modules) mod.apply(model, ctx);
  writeSeoFiles(model, ctx);
  framework.render(model, ctx);
  finalize(model, ctx);

  const sorted = new Map(
    [...model.files].sort(([a], [b]) => a.localeCompare(b)),
  );
  const files =
    options.format === false
      ? sorted
      : await formatFiles(sorted, framework.formatParsers, model.verbatim);
  if (options.manifest !== false) {
    // The year is fixed in the manifest so a later `add` regenerates the same license.
    const recorded = {
      ...selection,
      // Sorted, so the same stack picked in another order gives the same file.
      modules: [...selection.modules].sort(),
      year: selection.year ?? new Date().getFullYear(),
    };
    const manifest = await manifestFile(recorded, files);
    files.set(MANIFEST_PATH, manifest);
  }
  const output = new Map([...files].sort(([a], [b]) => a.localeCompare(b)));

  return {
    ok: true,
    files: output,
    modules: moduleIds,
    autoAdded: validation.autoAdded,
    warnings: model.warnings,
  };
}
