/**
 * PT1 — 手语识别 Sign to Text
 *
 * 重要说明：识别采用"手形近似检测"的演示模式（RecognitionEngine），
 * 不是完整手语识别模型；识别结果在界面中明确标注"演示模式"。
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import {
  Camera,
  Copy,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Scan,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import CameraView from '../../components/CameraView'
import { useT } from '../../i18n/useT'
import { useSettings } from '../../store/useSettings'
import { SIGN_LANGUAGE_LABELS, type RecognizedItem, type RecognitionState } from '../../types'
import { RecognitionEngine, detectHandshape, shapeLabel } from '../../services/gestureRecognition'
import type { FrameHand } from '../../services/handTracking'
import { speak } from '../../services/speech'
import { useHistory } from '../../store/useHistory'

export default function SignToTextPage() {
  const t = useT()
  const signLanguage = useSettings((s) => s.signLanguage)
  const uiLang = useSettings((s) => s.uiLanguage)
  const addTranslation = useHistory((s) => s.addTranslation)

  const [running, setRunning] = useState(false)
  const [facing, setFacing] = useState<'user' | 'environment'>('user')
  const [showSkeleton, setShowSkeleton] = useState(true)
  const [items, setItems] = useState<RecognizedItem[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [state, setState] = useState<RecognitionState>('idle')
  const [lastWord, setLastWord] = useState<RecognizedItem | null>(null)
  const [lastAcceptAt, setLastAcceptAt] = useState(0)

  const engineRef = useRef(new RecognitionEngine())
  const handsRef = useRef<FrameHand[]>([])
  const stateRef = useRef<RecognitionState>('idle')
  const lastAcceptAtRef = useRef(0)
  lastAcceptAtRef.current = lastAcceptAt

  const setRecognitionState = (s: RecognitionState) => {
    stateRef.current = s
    setState(s)
  }

  const handleHands = useCallback((hands: FrameHand[]) => {
    handsRef.current = hands
    const engine = engineRef.current
    const now = Date.now()

    // 手形检测（取第一只手；支持双手时取各自结果都喂给引擎）
    if (hands.length === 0) {
      engine.update(null, 0)
      if (stateRef.current !== 'no_hands') setRecognitionState('no_hands')
      return
    }
    const first = detectHandshape(hands[0])
    const accept = engine.update(first.handshape, hands.length)
    if (accept) {
      const item: RecognizedItem = {
        id: `rec-${now}-${Math.random().toString(36).slice(2, 6)}`,
        word: accept.word,
        vocabularyId: accept.vocabularyId,
        handshape: accept.handshape,
        confidence: accept.confidence,
        timestamp: now,
      }
      setItems((prev) => [...prev, item])
      setLastWord(item)
      setLastAcceptAt(now)
      setRecognitionState('recognized')
      return
    }
    if (now - lastAcceptAtRef.current < 1500) return // 识别成功状态短暂保持

    const peek = engine.peek()
    if (peek.count >= 8 && peek.distinct >= 2 && peek.count < 9) {
      setRecognitionState('uncertain')
    } else if (peek.count >= 5) {
      setRecognitionState('recognizing')
    } else {
      setRecognitionState('hands_detected')
    }
  }, [])


  const handleStart = () => {
    engineRef.current.reset()
    setRecognitionState('waiting')
    setLastWord(null)
    setRunning(true)
  }
  const handlePause = () => {
    setRunning(false)
    setRecognitionState('idle')
  }
  const handleStop = () => {
    setRunning(false)
    setRecognitionState('idle')
    saveSentence()
  }
  const handleClear = () => {
    setItems([])
    setLastWord(null)
    engineRef.current.reset()
    if (running) setRecognitionState('waiting')
  }

  const sentence = useMemo(() => items.map((i) => i.word).join(' '), [items])

  const saveSentence = () => {
    if (!sentence.trim()) return
    addTranslation({
      translationMode: 'sign_to_text',
      sourceLanguage: signLanguage,
      targetLanguage: 'zh',
      input: `${signLanguage} ${t('navTranslate')}`,
      output: sentence,
      confidence: avgConfidence(),
    })
  }

  const avgConfidence = () =>
    items.length ? items.reduce((s, i) => s + i.confidence, 0) / items.length : undefined

  const handleCopy = async () => {
    if (!sentence) return
    try {
      await navigator.clipboard.writeText(sentence)
      alert(t('copied'))
    } catch {
      /* 剪贴板不可用时忽略 */
    }
  }

  const handleRead = () => speak(sentence)

  const updateItem = (id: string, word: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, word } : i)))

  const removeItem = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id))

  const STATE_STYLES: Record<RecognitionState, { label: string; cls: string }> = {
    idle: { label: t('stateIdle'), cls: 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400' },
    waiting: { label: t('stateWaiting'), cls: 'bg-primary-50 text-primary-700 dark:bg-primary/15 dark:text-primary-200' },
    hands_detected: { label: t('stateHandsDetected'), cls: 'bg-primary-50 text-primary-700 dark:bg-primary/15 dark:text-primary-200' },
    recognizing: { label: t('stateRecognizing'), cls: 'bg-warning/15 text-warning' },
    recognized: { label: t('stateRecognized'), cls: 'bg-success/15 text-success' },
    uncertain: { label: t('stateUncertain'), cls: 'bg-danger/10 text-danger' },
    no_hands: { label: t('stateNoHands'), cls: 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400' },
  }

  const sl = SIGN_LANGUAGE_LABELS[signLanguage]
  const confidence = lastWord?.confidence ?? avgConfidence()

  return (
    <div>
      <PageHeader
        title={t('signToText')}
        right={
          <button
            onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink shadow-sm transition active:scale-95 dark:bg-[#1a1f2e] dark:text-gray-100"
            aria-label="switch camera"
          >
            <Camera size={20} />
          </button>
        }
      />
      <div className="px-5 pb-6">
        {/* 手语语言选择 */}
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
          {(Object.keys(SIGN_LANGUAGE_LABELS) as Array<keyof typeof SIGN_LANGUAGE_LABELS>).map((k) => {
            const info = SIGN_LANGUAGE_LABELS[k]
            return (
              <span
                key={k}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${
                  k === signLanguage
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400'
                } ${!info.available ? 'opacity-60' : ''}`}
              >
                {info[uiLang]}
                {!info.available && ` · ${t('comingSoon')}`}
              </span>
            )
          })}
        </div>

        {/* 摄像头 */}
        <CameraView
          active={running}
          facing={facing}
          showSkeleton={showSkeleton}
          onHands={handleHands}
        />

        {/* 识别状态 + 置信度 */}
        <div className="mt-3 flex items-center gap-2">
          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${STATE_STYLES[state].cls}`}>
            {STATE_STYLES[state].label}
          </span>
          {running && (
            <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-xs text-ink-secondary dark:text-gray-400">
              <input
                type="checkbox"
                checked={showSkeleton}
                onChange={(e) => setShowSkeleton(e.target.checked)}
                className="accent-primary"
              />
              <Scan size={14} />
              {t('showSkeleton')}
            </label>
          )}
        </div>

        {/* 当前识别词汇 + 置信度 */}
        <div className="sb-card mt-3 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-ink-secondary dark:text-gray-400">{t('currentWord')}</p>
              <p className="mt-1 text-2xl font-bold text-ink dark:text-gray-100">
                {lastWord?.word ?? '—'}
                {lastWord && (
                  <span className="ml-2 text-xs font-normal text-ink-secondary dark:text-gray-400">
                    {shapeLabel(lastWord.handshape)}
                  </span>
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-ink-secondary dark:text-gray-400">{t('confidence')}</p>
              <p className="mt-1 text-lg font-bold text-primary">
                {confidence != null ? `${(confidence * 100).toFixed(0)}%` : '—'}
              </p>
            </div>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: confidence != null ? `${confidence * 100}%` : '0%' }}
            />
          </div>
          <p className="mt-2 rounded-lg bg-warning/10 px-2 py-1.5 text-[11px] text-warning">
            {t('demoModeNotice')}（{sl[uiLang]}）
          </p>
        </div>

        {/* 连续识别记录 */}
        <div className="sb-card mt-3 p-4">
          <p className="mb-2 text-xs font-semibold text-ink-secondary dark:text-gray-400">
            {t('recordSequence')} · {t('sentenceHint')}
          </p>
          {items.length === 0 ? (
            <p className="py-3 text-center text-sm text-ink-secondary dark:text-gray-500">{t('emptyRecord')}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {items.map((item, i) => (
                <li key={item.id} className="flex items-center gap-2 rounded-xl bg-background px-3 py-2 dark:bg-[#141824]">
                  <span className="w-5 text-center text-xs text-ink-secondary dark:text-gray-500">{i + 1}</span>
                  {editingId === item.id ? (
                    <input
                      autoFocus
                      value={item.word}
                      onChange={(e) => updateItem(item.id, e.target.value)}
                      onBlur={() => setEditingId(null)}
                      onKeyDown={(e) => e.key === 'Enter' && setEditingId(null)}
                      className="flex-1 rounded-lg border border-primary/40 bg-surface px-2 py-1 text-sm outline-none dark:bg-[#1a1f2e] dark:text-gray-100"
                    />
                  ) : (
                    <button
                      onClick={() => setEditingId(item.id)}
                      className="flex flex-1 items-center gap-1.5 text-left text-sm font-medium text-ink dark:text-gray-100"
                      title={t('editItem')}
                    >
                      {item.word}
                      <Pencil size={12} className="text-ink-secondary dark:text-gray-500" />
                    </button>
                  )}
                  <span className="text-[10px] text-ink-secondary dark:text-gray-500">
                    {(item.confidence * 100).toFixed(0)}%
                  </span>
                  <button
                    onClick={() => removeItem(item.id)}
                    aria-label={t('deleteItem')}
                    className="text-ink-secondary transition hover:text-danger dark:text-gray-500"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {/* 语句翻译结果 */}
          <div className="mt-3 rounded-xl bg-primary-50 px-3 py-3 dark:bg-primary/10">
            <p className="text-xs font-semibold text-primary-700 dark:text-primary-200">{t('sentenceResult')}</p>
            <p className="mt-1 min-h-6 text-base font-semibold text-ink dark:text-gray-100">
              {sentence || <span className="text-sm font-normal text-ink-secondary dark:text-gray-500">{t('sentenceHint')}</span>}
            </p>
          </div>
        </div>

        {/* 底部控制按钮 */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {!running ? (
            <button onClick={handleStart} className="sb-btn-primary col-span-2">
              <Play size={16} /> {items.length ? t('reRecognize') : t('startRecognize')}
            </button>
          ) : (
            <>
              <button onClick={handlePause} className="sb-btn-secondary">
                <Pause size={16} /> {t('pauseRecognize')}
              </button>
              <button onClick={handleStop} className="sb-btn-secondary">
                <X size={16} /> {t('stopRecognize')}
              </button>
            </>
          )}
          <button onClick={handleClear} className="sb-btn-ghost" disabled={items.length === 0}>
            <Trash2 size={15} /> {t('clearAll')}
          </button>
          <button onClick={handleCopy} className="sb-btn-ghost" disabled={!sentence}>
            <Copy size={15} /> {t('copy')}
          </button>
          <button onClick={handleRead} className="sb-btn-primary col-span-2" disabled={!sentence}>
            <Volume2 size={16} /> {t('readAloud')}
          </button>
        </div>
      </div>
    </div>
  )
}
