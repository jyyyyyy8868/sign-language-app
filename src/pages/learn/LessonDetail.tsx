import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BookOpenText, Target, Video } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import SignPlayer from '../../components/SignPlayer'
import { useT } from '../../i18n/useT'
import { useSettings } from '../../store/useSettings'
import { getLessonById } from '../../data/lessons'
import { getVocabularyById } from '../../data/vocabulary'

export default function LessonDetailPage() {
  const { lessonId } = useParams()
  const t = useT()
  const uiLang = useSettings((s) => s.uiLanguage)
  const lesson = getLessonById(lessonId ?? '')
  const [demoVocabId, setDemoVocabId] = useState<string | null>(null)

  if (!lesson) {
    return (
      <div>
        <PageHeader title={t('lessonDetail')} />
        <p className="p-8 text-center text-sm text-ink-secondary">{t('noResult')}</p>
      </div>
    )
  }

  const demoVocab = demoVocabId ? getVocabularyById(demoVocabId) : undefined
  const demoWords = demoVocab ? [demoVocab] : []

  return (
    <div>
      <PageHeader title={lesson.title} />
      <div className="px-5 pb-6">
        {/* 课程信息 */}
        <div className="sb-card p-4">
          <div className="flex flex-wrap gap-2">
            <span className="sb-chip">
              {t(`difficulty${lesson.difficulty}` as 'difficulty1')}
            </span>
            <span className="sb-chip">
              {lesson.estimatedDuration} {t('minutes')}
            </span>
            <span className="sb-chip">
              {lesson.vocabularyIds.length} {t('words')}
            </span>
          </div>
        </div>

        {/* 学习目标 */}
        <section className="mt-4">
          <h2 className="sb-section-title mb-2 flex items-center gap-1.5">
            <Target size={16} className="text-primary" /> {t('objectives')}
          </h2>
          <div className="sb-card p-4">
            <ul className="flex flex-col gap-2">
              {lesson.learningObjectives.map((o, i) => (
                <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-ink dark:text-gray-200">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[11px] font-bold text-primary-700 dark:bg-primary/20 dark:text-primary-200">
                    {i + 1}
                  </span>
                  {o}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 动作演示 */}
        <section className="mt-4">
          <h2 className="sb-section-title mb-2 flex items-center gap-1.5">
            <Video size={16} className="text-primary" /> {t('actionDemo')}
          </h2>
          {demoWords.length > 0 ? (
            <SignPlayer words={demoWords} />
          ) : (
            <div className="sb-card p-6 text-center text-sm text-ink-secondary dark:text-gray-400">
              <BookOpenText size={22} className="mx-auto mb-2 text-ink-secondary dark:text-gray-500" />
              {t('vocabularyList')} → {t('actionDemo')}
            </div>
          )}
        </section>

        {/* 词汇列表 */}
        <section className="mt-4">
          <h2 className="sb-section-title mb-2">{t('vocabularyList')}</h2>
          <div className="flex flex-col gap-2">
            {lesson.vocabularyIds.map((id) => {
              const v = getVocabularyById(id)
              if (!v) return null
              return (
                <button
                  key={id}
                  onClick={() => setDemoVocabId(id)}
                  className={`sb-card flex items-center justify-between p-3.5 text-left transition active:scale-[0.99] ${
                    demoVocabId === id ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-ink dark:text-gray-100">
                      {v.word}
                      <span className="ml-2 text-xs font-normal text-ink-secondary dark:text-gray-400">
                        {v.meaning}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-secondary dark:text-gray-400">
                      {t(`difficulty${v.difficulty}` as 'difficulty1')} · {v.language}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-primary">{t('actionDemo')} →</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* 操作按钮 */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link to={`/learn/lesson/${lesson.id}/practice`} className="sb-btn-primary">
            <Video size={16} /> {t('startPractice')}
          </Link>
          <Link to={`/learn/lesson/${lesson.id}/quiz`} className="sb-btn-secondary">
            <BookOpenText size={16} /> {t('startTest')}
          </Link>
        </div>
      </div>
    </div>
  )
}
