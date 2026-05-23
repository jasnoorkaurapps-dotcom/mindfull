'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { DEFAULT_LANGUAGE, LANGUAGES, type LanguageCode, translations } from '@/lib/i18n/translations'

type I18nContextValue = {
  language: LanguageCode
  setLanguage: (language: LanguageCode) => void
  t: (key: string, fallback?: string) => string
  tArray: <T = unknown>(key: string) => T[]
  languages: typeof LANGUAGES
}

const I18nContext = createContext<I18nContextValue | null>(null)

const STORAGE_KEY = 'ai-wellness-meter-language'

const getNestedValue = (source: unknown, key: string): unknown => {
  if (!source) return undefined
  const parts = key.split('.')
  let current: unknown = source
  for (const part of parts) {
    if (current && typeof current === 'object' && part in current) {
      current = (current as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return current
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return DEFAULT_LANGUAGE
    const stored = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null
    if (stored && LANGUAGES.some((lang) => lang.code === stored)) {
      return stored
    }
    return DEFAULT_LANGUAGE
  })

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY, language)
    const htmlLang = language.split('-')[0]
    document.documentElement.lang = htmlLang
  }, [language])

  const setLanguage = useCallback((next: LanguageCode) => {
    setLanguageState(next)
  }, [])

  const t = useCallback(
    (key: string, fallback?: string) => {
      const byLang = translations[language] || translations[DEFAULT_LANGUAGE]
      const value = getNestedValue(byLang, key)
      if (typeof value === 'string') return value
      const fallbackValue = getNestedValue(translations[DEFAULT_LANGUAGE], key)
      if (typeof fallbackValue === 'string') return fallbackValue
      return fallback || key
    },
    [language]
  )

  const tArray = useCallback(
    <T,>(key: string): T[] => {
      const byLang = translations[language] || translations[DEFAULT_LANGUAGE]
      const value = getNestedValue(byLang, key)
      if (Array.isArray(value)) return value as T[]
      const fallbackValue = getNestedValue(translations[DEFAULT_LANGUAGE], key)
      if (Array.isArray(fallbackValue)) return fallbackValue as T[]
      return []
    },
    [language]
  )

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      tArray,
      languages: LANGUAGES,
    }),
    [language, setLanguage, t, tArray]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used within LanguageProvider')
  }
  return ctx
}

