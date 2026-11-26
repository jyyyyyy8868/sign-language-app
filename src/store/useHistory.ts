import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TranslationRecord } from '../types'

interface HistoryState {
  translationRecords: TranslationRecord[]
  addTranslation: (r: Omit<TranslationRecord, 'id' | 'timestamp'>) => void
  clearTranslations: () => void
}

const MAX_RECORDS = 200

export const useHistory = create<HistoryState>()(
  persist(
    (set) => ({
      translationRecords: [],
      addTranslation: (r) =>
        set((s) => ({
          translationRecords: [
            { ...r, id: `tr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, timestamp: Date.now() },
            ...s.translationRecords,
          ].slice(0, MAX_RECORDS),
        })),
      clearTranslations: () => set({ translationRecords: [] }),
    }),
    { name: 'sb-history' }
  )
)
