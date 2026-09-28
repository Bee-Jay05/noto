import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ViewMode = 'list' | 'editor' | 'board'
type SortOption = 'newest' | 'oldest' | 'updated' | 'alphabetical'
type ListViewMode = 'grid' | 'compact'

interface NotesStore {
  // Views
  activeView: ViewMode
  setActiveView: (view: ViewMode) => void

  // List View
  sortOption: SortOption
  setSortOption: (sort: SortOption) => void
  listViewMode: ListViewMode
  setListViewMode: (mode: ListViewMode) => void

  // Note selection
  selectedNoteId: string | null
  setSelectedNoteId: (id: string | null) => void

  // Search
  searchQuery: string
  setSearchQuery: (query: string) => void
  isSearchOpen: boolean
  setIsSearchOpen: (open: boolean) => void

  // Tag Filters
  activeTagFilters: string[]
  toggleTagFilter: (tagId: string) => void
  clearTagFilters: () => void

  // Note Filters
  showPinnedOnly: boolean
  setShowPinnedOnly: (value: boolean) => void

  showArchivedOnly: boolean
  setShowArchivedOnly: (value: boolean) => void

  showFavoritesOnly: boolean
  setShowFavoritesOnly: (value: boolean) => void

  // Reset all filters
  resetFilters: () => void

  // UI
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  isFocusMode: boolean
  toggleFocusMode: () => void
  setFocusMode: (enabled: boolean) => void

  // Note Creation Action
  // Registered by NotesPage, called by TopNav/Sidebar
  createNoteAction: (() => void) | null
  setCreateNoteAction: (action: (() => void) | null) => void
  isCreatingNote: boolean
  setIsCreatingNote: (creating: boolean) => void
}

export const useNotesStore = create<NotesStore>()(
  persist(
    (set) => ({
      // ───────────────────────────
      // Views
      // ───────────────────────────
      activeView: 'list',

      setActiveView: (view) =>
        set({ activeView: view }),

      // ───────────────────────────
      // List View
      // ───────────────────────────
      sortOption: 'newest',
      setSortOption: (sort) =>
        set({ sortOption: sort }),

      listViewMode: 'grid',
      setListViewMode: (mode) =>
        set({ listViewMode: mode }),

      // ───────────────────────────
      // Note Selection
      // ───────────────────────────
      selectedNoteId: null,

      setSelectedNoteId: (id) =>
        set({ selectedNoteId: id }),

      // ───────────────────────────
      // Search
      // ───────────────────────────
      searchQuery: '',

      setSearchQuery: (query) =>
        set({ searchQuery: query }),

      isSearchOpen: false,

      setIsSearchOpen: (open) =>
        set({ isSearchOpen: open }),

      // ───────────────────────────
      // Tag Filters
      // ───────────────────────────
      activeTagFilters: [],

      toggleTagFilter: (tagId) =>
        set((state) => ({
          activeTagFilters: state.activeTagFilters.includes(tagId)
            ? state.activeTagFilters.filter((id) => id !== tagId)
            : [...state.activeTagFilters, tagId],
        })),

      clearTagFilters: () =>
        set({ activeTagFilters: [] }),

      // ───────────────────────────
      // Note Filters
      // ───────────────────────────
      showPinnedOnly: false,

      setShowPinnedOnly: (value) =>
        set({ showPinnedOnly: value }),

      showArchivedOnly: false,

      setShowArchivedOnly: (value) =>
        set({ showArchivedOnly: value }),

      showFavoritesOnly: false,

      setShowFavoritesOnly: (value) =>
        set({ showFavoritesOnly: value }),

      resetFilters: () =>
        set({
          activeTagFilters: [],
          showPinnedOnly: false,
          showArchivedOnly: false,
          showFavoritesOnly: false,
        }),

      // ───────────────────────────
      // Sidebar
      // ───────────────────────────
      isSidebarOpen: true,

      toggleSidebar: () =>
        set((state) => ({
          isSidebarOpen: !state.isSidebarOpen,
        })),

      setSidebarOpen: (open) =>
        set({ isSidebarOpen: open }),

      // ───────────────────────────
      // Focus Mode
      // ───────────────────────────
      isFocusMode: false,

      toggleFocusMode: () =>
        set((state) => ({
          isFocusMode: !state.isFocusMode,
        })),

      setFocusMode: (enabled) =>
        set({ isFocusMode: enabled }),

      // ───────────────────────────
      // Note Creation Action
      // ───────────────────────────
      createNoteAction: null,

      setCreateNoteAction: (action) =>
        set({ createNoteAction: action }),

      isCreatingNote: false,

      setIsCreatingNote: (creating) =>
        set({ isCreatingNote: creating }),
    }),
    {
      name: 'notes-store',

      partialize: (state) => ({
        activeView: state.activeView,
        isSidebarOpen: state.isSidebarOpen,
        isFocusMode: state.isFocusMode,
        sortOption: state.sortOption,
        listViewMode: state.listViewMode,
      }),
    }
  )
)
