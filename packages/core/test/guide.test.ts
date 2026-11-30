import { describe, expect, it } from "vitest";
import { frameworkCatalog, generate, modules } from "../src";
import type { FrameworkId } from "../src";
import { docsLinks } from "../src/docs-links";
import { selection } from "./helpers";

async function files(framework: FrameworkId, mods: string[]) {
  const result = await generate(
    selection({ framework, language: "ts", modules: mods }),
  );
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.files;
}

describe("home page stack guide", () => {
  it("has a docs entry for every framework and module", () => {
    for (const { id } of frameworkCatalog) expect(docsLinks).toHaveProperty(id);
    for (const { id } of modules) expect(docsLinks).toHaveProperty(id);
    for (const url of Object.values(docsLinks))
      if (url) expect(url).toMatch(/^https:\/\//);
  });

  it("lists the framework, TypeScript and the modules in configurator order", async () => {
    const app = (await files("react", ["vitest", "zustand", "tailwind"])).get(
      "src/App.tsx",
    );
    const names = [...(app ?? "").matchAll(/name: "([^"]+)"/g)].map(
      (m) => m[1],
    );
    expect(names).toEqual([
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "Vitest",
    ]);
    expect(app).toContain("{stack.map((tool) => (");
    expect(app).toContain("Edit <code>src/App.tsx</code>");
  });

  it("only suggests the checks the project has", async () => {
    const bare = (await files("react", [])).get("src/App.tsx") ?? "";
    expect(bare).not.toContain("Run the tests");
    expect(bare).not.toContain("Check the code");
    const checked =
      (await files("react", ["vitest", "eslint"])).get("src/App.tsx") ?? "";
    expect(checked).toContain("Run the tests with");
    expect(checked).toContain("Check the code with");
  });

  it("loops the way each framework's templates do", async () => {
    expect((await files("vue", [])).get("src/App.vue")).toContain(
      'v-for="tool in stack"',
    );
    expect((await files("svelte", [])).get("src/App.svelte")).toContain(
      "{#each stack as tool (tool.name)}",
    );
    const angular = await files("angular", []);
    expect(angular.get("src/app/pages/home/home.html")).toContain(
      "@for (tool of stack; track tool.name) {",
    );
    expect(angular.get("src/app/pages/home/home.ts")).toContain(
      "protected readonly stack = [",
    );
    expect((await files("next", [])).get("app/page.tsx")).toContain(
      "Edit <code>app/page.tsx</code>",
    );
    expect((await files("astro", [])).get("src/pages/index.astro")).toContain(
      'href="https://docs.astro.build"',
    );
  });
});

describe("README credit", () => {
  it("ends the repository's README with a link to pickstack, once", async () => {
    const credit = "Created with [pickstack](https://pickstack.online).";
    for (const mods of [
      [],
      ["turborepo"],
      ["express"],
      ["module-federation"],
    ]) {
      const all = await files("react", mods);
      expect(all.get("README.md")?.trimEnd().endsWith(credit)).toBe(true);
      const nested = [...all].filter(
        ([path, content]) => path !== "README.md" && content.includes(credit),
      );
      expect(nested).toEqual([]);
    }
  });
});
