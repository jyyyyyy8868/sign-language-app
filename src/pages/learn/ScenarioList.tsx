import { Link } from 'react-router-dom'
import { ChevronRight, MessagesSquare } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import { useT } from '../../i18n/useT'
import { SCENARIOS } from '../../data/scenarios'

export default function ScenarioListPage() {
  const t = useT()
  return (
    <div>
      <PageHeader title={t('scenarioTitle')} />
      <div className="flex flex-col gap-3 px-5 pb-6">
        <p className="text-xs leading-relaxed text-ink-secondary dark:text-gray-400">{t('scenarioYourTurn')} · Demo</p>
        {SCENARIOS.map((s) => (
          <Link
            key={s.id}
            to={`/learn/scenarios/${s.id}`}
            className="sb-card flex items-center justify-between p-4 transition active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 dark:bg-primary/15 dark:text-primary-200">
                <MessagesSquare size={20} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink dark:text-gray-100">{s.title}</p>
                <p className="mt-0.5 max-w-56 text-xs text-ink-secondary dark:text-gray-400">{s.description}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-ink-secondary dark:text-gray-400" />
          </Link>
        ))}
      </div>
    </div>
  )
}
