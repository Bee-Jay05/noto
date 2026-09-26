'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { LogOut } from 'lucide-react'

import type { User } from '@supabase/supabase-js'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'

interface Props {
  user: User | null
  isOpen: boolean
  onSignOut?: () => Promise<void> | void
}


export default function SidebarUserMenu({
  user,
  isOpen,
  onSignOut,
}: Props) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = onSignOut
    ? onSignOut
    : async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
      }
  const name =
    user?.user_metadata?.full_name?.trim() ||
    user?.email?.split('@')[0] ||
    'User';

  const parts = name.split(/\s+/).filter(Boolean);
  let initials = '';

  if (parts.length === 1) {
    // If it's a single word (like an email prefix or single name), take the first 2 letters
    initials = parts[0].slice(0, 2);
  } else {
    // If it's a multi-word name, take the first letter of the first two words
    initials = (parts[0][0] + parts[1][0]);
  }

  initials = initials.toUpperCase();

  const avatarUrl =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    null
  
  
  return (
    <div className="border-t border-zinc-200/70 p-3">
      <motion.div
        whileHover={{
          scale: 1.01,
        }}
        className={`
          flex items-center rounded-2xl
          p-2 transition-colors duration-200
          hover:bg-zinc-100/80
          ${isOpen ? 'gap-3' : 'justify-center'}
        `}
      >
        <div
          className="
            relative flex h-10 w-10 shrink-0 items-center justify-center
            overflow-hidden rounded-full
            bg-zinc-900
            text-sm font-semibold text-white
          "
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={`${name} profile picture`}
              fill
              sizes="40px"
              className="object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            initials
          )}
        </div>

        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{
                opacity: 0,
                x: -8,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -8,
              }}
              transition={{
                duration: 0.15,
              }}
              className="
                flex min-w-0 flex-1 items-center
              "
            >
              <div className="min-w-0 flex-1">
                <p
                  className="
                    truncate
                    text-sm font-medium text-zinc-900
                  "
                >
                  {name}
                </p>

                <p
                  className="
                    truncate
                    text-xs text-zinc-500
                  "
                >
                  {user?.email}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="
                  ml-2 flex h-8 w-8 items-center justify-center
                  rounded-xl
                  text-zinc-500
                  transition-colors duration-200
                  hover:bg-zinc-200/80
                  hover:text-zinc-900
                "
              >
                <LogOut size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}