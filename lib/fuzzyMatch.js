/**
 * Calculates the edit distance between two strings.
 * @param {string} a First string.
 * @param {string} b Second string.
 * @returns {number} Minimum insertions, deletions, and substitutions required.
 */
export function levenshteinDistance(a, b) {
  const left = Array.from(String(a ?? ""));
  const right = Array.from(String(b ?? ""));
  let previous = Array.from({ length: right.length + 1 }, (_, index) => index);

  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      const substitution = previous[column - 1] + Number(left[row - 1] !== right[column - 1]);
      current[column] = Math.min(previous[column] + 1, current[column - 1] + 1, substitution);
    }
    previous = current;
  }
  return previous[right.length];
}

function normalize(value) {
  if (typeof value !== "string") return "";
  let normalized = value.trim().toLowerCase().replace(/^\/+/, "");
  while (normalized.endsWith("/")) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

function scoreVariant(query, variant) {
  if (!variant) return 0;
  const distance = levenshteinDistance(query, variant);
  const similarity = 1 - distance / Math.max(query.length, variant.length);
  const isPrefix = query.startsWith(variant) || variant.startsWith(query);
  return Math.min(1, similarity * 0.75 + (isPrefix ? 0.25 : 0));
}

/**
 * Ranks routes by normalized edit distance, prefix fit, and alias matches.
 * @param {string} rawQuery User-entered route query.
 * @param {Array<{path: string, title: string, description: string, aliases: string[]}>} routeList Candidate routes.
 * @param {number} [limit=4] Maximum number of suggestions.
 * @returns {Array<{path: string, title: string, description: string, aliases: string[], confidence: number}>} Ranked suggestions.
 */
export function suggestRoutes(rawQuery, routeList, limit = 4) {
  const query = normalize(rawQuery);
  if (!query || !Array.isArray(routeList)) return [];
  const count = Number.isFinite(limit) ? Math.max(0, Math.floor(limit)) : 0;
  if (count === 0) return [];

  return routeList
    .map((route) => {
      const aliases = Array.isArray(route.aliases) ? route.aliases : [];
      const variants = [normalize(route.path), ...aliases.map(normalize)];
      const confidence = Math.max(...variants.map((variant) => scoreVariant(query, variant)));
      return { ...route, confidence };
    })
    .sort((a, b) => b.confidence - a.confidence || a.path.localeCompare(b.path))
    .slice(0, count);
}
