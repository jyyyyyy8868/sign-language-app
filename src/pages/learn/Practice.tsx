/**
 * PT3.1 — 动作练习与 AI 纠错（双画面对照）
 * 上方标准动作（数字人演示），下方用户摄像头实时画面，
 * 基于演示标准要点做关键点近似比对并给出针对性反馈。
 *
 * 重要说明：相似度评分为演示评分，不代表真实手语表达正确率。
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, CircleAlert, Info, XCircle } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import SignPlayer from '../../components/SignPlayer'
import CameraView from '../../components/CameraView'
import { useT } from '../../i18n/useT'
import { getLessonById } from '../../data/lessons'
import { getVocabularyById } from '../../data/vocabulary'
import { evaluateFrame, PracticeEvaluator, type PracticeWindowResult } from '../../services/similarity'
import { useProgress } from '../../store/useProgress'
import type { FrameHand } from '../../services/handTracking'

export default function PracticePage() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const t = useT()
  const lesson = getLessonById(lessonId ?? '')
  const recordActivity = useProgress((s) => s.recordActivity)
  const markCompleted = useProgress((s) => s.markCompleted)

  const [idx, setIdx] = useState(0)
  const [result, setResult] = useState<PracticeWindowResult | null>(null)
  const [recorderOn, setRecorderOn] = useState(true)

  const evaluatorRef = useRef(new PracticeEvaluator())
  const lastUiUpdateRef = useRef(0)
  const currentVocabRef = useRef<string>('')
  const scoredRef = useRef<Set<string>>(new Set())

  const vocabList = (lesson?.vocabularyIds ?? [])
    .map((id) => getVocabularyById(id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v))
  const currentVocab = vocabList[idx]
  currentVocabRef.current = currentVocab?.id ?? ''

  useEffect(() => {
    evaluatorRef.current.reset()
    setResult(null)
    scoredRef.current.delete(currentVocabRef.current)
  }, [idx])

  const handleHands = useCallback((hands: FrameHand[]) => {
    const vocab = getVocabularyById(currentVocabRef.current)
    if (!vocab) return
    const now = performance.now()
    if (now - lastUiUpdateRef.current < 120) return
    lastUiUpdateRef.current = now

    const feedback = evaluateFrame(vocab, hands)
    const win = evaluatorRef.current.push(feedback)
    setResult(win)

    // 稳定达标（>=70）时记录该词汇练习
    if (win.stable && win.score >= 70 && !scoredRef.current.has(vocab.id)) {
      scoredRef.current.add(vocab.id)
      recordActivity(lessonId ?? 'practice', { similarityScore: win.score }, vocab.id)
    }
  }, [lessonId, recordActivity])

  if (!lesson || !currentVocab) {
    return (
      <div>
        <PageHeader title={t('actionPractice')} />
        <p className="p-8 text-center text-sm text-ink-secondary">{t('noResult')}</p>
      </div>
    )
  }

  const hasTips = Boolean(currentVocab.practiceTips)
  const score = result?.score ?? 0

  const handleFinish = () => {
    markCompleted(lesson.id, Math.round(score))
    navigate(`/learn/lesson/${lesson.id}`)
  }

  return (
    <div>
      <PageHeader
        title={t('actionPractice')}
        right={
          <span className="text-xs font-semibold text-ink-secondary dark:text-gray-400">
            {idx + 1}/{vocabList.length}
          </span>
        }
      />
      <div className="px-5 pb-6">
        {/* 词汇切换 */}
        <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
          {vocabList.map((v, i) => (
            <button
              key={v.id}
              onClick={() => setIdx(i)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                i === idx
                  ? 'bg-primary text-white'
                  : scoredRef.current.has(v.id)
                    ? 'bg-success/15 text-success'
                    : 'bg-gray-100 text-ink-secondary dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              {v.word}
            </button>
          ))}
        </div>

        {/* 标准动作（对照画面） */}
        <section>
          <p className="mb-1.5 text-xs font-semibold text-ink-secondary dark:text-gray-400">
            {t('standardAction')} · {currentVocab.word}
          </p>
          <SignPlayer words={[currentVocab]} compact />
        </section>

        {/* 用户摄像头画面 */}
        <section className="mt-4">
          <p className="mb-1.5 text-xs font-semibold text-ink-secondary dark:text-gray-400">{t('yourCamera')}</p>
          <CameraView active={recorderOn} facing="user" showSkeleton onHands={handleHands} />
        </section>

        {/* 反馈面板 */}
        <div className="sb-card mt-3 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-ink-secondary dark:text-gray-400">{t('similarity')}</p>
            <span
              className={`text-2xl font-bold ${score >= 70 ? 'text-success' : score >= 40 ? 'text-warning' : 'text-danger'}`}
            >
              {score}
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className={`h-full rounded-full transition-all ${score >= 70 ? 'bg-success' : score >= 40 ? 'bg-warning' : 'bg-danger'}`}
              style={{ width: `${score}%` }}
            />
          </div>
          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-ink-secondary dark:text-gray-500">
            <Info size={11} /> {t('similarityDemoNote')}
          </p>

          {/* 检查项 */}
          {result && (
            <div className="mt-3 flex flex-wrap gap-2">
              {result.messages.length === 0 && score > 0 ? (
                <span className="flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1.5 text-xs font-semibold text-success">
                  <CheckCircle2 size={13} /> {t('practiceOk')}
                </span>
              ) : (
                result.messages.map((m, i) => (
                  <span
                    key={i}
                    className="flex items-center gap-1 rounded-lg bg-warning/10 px-2.5 py-1.5 text-xs font-medium text-warning"
                  >
                    <CircleAlert size={13} /> {m}
                  </span>
                ))
              )}
            </div>
          )}

          {!hasTips && (
            <p className="mt-3 rounded-lg bg-gray-100 px-3 py-2 text-xs text-ink-secondary dark:bg-gray-800 dark:text-gray-400">
              {t('holdToScore')}
            </p>
          )}
        </div>

        {/* 控制 */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button className="sb-btn-secondary" onClick={() => setIdx((i) => Math.max(0, i - 1))} disabled={idx === 0}>
            {t('prevAction')}
          </button>
          <button
            className="sb-btn-secondary"
            onClick={() => setIdx((i) => Math.min(vocabList.length - 1, i + 1))}
            disabled={idx >= vocabList.length - 1}
          >
            {t('nextAction')}
          </button>
          <button onClick={handleFinish} className="sb-btn-primary col-span-2">
            {t('finish')}
          </button>
        </div>
      </div>
    </div>
  )
}
