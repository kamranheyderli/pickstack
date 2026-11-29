/**
 * Compares every known-good range (packages/core/src/versions/known-good.ts) with the latest
 * release on npm and lists the packages whose latest version falls outside their range: those
 * need a deliberate bump and a smoke run. Updates inside a range reach projects on install.
 *
 * Majors reviewed and held back on purpose are listed apart with the reason, until a newer
 * major comes out.
 *
 *   pnpm versions:check            print the list
 *   pnpm versions:check --markdown the same as a Markdown table (the weekly CI job posts it)
 */
import { knownGoodRanges } from "../packages/core/src";
import { inRange } from "./semver-range";

/**
 * Majors looked at and held back (2026-11-29), by "scope:package" ("shared" for the shared
 * scope): the reason holds for that major only, so a later one shows up as new again.
 */
const heldBack: Record<string, { major: number; reason: string }> = {
  "shared:typescript": {
    major: 7,
    reason: "typescript-eslint 8 peers on typescript <6.1",
  },
  "shared:tailwind-variants": {
    major: 4,
    reason: "shadcn-svelte's registry pins tailwind-variants ^3",
  },
  "shared:primevue": {
    major: 5,
    reason: "PrimeVue 5 needs a PrimeUI license key; 4 is MIT",
  },
  "shared:@primeuix/themes": { major: 3, reason: "goes with PrimeVue 5" },
  "shared:@primevue/nuxt-module": { major: 5, reason: "goes with PrimeVue 5" },
  "vue:@types/node": {
    major: 26,
    reason: "create-vue scaffolds @tsconfig/node24 with @types/node 24",
  },
  "solid:solid-js": {
    major: 2,
    reason:
      "vite-plugin-solid and TanStack Query, Form and Router peer on solid-js 1",
  },
  "solid:@solidjs/router": { major: 2, reason: "needs solid-js 2" },
  "next:eslint": {
    major: 10,
    reason:
      "eslint-plugin-react, -import and -jsx-a11y (via eslint-config-next) peer on eslint <=9",
  },
};

const major = (version: string) => Number(version.split(".")[0]);

async function latest(pkg: string): Promise<string | null> {
  const response = await fetch(
    `https://registry.npmjs.org/${pkg.replace("/", "%2F")}/latest`,
  );
  if (!response.ok) return null;
  const body = (await response.json()) as { version?: string };
  return body.version ?? null;
}

async function main(): Promise<void> {
  const markdown = process.argv.includes("--markdown");
  const ranges = knownGoodRanges();
  const unique = [...new Set(ranges.map((r) => r.pkg))];
  const latestByPkg = new Map<string, string | null>();
  // A few requests at a time keeps the registry happy.
  for (let i = 0; i < unique.length; i += 8) {
    const batch = unique.slice(i, i + 8);
    const versions = await Promise.all(batch.map(latest));
    batch.forEach((pkg, j) => latestByPkg.set(pkg, versions[j] ?? null));
  }

  const outside = ranges
    .map((r) => ({ ...r, latest: latestByPkg.get(r.pkg) ?? null }))
    .filter(
      (r): r is typeof r & { latest: string } =>
        r.latest !== null && !inRange(r.latest, r.range),
    );
  const reasonFor = (r: (typeof outside)[number]) => {
    const held = heldBack[`${r.scope}:${r.pkg}`];
    return held && held.major === major(r.latest) ? held.reason : null;
  };
  const behind = outside.filter((r) => !reasonFor(r));
  const held = outside.filter((r) => reasonFor(r));

  if (markdown) {
    console.log(`## Known-good versions behind npm (${behind.length})\n`);
    if (behind.length) {
      console.log("| Package | Scope | Range | Latest |\n|---|---|---|---|");
      for (const r of behind)
        console.log(
          `| \`${r.pkg}\` | ${r.scope} | \`${r.range}\` | \`${r.latest}\` |`,
        );
    } else console.log("Nothing new: every other range covers npm's latest.");
    if (held.length) {
      console.log(`\n### Held back on purpose (${held.length})\n`);
      console.log("| Package | Scope | Latest | Why |\n|---|---|---|---|");
      for (const r of held)
        console.log(
          `| \`${r.pkg}\` | ${r.scope} | \`${r.latest}\` | ${reasonFor(r)} |`,
        );
    }
    return;
  }
  console.log(
    `${unique.length} packages checked, ${behind.length} ranges behind npm's latest.`,
  );
  for (const r of behind)
    console.log(
      `  ${r.pkg.padEnd(36)} ${r.scope.padEnd(10)} ${r.range.padEnd(12)} → ${r.latest}`,
    );
  if (held.length) console.log(`\nHeld back on purpose (${held.length}):`);
  for (const r of held)
    console.log(
      `  ${r.pkg.padEnd(36)} ${r.scope.padEnd(10)} ${r.latest.padEnd(10)} ${reasonFor(r)}`,
    );
}

void main();
