import type { Property } from "./properties";

type SearchableProperty = Pick<Property, "title" | "location" | "type" | "status">;

type MarketplaceFilters = {
  type: string;
  status: string;
  query: string;
};

function normalize(value: string | null | undefined) {
  return (value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .trim();
}

/** Filters only supplied current database rows; never introduces fallback listings. */
export function filterMarketplaceProperties<T extends SearchableProperty>(
  properties: readonly T[],
  { type, status, query }: MarketplaceFilters,
): T[] {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return properties.filter((property) => {
    if (type !== "الكل" && property.type !== type) return false;
    if (status !== "الكل" && property.status !== status) return false;
    const searchable = [property.title, property.location, property.type]
      .map(normalize)
      .join(" ");
    return terms.every((term) => searchable.includes(term));
  });
}
