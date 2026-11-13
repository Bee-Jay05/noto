
import type { JSONContent } from '@tiptap/core'

/**
 * Recursively extracts readable text from Tiptap JSON content.
 */
function extractText(node: JSONContent): string {
  const currentText = node.type === 'text' ? node.text ?? '' : ''

  const childText =
    node.content
      ?.map((child) => extractText(child))
      .filter(Boolean)
      .join(' ') ?? ''

  return [currentText, childText].filter(Boolean).join(' ')
}

/**
 * Returns a short excerpt around the first matching search term.
 */
export function getNoteExcerpt(
  content: JSONContent | null,
  query: string,
  maxLength = 140
): string {
  if (!content) return ''

  const text = extractText(content).replace(/\s+/g, ' ').trim()

  if (!text) return ''

  const terms = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (terms.length === 0) {
    return text.slice(0, maxLength) + (text.length > maxLength ? '…' : '')
  }

  const lowerText = text.toLowerCase()

  const matchPositions = terms
    .map((term) => lowerText.indexOf(term.toLowerCase()))
    .filter((position) => position !== -1)

  if (matchPositions.length === 0) {
    return text.slice(0, maxLength) + (text.length > maxLength ? '…' : '')
  }

  const firstMatch = Math.min(...matchPositions)

  const contextLength = Math.floor(maxLength / 2)
  let start = Math.max(0, firstMatch - contextLength)
  let end = Math.min(text.length, start + maxLength)

  if (end - start < maxLength) {
    start = Math.max(0, end - maxLength)
  }

  const excerpt = text.slice(start, end).trim()

  return `${start > 0 ? '…' : ''}${excerpt}${end < text.length ? '…' : ''}`
}
