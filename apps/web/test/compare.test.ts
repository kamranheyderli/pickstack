import { describe, expect, it } from "vitest";
import { compareProjects, packageCount } from "../src/lib/compare";

const pkg = (deps: Record<string, string>, dev: Record<string, string> = {}) =>
  JSON.stringify({ dependencies: deps, devDependencies: dev });

describe("compareProjects", () => {
  const a = new Map([
    [
      "package.json",
      pkg({ react: "^19.2.0", zustand: "^5.0.0" }, { vite: "^8.0.0" }),
    ],
    ["src/App.tsx", "a"],
    ["src/store.ts", "s"],
    ["README.md", "same"],
  ]);
  const b = new Map([
    ["web/package.json", pkg({ react: "^19.2.0" }, { vite: "^8.0.0" })],
    ["server/package.json", pkg({ express: "^5.1.0" })],
    ["web/src/App.tsx", "b"],
    ["README.md", "same"],
  ]);

  it("lines up packages by folder and name, an app in web/ as if at the root", () => {
    const { packages } = compareProjects(a, b);
    expect(packages).toEqual([
      { name: "react", where: "", dev: false, a: "^19.2.0", b: "^19.2.0" },
      { name: "vite", where: "", dev: true, a: "^8.0.0", b: "^8.0.0" },
      { name: "zustand", where: "", dev: false, a: "^5.0.0" },
      { name: "express", where: "server", dev: false, b: "^5.1.0" },
    ]);
    expect(packageCount(packages, "a")).toBe(3);
    expect(packageCount(packages, "b")).toBe(3);
  });

  it("shows a version change in one row, and a runtime dependency on either side as one", () => {
    const { packages } = compareProjects(
      new Map([["package.json", pkg({}, { typescript: "^5.9.0" })]]),
      new Map([["package.json", pkg({ typescript: "^6.0.0" })]]),
    );
    expect(packages).toEqual([
      { name: "typescript", where: "", dev: false, a: "^5.9.0", b: "^6.0.0" },
    ]);
  });

  it("splits files into only in one, changed and the same", () => {
    expect(compareProjects(a, b).files).toEqual({
      onlyA: ["src/store.ts"],
      onlyB: ["server/package.json"],
      changed: ["package.json", "src/App.tsx"],
      same: 1,
    });
  });
});
