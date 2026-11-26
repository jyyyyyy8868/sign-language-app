/**
 * PT3.2 — 情景对话训练
 * 与虚拟角色进行手语对话：NPC 文本气泡 + 用户摄像头识别回合。
 * 用户可随时查看动作提示与标准演示。
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, Lightbulb, PartyPopper, Video, X } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import SignPlayer from '../../components/SignPlayer'
import CameraView from '../../components/CameraView'
import { useT } from '../../i18n/useT'
import { getScenarioById } from '../../data/scenarios'
import { getVocabularyById } from '../../data/vocabulary'
import { RecognitionEngine, detectHandshape } from '../../services/gestureRecognition'
import type { FrameHand } from '../../services/handTracking'
import { useProgress } from '../../store/useProgress'

export default function ScenarioPlayPage() {
  const { scenarioId } = useParams()
  const navigate = useNavigate()
  const t = useT()
  const scenario = getScenarioById(scenarioId ?? '')

  const [turnIdx, setTurnIdx] = useState(0)
  const [feedback, setFeedback] = useState<'none' | 'ok' | 'retry'>('none')
  const [matchedIds, setMatchedIds] = useState<string[]>([])
  const [showHint, setShowHint] = useState(false)
  const [finished, setFinished] = useState(false)

  const engineRef = useRef(new RecognitionEngine())
  const recordActivity = useProgress((s) => s.recordActivity)
  const expectedIdsRef = useRef<string[]>([])
  const matchedRef = useRef<string[]>([])
  matchedRef.current = matchedIds

  const turn = scenario?.turns[turnIdx]
  const expectedIds = turn?.role === 'user' ? turn.expectedVocabularyIds ?? [] : []
  expectedIdsRef.current = expectedIds

  useEffect(() => {
    engineRef.current.reset()
    setMatchedIds([])
    setFeedback('none')
  }, [turnIdx])

  const advance = useCallback(() => {
    setFeedback('none')
    if (!scenario) return
    if (turnIdx >= scenario.turns.length - 1) {
      setFinished(true)
    } else {
      setTurnIdx((i) => i + 1)
    }
  }, [scenario, turnIdx])

  const handleHands = useCallback((hands: FrameHand[]) => {
    if (expectedIdsRef.current.length === 0) return
    if (hands.length === 0) {
      engineRef.current.update(null, 0)
      return
    }
    const first = detectHandshape(hands[0])
    const accept = engineRef.current.update(first.handshape, hands.length)
    if (!accept?.vocabularyId) return
    if (matchedRef.current.includes(accept.vocabularyId)) return

    if (expectedIdsRef.current.includes(accept.vocabularyId)) {
      const next = [...matchedRef.current, accept.vocabularyId]
      matchedRef.current = next
      setMatchedIds(next)
      recordActivity('scenario', {}, accept.vocabularyId)
      if (next.length >= expectedIdsRef.current.length) {
        setFeedback('ok')
        setTimeout(() => advance(), 900)
      }
    } else {
      setFeedback('retry')
    }
  }, [advance, recordActivity])

  if (!scenario) {
    return (
      <div>
        <PageHeader title={t('scenarioTitle')} />
        <p className="p-8 text-center text-sm text-ink-secondary">{t('noResult')}</p>
      </div>
    )
  }

  const hintWords = expectedIds
    .map((id) => getVocabularyById(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))

  return (
    <div>
      <PageHeader title={scenario.title} />
      <div className="px-5 pb-6">
        {/* 对话记录 */}
        <div className="flex flex-col gap-2.5">
          {scenario.turns.slice(0, turnIdx + 1).map((turn, i) => {
            if (i !== turnIdx) {
              return turn.role === 'npc' ? (
                <div key={i} className="sb-card max-w-[85%] self-start rounded-bl-sm p-3">
                  <p className="text-sm leading-relaxed text-ink dark:text-gray-100">{turn.text}</p>
                </div>
              ) : (
                <div key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-sm bg-primary p-3 text-white">
                  <p className="text-sm leading-relaxed">{turn.text}</p>
                </div>
              )
            }
            // 当前回合
            if (turn.role === 'npc') {
              return (
                <div key={i} className="sb-card max-w-[85%] self-start rounded-bl-sm border border-primary/20 p-3">
                  <p className="text-sm font-medium leading-relaxed text-ink dark:text-gray-100">{turn.text}</p>
                  <button onClick={advance} className="sb-btn-primary mt-2 w-full !py-2 text-xs">
                    {t('scenarioNext')}
                  </button>
                </div>
              )
            }
            return (
              <div key={i} className="self-end rounded-2xl rounded-br-sm border-2 border-dashed border-primary/40 bg-primary-50 p-3 dark:bg-primary/10">
                <p className="text-[11px] font-semibold text-primary-700 dark:text-primary-200">
                  {t('scenarioYourTurn')}
                </p>
                <p className="mt-1 text-sm font-semibold leading-relaxed text-ink dark:text-gray-100">{turn.text}</p>
                {/* 已匹配提示点 */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {expectedIds.map((id) => {
                    const v = getVocabularyById(id)
                    const done = matchedIds.includes(id)
                    return (
                      <span
                        key={id}
                        className={`flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold ${
                          done
                            ? 'bg-success/15 text-success'
                            : 'bg-white/70 text-ink-secondary dark:bg-black/20 dark:text-gray-300'
                        }`}
                      >
                        {done && <CheckCircle2 size={11} />}
                        {v?.word ?? '?'}
                      </span>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {finished ? (
          <div className="sb-card mt-5 flex flex-col items-center gap-3 p-8">
            <PartyPopper size={44} className="text-primary" />
            <p className="text-lg font-bold text-ink dark:text-gray-100">{t('scenarioFinished')}</p>
            <div className="grid w-full grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setTurnIdx(0)
                  setFinished(false)
                  setMatchedIds([])
                  matchedRef.current = []
                }}
                className="sb-btn-secondary"
              >
                {t('restart')}
              </button>
              <button onClick={() => navigate('/learn/scenarios')} className="sb-btn-primary">
                {t('finish')}
              </button>
            </div>
          </div>
        ) : (
          turn?.role === 'user' && (
            <>
              {/* 反馈 */}
              {feedback === 'ok' && (
                <p className="mt-3 rounded-xl bg-success/10 px-3 py-2.5 text-center text-sm font-semibold text-success">
                  {t('scenarioMatched')}
                </p>
              )}
              {feedback === 'retry' && (
                <p className="mt-3 rounded-xl bg-warning/10 px-3 py-2.5 text-center text-sm font-medium text-warning">
                  {t('scenarioTryAgain')}
                </p>
              )}

              {/* 摄像头识别 */}
              <div className="mt-3">
                <CameraView active facing="user" showSkeleton onHands={handleHands} />
              </div>

              {/* 提示 */}
              <button onClick={() => setShowHint(true)} className="sb-btn-secondary mt-3 w-full">
                <Lightbulb size={16} /> {t('scenarioHint')}
              </button>
            </>
          )
        )}

        {/* 动作提示弹层 */}
        {showHint && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={() => setShowHint(false)}>
            <div
              className="sb-card max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-b-none p-5 pb-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-ink dark:text-gray-100">{t('scenarioHint')}</p>
                <button onClick={() => setShowHint(false)} aria-label={t('close')}>
                  <X size={20} className="text-ink-secondary dark:text-gray-400" />
                </button>
              </div>
              <div className="flex flex-col gap-4">
                {hintWords.map((v) => (
                  <div key={v.id}>
                    <p className="mb-1.5 text-sm font-semibold text-ink dark:text-gray-100">
                      <Video size={14} className="mr-1 inline text-primary" />
                      {v.word} <span className="text-xs font-normal text-ink-secondary">({v.meaning})</span>
                    </p>
                    <SignPlayer words={[v]} compact />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
