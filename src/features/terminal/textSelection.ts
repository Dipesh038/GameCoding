export interface SelectionRange {
  start: number
  end: number
}

export function getSelectionRange(
  cursor: number,
  mark: number | null,
): SelectionRange | null {
  if (mark === null) return null
  if (mark === cursor) return { start: cursor, end: cursor }
  return {
    start: Math.min(mark, cursor),
    end: Math.max(mark, cursor),
  }
}

export function getSelectedText(
  input: string,
  cursor: number,
  mark: number | null,
): string {
  const range = getSelectionRange(cursor, mark)
  if (!range) return ''
  return input.slice(range.start, range.end)
}
