/**
 * PT2 — 手语翻译 Text to Sign
 * 文字/语音输入 → 词库匹配 → 数字人动作序列演示。
 * 未收录词汇自动转为手指字母（拼音）拼写演示，不静默丢弃。
 */
import { useRef, useState } from 'react'
import { BookmarkPlus, Heart, Info, Languages, Mic, Save, SpellCheck2 } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import SignPlayer from '../../components/SignPlayer'
import { useT } from '../../i18n/useT'
import { matchVocabularyInText } from '../../data/vocabulary'
import { buildFingerspellVocab, isFingerspellVocab } from '../../services/fingerspell'
import { isSpeechRecognitionSupported, startSpeechInput } from '../../services/speech'
import { useHistory } from '../../store/useHistory'
import { useFavorites } from '../../store/useFavorites'
import { useSettings } from '../../store/useSettings'
import type { SignVocabulary } from '../../types'

const QUICK_PHRASES = [
  '你好，谢谢',
  '再见',
  '对不起',
  '我爱你',
  '我要喝水',
  '我要吃饭',
  '我要买水',
  '我是学生',
  '我是老师',
  '我要帮助',
  '多少钱',
  '早上好',
  '晚上好',
  '不客气',
  '你叫什么名字',
  '我的朋友要去医院',
  '现在几点',
  '今天怎么样',
  '我很好',
  '我要去买车',
]

export default function TextToSignPage() {
  const t = useT()
  const uiLang = useSettings((s) => s.uiLanguage)
  const signLanguage = useSettings((s) => s.signLanguage)
  const addTranslation = useHistory((s) => s.addTranslation)
  const { favoriteVocabularyIds, toggleFavorite } = useFavorites()

  const [input, setInput] = useState('')
  const [result, setResult] = useState<{
    words: SignVocabulary[]
    fingerspelled: string[]
  } | null>(null)
  const [listening, setListening] = useState(false)
  const [savedMsg, setSavedMsg] = useState(false)
  const stopListeningRef = useRef<(() => void) | null>(null)

  const handleTranslate = (text = input) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const { matched, unmatchedSegments } = matchVocabularyInText(trimmed)
    // 去除重叠匹配，按出现顺序排列
    const seen = new Set<string>()
    const words: SignVocabulary[] = []
    for (const m of [...matched].sort((a, b) => a.start - b.start)) {
      if (seen.has(m.vocab.id)) continue
      seen.add(m.vocab.id)
      words.push(m.vocab)
    }
    // 未收录词 → 手指字母（拼音）拼写演示；纯标点跳过
    const fingerspelled: string[] = []
    for (const seg of unmatchedSegments) {
      const segText = seg.text.trim()
      if (!segText || /^[\p{P}\s]+$/u.test(segText)) continue
      const fs = buildFingerspellVocab(segText)
      if (!fs || seen.has(fs.id)) continue
      seen.add(fs.id)
      words.push(fs)
      fingerspelled.push(segText)
    }
    setResult({ words, fingerspelled })
    addTranslation({
      translationMode: 'text_to_sign',
      sourceLanguage: 'zh',
      targetLanguage: signLanguage,
      input: trimmed,
      output: words.map((w) => w.word).join(' '),
    })
    setSavedMsg(false)
  }

  const handleMic = () => {
    if (listening) {
      stopListeningRef.current?.()
      return
    }
    const stop = startSpeechInput(
      uiLang === 'zh' ? 'zh-CN' : 'en-US',
      (text) => {
        setInput(text)
        handleTranslate(text)
      },
      () => setListening(false)
    )
    if (stop) {
      stopListeningRef.current = stop
      setListening(true)
    }
  }

  const handleSaveToFavorites = () => {
    if (!result) return
    // 手指拼写词不在词库中，跳过收藏
    result.words.forEach((w) => {
      if (isFingerspellVocab(w)) return
      if (!favoriteVocabularyIds.includes(w.id)) toggleFavorite(w.id)
    })
    setSavedMsg(true)
  }

  return (
    <div>
      <PageHeader title={t('textToSign')} />
      <div className="px-5 pb-6">
        {/* 操作引导 */}
        <div className="mb-3 flex items-start gap-2 rounded-xl bg-primary-50 px-3.5 py-3 text-xs leading-relaxed text-primary-700 dark:bg-primary/10 dark:text-primary-200">
          <Info size={14} className="mt-0.5 shrink-0" />
          {t('ttsHint')}
        </div>

        {/* 输入区 */}
        <div className="sb-card p-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('inputPlaceholder')}
            rows={3}
            className="w-full resize-none rounded-xl border border-gray-200 bg-background px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink-secondary focus:border-primary dark:border-gray-700 dark:bg-[#141824] dark:text-gray-100 dark:placeholder:text-gray-500"
          />
          <div className="mt-3 flex items-center gap-2">
            <button onClick={() => handleTranslate()} className="sb-btn-primary flex-1" disabled={!input.trim()}>
              <Languages size={16} /> {t('translate')}
            </button>
            <button
              onClick={handleMic}
              disabled={!isSpeechRecognitionSupported()}
              title={isSpeechRecognitionSupported() ? t('voiceInput') : t('voiceUnavailable')}
              className={`flex h-12 w-12 items-center justify-center rounded-xl transition active:scale-95 ${
                listening
                  ? 'bg-danger text-white animate-pulse'
                  : 'bg-gray-100 text-ink dark:bg-gray-800 dark:text-gray-200'
              } disabled:opacity-40`}
            >
              <Mic size={20} />
            </button>
          </div>
        </div>

        {/* 常用语句 */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold text-ink-secondary dark:text-gray-400">{t('quickPhrases')}</p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PHRASES.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setInput(p)
                  handleTranslate(p)
                }}
                className="sb-chip transition active:scale-95"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* 翻译结果 */}
        {result && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="sb-section-title">{t('avatarDemo')}</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveToFavorites}
                  className="flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1.5 text-xs font-semibold text-primary-700 transition active:scale-95 dark:bg-primary/15 dark:text-primary-200"
                >
                  <Heart size={13} /> {t('favorite')}
                </button>
                <span className="flex items-center gap-1 rounded-lg bg-success/10 px-2.5 py-1.5 text-xs font-semibold text-success">
                  <Save size={13} /> {t('savedToHistory')}
                </span>
              </div>
            </div>

            {result.words.length > 0 ? (
              <>
                <SignPlayer words={result.words} />
                {savedMsg && (
                  <p className="mt-2 text-center text-xs font-medium text-success">
                    <BookmarkPlus size={13} className="mr-1 inline" />
                    {t('favorited')}
                  </p>
                )}
              </>
            ) : (
              <div className="sb-card p-6 text-center text-sm text-ink-secondary dark:text-gray-400">
                {t('notSupported')}
              </div>
            )}

            {/* 未收录词：已用手指字母拼写演示 */}
            {result.fingerspelled.length > 0 && (
              <div className="mt-3 rounded-xl bg-warning/10 p-3.5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-warning">
                  <SpellCheck2 size={15} /> {t('fingerspellNotice')}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.fingerspelled.map((u, i) => (
                    <span key={i} className="rounded-lg bg-white/80 px-2 py-1 text-xs text-ink dark:bg-black/20 dark:text-gray-200">
                      {u}
                    </span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-ink-secondary dark:text-gray-400">{t('fingerspellHint')}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
