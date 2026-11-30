import { describe, expect, it } from "vitest";
import { parseAddArgs } from "../src/add";

describe("parseAddArgs", () => {
  it("takes modules separated by spaces or commas", () => {
    expect(parseAddArgs(["zustand", "vitest,eslint"])).toEqual({
      modules: ["zustand", "vitest", "eslint"],
      dir: ".",
      dryRun: false,
    });
  });

  it("reads the project folder and --dry-run", () => {
    expect(parseAddArgs(["tailwind", "--dir", "my-app", "--dry-run"])).toEqual({
      modules: ["tailwind"],
      dir: "my-app",
      dryRun: true,
    });
  });

  it("asks for at least one module", () => {
    expect(() => parseAddArgs(["--dry-run"])).toThrow(/Name the modules/);
  });
});
