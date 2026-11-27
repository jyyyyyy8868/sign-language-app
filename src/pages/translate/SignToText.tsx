/**
 * PT1 — 手语识别 Sign to Text（整段连续识别）
 *
 * 重要说明：识别采用"手形 + 手位高度 + 双手"多特征近似评分的演示模式
 * （SentenceRecognitionEngine），不是完整手语识别模型；
 * 识别结果在界面中明确标注"演示模式"。
 *
 * 界面层级：摄像头 → 识别结论（整句）→ 识别详情（每个动作的截图 + 候选词百分比）。
 */
import { useCallback, useMemo, useRef, useState } from 'react'
import { Camera, Copy, Pause, Pencil, Play, Scan, Trash2, Volume2, X } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import CameraView, { type CameraViewHandle } from '../../components/CameraView'
import { useT } from '../../i18n/useT'
import { useSettings } from '../../store/useSettings'
import { SIGN_LANGUAGE_LABELS, type RecognizedItem, type RecognitionState } from '../../types'
import {
  SentenceRecognitionEngine,
  extractFeatures,
  shapeLabel,
} from '../../services/gestureRecognition'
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

  const cameraRef = useRef<CameraViewHandle>(null)
  const engineRef = useRef(new SentenceRecognitionEngine())
  const stateRef = useRef<RecognitionState>('idle')
  const recognizedAtRef = useRef(0)

  const setRecognitionState = (s: RecognitionState) => {
    stateRef.current = s
    setState(s)
  }

  const handleHands = useCallback((hands: FrameHand[]) => {
    const engine = engineRef.current
    const features = extractFeatures(hands)

    // 无手：清空窗口，动作之间自然断开
    if (!features) {
      engine.update(null)
      if (stateRef.current !== 'no_hands') setRecognitionState('no_hands')
      return
    }

    const accept = engine.update(features)
    if (accept) {
      const snapshot = cameraRef.current?.captureSnapshot() ?? undefined
      const item: RecognizedItem = {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word: accept.word,
        vocabularyId: accept.vocabId,
        handshape: accept.handshape,
        confidence: accept.confidence,
        timestamp: Date.now(),
        snapshot,
        candidates: accept.candidates,
      }
      setItems((prev) => [...prev, item])
      setRecognitionState('recognized')
      recognizedAtRef.current = Date.now()
      return
    }
    if (Date.now() - recognizedAtRef.current < 1500) return // 识别成功状态短暂保持
    setRecognitionState('recognizing')
  }, [])

  const handleStart = () => {
    engineRef.current.reset()
    setRecognitionState('waiting')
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
    engineRef.current.reset()
    if (running) setRecognitionState('waiting')
  }

  /** 整句：中文直接连成一句，英文按空格分词 */
  const sentence = useMemo(
    () => items.map((i) => i.word).join(uiLang === 'en' ? ' ' : ''),
    [items, uiLang]
  )

  const avgConfidence = () =>
    items.length ? items.reduce((s, i) => s + i.confidence, 0) / items.length : undefined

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
  const avg = avgConfidence()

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
        <CameraView ref={cameraRef} active={running} facing={facing} showSkeleton={showSkeleton} onHands={handleHands} />

        {/* 识别状态 */}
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

        {/* 识别结论：整段手语最接近的意思 */}
        <div className="sb-card mt-3 p-4">
          <p className="text-xs font-semibold text-primary-700 dark:text-primary-200">
            {t('recognitionConclusion')}
          </p>
          <p className="mt-1.5 min-h-8 text-xl font-bold leading-relaxed text-ink dark:text-gray-100">
            {sentence || <span className="text-sm font-normal text-ink-secondary dark:text-gray-500">{t('sentenceHint')}</span>}
          </p>
          {items.length > 0 && (
            <>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(avg ?? 0) * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary dark:text-gray-400">
                {items.length} {t('wordsCountUnit')} · {t('avgConfidenceLabel')} {((avg ?? 0) * 100).toFixed(0)}%
              </p>
            </>
          )}
          <p className="mt-2 rounded-lg bg-warning/10 px-2 py-1.5 text-[11px] text-warning">
            {t('demoModeNotice')}（{sl[uiLang]}）
          </p>
        </div>

        {/* 识别详情：每个动作的截图 + 候选词百分比 */}
        <div className="sb-card mt-3 p-4">
          <p className="mb-2 text-xs font-semibold text-ink-secondary dark:text-gray-400">{t('detailDirectory')}</p>
          {items.length === 0 ? (
            <p className="py-3 text-center text-sm text-ink-secondary dark:text-gray-500">{t('emptyRecord')}</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {items.map((item, i) => (
                <li key={item.id} className="rounded-xl bg-background p-2.5 dark:bg-[#141824]">
                  <div className="flex gap-2.5">
                    {/* 动作截图 */}
                    {item.snapshot ? (
                      <img
                        src={item.snapshot}
                        alt={item.word}
                        className="h-16 w-12 shrink-0 rounded-lg border border-gray-200 object-cover dark:border-gray-700"
                      />
                    ) : (
                      <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-[10px] text-ink-secondary dark:bg-gray-800 dark:text-gray-500">
                        {i + 1}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      {/* 选中词：用主题色高亮 */}
                      <div className="flex items-center gap-1.5">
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
                          <>
                            <span className="text-xs text-ink-secondary dark:text-gray-500">{i + 1}.</span>
                            <button
                              onClick={() => setEditingId(item.id)}
                              className="flex items-center gap-1 text-base font-bold text-primary"
                              title={t('editItem')}
                            >
                              {item.word}
                              <Pencil size={11} className="opacity-50" />
                            </button>
                          </>
                        )}
                        <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                          {(item.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] text-ink-secondary dark:text-gray-500">
                        {shapeLabel(item.handshape)}
                      </p>

                      {/* 候选词百分比列表 */}
                      {item.candidates && item.candidates.length > 0 && (
                        <div className="mt-1.5 flex flex-col gap-1 border-t border-gray-100 pt-1.5 dark:border-gray-800">
                          <p className="text-[10px] font-medium text-ink-secondary dark:text-gray-500">
                            {t('candidatesLabel')}
                          </p>
                          {item.candidates.map((c) => (
                            <div key={c.vocabId ?? c.word} className="flex items-center gap-2">
                              <span
                                className={`w-14 shrink-0 truncate text-xs ${
                                  c.selected
                                    ? 'font-bold text-primary'
                                    : 'text-ink-secondary dark:text-gray-400'
                                }`}
                              >
                                {c.selected && '✓ '}
                                {c.word}
                              </span>
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                                <div
                                  className={`h-full rounded-full ${
                                    c.selected ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                                  }`}
                                  style={{ width: `${c.score}%` }}
                                />
                              </div>
                              <span
                                className={`w-8 text-right text-[10px] ${
                                  c.selected
                                    ? 'font-bold text-primary'
                                    : 'text-ink-secondary dark:text-gray-500'
                                }`}
                              >
                                {c.score}%
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {/* 删除 */}
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label={t('deleteItem')}
                      className="self-start p-1 text-ink-secondary transition hover:text-danger dark:text-gray-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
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
