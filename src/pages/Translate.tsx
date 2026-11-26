import { Link, useNavigate } from 'react-router-dom'
import { Languages, Video } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useT } from '../i18n/useT'
import { useHistory } from '../store/useHistory'

export default function TranslatePage() {
  const t = useT()
  const navigate = useNavigate()
  const records = useHistory((s) => s.translationRecords)

  return (
    <div>
      <PageHeader title={t('navTranslate')} back={false} />
      <div className="px-5">
        {/* 双向模式切换 */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/translate/sign-to-text')}
            className="sb-card flex flex-col items-center gap-2 p-5 transition active:scale-[0.98]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
              <Video size={22} />
            </div>
            <span className="text-sm font-semibold text-ink dark:text-gray-100">{t('modeSignToText')}</span>
          </button>
          <button
            onClick={() => navigate('/translate/text-to-sign')}
            className="sb-card flex flex-col items-center gap-2 p-5 transition active:scale-[0.98]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white">
              <Languages size={22} />
            </div>
            <span className="text-sm font-semibold text-ink dark:text-gray-100">{t('modeTextToSign')}</span>
          </button>
        </div>

        {/* 共享翻译历史 */}
        <section className="mt-6">
          <h2 className="sb-section-title mb-2">{t('translationHistory')}</h2>
          {records.length === 0 ? (
            <div className="sb-card p-6 text-center text-sm text-ink-secondary dark:text-gray-400">
              {t('emptyRecord')}
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {records.slice(0, 30).map((r) => (
                <Link
                  key={r.id}
                  to={r.translationMode === 'sign_to_text' ? '/translate/sign-to-text' : '/translate/text-to-sign'}
                  className="sb-card p-3.5 transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between text-[11px] text-ink-secondary dark:text-gray-400">
                    <span>
                      {r.translationMode === 'sign_to_text' ? `手语 → 文字` : `文字 → 手语`} ·{' '}
                      {new Date(r.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm text-ink dark:text-gray-100">
                    <span className="text-ink-secondary dark:text-gray-400">{r.input} → </span>
                    {r.output}
                  </p>
                  {typeof r.confidence === 'number' && (
                    <p className="mt-1 text-[11px] text-primary">
                      {t('confidence')} {(r.confidence * 100).toFixed(0)}%
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* 快捷入口 */}
        <section className="mt-6 pb-4">
          <Link to="/library" className="sb-card flex items-center justify-between p-4 transition active:scale-[0.99]">
            <span className="text-sm font-semibold text-ink dark:text-gray-100">{t('navLibrary')}</span>
            <span className="text-xs text-primary">{t('viewAll')} →</span>
          </Link>
        </section>
      </div>
    </div>
  )
}
