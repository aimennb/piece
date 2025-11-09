import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";

describe("parseCsv", () => {
  it("parses simple csv rows", () => {
    const rows = parseCsv("name,sku\nFoo,F001\nBar,B002");

    expect(rows).toEqual([
      { name: "Foo", sku: "F001" },
      { name: "Bar", sku: "B002" }
    ]);
  });

  it("handles quoted fields with commas", () => {
    const rows = parseCsv('name,description\n"Brake, front","Fits 2010 models"');

    expect(rows).toEqual([
      { name: "Brake, front", description: "Fits 2010 models" }
    ]);
  });

  it("unescapes double quotes within quoted fields", () => {
    const rows = parseCsv('name,description\n"Mirror","5\" wide"');

    expect(rows).toEqual([
      { name: "Mirror", description: '5" wide' }
    ]);
  });

  it("ignores blank trailing lines", () => {
    const rows = parseCsv("name,sku\nFoo,F001\n\n");

    expect(rows).toEqual([{ name: "Foo", sku: "F001" }]);
  });
});
