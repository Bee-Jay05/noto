'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Archive,
  ArchiveRestore,
  ChevronRight,
  MoreHorizontal,
  Palette,
  Pencil,
  Pin,
  PinOff,
  Trash2,
} from 'lucide-react'

import { Card } from '@/components/ui/card'
import { STICKY_COLORS } from '@/types'
import type { NoteWithTags, StickyColorName } from '@/types'
import { countWords, extractPlainText } from '@/lib/utils'

interface NoteCardProps {
  note: NoteWithTags
  onEdit?: () => void
  onTogglePin?: () => void
  onToggleArchive?: () => void
  onDelete?: () => void
  onChangeColor?: () => void
  compact?: boolean
}

export function NoteCard({
  note,
  onEdit,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onChangeColor,
  compact = false,
}: NoteCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
  })

  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const bgColor =
    STICKY_COLORS[note.color as StickyColorName]?.bg ||
    STICKY_COLORS.default.bg

  const textColor =
    STICKY_COLORS[note.color as StickyColorName]?.text ||
    STICKY_COLORS.default.text

  const plainText = note.content ? extractPlainText(note.content) : ''

  const preview =
    plainText.length > 120
      ? `${plainText.slice(0, 120).trim()}...`
      : plainText

  const wordCount = countWords(plainText)

  const formattedDate = new Date(note.createdAt).toLocaleDateString(
    'en-US',
    {
      month: 'short',
      day: 'numeric',
    }
  )

  const updateMenuPosition = () => {
    if (!menuButtonRef.current || !menuRef.current) return

    const buttonRect = menuButtonRef.current.getBoundingClientRect()
    const menuRect = menuRef.current.getBoundingClientRect()

    const gap = 8

    let top = buttonRect.bottom + gap
    let left = buttonRect.right - menuRect.width

    if (top + menuRect.height > window.innerHeight - 12) {
      top = buttonRect.top - menuRect.height - gap
    }

    if (left < 12) {
      left = 12
    }

    if (left + menuRect.width > window.innerWidth - 12) {
      left = window.innerWidth - menuRect.width - 12
    }

    setMenuPosition({
      top,
      left,
    })
  }

  useEffect(() => {
    if (!isMenuOpen) return

    updateMenuPosition()

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node

      if (
        menuRef.current?.contains(target) ||
        menuButtonRef.current?.contains(target)
      ) {
        return
      }

      setIsMenuOpen(false)
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    const handleReposition = () => {
      updateMenuPosition()
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    window.addEventListener('resize', handleReposition)
    window.addEventListener('scroll', handleReposition, true)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
      window.removeEventListener('resize', handleReposition)
      window.removeEventListener('scroll', handleReposition, true)
    }
  }, [isMenuOpen])

  const handleMenuAction = (action?: () => void) => {
    setIsMenuOpen(false)
    action?.()
  }

  if (compact) {
    return (
      <>
        <Card
          className="group relative overflow-visible rounded-xl border border-black/8 bg-white p-0 transition-colors hover:border-black/14"
          style={{
            color: textColor,
          }}
        >
          {/* Color accent */}
          <div
            className="absolute inset-y-0 left-0 w-1 rounded-l-xl"
            style={{
              backgroundColor: bgColor,
            }}
          />

          <div className="flex items-center gap-4 px-5 py-3.5">
            {/* Title */}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onEdit?.()
              }}
              className="min-w-0 flex-1 text-left"
            >
              <h3 className="truncate text-[15px] font-semibold text-gray-900 transition-colors hover:text-gray-600">
                {note.title || 'Untitled'}
              </h3>
            </button>

            {/* Date */}
            <span className="hidden shrink-0 text-[11px] font-medium text-gray-400 sm:block">
              {formattedDate}
            </span>

            {/* Pin indicator */}
            {note.isPinned && (
              <Pin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
            )}

            {/* Menu */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setIsMenuOpen((open) => !open)
              }}
              className="shrink-0 rounded-lg p-1.5 text-gray-400 opacity-0 transition-all hover:bg-gray-100 hover:text-gray-700 group-hover:opacity-100 focus:opacity-100"
              aria-label="Note actions"
              aria-expanded={isMenuOpen}
            >
              <MoreHorizontal className="h-4.5 w-4.5" />
            </button>
          </div>
        </Card>

        {/* Floating menu */}
        {isMenuOpen &&
          createPortal(
            <div
              ref={menuRef}
              className="fixed z-9999 w-48 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
              style={{
                top: menuPosition.top,
                left: menuPosition.left,
              }}
            >
              <button
                type="button"
                onClick={() => handleMenuAction(onEdit)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Pencil className="h-4 w-4" />
                Edit
              </button>

              <button
                type="button"
                onClick={() => handleMenuAction(onTogglePin)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                {note.isPinned ? (
                  <PinOff className="h-4 w-4" />
                ) : (
                  <Pin className="h-4 w-4" />
                )}
                {note.isPinned ? 'Unpin' : 'Pin'}
              </button>

              <button
                type="button"
                onClick={() => handleMenuAction(onToggleArchive)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                {note.isArchived ? (
                  <ArchiveRestore className="h-4 w-4" />
                ) : (
                  <Archive className="h-4 w-4" />
                )}
                {note.isArchived ? 'Unarchive' : 'Archive'}
              </button>

              <button
                type="button"
                onClick={() => handleMenuAction(onChangeColor)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Palette className="h-4 w-4" />
                Change color
              </button>

              <div className="my-1 border-t border-gray-100" />

              <button
                type="button"
                onClick={() => handleMenuAction(onDelete)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>,
            document.body
          )}
      </>
    )
  }

  return (
    <>
      <Card
        className="group relative overflow-visible rounded-xl border border-black/8 bg-white p-0 transition-colors hover:border-black/14"
        style={{
          color: textColor,
        }}
      >
        {/* Color accent */}
        <div
          className="absolute inset-y-0 left-0 w-1 rounded-l-xl"
          style={{
            backgroundColor: bgColor,
          }}
        />

        <div className="relative px-5 py-4">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onEdit?.()
                }}
                className="block max-w-full text-left"
              >
                <h3 className="truncate text-[16px] font-semibold leading-5 tracking-[-0.01em] text-gray-900 transition-colors hover:text-gray-600">
                  {note.title || 'Untitled'}
                </h3>
              </button>

              {preview ? (
                <p className="mt-1.5 line-clamp-2 max-w-3xl text-[13px] leading-[1.45] text-gray-500">
                  {preview}
                </p>
              ) : (
                <p className="mt-1.5 text-[13px] leading-[1.45] text-gray-400">
                  No content
                </p>
              )}
            </div>

            {/* Menu */}
            <button
              ref={menuButtonRef}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setIsMenuOpen((open) => !open)
              }}
              className="shrink-0 rounded-lg p-1.5 text-gray-400 opacity-0 transition-all hover:bg-gray-100 hover:text-gray-700 group-hover:opacity-100 focus:opacity-100"
              aria-label="Note actions"
              aria-expanded={isMenuOpen}
            >
              <MoreHorizontal className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Tags */}
          {note.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {note.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-md bg-black/6 px-2 py-0.5 text-[11px] font-medium text-gray-600"
                >
                  {tag.name}
                </span>
              ))}

              {note.tags.length > 3 && (
                <span className="text-[11px] text-gray-400">
                  +{note.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-3 flex items-center gap-2 text-[11px] font-medium text-gray-400">
            <span>{formattedDate}</span>

            <span className="text-gray-300">·</span>

            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>

            {note.isPinned && (
              <>
                <span className="text-gray-300">·</span>

                <Pin className="h-3 w-3 fill-current" />
              </>
            )}

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onEdit?.()
              }}
              className="ml-auto flex items-center gap-1 text-gray-400 opacity-0 transition-opacity hover:text-gray-700 group-hover:opacity-100"
            >
              <span>Edit</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </Card>

      {/* Floating menu */}
      {isMenuOpen &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-9999 w-48 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
            style={{
              top: menuPosition.top,
              left: menuPosition.left,
            }}
          >
            <button
              type="button"
              onClick={() => handleMenuAction(onEdit)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleMenuAction(onTogglePin)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              {note.isPinned ? (
                <PinOff className="h-4 w-4" />
              ) : (
                <Pin className="h-4 w-4" />
              )}

              {note.isPinned ? 'Unpin' : 'Pin'}
            </button>

            <button
              type="button"
              onClick={() => handleMenuAction(onToggleArchive)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              {note.isArchived ? (
                <ArchiveRestore className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              )}

              {note.isArchived ? 'Unarchive' : 'Archive'}
            </button>

            <button
              type="button"
              onClick={() => handleMenuAction(onChangeColor)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Palette className="h-4 w-4" />
              Change color
            </button>

            <div className="my-1 border-t border-gray-100" />

            <button
              type="button"
              onClick={() => handleMenuAction(onDelete)}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>,
          document.body
        )}
    </>
  )
}