// Match tokens independently: brand + model, punctuation, and Cyrillic aliases.
const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[^a-zа-я0-9]/g, "");
export function matchesSearch(query, text) {
  const haystack = normalize(text);
  return query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(normalize(token)));
}
