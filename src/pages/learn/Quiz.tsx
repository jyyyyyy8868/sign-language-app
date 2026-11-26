/**
 * 学习测试：观看手语演示 → 选择正确含义
 */
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, XCircle } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import SignPlayer from '../../components/SignPlayer'
import { useT } from '../../i18n/useT'
import { getLessonById } from '../../data/lessons'
import { getVocabularyById, VOCABULARY } from '../../data/vocabulary'
import { useProgress } from '../../store/useProgress'
import type { SignVocabulary } from '../../types'

const QUESTION_COUNT = 5

interface Question {
  answer: SignVocabulary
  options: SignVocabulary[]
}

function buildQuiz(vocabIds: string[]): Question[] {
  const pool = vocabIds.map((id) => getVocabularyById(id)).filter((v): v is SignVocabulary => Boolean(v))
  const questions: Question[] = []
  const used = new Set<string>()
  for (let i = 0; i < Math.min(QUESTION_COUNT, pool.length); i++) {
    let answer = pool[Math.floor(Math.random() * pool.length)]
    let guard = 0
    while (used.has(answer.id) && guard++ < 50) {
      answer = pool[Math.floor(Math.random() * pool.length)]
    }
    used.add(answer.id)
    // 干扰项：从其他词汇中随机抽取
    const distractors = [...VOCABULARY]
      .filter((v) => v.id !== answer.id && !vocabIds.includes(v.id))
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
    const options = [...distractors, answer].sort(() => Math.random() - 0.5)
    questions.push({ answer, options })
  }
  return questions
}

export default function QuizPage() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const t = useT()
  const lesson = getLessonById(lessonId ?? '')
  const markCompleted = useProgress((s) => s.markCompleted)
  const recordActivity = useProgress((s) => s.recordActivity)

  const [quiz, setQuiz] = useState<Question[] | null>(null)
  const [qIdx, setQIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)

  const start = () => {
    setQuiz(buildQuiz(lesson?.vocabularyIds ?? []))
    setQIdx(0)
    setPicked(null)
    setCorrectCount(0)
    setFinished(false)
  }

  const scorePct = useMemo(
    () => (quiz && quiz.length > 0 ? Math.round((correctCount / quiz.length) * 100) : 0),
    [quiz, correctCount]
  )

  const handlePick = (id: string) => {
    if (!question || picked) return
    setPicked(id)
    const correct = id === question.answer.id
    if (correct) setCorrectCount((c) => c + 1)
    recordActivity(lessonId ?? 'quiz', {}, question.answer.id)
  }

  const handleNext = () => {
    if (!quiz) return
    if (qIdx >= quiz.length - 1) {
      setFinished(true)
      markCompleted(lessonId ?? '', scorePct)
    } else {
      setQIdx((i) => i + 1)
      setPicked(null)
    }
  }

  if (!lesson) {
    return (
      <div>
        <PageHeader title={t('learningTest')} />
        <p className="p-8 text-center text-sm text-ink-secondary">{t('noResult')}</p>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div>
        <PageHeader title={t('learningTest')} />
        <div className="px-5 pb-6">
          <div className="sb-card mt-4 flex flex-col items-center gap-4 p-8">
            <p className="text-center text-sm leading-relaxed text-ink-secondary dark:text-gray-400">
              {t('testQuestion')}
            </p>
            <button onClick={start} className="sb-btn-primary w-full">
              {t('startTest')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (finished) {
    return (
      <div>
        <PageHeader title={t('learningTest')} />
        <div className="px-5 pb-6">
          <div className="sb-card mt-4 flex flex-col items-center gap-3 p-8">
            {scorePct >= 60 ? (
              <CheckCircle2 size={44} className="text-success" />
            ) : (
              <XCircle size={44} className="text-danger" />
            )}
            <p className="text-lg font-bold text-ink dark:text-gray-100">{t('testResult')}</p>
            <p className="text-sm text-ink-secondary dark:text-gray-400">
              {t('testScore')}：{correctCount}/{quiz.length}（{scorePct}）
            </p>
            <div className="mt-2 grid w-full grid-cols-2 gap-2">
              <button onClick={start} className="sb-btn-secondary">
                {t('restart')}
              </button>
              <button onClick={() => navigate(`/learn/lesson/${lesson.id}`)} className="sb-btn-primary">
                {t('finish')}
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const question = quiz[qIdx]
  if (!question) return null

  return (
    <div>
      <PageHeader
        title={t('learningTest')}
        right={
          <span className="text-xs font-semibold text-ink-secondary dark:text-gray-400">
            {qIdx + 1}/{quiz.length}
          </span>
        }
      />
      <div className="px-5 pb-6">
        <SignPlayer words={[question.answer]} compact />
        <p className="mt-4 text-center text-sm font-medium text-ink dark:text-gray-100">{t('testQuestion')}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {question.options.map((opt) => {
            const isAnswer = opt.id === question.answer.id
            const isPicked = picked === opt.id
            let cls = 'sb-btn-secondary justify-start'
            if (picked) {
              if (isAnswer) cls = 'sb-btn-primary justify-start !bg-success/15 !text-success'
              else if (isPicked) cls = 'sb-btn-primary justify-start !bg-danger/10 !text-danger'
              else cls = 'sb-btn-secondary justify-start opacity-50'
            }
            return (
              <button key={opt.id} onClick={() => handlePick(opt.id)} className={cls} disabled={Boolean(picked)}>
                {picked && isAnswer && <CheckCircle2 size={15} className="shrink-0" />}
                {picked && isPicked && !isAnswer && <XCircle size={15} className="shrink-0" />}
                <span className="truncate">{opt.word}</span>
              </button>
            )
          })}
        </div>
        {picked && (
          <div className="mt-4">
            <p
              className={`text-center text-sm font-semibold ${
                picked === question.answer.id ? 'text-success' : 'text-danger'
              }`}
            >
              {picked === question.answer.id ? t('correct') : `${t('wrong')} · ${question.answer.word}`}
            </p>
            <button onClick={handleNext} className="sb-btn-primary mt-3 w-full">
              {qIdx >= quiz.length - 1 ? t('finish') : t('scenarioNext')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
