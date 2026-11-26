import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SignLanguage } from '../types'
import type { UILanguage } from '../i18n'

interface SettingsState {
  uiLanguage: UILanguage
  signLanguage: SignLanguage
  darkMode: boolean
  setUiLanguage: (l: UILanguage) => void
  setSignLanguage: (l: SignLanguage) => void
  setDarkMode: (v: boolean) => void
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      uiLanguage: 'zh',
      signLanguage: 'CSL',
      darkMode: false,
      setUiLanguage: (uiLanguage) => set({ uiLanguage }),
      setSignLanguage: (signLanguage) => set({ signLanguage }),
      setDarkMode: (darkMode) => set({ darkMode }),
    }),
    { name: 'sb-settings' }
  )
)
