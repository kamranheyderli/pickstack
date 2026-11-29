export type LiveUpdate =
  | { kind: "none" }
  | { kind: "embed" }
  | {
      kind: "diff";
      diff: { create: Record<string, string>; destroy: string[] };
      /** What the preview holds once the diff is applied. */
      files: Record<string, string>;
    };

type Manifest = Record<string, unknown>;

const depFields = new Set(["dependencies", "devDependencies"]);

function parse(content: string): Manifest | null {
  try {
    const value: unknown = JSON.parse(content);
    return value && typeof value === "object" && !Array.isArray(value)
      ? (value as Manifest)
      : null;
  } catch {
    return null;
  }
}

function deps(manifest: Manifest, field: string): Record<string, unknown> {
  const value = manifest[field];
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

/**
 * Whether packages installed from `installed` already cover `wanted`: the same scripts and
 * other fields (the name aside), and every wanted package installed at the same version.
 * A removed package can stay in node_modules; it does no harm.
 */
export function manifestCovered(installed: string, wanted: string): boolean {
  const had = parse(installed);
  const want = parse(wanted);
  if (!had || !want) return false;
  const keys = new Set([...Object.keys(had), ...Object.keys(want)]);
  for (const key of keys) {
    if (key === "name") continue;
    if (depFields.has(key)) {
      const have = deps(had, key);
      for (const [pkg, version] of Object.entries(deps(want, key)))
        if (have[pkg] !== version) return false;
    } else if (JSON.stringify(had[key]) !== JSON.stringify(want[key]))
      return false;
  }
  return true;
}

const isManifest = (path: string) => path.split("/").at(-1) === "package.json";

/**
 * How to bring a running preview from `shown` to `next`: nothing, the changed files (the dev
 * server hot-reloads them), or a fresh embed when there is nothing running yet or a
 * package.json needs packages that aren't installed. A package.json whose packages are
 * already installed is left as it is, so dropping a module and picking it again is instant.
 */
export function liveUpdate(
  shown: Readonly<Record<string, string>> | null,
  next: Readonly<Record<string, string>>,
): LiveUpdate {
  if (!shown) return { kind: "embed" };
  const create: Record<string, string> = {};
  for (const [path, content] of Object.entries(next)) {
    const old = shown[path];
    if (old === content) continue;
    if (isManifest(path)) {
      if (old === undefined || !manifestCovered(old, content))
        return { kind: "embed" };
      continue;
    }
    create[path] = content;
  }
  const destroy = Object.keys(shown).filter((path) => !(path in next));
  if (destroy.some(isManifest)) return { kind: "embed" };
  if (!Object.keys(create).length && !destroy.length) return { kind: "none" };
  const files = Object.fromEntries(
    Object.entries({ ...shown, ...create }).filter(([path]) => path in next),
  );
  return { kind: "diff", diff: { create, destroy }, files };
}
