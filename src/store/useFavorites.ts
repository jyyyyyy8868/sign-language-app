import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoritesState {
  favoriteVocabularyIds: string[]
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favoriteVocabularyIds: [],
      toggleFavorite: (id) =>
        set((s) => ({
          favoriteVocabularyIds: s.favoriteVocabularyIds.includes(id)
            ? s.favoriteVocabularyIds.filter((x) => x !== id)
            : [...s.favoriteVocabularyIds, id],
        })),
      isFavorite: (id) => get().favoriteVocabularyIds.includes(id),
    }),
    { name: 'sb-favorites' }
  )
)
