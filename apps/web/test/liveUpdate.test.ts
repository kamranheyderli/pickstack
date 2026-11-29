import { describe, expect, it } from "vitest";
import { liveUpdate, manifestCovered } from "../src/lib/liveUpdate";

const manifest = (fields: Record<string, unknown>) => JSON.stringify(fields);
const base = {
  name: "app",
  scripts: { dev: "vite" },
  dependencies: { react: "19.0.0", zustand: "5.0.0" },
};
const project = {
  "package.json": manifest(base),
  "src/App.tsx": "old",
  "src/old.ts": "x",
};

describe("liveUpdate", () => {
  it("embeds when nothing is running yet", () => {
    expect(liveUpdate(null, project)).toEqual({ kind: "embed" });
  });

  it("does nothing when no file changed", () => {
    expect(liveUpdate(project, { ...project })).toEqual({ kind: "none" });
  });

  it("sends only changed, new and removed files", () => {
    const rest: Record<string, string> = { ...project };
    delete rest["src/old.ts"];
    const update = liveUpdate(project, {
      ...rest,
      "src/App.tsx": "new",
      "src/new.ts": "y",
    });
    expect(update).toEqual({
      kind: "diff",
      diff: {
        create: { "src/App.tsx": "new", "src/new.ts": "y" },
        destroy: ["src/old.ts"],
      },
      files: {
        "package.json": project["package.json"],
        "src/App.tsx": "new",
        "src/new.ts": "y",
      },
    });
  });

  it("embeds again when a package.json wants packages that aren't installed", () => {
    const added = manifest({
      ...base,
      dependencies: { ...base.dependencies, pinia: "3.0.0" },
    });
    expect(liveUpdate(project, { ...project, "package.json": added })).toEqual({
      kind: "embed",
    });
    expect(
      liveUpdate(project, { ...project, "server/package.json": "{}" }),
    ).toEqual({ kind: "embed" });
    const rest: Record<string, string> = { ...project };
    delete rest["package.json"];
    expect(liveUpdate(project, rest)).toEqual({ kind: "embed" });
  });

  it("keeps the installed package.json when a module is dropped, so picking it again is instant", () => {
    const dropped = manifest({ ...base, dependencies: { react: "19.0.0" } });
    const update = liveUpdate(project, {
      ...project,
      "package.json": dropped,
      "src/App.tsx": "new",
    });
    expect(update).toEqual({
      kind: "diff",
      diff: { create: { "src/App.tsx": "new" }, destroy: [] },
      files: { ...project, "src/App.tsx": "new" },
    });
    if (update.kind !== "diff") return;
    expect(liveUpdate(update.files, { ...update.files })).toEqual({
      kind: "none",
    });
  });
});

describe("manifestCovered", () => {
  const installed = manifest(base);

  it("ignores the name and packages that were dropped", () => {
    expect(manifestCovered(installed, manifest({ ...base, name: "b" }))).toBe(
      true,
    );
    expect(
      manifestCovered(installed, manifest({ ...base, dependencies: {} })),
    ).toBe(true);
  });

  it("needs an install for a new package, a new version or changed scripts", () => {
    expect(
      manifestCovered(
        installed,
        manifest({ ...base, devDependencies: { vitest: "4.0.0" } }),
      ),
    ).toBe(false);
    expect(
      manifestCovered(
        installed,
        manifest({ ...base, dependencies: { react: "19.1.0" } }),
      ),
    ).toBe(false);
    expect(
      manifestCovered(
        installed,
        manifest({ ...base, scripts: { dev: "next dev" } }),
      ),
    ).toBe(false);
    expect(manifestCovered(installed, "not json")).toBe(false);
  });
});
