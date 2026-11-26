/** 语音服务：文字转语音朗读 + 浏览器语音输入 */

/** 文字转语音朗读 */
export function speak(text: string, lang = 'zh-CN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  utter.rate = 1
  window.speechSynthesis.speak(utter)
}

// ---------- 语音输入（浏览器支持时） ----------

type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  start: () => void
  stop: () => void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onend: (() => void) | null
  onerror: ((e: unknown) => void) | null
}

export function isSpeechRecognitionSupported(): boolean {
  const w = window as unknown as Record<string, unknown>
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition)
}

export function startSpeechInput(
  lang: string,
  onResult: (text: string) => void,
  onEnd: () => void
): (() => void) | null {
  const w = window as unknown as Record<string, unknown>
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as
    | (new () => SpeechRecognitionLike)
    | undefined
  if (!Ctor) return null
  const rec = new Ctor()
  rec.lang = lang
  rec.continuous = false
  rec.interimResults = false
  rec.onresult = (e) => {
    let text = ''
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript
    }
    if (text.trim()) onResult(text.trim())
  }
  rec.onend = () => onEnd()
  rec.onerror = () => onEnd()
  try {
    rec.start()
  } catch {
    return null
  }
  return () => rec.stop()
}
