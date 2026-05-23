
'use client'

import { ToastProvider } from '@/lib/hooks/useToast'
import { LanguageProvider } from '@/lib/i18n/LanguageProvider'

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ToastProvider>
        {children}
      </ToastProvider>
    </LanguageProvider>
  )
}
