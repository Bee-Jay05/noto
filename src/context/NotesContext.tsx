// src/context/NotesContext.tsx

'use client'

import { createContext, useContext, ReactNode } from 'react'

export interface NotesContextValue {
  onCreateNote: () => void
  isCreatingNote: boolean
}

const NotesContext = createContext<NotesContextValue | undefined>(undefined)

export function NotesProvider({
  children,
  value,
}: {
  children: ReactNode
  value: NotesContextValue
}) {
  return (
    <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
  )
}

export function useNotesContext() {
  const context = useContext(NotesContext)
  if (!context) {
    throw new Error('useNotesContext must be used within NotesProvider')
  }
  return context
}
