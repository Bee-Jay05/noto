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
          onClick={onEdit}
          className="group relative cursor-pointer overflow-visible rounded-2xl border border-zinc-200/80 bg-white p-0 shadow-[0_1px_2px_rgba(24,24,27,0.02),0_8px_24px_rgba(24,24,27,0.045)] transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300/90 hover:shadow-[0_2px_4px_rgba(24,24,27,0.03),0_14px_32px_rgba(24,24,27,0.08)]"
        >
          <div
            className="absolute inset-y-3 left-0 w-0.75 rounded-r-full"
            style={{ backgroundColor: bgColor }}
          />

          <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                onEdit?.()
              }}
              className="min-w-0 flex-1 text-left"
            >
              <h3 className="truncate text-[14px] font-semibold leading-5 tracking-tight text-zinc-900">
                {note.title || 'Untitled'}
              </h3>
              {preview && (
                <p className="mt-0.5 truncate text-[12px] leading-5 text-zinc-400">
                  {preview}
                </p>
              )}
            </button>

            {note.tags.length > 0 && (
              <span className="hidden max-w-28 shrink-0 truncate rounded-md border border-zinc-200/80 bg-zinc-50 px-2 py-1 text-[10px] font-semibold text-zinc-500 md:inline">
                {note.tags[0].name}
              </span>
            )}

            <span className="hidden shrink-0 rounded-md border border-sky-100 bg-sky-50 px-2 py-1 text-[10px] font-bold tabular-nums text-sky-700 sm:block">
              {formattedDate}
            </span>

            {note.isPinned && (
              <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <Pin className="h-3.5 w-3.5 fill-current" />
              </div>
            )}

            <button
              ref={menuButtonRef}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setIsMenuOpen((open) => !open)
              }}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 opacity-70 transition-all hover:bg-zinc-100 hover:text-zinc-700 group-hover:opacity-100 focus:opacity-100"
              aria-label="Note actions"
              aria-expanded={isMenuOpen}
            >
              <MoreHorizontal className="h-4 w-4" />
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
        onClick={onEdit}
        className="group relative min-h-48 cursor-pointer overflow-visible rounded-2xl border border-zinc-200/80 bg-white p-0 shadow-[0_1px_2px_rgba(24,24,27,0.02),0_10px_28px_rgba(24,24,27,0.055)] transition-all duration-200 hover:-translate-y-1 hover:border-zinc-300/90 hover:shadow-[0_2px_4px_rgba(24,24,27,0.03),0_18px_38px_rgba(24,24,27,0.10)]"
      >
        <div
          className="absolute inset-x-5 top-0 h-0.75 rounded-b-full opacity-90"
          style={{ backgroundColor: bgColor === '#FAFAFA' ? '#18181b' : bgColor }}
        />

        <div className="flex h-full min-h-48 flex-col px-5 py-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onEdit?.()
                }}
                className="block max-w-full text-left"
              >
                <h3 className="truncate text-[16px] font-bold leading-6 tracking-tight text-zinc-950">
                  {note.title || 'Untitled'}
                </h3>
              </button>

              {preview ? (
                <p className="mt-2 line-clamp-3 text-[13px] leading-[1.55] text-zinc-500">
                  {preview}
                </p>
              ) : (
                <p className="mt-2 text-[13px] leading-[1.55] text-zinc-400">
                  No content yet
                </p>
              )}
            </div>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                setIsMenuOpen((open) => !open)
              }}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 opacity-60 transition-all hover:bg-zinc-100 hover:text-zinc-700 group-hover:opacity-100 focus:opacity-100"
              aria-label="Note actions"
              aria-expanded={isMenuOpen}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-auto pt-5">
            {note.tags.length > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                {note.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag.id}
                    className="rounded-md border border-zinc-200/70 bg-zinc-50 px-2 py-1 text-[10px] font-semibold leading-none text-zinc-600"
                  >
                    {tag.name}
                  </span>
                ))}
                {note.tags.length > 2 && (
                  <span className="text-[10px] font-medium text-zinc-400">
                    +{note.tags.length - 2}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 border-t border-zinc-100 pt-3">
              <span className="rounded-md border border-sky-100 bg-sky-50 px-2 py-1 text-[10px] font-bold tabular-nums text-sky-700">
                {formattedDate}
              </span>
              <span className="rounded-md border border-violet-100 bg-violet-50 px-2 py-1 text-[10px] font-bold tabular-nums text-violet-700">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>

              {note.isPinned && (
                <span className="ml-auto flex size-7 items-center justify-center rounded-lg border border-amber-100 bg-amber-50 text-amber-600" title="Pinned">
                  <Pin className="h-3 w-3 fill-current" />
                </span>
              )}

              {!note.isPinned && (
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-zinc-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-500" />
              )}
            </div>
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