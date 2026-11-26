import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LearningProgress } from '../types'

interface ProgressState {
  /** lessonId -> progress */
  progressMap: Record<string, LearningProgress>
  /** 最近练习过的词汇 id（按时间倒序） */
  recentVocabularyIds: string[]
  /** 记录学习活动的日期字符串列表（YYYY-MM-DD） */
  activeDates: string[]
  recordActivity: (lessonId: string, patch: Partial<LearningProgress>, vocabId?: string) => void
  markCompleted: (lessonId: string, similarityScore?: number) => void
  clearProgress: () => void
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      progressMap: {},
      recentVocabularyIds: [],
      activeDates: [],
      recordActivity: (lessonId, patch, vocabId) =>
        set((s) => {
          const existing = s.progressMap[lessonId] ?? {
            lessonId,
            completed: false,
            practicedVocabulary: [],
            attempts: 0,
          }
          const practiced = vocabId
            ? Array.from(new Set([...existing.practicedVocabulary, vocabId]))
            : existing.practicedVocabulary
          const date = today()
          return {
            progressMap: {
              ...s.progressMap,
              [lessonId]: {
                ...existing,
                ...patch,
                practicedVocabulary: practiced,
                attempts: existing.attempts + 1,
                lastPracticedAt: Date.now(),
              },
            },
            recentVocabularyIds: vocabId
              ? [vocabId, ...s.recentVocabularyIds.filter((x) => x !== vocabId)].slice(0, 30)
              : s.recentVocabularyIds,
            activeDates: s.activeDates.includes(date) ? s.activeDates : [...s.activeDates, date],
          }
        }),
      markCompleted: (lessonId, similarityScore) =>
        set((s) => {
          const existing = s.progressMap[lessonId] ?? {
            lessonId,
            completed: false,
            practicedVocabulary: [],
            attempts: 0,
          }
          const date = today()
          return {
            progressMap: {
              ...s.progressMap,
              [lessonId]: { ...existing, completed: true, similarityScore, lastPracticedAt: Date.now() },
            },
            activeDates: s.activeDates.includes(date) ? s.activeDates : [...s.activeDates, date],
          }
        }),
      clearProgress: () => set({ progressMap: {}, recentVocabularyIds: [], activeDates: [] }),
    }),
    { name: 'sb-progress' }
  )
)

/** 计算连续学习天数 */
export function computeStreak(activeDates: string[]): number {
  if (activeDates.length === 0) return 0
  const set = new Set(activeDates)
  let streak = 0
  const d = new Date()
  // 今天没学也从昨天开始算
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
  for (;;) {
    const key = d.toISOString().slice(0, 10)
    if (!set.has(key)) break
    streak += 1
    d.setDate(d.getDate() - 1)
  }
  return streak
}
