import { Link } from 'react-router-dom'
import { ChevronRight, Clock, MessagesSquare } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useT } from '../i18n/useT'
import { useSettings } from '../store/useSettings'
import { useProgress } from '../store/useProgress'
import { LESSONS, LESSON_CATEGORY_ORDER } from '../data/lessons'
import { CATEGORY_LABELS } from '../data/vocabulary'
import { SCENARIOS } from '../data/scenarios'
import type { VocabularyCategory } from '../types'

export default function LearnPage() {
  const t = useT()
  const uiLang = useSettings((s) => s.uiLanguage)
  const progressMap = useProgress((s) => s.progressMap)

  return (
    <div>
      <PageHeader title={t('navLearn')} back={false} />
      <div className="px-5 pb-6">
        {/* 学习路径 */}
        <section>
          <h2 className="sb-section-title mb-3">{t('learningPath')}</h2>
          <div className="flex flex-col gap-3">
            {LESSON_CATEGORY_ORDER.map((cat, catIdx) => {
              const lessons = LESSONS.filter((l) => l.category === cat)
              const allDone = lessons.every((l) => progressMap[l.id]?.completed)
              return (
                <div key={cat} className="relative pl-8">
                  {/* 路径节点 */}
                  <div
                    className={`absolute left-0 top-3 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      allDone
                        ? 'bg-success text-white'
                        : 'bg-primary-100 text-primary-700 dark:bg-primary/20 dark:text-primary-200'
                    }`}
                  >
                    {catIdx + 1}
                  </div>
                  {catIdx < LESSON_CATEGORY_ORDER.length - 1 && (
                    <div className="absolute left-3 top-10 h-[calc(100%-1.5rem)] w-0.5 bg-gray-200 dark:bg-gray-700" />
                  )}
                  <p className="mb-1.5 text-xs font-semibold text-ink-secondary dark:text-gray-400">
                    {CATEGORY_LABELS[cat as VocabularyCategory][uiLang]}
                  </p>
                  <div className="flex flex-col gap-2">
                    {lessons.map((l) => {
                      const p = progressMap[l.id]
                      const vocabDone = p ? p.practicedVocabulary.length : 0
                      const percent = Math.min(
                        100,
                        Math.round(
                          ((p?.completed ? 1 : 0) * 0.5 + (vocabDone / l.vocabularyIds.length) * 0.5) * 100
                        )
                      )
                      return (
                        <Link
                          key={l.id}
                          to={`/learn/lesson/${l.id}`}
                          className="sb-card flex items-center justify-between gap-3 p-4 transition active:scale-[0.99]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-ink dark:text-gray-100">{l.title}</span>
                              <span className="rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-bold text-warning">
                                {t(`difficulty${l.difficulty}` as 'difficulty1')}
                              </span>
                              {p?.completed && (
                                <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold text-success">
                                  {t('completed')}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-1 text-xs text-ink-secondary dark:text-gray-400">
                              {l.learningObjectives[0]}
                            </p>
                            <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-secondary dark:text-gray-400">
                              <span className="flex items-center gap-0.5">
                                <Clock size={11} /> {l.estimatedDuration} {t('minutes')}
                              </span>
                              <span>
                                {vocabDone}/{l.vocabularyIds.length} {t('words')}
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full max-w-52 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                          <ChevronRight size={18} className="shrink-0 text-ink-secondary dark:text-gray-400" />
                        </Link>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* 情景对话入口 */}
        <section className="mt-6">
          <h2 className="sb-section-title mb-2">{t('scenarioTitle')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {SCENARIOS.map((s) => (
              <Link
                key={s.id}
                to={`/learn/scenarios/${s.id}`}
                className="sb-card flex items-center gap-2.5 p-3.5 transition active:scale-[0.98]"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary/15 dark:text-primary-200">
                  <MessagesSquare size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink dark:text-gray-100">{s.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-secondary dark:text-gray-400">
                    {s.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
