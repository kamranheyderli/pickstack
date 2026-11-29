import { describe, expect, it } from "vitest";
import { modules } from "../src";
import { tradeoffs } from "../src/tradeoffs";

const locales = ["az", "en", "ru", "tr"] as const;

describe("tradeoffs", () => {
  it("are for modules that exist", () => {
    const ids = new Set(modules.map((m) => m.id));
    for (const id of Object.keys(tradeoffs)) expect(ids, id).toContain(id);
  });

  it("have pros and cons, each short and in every locale", () => {
    for (const [id, { pros, cons }] of Object.entries(tradeoffs)) {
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
