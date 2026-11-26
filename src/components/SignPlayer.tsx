/**
 * SignPlayer — 手语动作序列播放器
 * 组合 3D 数字人，支持连续播放、逐个查看、暂停/继续/重播、变速与视角切换。
 * 演示占位动作（demo_placeholder）会明确标注。
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
} from 'lucide-react'
import Avatar3D from './Avatar3D'
import type { SignVocabulary } from '../types'
import { useT } from '../i18n/useT'

const SPEEDS = [0.5, 0.75, 1, 1.25]

interface Props {
  words: SignVocabulary[]
  onFinish?: () => void
  compact?: boolean
}

export default function SignPlayer({ words, onFinish, compact = false }: Props) {
  const t = useT()
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState<'front' | 'left' | 'right'>('front')
  const [viewNonce, setViewNonce] = useState(0)
  const timeRef = useRef(0)
  const finishedRef = useRef(false)

  const current = words[idx]
  const poseData = current?.demoPose ?? null

  const goto = useCallback(
    (next: number) => {
      if (words.length === 0) return
      const clamped = Math.max(0, Math.min(words.length - 1, next))
      timeRef.current = 0
      finishedRef.current = false
      setIdx(clamped)
      setPlaying(true)
    },
    [words.length]
  )

  const handleLoop = useCallback(() => {
    if (idx < words.length - 1) {
      timeRef.current = 0
      setIdx((i) => i + 1)
    } else {
      setPlaying(false)
      if (!finishedRef.current) {
        finishedRef.current = true
        onFinish?.()
      }
    }
  }, [idx, words.length, onFinish])

  const isDemo = current && current.verificationStatus === 'demo_placeholder' && !current.videoUrl

  const chips = useMemo(
    () =>
      words.map((w, i) => (
        <button
          key={w.id + i}
          onClick={() => goto(i)}
          className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            i === idx
              ? 'bg-primary text-white'
              : 'bg-primary-50 text-primary-700 dark:bg-primary/15 dark:text-primary-200'
          }`}
        >
          {w.word}
        </button>
      )),
    [words, idx, goto]
  )

  if (!current) {
    return (
      <div className="sb-card flex items-center justify-center p-8 text-sm text-ink-secondary">
        {t('notSupported')}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {/* 数字人 / 视频演示 */}
      {current.videoUrl ? (
        <video
          key={current.videoUrl}
          src={current.videoUrl}
          controls
          loop
          className="aspect-square w-full rounded-2xl bg-black object-contain"
        />
      ) : (
        <Avatar3D
          poseData={poseData}
          playing={playing}
          speed={speed}
          timeRef={timeRef}
          onLoop={handleLoop}
          view={view}
          viewNonce={viewNonce}
        />
      )}

      {/* 演示占位标注 */}
      {isDemo && (
        <div className="flex items-center gap-1.5 rounded-xl bg-warning/10 px-3 py-2 text-xs font-medium text-warning">
          <TriangleAlert size={14} className="shrink-0" />
          {t('demoPoseBadge')}
        </div>
      )}

      {/* 词汇序列 chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">{chips}</div>

      {/* 当前动作文字提示 */}
      <div className="text-center text-sm font-semibold text-ink dark:text-gray-100">
        <span className="text-ink-secondary dark:text-gray-400">{t('currentAction')}：</span>
        {current.word}
        <span className="ml-1 text-xs font-normal text-ink-secondary dark:text-gray-400">
          ({current.meaning})
        </span>
      </div>

      {/* 动作要领说明 */}
      {current.actionDescription && (
        <div className="rounded-xl bg-primary-50 px-3.5 py-3 text-xs leading-relaxed text-primary-900 dark:bg-primary/10 dark:text-primary-100">
          <span className="font-bold">动作要领：</span>
          {current.actionDescription}
        </div>
      )}

      {/* 播放控制 */}
      <div className="flex items-center justify-center gap-2">
        <CtrlBtn label={t('prevAction')} onClick={() => goto(idx - 1)} disabled={idx === 0}>
          <ChevronLeft size={18} />
        </CtrlBtn>
        <button
          onClick={() => setPlaying((p) => !p)}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-md transition active:scale-95"
          aria-label={playing ? t('pause') : t('play')}
        >
          {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
        </button>
        <CtrlBtn label={t('nextAction')} onClick={() => goto(idx + 1)} disabled={idx >= words.length - 1}>
          <ChevronRight size={18} />
        </CtrlBtn>
        <CtrlBtn
          label={t('replay')}
          onClick={() => {
            timeRef.current = 0
            finishedRef.current = false
            setPlaying(true)
          }}
        >
          <RotateCcw size={18} />
        </CtrlBtn>
        <CtrlBtn
          label="视角"
          onClick={() => {
            const next = view === 'front' ? 'left' : view === 'left' ? 'right' : 'front'
            setView(next)
            setViewNonce((n) => n + 1)
          }}
        >
          <Eye size={18} />
          <span className="text-[10px]">
            {view === 'front' ? '正' : view === 'left' ? '左' : '右'}
          </span>
        </CtrlBtn>
      </div>

      {/* 变速 */}
      {!compact && (
        <div className="flex items-center justify-center gap-1.5">
          <span className="text-xs text-ink-secondary dark:text-gray-400">{t('speed')}</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                speed === s
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CtrlBtn({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl bg-gray-100 px-2 text-ink transition active:scale-95 disabled:opacity-40 dark:bg-gray-800 dark:text-gray-200"
    >
      {children}
    </button>
  )
}
