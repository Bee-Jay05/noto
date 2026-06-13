'use client'

import {
  motion,
  AnimatePresence,
} from 'framer-motion'

import { Check } from 'lucide-react'
import { useEffect } from 'react'
import { RefObject } from 'react'

interface Props {
  open: boolean
  setOpen: (v: boolean) => void
  text: string
  setText: (v: string) => void
  onSave: () => void
  captureRef: RefObject<HTMLTextAreaElement | null>
}

export default function QuickCaptureModal({
  open,
  setOpen,
  text,
  setText,
  onSave,
  captureRef,
}: Props) {
  useEffect(() => {
    if (!open) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
      }

      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        onSave()
      }
    }

    window.addEventListener('keydown', onKeyDown)

    setTimeout(() => {
      captureRef.current?.focus()
    }, 50)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onSave, setOpen, captureRef])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              fixed inset-0 z-50
              bg-black/20
              backdrop-blur-sm
            "
            onClick={() => setOpen(false)}
          />

          {/* Modal */}
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
              y: 10,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.98,
              y: 10,
            }}
            transition={{
              type: 'spring',
              stiffness: 300,
              damping: 26,
            }}
            className="
              fixed left-1/2 top-1/2 z-50
              w-[520px]
              -translate-x-1/2 -translate-y-1/2

              rounded-2xl
              border border-zinc-200/70

              bg-[#FCFCF9]

              shadow-2xl
            "
          >
            {/* Input */}
            <div className="p-4">
              <textarea
                ref={captureRef}
                value={text}
                onChange={(e) =>
                  setText(e.target.value)
                }
                placeholder="Write something..."
                className="
                  h-32 w-full resize-none

                  bg-transparent

                  text-sm text-zinc-800

                  outline-none

                  placeholder:text-zinc-400
                "
              />
            </div>

            {/* Footer */}
            <div
              className="
                flex items-center justify-between

                border-t border-zinc-200/60

                px-4 py-3
              "
            >
              <p
                className="
                  text-[11px]
                  text-zinc-400
                "
              >
                ESC to close · ⌘/Ctrl + Enter to save
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setOpen(false)
                  }
                  className="
                    rounded-lg

                    px-3 py-1.5

                    text-sm text-zinc-600

                    transition-colors

                    hover:bg-zinc-100
                  "
                >
                  Cancel
                </button>

                <button
                  onClick={onSave}
                  className="
                    flex items-center gap-1

                    rounded-lg

                    bg-zinc-900

                    px-3 py-1.5

                    text-sm text-white

                    shadow-sm

                    transition-all

                    hover:bg-zinc-800
                  "
                >
                  <Check size={14} />
                  Save
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}