'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { useNotesStore } from '@/store/notesStore'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar"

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

const SPRING: import('framer-motion').Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 0.9
}

export default function AppSidebar({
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
      <SidebarHeader>
        <SidebarLogo
          onNavigate={() => {
            resetFilters()
            setActiveView('list')
          }}
        />
      </SidebarHeader>

      
      <SidebarContent>
        <div className="flex-1 overflow-y-auto px-3 pb-4 pt-3.5">

          <SidebarNavigation
            isOpen={isSidebarOpen}
          />

          <div className="mt-4">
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

          <div className="mt-5">
            <SidebarRecentNotes
              isOpen={isSidebarOpen}
              notes={recentNotes}
            />
          </div>

          <div className="mt-5">
            <SidebarTags
              isOpen={isSidebarOpen}
              tags={tags}
            />
          </div>

        </div>
      </SidebarContent>

      <SidebarUserMenu
        user={user}
        isOpen={isSidebarOpen}
      />

    </div>
  )

  return (
    <Sidebar>
      {/* Desktop */}
      <div className={cn("relative hidden h-full lg:block font-poppins", poppins.className)}>

        <motion.aside
          transition={SPRING}
          className="
            relative
            h-full
            overflow-hidden
            border-r border-zinc-200/70
            bg-[#FEF9F6]
            shadow-[1px_0_0_rgba(24,24,27,0.025)]
          "
        >
          {content}
        </motion.aside>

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
                w-[18rem]

                border-r border-zinc-200

                bg-[#FEF9F6]

                shadow-2xl
              "
            >
              <button
                onClick={toggleSidebar}
                className="
                  absolute right-3 top-3
                  z-10
                  flex h-8 w-8 items-center justify-center
                  rounded-lg
                  text-zinc-400
                  transition-colors
                  hover:bg-zinc-100 hover:text-zinc-700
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
    </ Sidebar>
  )
}