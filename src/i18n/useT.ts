import { useMemo } from 'react'
import { useSettings } from '../store/useSettings'
import { i18nMessages, type TranslationKey } from './index'

/** 获取当前界面语言的翻译函数 */
export function useT() {
  const lang = useSettings((s) => s.uiLanguage)
  return useMemo(() => {
    const dict = i18nMessages[lang]
    return (key: TranslationKey): string => dict[key] ?? key
  }, [lang])
}
