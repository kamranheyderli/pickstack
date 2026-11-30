import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  generate,
  mergePackageJson,
  MANIFEST_PATH,
  parseManifest,
  planAdd,
  sha256,
  type Manifest,
} from "../src";
import { selection } from "./helpers";

async function project(modules: string[] = []) {
  const result = await generate(selection({ framework: "react", modules }));
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  const parsed = parseManifest(result.files.get(MANIFEST_PATH) ?? "");
  if (!parsed.ok) throw new Error(parsed.error);
  return { files: new Map(result.files), manifest: parsed.manifest };
}

const actions = (files: { path: string; action: string }[]) =>
  Object.fromEntries(files.map((f) => [f.path, f.action]));

describe("sha256", () => {
  it("matches Node's, for ASCII, multi-byte text and block edges", () => {
    for (const text of ["", "abc", "ə ✓ 🚀\n", "x".repeat(55), "x".repeat(64)])
      expect(sha256(text)).toBe(
        createHash("sha256").update(text, "utf8").digest("hex"),
      );
  });
});

describe("pickstack.json", () => {
  it("records the selection, the year and every other file's hash", async () => {
    const { files, manifest } = await project(["tailwind"]);
    expect(manifest.selection).toMatchObject({
      framework: "react",
      modules: ["tailwind"],
      year: 2026,
    });
    const paths = [...files.keys()].filter((p) => p !== MANIFEST_PATH);
    expect(Object.keys(manifest.files).sort()).toEqual(paths.sort());
    expect(manifest.files["src/App.tsx"]).toBe(
      sha256(files.get("src/App.tsx") ?? ""),
    );
  });

  it("can be left out", async () => {
    const result = await generate(selection({}), { manifest: false });
    expect(result.ok && result.files.has(MANIFEST_PATH)).toBe(false);
  });

  it("is checked when read", () => {
    expect(parseManifest("{").ok).toBe(false);
    expect(parseManifest('{"version":2}').ok).toBe(false);
  });
});

describe("planAdd", () => {
  it("writes new files and replaces the ones the user never touched", async () => {
    const { files, manifest } = await project();
    const plan = await planAdd(manifest, (p) => files.get(p), ["zustand"]);
    if (!plan.ok) throw new Error(plan.errors.join());
    const by = actions(plan.files);
    expect(by["src/store/useCounterStore.ts"]).toBe("create");
    expect(by["src/components/Counter.tsx"]).toBe("update");
    expect(by["index.html"]).toBe("unchanged");
    expect(Object.values(by)).not.toContain("conflict");
    expect(plan.selection.modules).toEqual(["zustand"]);
    expect(parseManifest(plan.manifest).ok).toBe(true);
  });

  it("leaves edited and deleted files alone, and merges an edited package.json", async () => {
    const { files, manifest } = await project();
    files.set("src/components/Counter.tsx", "// mine\n");
    files.delete("src/App.tsx");
    files.set(
      "package.json",
      (files.get("package.json") ?? "").replace(
        '"private"',
        '"author": "me",\n  "private"',
      ),
    );
    const plan = await planAdd(manifest, (p) => files.get(p), ["zustand"]);
    if (!plan.ok) throw new Error(plan.errors.join());
    const by = actions(plan.files);
    expect(by["src/components/Counter.tsx"]).toBe("conflict");
    expect(by["src/App.tsx"]).toBe("skip");
    expect(by["package.json"]).toBe("merge");
  });

  it("refuses modules already there and ones that move the app into a folder", async () => {
    const { files, manifest } = await project(["tailwind"]);
    expect(
      (await planAdd(manifest, (p) => files.get(p), ["tailwind"])).ok,
    ).toBe(false);
    const server = await planAdd(manifest, (p) => files.get(p), ["express"]);
    expect(server.ok).toBe(false);
    if (!server.ok) expect(server.errors[0]).toContain("layout");
  });

  it("removes generated files the new stack drops, unless the user edited them", async () => {
    const { files, manifest } = await project();
    const withOld: Manifest = {
      ...manifest,
      files: { ...manifest.files, "old.txt": sha256("generated\n") },
    };
    files.set("old.txt", "generated\n");
    const plan = await planAdd(withOld, (p) => files.get(p), ["zustand"]);
    if (!plan.ok) throw new Error(plan.errors.join());
    expect(actions(plan.files)["old.txt"]).toBe("remove");
    files.set("old.txt", "mine\n");
    const kept = await planAdd(withOld, (p) => files.get(p), ["zustand"]);
    if (!kept.ok) throw new Error(kept.errors.join());
    expect(actions(kept.files)["old.txt"]).toBe("keep");
  });
});

describe("mergePackageJson", () => {
  it("keeps the user's edits and adds what the new stack needs", async () => {
    const mine = JSON.stringify({
      name: "my-app",
      author: "me",
      scripts: { dev: "vite --open", deploy: "./deploy.sh" },
      dependencies: { react: "^19.0.0", lodash: "^4.17.21" },
    });
    const generated = JSON.stringify({
      name: "my-app",
      scripts: { dev: "vite", test: "vitest" },
      dependencies: { react: "^19.3.1", zustand: "^5.0.0" },
      devDependencies: { vitest: "^4.0.0" },
    });
    const merged = JSON.parse(await mergePackageJson(mine, generated));
    expect(merged.author).toBe("me");
    expect(merged.scripts).toEqual({
      dev: "vite --open",
      deploy: "./deploy.sh",
      test: "vitest",
    });
    expect(Object.keys(merged.dependencies)).toEqual([
      "lodash",
      "react",
      "zustand",
    ]);
    expect(merged.dependencies.react).toBe("^19.0.0");
    expect(merged.devDependencies).toEqual({ vitest: "^4.0.0" });
  });
});
