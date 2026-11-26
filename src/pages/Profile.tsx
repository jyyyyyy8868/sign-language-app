import { useState } from 'react'
import {
  Camera,
  ChevronRight,
  Flame,
  Globe,
  Hand,
  Heart,
  Info,
  Moon,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useT } from '../i18n/useT'
import { useSettings } from '../store/useSettings'
import { useProgress, computeStreak } from '../store/useProgress'
import { useHistory } from '../store/useHistory'
import { useFavorites } from '../store/useFavorites'
import { checkCameraSupport, openCamera, closeCamera } from '../services/camera'
import { SIGN_LANGUAGE_LABELS } from '../types'
import { getVocabularyById } from '../data/vocabulary'
import { LESSONS } from '../data/lessons'

export default function ProfilePage() {
  const t = useT()
  const { uiLanguage, signLanguage, darkMode, setUiLanguage, setSignLanguage, setDarkMode } = useSettings()
  const progressMap = useProgress((s) => s.progressMap)
  const recentVocabularyIds = useProgress((s) => s.recentVocabularyIds)
  const activeDates = useProgress((s) => s.activeDates)
  const clearProgress = useProgress((s) => s.clearProgress)
  const records = useHistory((s) => s.translationRecords)
  const clearTranslations = useHistory((s) => s.clearTranslations)
  const { favoriteVocabularyIds } = useFavorites()

  const [testingCamera, setTestingCamera] = useState(false)
  const [cameraOk, setCameraOk] = useState<boolean | null>(null)

  const streak = computeStreak(activeDates)
  const completedLessons = Object.values(progressMap).filter((p) => p.completed).length
  const masteredWords = new Set(Object.values(progressMap).flatMap((p) => p.practicedVocabulary)).size

  const handleTestCamera = async () => {
    setTestingCamera(true)
    const video = document.createElement('video')
    video.muted = true
    const { stream, error } = await openCamera(video, 'user')
    setCameraOk(!error)
    if (stream) closeCamera(null, stream)
    setTestingCamera(false)
  }

  const handleClearData = () => {
    if (confirm(t('clearDataConfirm'))) {
      clearProgress()
      clearTranslations()
      alert(t('confirm'))
    }
  }

  return (
    <div>
      <PageHeader title={t('navProfile')} back={false} />
      <div className="px-5 pb-6">
        {/* 学习数据概览 */}
        <div className="sb-card grid grid-cols-3 divide-x divide-gray-100 py-4 dark:divide-gray-800">
          <Stat icon={<Flame size={15} className="text-warning" />} value={streak} label={t('learnedDays')} />
          <Stat icon={<Sparkles size={15} className="text-success" />} value={completedLessons} label={t('completedLessons')} />
          <Stat icon={<Hand size={15} className="text-primary" />} value={masteredWords} label={t('masteredWords')} />
        </div>

        {/* 最近学习 */}
        {recentVocabularyIds.length > 0 && (
          <section className="mt-5">
            <h2 className="sb-section-title mb-2">{t('learningHistory')}</h2>
            <div className="sb-card flex flex-wrap gap-2 p-3.5">
              {recentVocabularyIds.slice(0, 12).map((id) => (
                <span key={id} className="sb-chip">
                  {getVocabularyById(id)?.word ?? id}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* 翻译历史 */}
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="sb-section-title">{t('translationHistory2')}</h2>
            {records.length > 0 && (
              <button onClick={clearTranslations} className="text-xs font-medium text-danger">
                {t('clearAll')}
              </button>
            )}
          </div>
          {records.length === 0 ? (
            <div className="sb-card p-5 text-center text-sm text-ink-secondary dark:text-gray-400">{t('none')}</div>
          ) : (
            <div className="sb-card divide-y divide-gray-100 dark:divide-gray-800">
              {records.slice(0, 10).map((r) => (
                <div key={r.id} className="px-3.5 py-2.5">
                  <p className="text-xs text-ink-secondary dark:text-gray-500">
                    {r.translationMode === 'sign_to_text' ? '手语 → 文字' : '文字 → 手语'} ·{' '}
                    {new Date(r.timestamp).toLocaleString()}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-ink dark:text-gray-100">{r.output}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 我的收藏 */}
        <section className="mt-5">
          <h2 className="sb-section-title mb-2">{t('myFavorites')}</h2>
          {favoriteVocabularyIds.length === 0 ? (
            <div className="sb-card flex items-center justify-center gap-2 p-5 text-sm text-ink-secondary dark:text-gray-400">
              <Heart size={14} /> {t('none')}
            </div>
          ) : (
            <div className="sb-card flex flex-wrap gap-2 p-3.5">
              {favoriteVocabularyIds.map((id) => (
                <span key={id} className="sb-chip">
                  {getVocabularyById(id)?.word ?? id}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* 设置 */}
        <section className="mt-5">
          <h2 className="sb-section-title mb-2">{t('uiLanguage')}</h2>
          <div className="sb-card flex overflow-hidden">
            <button
              onClick={() => setUiLanguage('zh')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition ${
                uiLanguage === 'zh' ? 'bg-primary text-white' : 'text-ink-secondary dark:text-gray-400'
              }`}
            >
              <Globe size={15} /> 中文
            </button>
            <button
              onClick={() => setUiLanguage('en')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition ${
                uiLanguage === 'en' ? 'bg-primary text-white' : 'text-ink-secondary dark:text-gray-400'
              }`}
            >
              <Globe size={15} /> English
            </button>
          </div>
        </section>

        {/* 手语语言设置 */}
        <section className="mt-4">
          <h2 className="sb-section-title mb-2">{t('signLanguage')}</h2>
          <div className="sb-card divide-y divide-gray-100 dark:divide-gray-800">
            {(Object.keys(SIGN_LANGUAGE_LABELS) as Array<keyof typeof SIGN_LANGUAGE_LABELS>).map((k) => {
              const info = SIGN_LANGUAGE_LABELS[k]
              return (
                <button
                  key={k}
                  disabled={!info.available}
                  onClick={() => setSignLanguage(k)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left disabled:opacity-50"
                >
                  <div>
                    <p className="text-sm font-medium text-ink dark:text-gray-100">{info[uiLanguage]}</p>
                    {!info.available && (
                      <p className="mt-0.5 text-[11px] text-ink-secondary dark:text-gray-500">{t('comingSoon')}</p>
                    )}
                  </div>
                  <div
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                      signLanguage === k ? 'border-primary bg-primary' : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {signLanguage === k && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* 深色模式 */}
        <section className="mt-4">
          <div className="sb-card flex items-center justify-between p-4">
            <div className="flex items-center gap-2">
              <Moon size={16} className="text-primary" />
              <span className="text-sm font-medium text-ink dark:text-gray-100">{t('darkMode')}</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              role="switch"
              aria-checked={darkMode}
              className={`flex h-6 w-11 items-center rounded-full transition ${darkMode ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
            >
              <span
                className={`ml-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : ''}`}
              />
            </button>
          </div>
        </section>

        {/* 隐私与权限 */}
        <section className="mt-4">
          <h2 className="sb-section-title mb-2">{t('privacy')}</h2>
          <div className="sb-card p-4">
            <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-secondary dark:text-gray-400">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-success" />
              {t('privacyNote')}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm font-medium text-ink dark:text-gray-100">
                {t('cameraPermission')}
                {cameraOk !== null && (
                  <span className={`ml-2 text-xs font-semibold ${cameraOk ? 'text-success' : 'text-danger'}`}>
                    {cameraOk ? '✓' : '✗'}
                  </span>
                )}
              </span>
              <button
                onClick={handleTestCamera}
                disabled={testingCamera || checkCameraSupport() !== null}
                className="sb-btn-secondary !px-3 !py-2 text-xs"
              >
                <Camera size={14} /> {t('requestCamera')}
              </button>
            </div>
          </div>
        </section>

        {/* 清除数据 */}
        <button
          onClick={handleClearData}
          className="sb-card mt-4 flex w-full items-center justify-center gap-2 p-4 text-sm font-semibold text-danger transition active:scale-[0.99]"
        >
          <Trash2 size={16} /> {t('clearData')}
        </button>

        {/* 关于 */}
        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-secondary dark:text-gray-500">
          <Info size={12} /> {t('aboutDesc')}
        </p>
      </div>
    </div>
  )
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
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
