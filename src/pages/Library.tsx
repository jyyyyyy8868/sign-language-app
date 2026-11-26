import { useMemo, useState } from 'react'
import { Heart, Search, Star, X } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import SignPlayer from '../components/SignPlayer'
import { useT } from '../i18n/useT'
import { useSettings } from '../store/useSettings'
import { useFavorites } from '../store/useFavorites'
import { useProgress } from '../store/useProgress'
import { CATEGORY_LABELS, getVocabularyById, VOCABULARY } from '../data/vocabulary'
import type { SignVocabulary } from '../types'

type Tab = 'all' | 'favorites' | 'recent'

export default function LibraryPage() {
  const t = useT()
  const uiLang = useSettings((s) => s.uiLanguage)
  const { favoriteVocabularyIds, toggleFavorite } = useFavorites()
  const recentVocabularyIds = useProgress((s) => s.recentVocabularyIds)
  const recordActivity = useProgress((s) => s.recordActivity)

  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [tab, setTab] = useState<Tab>('all')
  const [detailId, setDetailId] = useState<string | null>(null)

  const list = useMemo(() => {
    let base: SignVocabulary[]
    if (tab === 'favorites') {
      base = favoriteVocabularyIds
        .map((id) => getVocabularyById(id))
        .filter((v): v is SignVocabulary => Boolean(v))
    } else if (tab === 'recent') {
      base = recentVocabularyIds
        .map((id) => getVocabularyById(id))
        .filter((v): v is SignVocabulary => Boolean(v))
    } else {
      base = VOCABULARY
    }
    return base.filter((v) => {
      const kw = keyword.trim().toLowerCase()
      const hitKw =
        !kw ||
        v.word.toLowerCase().includes(kw) ||
        v.meaning.toLowerCase().includes(kw)
      const hitCat = category === 'all' || v.category === category
      return hitKw && hitCat
    })
  }, [tab, favoriteVocabularyIds, recentVocabularyIds, keyword, category])

  const detail = detailId ? getVocabularyById(detailId) : undefined

  const openDetail = (id: string) => {
    setDetailId(id)
    recordActivity('library', {}, id)
  }

  return (
    <div>
      <PageHeader title={t('navLibrary')} back={false} />
      <div className="px-5 pb-6">
        {/* 搜索 */}
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-secondary dark:text-gray-500" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-xl border border-gray-200 bg-surface py-2.5 pl-10 pr-9 text-sm text-ink outline-none placeholder:text-ink-secondary focus:border-primary dark:border-gray-700 dark:bg-[#1a1f2e] dark:text-gray-100 dark:placeholder:text-gray-500"
          />
        </div>

        {/* 引导提示 */}
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-primary-50 px-3 py-2.5 text-xs text-primary-700 dark:bg-primary/10 dark:text-primary-200">
          <Search size={14} className="shrink-0" />
          {t('libraryHint')}
        </div>

        {/* Tab: 全部 / 收藏 / 最近 */}
        <div className="mt-3 flex gap-2">
          {(
            [
              ['all', t('allCategories')],
              ['favorites', `${t('favoriteWords')} (${favoriteVocabularyIds.length})`],
              ['recent', t('recentLearned')],
            ] as Array<[Tab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                tab === key
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 分类筛选 */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setCategory('all')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              category === 'all'
                ? 'bg-primary-100 text-primary-700 dark:bg-primary/20 dark:text-primary-200'
                : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            {t('allCategories')}
          </button>
          {(Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                category === cat
                  ? 'bg-primary-100 text-primary-700 dark:bg-primary/20 dark:text-primary-200'
                  : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {CATEGORY_LABELS[cat][uiLang]}
            </button>
          ))}
        </div>

        {/* 词汇列表 */}
        <div className="mt-4 flex flex-col gap-2">
          {list.length === 0 ? (
            <div className="sb-card p-8 text-center text-sm text-ink-secondary dark:text-gray-400">{t('noResult')}</div>
          ) : (
            list.map((v) => (
              <button
                key={v.id}
                onClick={() => openDetail(v.id)}
                className="sb-card flex items-center gap-3 p-3.5 text-left transition active:scale-[0.99]"
              >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-lg font-bold text-primary-700 dark:bg-primary/15 dark:text-primary-200">
                  {v.word.slice(0, 2)}
                  <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] text-white">
                    ▶
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink dark:text-gray-100">
                    {v.word}
                    <span className="ml-2 text-xs font-normal text-ink-secondary dark:text-gray-400">{v.meaning}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-secondary dark:text-gray-400">
                    {CATEGORY_LABELS[v.category][uiLang]} · {t(`difficulty${v.difficulty}` as 'difficulty1')} ·{' '}
                    {t('viewDemo')}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleFavorite(v.id)
                  }}
                  aria-label={t('favorite')}
                  className="shrink-0 p-1"
                >
                  <Star
                    size={18}
                    className={
                      favoriteVocabularyIds.includes(v.id)
                        ? 'fill-warning text-warning'
                        : 'text-ink-secondary dark:text-gray-500'
                    }
                  />
                </button>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 词汇详情弹层 */}
      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={() => setDetailId(null)}>
          <div
            className="sb-card max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between">
              <div>
                <p className="text-xl font-bold text-ink dark:text-gray-100">{detail.word}</p>
                <p className="mt-0.5 text-sm text-ink-secondary dark:text-gray-400">{detail.meaning}</p>
              </div>
              <button onClick={() => setDetailId(null)} aria-label={t('close')}>
                <X size={20} className="text-ink-secondary dark:text-gray-400" />
              </button>
            </div>

            <SignPlayer words={[detail]} />

            {/* 元信息 */}
            <div className="mt-4 flex flex-col gap-1.5 rounded-xl bg-background p-3.5 text-xs dark:bg-[#141824]">
              <Meta label={t('language')} value={`${detail.language} ${detail.language !== 'CSL' ? `· ${t('comingSoon')}` : ''}`} />
              <Meta
                label={t('status')}
                value={
                  detail.verificationStatus === 'verified'
                    ? t('statusVerified')
                    : detail.verificationStatus === 'demo_placeholder'
                      ? t('statusDemo')
                      : t('statusPending')
                }
              />
              <Meta label={t('source')} value={detail.source} />
              <Meta label={t('navLearn')} value={CATEGORY_LABELS[detail.category][uiLang]} />
            </div>

            <button
              onClick={() => toggleFavorite(detail.id)}
              className={`sb-btn-primary mt-4 w-full ${
                favoriteVocabularyIds.includes(detail.id) ? '!bg-warning' : ''
              }`}
            >
              <Heart size={16} />
              {favoriteVocabularyIds.includes(detail.id) ? t('favorited') : t('favorite')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <span className="w-16 shrink-0 text-ink-secondary dark:text-gray-500">{label}</span>
      <span className="text-ink dark:text-gray-200">{value}</span>
    </div>
  )
}
