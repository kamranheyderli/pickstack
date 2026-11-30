import { describe, expect, it } from "vitest";
import { frameworkCatalog, modules } from "../src";
import { frameworkTradeoffs } from "../src/framework-tradeoffs";
import { tradeoffs } from "../src/tradeoffs";

const locales = ["az", "en", "ru", "tr"] as const;

describe("tradeoffs", () => {
  it("cover every module, and only modules", () => {
    expect(Object.keys(tradeoffs).sort()).toEqual(
      modules.map((m) => m.id).sort(),
    );
  });

  it("cover every framework", () => {
    expect(Object.keys(frameworkTradeoffs).sort()).toEqual(
      frameworkCatalog.map((f) => f.id).sort(),
    );
  });

  it("have pros and cons, each short and in every locale", () => {
    for (const [id, { pros, cons }] of Object.entries({
      ...tradeoffs,
      ...frameworkTradeoffs,
    })) {
      expect(pros.length, id).toBeGreaterThan(0);
      expect(cons.length, id).toBeGreaterThan(0);
      for (const point of [...pros, ...cons])
        for (const locale of locales) {
          expect(point[locale].trim(), `${id} ${locale}`).not.toBe("");
          expect(point[locale].length, `${id} ${locale}`).toBeLessThanOrEqual(
            110,
          );
        }
    }
  });
});
