import {
  frameworkCatalog,
  getFramework,
  modules,
  singleSelectCategories,
  type Category,
  type FrameworkInfo,
  type Module,
} from "@stackforge/core";

/** Two modules people choose between, and the frameworks pickstack offers both on. */
export interface ModulePair {
  a: Module;
  b: Module;
  /** `/compare/redux-toolkit-vs-zustand/`, in registry order. */
  path: string;
  frameworks: FrameworkInfo[];
}

/** Besides the pick-one categories, these are usually one or the other too. */
const alsoAlternatives: ReadonlySet<Category> = new Set(["deploy", "ai"]);

const available = frameworkCatalog.filter((f) => getFramework(f.id));

export const supports = (m: Module, fw: FrameworkInfo) =>
  m.frameworks === "all" || m.frameworks.includes(fw.id);

/**
 * Same category, and either a pick-one category, deploy or AI, or the two conflict (ESLint and
 * Biome). Tooling conflicts like Turborepo and Docker are technical limits, not alternatives,
 * so they stay out because their categories differ or are not listed here.
 */
function alternatives(a: Module, b: Module): boolean {
  if (a.category !== b.category) return false;
  if (singleSelectCategories.has(a.category)) return true;
  if (alsoAlternatives.has(a.category)) return true;
  return (
    a.category === "quality" &&
    Boolean(a.conflicts?.includes(b.id) || b.conflicts?.includes(a.id))
  );
}

export const comparePath = (a: Module, b: Module) =>
  `/compare/${a.id}-vs-${b.id}/`;

/** Every pair worth a comparison page: alternatives that share at least one framework. */
export function modulePairs(): ModulePair[] {
  const pairs: ModulePair[] = [];
  modules.forEach((a, i) => {
    for (const b of modules.slice(i + 1)) {
      if (!alternatives(a, b)) continue;
      const frameworks = available.filter(
        (fw) => supports(a, fw) && supports(b, fw),
      );
      if (frameworks.length)
        pairs.push({ a, b, path: comparePath(a, b), frameworks });
    }
  });
  return pairs;
}

/** For a module page: the comparisons that include its module on its framework. */
export function comparisonsFor(
  module: Module,
  framework: FrameworkInfo,
  pairs: ModulePair[] = modulePairs(),
): { label: string; path: string }[] {
  return pairs
    .filter(
      (pair) =>
        (pair.a.id === module.id || pair.b.id === module.id) &&
        pair.frameworks.some((fw) => fw.id === framework.id),
    )
    .map((pair) => ({
      label: `${pair.a.name} vs ${pair.b.name}`,
      path: pair.path,
    }));
}

/** Two frameworks of the same kind (single-page app, or meta-framework). */
export interface FrameworkPair {
  a: FrameworkInfo;
  b: FrameworkInfo;
  /** `/compare/react-vs-vue/`, in catalog order. */
  path: string;
}

/** Every pair of frameworks of the same kind: React vs Vue, Next.js vs Nuxt, and so on. */
export function frameworkPairs(): FrameworkPair[] {
  return available.flatMap((a, i) =>
    available
      .slice(i + 1)
      .filter((b) => b.kind === a.kind)
      .map((b) => ({ a, b, path: `/compare/${a.id}-vs-${b.id}/` })),
  );
}

/** For a framework page: the comparisons with the other frameworks of its kind. */
export function frameworkComparisonsFor(
  framework: FrameworkInfo,
): { label: string; path: string }[] {
  return frameworkPairs()
    .filter((pair) => pair.a.id === framework.id || pair.b.id === framework.id)
    .map((pair) => ({
      label: `${pair.a.name} vs ${pair.b.name}`,
      path: pair.path,
    }));
}
