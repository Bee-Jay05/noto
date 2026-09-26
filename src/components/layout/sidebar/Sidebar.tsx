'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

import SidebarLogo from './SidebarLogo'
import SidebarNavigation from './SidebarNavigation'
import SidebarRecentNotes from './SidebarRecentNotes'
import SidebarTags from './SidebarTags'
import SidebarQuickCapture from './SidebarQuickCapture'
import SidebarUserMenu from './SidebarUserMenu'
import QuickCaptureModal from './QuickCaptureModal'
import { cn } from '@/lib/utils'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
})

const W_OPEN = 280
const W_COLLAPSED = 72

const SPRING: import('framer-motion').Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 0.9
}

export default function Sidebar({
  tags = [],
  recentNotes = [],
}) {
  const {
    isSidebarOpen,
    toggleSidebar,
    setActiveView,
    resetFilters,
    createNoteAction,
    isCreatingNote,
  } = useNotesStore()

  const [user, setUser] = useState<User | null>(null)

  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false)

  const [captureText, setCaptureText] = useState('')

  const captureRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    createClient()
      .auth
      .getUser()
      .then(({ data }) => {
        setUser(data.user ?? null)
      })
  }, [])

  const handleQuickCapture = useCallback(async () => {
    if (!captureText.trim()) {
      setIsQuickCaptureOpen(false)
      return
    }

    setCaptureText('')
    setIsQuickCaptureOpen(false)
  }, [captureText])

  const content = (
    <div className="flex h-full flex-col">

      <SidebarLogo
        isOpen={isSidebarOpen}
        onNavigate={() => {
          resetFilters()
          setActiveView('list')
        }}
      />

      <div className="flex-1 overflow-y-auto px-3 py-4">

        <SidebarNavigation
          isOpen={isSidebarOpen}
        />

        <div className="mt-6">
          <SidebarQuickCapture
            isOpen={isSidebarOpen}
            onOpen={() => {
              if (createNoteAction) {
                createNoteAction()
              } else {
                setIsQuickCaptureOpen(true)
              }
            }}
            isCreating={isCreatingNote}
          />
        </div>

        <div className="mt-8">
          <SidebarRecentNotes
            isOpen={isSidebarOpen}
            notes={recentNotes}
          />
        </div>

        <div className="mt-8">
          <SidebarTags
            isOpen={isSidebarOpen}
            tags={tags}
          />
        </div>

      </div>

      <SidebarUserMenu
        user={user}
        isOpen={isSidebarOpen}
      />

    </div>
  )

  return (
    <>
      {/* Desktop */}
      <div className={cn("relative hidden h-full lg:block font-poppins", poppins.className)}>

        <motion.aside
          animate={{
            width: isSidebarOpen
              ? W_OPEN
              : W_COLLAPSED,
          }}
          transition={SPRING}
          className="
            relative
            h-full
            overflow-hidden
            border-r border-zinc-200/70
            bg-[#FCFCF9]
            shadow-[1px_0_0_rgba(0,0,0,0.03)]
          "
        >
          {content}
        </motion.aside>

        <motion.button
          onClick={toggleSidebar}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="
            absolute
            -right-4
            top-6
            z-20

            flex h-8 w-8 items-center justify-center

            rounded-full

            border border-zinc-200
            bg-white

            shadow-md
            transition-all duration-200

            hover:shadow-lg
          "
        >
          <motion.div
            animate={{
              rotate: isSidebarOpen ? 0 : 180,
            }}
            transition={{
              duration: 0.2,
            }}
          >
            <ChevronLeft
              size={16}
              className="text-zinc-600"
            />
          </motion.div>
        </motion.button>

      </div>

      {/* Mobile */}
      <AnimatePresence>

        {isSidebarOpen && (
          <motion.div
            className="
              fixed inset-0 z-50 flex lg:hidden
            "
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="
                absolute inset-0
                bg-black/30
                backdrop-blur-sm
              "
              onClick={toggleSidebar}
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={SPRING}
              className="
                relative
                w-70

                border-r border-zinc-200

                bg-[#FCFCF9]

                shadow-2xl
              "
            >
              <button
                onClick={toggleSidebar}
                className="
                  absolute right-4 top-4

                  flex h-8 w-8 items-center justify-center

                  rounded-full

                  hover:bg-zinc-100
                "
              >
                <X size={16} />
              </button>

              {content}

            </motion.aside>

          </motion.div>
        )}

      </AnimatePresence>

      <QuickCaptureModal
        open={isQuickCaptureOpen}
        setOpen={setIsQuickCaptureOpen}
        text={captureText}
        setText={setCaptureText}
        onSave={handleQuickCapture}
        captureRef={captureRef}
      />
    </>
  )
}