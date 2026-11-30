import { describe, expect, it } from "vitest";
import { parseAddArgs } from "../src/add";

describe("parseAddArgs", () => {
  it("takes modules separated by spaces or commas", () => {
    expect(parseAddArgs(["zustand", "vitest,eslint"])).toEqual({
      modules: ["zustand", "vitest", "eslint"],
      dir: ".",
      dryRun: false,
      install: true,
      yes: false,
    });
  });

  it("reads the project folder, --dry-run, --no-install and --yes", () => {
    expect(
      parseAddArgs([
        "tailwind",
        "--dir",
        "my-app",
        "--dry-run",
        "--no-install",
        "-y",
      ]),
    ).toEqual({
      modules: ["tailwind"],
      dir: "my-app",
      dryRun: true,
      install: false,
      yes: true,
    });
  });

  it("asks for at least one module", () => {
    expect(() => parseAddArgs(["--dry-run"])).toThrow(/Name the modules/);
  });
});
