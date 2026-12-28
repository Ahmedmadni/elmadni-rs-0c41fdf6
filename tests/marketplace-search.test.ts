import { describe, expect, it } from "vitest";
import { filterMarketplaceProperties } from "../src/lib/marketplace-search";

const rows = [
  { id: "a", title: "عرض سكني مستقل", location: "القاهرة", type: "فيلا", status: "للبيع" },
  { id: "b", title: "وحدة تجريبية", location: "الإسكندرية", type: "شقة", status: "للإيجار" },
  { id: "c", title: "عرض COMMERCIAL", location: null, type: "تاون هاوس", status: "للبيع" },
];
const filter = (query: string, type = "الكل", status = "الكل") =>
  filterMarketplaceProperties(rows, { type, status, query }).map((row) => row.id);

describe("marketplace property search", () => {
  it("finds a property by its type without that word in its title or location", () => {
    expect(filter("فيلا")).toEqual(["a"]);
  });
  it("handles Arabic spelling marks, leading whitespace, mixed type/location, and case", () => {
    expect(filter("  فِيلَا    القاهرة ")).toEqual(["a"]);
    expect(filter("شقة الاسكندرية")).toEqual(["b"]);
    expect(filter("commercial")).toEqual(["c"]);
    expect(filter("تاون هاوس")).toEqual(["c"]);
  });
  it("combines chips and query instead of ignoring type or status selections", () => {
    expect(filter("القاهرة", "فيلا", "للبيع")).toEqual(["a"]);
    expect(filter("فيلا", "شقة")).toEqual([]);
    expect(filter("فيلا", "الكل", "للإيجار")).toEqual([]);
  });
  it("distinguishes a blank query from no matches and preserves input ordering", () => {
    expect(filter("    ")).toEqual(["a", "b", "c"]);
    expect(filter("غير مطابق")).toEqual([]);
    expect(filterMarketplaceProperties([], { type: "الكل", status: "الكل", query: "" })).toEqual([]);
  });
});
