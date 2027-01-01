import { categories, categoryAliases } from "./taxonomy.mjs";

export { categories };


export function normalizeSearchText(value) {
  return String(value ?? "")
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u0640]/gu, "")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآٱ]/gu, "ا")
    .replace(/ى/gu, "ي")
    .replace(/[’']/gu, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

function isCloseToken(queryToken, candidateToken) {
  if (candidateToken.startsWith(queryToken)) return true;
  if (queryToken.length < 4 || candidateToken.length < 4) return false;
  if (Math.abs(queryToken.length - candidateToken.length) > 1) return false;

  let previousPrevious = null;
  let previous = Array.from({ length: candidateToken.length + 1 }, (_, index) => index);
  for (let row = 1; row <= queryToken.length; row += 1) {
    const current = [row];
    let rowMinimum = row;
    for (let column = 1; column <= candidateToken.length; column += 1) {
      const cost = queryToken[row - 1] === candidateToken[column - 1] ? 0 : 1;
      let value = Math.min(
        current[column - 1] + 1,
        previous[column] + 1,
        previous[column - 1] + cost
      );

      // Count one adjacent character transposition as a single typo.
      if (
        previousPrevious &&
        row > 1 &&
        column > 1 &&
        queryToken[row - 1] === candidateToken[column - 2] &&
        queryToken[row - 2] === candidateToken[column - 1]
      ) {
        value = Math.min(value, previousPrevious[column - 2] + 1);
      }

      current[column] = value;
      rowMinimum = Math.min(rowMinimum, value);
    }
    if (rowMinimum > 1) return false;
    previousPrevious = previous;
    previous = current;
  }
  return previous[candidateToken.length] <= 1;
}

export function searchCategories(items, query) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return items;

  const terms = normalizedQuery.split(" ");
  return items.filter((category) => {
    const searchable = normalizeSearchText([
      category.ar,
      category.fr,
      ...(categoryAliases[category.id] || []),
      ...(category.subcategories || []).flatMap((item) => [item.ar, item.fr])
    ].join(" "));
    if (searchable.includes(normalizedQuery)) return true;

    const words = searchable.split(" ");
    return terms.every((term) => words.some((word) => isCloseToken(term, word)));
  });
}
