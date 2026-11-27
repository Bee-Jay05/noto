const BLOCK_TYPES = new Set([
  'paragraph',
  'heading',
  'blockquote',
  'codeBlock',
  'bulletList',
  'orderedList',
  'listItem',
  'table',
  'tableRow',
  'tableCell',
  'tableHeader',
])

function extractNodeText(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('')
  }

  if (typeof node !== 'object' || node === null) {
    return ''
  }

  const current = node as {
    type?: string
    text?: string
    content?: unknown[]
  }

  if (current.type === 'text') {
    return current.text ?? ''
  }

  if (current.type === 'hardBreak') {
    return '\n'
  }

  const children = extractNodeText(current.content ?? [])

  return BLOCK_TYPES.has(current.type ?? '')
    ? `${children}\n`
    : children
}

export function extractTextFromTiptap(content: unknown): string {
  return extractNodeText(content)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}