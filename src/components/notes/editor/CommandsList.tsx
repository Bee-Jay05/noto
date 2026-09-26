'use client'

// components/notes/editor/CommandsList.tsx
//
// Imperatively instantiated by SlashCommand.ts via Tiptap's ReactRenderer.
// Must be a forwardRef component — the ref exposes `onKeyDown` so the slash
// command extension can delegate keyboard events to this component without
// the DOM needing to be focused inside the popup.

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { CommandItem } from './SlashCommand'

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface CommandsListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

// Minimal subset of SuggestionProps — only what this component uses.
// Using a subset avoids importing from @tiptap/extension-suggestion while
// staying structurally compatible with what ReactRenderer passes.
interface CommandsListProps {
  items: CommandItem[]
  command: (item: CommandItem) => void
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const CommandsList = forwardRef<CommandsListRef, CommandsListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0)
    const containerRef = useRef<HTMLDivElement>(null)

    // Reset selection when the query changes and a new filtered list arrives
    useEffect(() => {
      setSelectedIndex(0)
    }, [items])

    // Keep the selected item scrolled into view inside the list
    useEffect(() => {
      const container = containerRef.current
      if (!container) return
      const active = container.children[selectedIndex] as HTMLElement | undefined
      active?.scrollIntoView({ block: 'nearest' })
    }, [selectedIndex])

    function selectItem(index: number) {
      const item = items[index]
      if (item) command(item)
    }

    // Expose keyboard handler to SlashCommand.ts render lifecycle
    useImperativeHandle(ref, () => ({
      onKeyDown({ event }) {
        if (event.key === 'ArrowUp') {
          setSelectedIndex((i) => (i - 1 + items.length) % items.length)
          return true
        }
        if (event.key === 'ArrowDown') {
          setSelectedIndex((i) => (i + 1) % items.length)
          return true
        }
        if (event.key === 'Enter') {
          selectItem(selectedIndex)
          return true
        }
        return false
      },
    }))

    if (items.length === 0) {
      return (
        <div className="w-64 bg-white rounded-xl border border-gray-200
          shadow-[0_8px_32px_rgba(0,0,0,0.12)] p-2">
          <p className="text-xs text-gray-400 px-2 py-1.5">No results</p>
        </div>
      )
    }

    return (
      <div
        ref={containerRef}
        className="w-64 bg-white rounded-xl border border-gray-200
          shadow-[0_8px_32px_rgba(0,0,0,0.12)] p-1.5 max-h-72 overflow-y-auto"
      >
        {items.map((item, index) => {
          const isSelected = index === selectedIndex
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onMouseDown={(e) => {
                // Prevent editor losing focus before command fires
                e.preventDefault()
                selectItem(index)
              }}
              onMouseEnter={() => setSelectedIndex(index)}
              className={[
                'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left',
                'transition-colors duration-100',
                isSelected ? 'bg-gray-100' : 'hover:bg-gray-50',
              ].join(' ')}
            >
              <div className={[
                'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                isSelected ? 'bg-white shadow-sm border border-gray-100' : 'bg-gray-100',
              ].join(' ')}>
                <Icon size={15} strokeWidth={1.8} className="text-gray-600" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 leading-tight">
                  {item.title}
                </p>
                <p className="text-xs text-gray-400 truncate leading-tight mt-0.5">
                  {item.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    )
  }
)

CommandsList.displayName = 'CommandsList'
export default CommandsList