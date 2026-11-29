import type { Selection } from "@stackforge/core";

/** One npm package of either stack, with the version each one pins (absent: not in it). */
export interface PackageRow {
  name: string;
  /** The folder of its package.json: "" for the root, "server" for `server/package.json`. */
  where: string;
  dev: boolean;
  a?: string;
  b?: string;
}

export interface StackComparison {
  /** Sorted by folder, then name. */
  packages: PackageRow[];
  files: {
    onlyA: string[];
    onlyB: string[];
    /** In both, with different contents. */
    changed: string[];
    same: number;
  };
}

type Deps = Record<string, string>;

function manifests(files: ReadonlyMap<string, string>) {
  const found: { where: string; deps: Deps; dev: Deps }[] = [];
  for (const [path, content] of files) {
    if (path !== "package.json" && !path.endsWith("/package.json")) continue;
    const pkg = JSON.parse(content) as {
      dependencies?: Deps;
      devDependencies?: Deps;
    };
    found.push({
      where:
        path === "package.json" ? "" : path.slice(0, -"/package.json".length),
      deps: pkg.dependencies ?? {},
      dev: pkg.devDependencies ?? {},
    });
  }
  return found;
}

/**
 * The project with its app at the root: with an API next to it the app lives in `web/`, and
 * `web/src/App.tsx` is the same file as another stack's `src/App.tsx`.
 */
function appAtRoot(
  files: ReadonlyMap<string, string>,
): ReadonlyMap<string, string> {
  if (files.has("package.json") || !files.has("web/package.json")) return files;
  return new Map(
    [...files].map(([path, content]) => [
      path.startsWith("web/") ? path.slice("web/".length) : path,
      content,
    ]),
  );
}

/**
 * Two generated projects side by side: their packages and files. An app in `web/` is
 * compared as if it were at the root (see `appAtRoot`), so paths are given that way.
 */
export function compareProjects(
  fromA: ReadonlyMap<string, string>,
  fromB: ReadonlyMap<string, string>,
): StackComparison {
  const a = appAtRoot(fromA);
  const b = appAtRoot(fromB);
  const rows = new Map<string, PackageRow>();
  const collect = (files: ReadonlyMap<string, string>, side: "a" | "b") => {
    for (const { where, deps, dev } of manifests(files))
      for (const [list, isDev] of [
        [deps, false],
        [dev, true],
      ] as const)
        for (const [name, version] of Object.entries(list)) {
          const key = `${where}\0${name}`;
          const row = rows.get(key) ?? { name, where, dev: isDev };
          // A runtime dependency on either side counts as one.
          row.dev = row.dev && isDev;
          row[side] = version;
          rows.set(key, row);
        }
  };
  collect(a, "a");
  collect(b, "b");
  const packages = [...rows.values()].sort(
    (x, y) => x.where.localeCompare(y.where) || x.name.localeCompare(y.name),
  );

  const onlyA: string[] = [];
  const changed: string[] = [];
  let same = 0;
  for (const [path, content] of a) {
    const other = b.get(path);
    if (other === undefined) onlyA.push(path);
    else if (other !== content) changed.push(path);
    else same++;
  }
  const onlyB = [...b.keys()].filter((path) => !a.has(path));
  const sort = (paths: string[]) => paths.sort((x, y) => x.localeCompare(y));
  return {
    packages,
    files: {
      onlyA: sort(onlyA),
      onlyB: sort(onlyB),
      changed: sort(changed),
      same,
    },
  };
}

/** How many packages a stack installs directly, across every package.json in it. */
export function packageCount(
  packages: readonly PackageRow[],
  side: "a" | "b",
): number {
  return packages.filter((row) => row[side] !== undefined).length;
}

export interface GeneratedStack {
  files: Map<string, string>;
  /** Modules pulled in because a pick needs them. */
  autoAdded: string[];
}

/** Generates both stacks; null for one that is invalid (it can't be compared). */
export async function generateBoth(
  a: Selection,
  b: Selection,
): Promise<[GeneratedStack | null, GeneratedStack | null]> {
  const { generate } = await import("@stackforge/core/generate");
  const one = async (selection: Selection) => {
    const result = await generate(selection);
    return result.ok
      ? { files: result.files, autoAdded: result.autoAdded }
      : null;
  };
  return Promise.all([one(a), one(b)]);
}
