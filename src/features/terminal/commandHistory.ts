export function findHistoryMatch(
  history: string[],
  query: string,
  startFromNewestIndex = 0,
): { match: string; index: number } | null {
  if (!history.length) return null
  if (!query) {
    const idx = history.length - 1 - startFromNewestIndex
    if (idx >= 0 && idx < history.length) {
      return { match: history[idx], index: idx }
    }
    return null
  }
  const lower = query.toLowerCase()
  let skipped = 0
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].toLowerCase().includes(lower)) {
      if (skipped >= startFromNewestIndex) {
        return { match: history[i], index: i }
      }
      skipped++
    }
  }
  return null
}
