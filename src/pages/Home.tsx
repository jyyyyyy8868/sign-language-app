import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpenCheck,
  CalendarDays,
  Flame,
  Hand,
  Languages,
  MessagesSquare,
  Sparkles,
  Video,
} from 'lucide-react'
import { useT } from '../i18n/useT'
import { useSettings } from '../store/useSettings'
import { useProgress, computeStreak } from '../store/useProgress'
import { LESSONS } from '../data/lessons'
import { VOCABULARY, getVocabularyById } from '../data/vocabulary'
import { SCENARIOS } from '../data/scenarios'
import { CATEGORY_LABELS } from '../data/vocabulary'

export default function HomePage() {
  const t = useT()
  const uiLang = useSettings((s) => s.uiLanguage)
  const progressMap = useProgress((s) => s.progressMap)
  const recentVocabularyIds = useProgress((s) => s.recentVocabularyIds)

  const streak = computeStreak(useProgress.getState().activeDates)
  const completedLessons = Object.values(progressMap).filter((p) => p.completed).length
  const masteredWords = new Set(
    Object.values(progressMap).flatMap((p) => p.practicedVocabulary)
  ).size

  // 今日任务：第一个未完成的课程
  const todayLesson = LESSONS.find((l) => !progressMap[l.id]?.completed) ?? LESSONS[0]
  // 继续上次课程：最近练习的课程
  const lastPracticed = Object.values(progressMap)
    .filter((p) => p.lastPracticedAt)
    .sort((a, b) => (b.lastPracticedAt ?? 0) - (a.lastPracticedAt ?? 0))[0]
  const continueLesson = lastPracticed ? LESSONS.find((l) => l.id === lastPracticed.lessonId) : undefined
  // 每日手语：按日期轮换
  const dayIndex = Math.floor(Date.now() / 86400000) % VOCABULARY.length
  const dailyWord = VOCABULARY[dayIndex]

  return (
    <div className="pt-safe px-5 pb-4">
      {/* 品牌标识 */}
      <header className="flex items-center gap-3 pb-5 pt-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-md">
          <Hand size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink dark:text-gray-100">
            SignBridge <span className="font-medium">{t('appName')}</span>
          </h1>
          <p className="text-xs text-ink-secondary dark:text-gray-400">{t('appSlogan')}</p>
        </div>
      </header>

      {/* 核心功能入口：识别 / 翻译 */}
      <div className="grid grid-cols-2 gap-3">
        <Link to="/translate/sign-to-text" className="sb-card group p-4 transition active:scale-[0.98]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-sm">
            <Video size={24} />
          </div>
          <p className="text-base font-bold text-ink dark:text-gray-100">{t('signToText')}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary dark:text-gray-400">
            {t('signToTextDesc')}
          </p>
          <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:bg-primary/15 dark:text-primary-200">
            {t('startLearning')} <ArrowRight size={12} />
          </div>
        </Link>
        <Link to="/translate/text-to-sign" className="sb-card group p-4 transition active:scale-[0.98]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-sm">
            <Languages size={24} />
          </div>
          <p className="text-base font-bold text-ink dark:text-gray-100">{t('textToSign')}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary dark:text-gray-400">
            {t('textToSignDesc')}
          </p>
          <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700 dark:bg-primary/15 dark:text-primary-200">
            {t('startLearning')} <ArrowRight size={12} />
          </div>
        </Link>
      </div>

      {/* 学习进度概览 */}
      <section className="mt-5">
        <div className="sb-card grid grid-cols-3 divide-x divide-gray-100 py-4 dark:divide-gray-800">
          <Stat icon={<Flame size={16} className="text-warning" />} value={streak} label={t('learnedDays')} />
          <Stat
            icon={<BookOpenCheck size={16} className="text-success" />}
            value={completedLessons}
            label={t('completedLessons')}
          />
          <Stat icon={<Sparkles size={16} className="text-primary" />} value={masteredWords} label={t('masteredWords')} />
        </div>
      </section>

      {/* 今日学习任务 */}
      <section className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="sb-section-title">{t('todayTask')}</h2>
          <Link to="/learn" className="text-xs font-medium text-primary">
            {t('viewAll')}
          </Link>
        </div>
        <Link
          to={`/learn/lesson/${todayLesson.id}`}
          className="sb-card block bg-gradient-to-br from-primary to-primary-600 p-4 text-white transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-2 text-xs font-medium text-white/85">
            <CalendarDays size={14} />
            {CATEGORY_LABELS[todayLesson.category][uiLang]}
          </div>
          <p className="mt-2 text-base font-bold">{todayLesson.title}</p>
          <p className="mt-1 text-xs text-white/80">
            {todayLesson.vocabularyIds.length} {t('words')} · {todayLesson.estimatedDuration} {t('minutes')}
          </p>
          <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold">
            {t('startLearning')} <ArrowRight size={12} />
          </div>
        </Link>
      </section>

      {/* 继续上次课程 */}
      {continueLesson && (
        <section className="mt-5">
          <h2 className="sb-section-title mb-2">{t('continueLesson')}</h2>
          <Link
            to={`/learn/lesson/${continueLesson.id}`}
            className="sb-card flex items-center justify-between p-4 transition active:scale-[0.99]"
          >
            <div>
              <p className="text-sm font-semibold text-ink dark:text-gray-100">{continueLesson.title}</p>
              <p className="mt-0.5 text-xs text-ink-secondary dark:text-gray-400">
                {CATEGORY_LABELS[continueLesson.category][uiLang]}
              </p>
            </div>
            <ArrowRight size={18} className="text-primary" />
          </Link>
        </section>
      )}

      {/* 每日手语词汇 */}
      <section className="mt-5">
        <h2 className="sb-section-title mb-2">{t('dailyWord')}</h2>
        <Link
          to="/library"
          className="sb-card flex items-center gap-4 p-4 transition active:scale-[0.99]"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-xl font-bold text-primary-700 dark:bg-primary/15 dark:text-primary-200">
            {dailyWord.word}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink dark:text-gray-100">{dailyWord.meaning}</p>
            <p className="mt-0.5 text-xs text-primary">
              {t('viewDemo')} · {CATEGORY_LABELS[dailyWord.category][uiLang]}
            </p>
          </div>
          <ArrowRight size={16} className="ml-auto shrink-0 text-primary" />
        </Link>
      </section>

      {/* 最近学习词汇 */}
      {recentVocabularyIds.length > 0 && (
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="sb-section-title">{t('recentLearned')}</h2>
            <Link to="/library" className="text-xs font-medium text-primary">
              {t('viewAll')}
            </Link>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {recentVocabularyIds.slice(0, 10).map((id) => {
              const v = getVocabularyById(id)
              if (!v) return null
              return (
                <span key={id} className="sb-chip shrink-0">
                  {v.word}
                </span>
              )
            })}
          </div>
        </section>
      )}

      {/* 推荐情景练习 */}
      <section className="mt-5">
        <h2 className="sb-section-title mb-2">{t('recommendScenario')}</h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
          {SCENARIOS.slice(0, 3).map((s) => (
            <Link
              key={s.id}
              to={`/learn/scenarios/${s.id}`}
              className="sb-card w-48 shrink-0 p-4 transition active:scale-[0.98]"
            >
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700 dark:bg-primary/15 dark:text-primary-200">
                <MessagesSquare size={18} />
              </div>
              <p className="text-sm font-semibold text-ink dark:text-gray-100">{s.title}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary dark:text-gray-400">
                {s.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: number
  label: string
}) {
  return (
    <div className="flex flex-col items-center gap-1 px-2">
      <div className="flex items-center gap-1">
        {icon}
        <span className="text-lg font-bold text-ink dark:text-gray-100">{value}</span>
      </div>
      <span className="text-[11px] text-ink-secondary dark:text-gray-400">{label}</span>
    </div>
  )
}
