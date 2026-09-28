import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { JSONContent } from '@tiptap/core'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Extract readable plain text from a Tiptap JSON document.
 */
export function extractPlainText(json: JSONContent): string {
  const text: string[] = []

  function walk(node: JSONContent) {
    if (node.text) {
      text.push(node.text)
    }

    if (node.content) {
      node.content.forEach(walk)
    }
  }

  walk(json)

  return text.join(' ').replace(/\s+/g, ' ').trim()
}

/**
 * Count words in a plain-text string.
 */
export function countWords(text: string): number {
  if (!text.trim()) return 0

  return text.trim().split(/\s+/).length
}

/**
 * Creates a debounced function that delays execution until after
 * the specified delay (ms) has elapsed since the last invocation.
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}