import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface Props {
  title: string
  right?: ReactNode
  /** 是否显示返回按钮 */
  back?: boolean
}

export default function PageHeader({ title, right, back = true }: Props) {
  const navigate = useNavigate()
  return (
    <header className="pt-safe sticky top-0 z-30 flex items-center gap-2 bg-background/90 px-4 py-3 backdrop-blur dark:bg-[#10131c]/90">
      {back && (
        <button
          aria-label="back"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-ink shadow-sm transition active:scale-95 dark:bg-[#1a1f2e] dark:text-gray-100"
        >
          <ChevronLeft size={22} />
        </button>
      )}
      <h1 className="truncate text-lg font-semibold text-ink dark:text-gray-100">{title}</h1>
      <div className="ml-auto flex items-center gap-2">{right}</div>
    </header>
  )
}
