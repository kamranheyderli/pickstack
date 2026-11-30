import type { Selection } from "../types";
import { formatFiles } from "./format";
import { sha256 } from "./hash";

/** Written at the project root, so `add` knows what was generated and what the user changed. */
export const MANIFEST_PATH = "pickstack.json";

export interface Manifest {
  /** Format version of this file. */
  version: 1;
  /** What the project was generated from; `modules` are the ones picked, not the auto-added. */
  selection: Selection;
  /** SHA-256 of every generated file as written, by path. */
  files: Record<string, string>;
}

/** The manifest for `files`, formatted like every other JSON file in the project. */
export async function manifestFile(
  selection: Selection,
  files: ReadonlyMap<string, string>,
): Promise<string> {
  const manifest: Manifest = {
    version: 1,
    selection,
    files: Object.fromEntries(
      [...files]
        .filter(([path]) => path !== MANIFEST_PATH)
        .map(([path, content]) => [path, sha256(content)]),
    ),
  };
  const formatted = await formatFiles(
    new Map([[MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n"]]),
  );
  return formatted.get(MANIFEST_PATH) ?? "";
}

/** Reads a manifest, or says why it can't. */
export function parseManifest(
  text: string,
): { ok: true; manifest: Manifest } | { ok: false; error: string } {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { ok: false, error: `${MANIFEST_PATH} is not valid JSON.` };
  }
  const m = value as Partial<Manifest> | null;
  if (
    !m ||
    m.version !== 1 ||
    typeof m.selection !== "object" ||
    !Array.isArray(m.selection?.modules) ||
    typeof m.files !== "object"
  )
    return {
      ok: false,
      error: `${MANIFEST_PATH} is not one this version of pickstack can read.`,
    };
  return { ok: true, manifest: m as Manifest };
}
