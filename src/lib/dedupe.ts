// Every generation saves its suggestions as new rows, so popular spots pile up
// as near-identical copies ("Walk the High Line", "Stroll the High Line!").
// These helpers collapse them so each place is listed once.

const LEADING_VERBS =
  /^(?:(?:go|take|enjoy|explore|visit|walk|stroll|wander|see|tour|check out|discover|catch|watch|hike|bike|ride|relax|picnic|people[- ]watch|browse|admire|experience|attend|listen to|hear|sample|shop|find|head to|spend time)\b(?:\s+(?:a|an|the|at|in|on|along|across|around|through|over|by|to)\b)*\s*)+/;

export function suggestionKey(title: string) {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(LEADING_VERBS, "")
    .replace(/^(?:a|an|the|free)\s+/, "")
    .trim();
}

// Keeps the highest-scoring copy of each place (newest on a tie), in the
// original order of the kept items.
export function dedupeSuggestions<T extends { id: number; title: string; score: number }>(
  items: T[]
): T[] {
  const best = new Map<string, T>();
  for (const item of items) {
    const key = suggestionKey(item.title) || `id:${item.id}`;
    const current = best.get(key);
    if (!current || item.score > current.score || (item.score === current.score && item.id > current.id)) {
      best.set(key, item);
    }
  }
  const kept = new Set(best.values());
  return items.filter((item) => kept.has(item));
}
