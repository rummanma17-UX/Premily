const DIVISION_SEARCH_ALIASES: Record<string, string[]> = {
  "Barishal": ["Barisal"],
  "Chattogram": ["Chittagong"],
};

const DISTRICT_SEARCH_ALIASES: Record<string, string[]> = {
  "Barishal": ["Barisal"],
  "Bogura": ["Bogra"],
  "Chapai Nawabganj": ["Chapainawabganj", "Nawabganj", "Nawabgonj"],
  "Chapainawabganj": ["Chapai Nawabganj", "Nawabganj", "Nawabgonj"],
  "Chattogram": ["Chittagong"],
  "Cox's Bazar": ["Cox Bazar", "Coxs Bazar", "CoxBazar"],
  "Cumilla": ["Comilla"],
  "Jashore": ["Jessore"],
};

function normalizeDistrictSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

/**
 * Matches a district using forgiving, order-independent search.
 * Supports partial words, division names, punctuation/spacing variants,
 * and familiar alternate spellings of several Bangladesh district names.
 */
export function matchesDistrictSearch(
  districtName: string,
  division: string | undefined,
  query: string,
): boolean {
  const ignoredTerms = new Set(["district", "districts", "division", "zila", "zillah"]);
  const terms = query
    .trim()
    .split(/\s+/)
    .map(normalizeDistrictSearchText)
    .filter((term) => term && !ignoredTerms.has(term));

  if (terms.length === 0) return true;

  const aliases = DISTRICT_SEARCH_ALIASES[districtName] ?? [];
  const divisionAliases = division ? DIVISION_SEARCH_ALIASES[division] ?? [] : [];
  const searchableText = [
    districtName,
    division ?? "",
    ...aliases,
    ...divisionAliases,
  ]
    .map(normalizeDistrictSearchText)
    .join(" ");

  return terms.every((term) => searchableText.includes(term));
}
