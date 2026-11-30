import type { Selection } from "@stackforge/core";
import { describe, expect, it } from "vitest";
import { architecture } from "../src/lib/architecture";

const selection = (
  framework: Selection["framework"],
  modules: string[],
): Selection => ({
  name: "app",
  framework,
  language: "ts",
  packageManager: "npm",
  modules,
});

describe("architecture", () => {
  it("is just the app for a frontend stack, with its parts and tools", () => {
    const arch = architecture(
      selection("react", ["tailwind", "zustand", "vitest", "eslint"]),
      ["tailwind", "zustand", "vitest", "eslint"],
    );
    expect(arch.app).toEqual({
      id: "react",
      name: "React",
      parts: ["Tailwind CSS", "Zustand"],
    });
    expect(arch.api).toBeUndefined();
    expect(arch.database).toBeUndefined();
    expect(arch.services).toEqual([]);
    expect(arch.tooling).toEqual(["Vitest", "ESLint"]);
  });

  it("puts an API, its database and sign-in behind an SPA", () => {
    const modules = ["express", "mongodb", "better-auth", "sentry", "vercel"];
    const arch = architecture(selection("react", modules), modules);
    expect(arch.api).toEqual({
      id: "express",
      name: "Express",
      parts: [],
      kind: "proxied",
    });
    expect(arch.database?.name).toBe("MongoDB");
    expect(arch.auth?.name).toBe("Better Auth");
    expect(arch.services.map((s) => s.name)).toEqual(["Sentry"]);
    expect(arch.deploy?.name).toBe("Vercel");
  });

  it("uses a meta-framework's own server routes for its database", () => {
    const arch = architecture(selection("next", ["drizzle"]), ["drizzle"]);
    expect(arch.api).toEqual({
      id: "next",
      name: "Next.js",
      parts: [],
      kind: "routes",
    });
    expect(arch.database?.name).toBe("PostgreSQL (Drizzle)");
  });

  it("streams an AI chat through server routes to the model", () => {
    const arch = architecture(selection("next", ["ai-chat"]), ["ai-chat"]);
    expect(arch.api?.kind).toBe("routes");
    expect(arch.database).toBeUndefined();
    expect(arch.services.map((s) => s.name)).toEqual(["AI chat"]);
  });

  it("counts modules pulled in automatically, once", () => {
    const arch = architecture(selection("react", ["shadcn"]), [
      "shadcn",
      "tailwind",
      "shadcn",
    ]);
    expect(arch.app.parts).toEqual(["shadcn/ui", "Tailwind CSS"]);
  });
});
