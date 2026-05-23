import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import CosmicBackground from '@/components/background/CosmicBackground'
import { ThemeProvider } from 'next-themes'
import AppProviders from '@/components/AppProviders'
import PWARegistrar from '@/components/PWARegistrar'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0a0a0f',
}

export const metadata: Metadata = {
  title: 'AI Wellness Meter - Student Wellness Guidance',
  description: 'AI-powered student wellness companion with practical, non-clinical guidance.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/logo.png', type: 'image/png' },
    ],
    apple: '/logo.png',
    shortcut: '/logo.png',
  },
  openGraph: {
    title: 'AI Wellness Meter',
    description: 'AI-powered student wellness companion with practical, non-clinical guidance.',
    images: ['/logo.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} font-sans min-h-screen bg-[#0a0a0f] text-zinc-100 antialiased`}>
        <ThemeProvider attribute="data-theme" defaultTheme="dark" storageKey="ai-wellness-meter-theme" enableSystem>
          <PWARegistrar />
          <CosmicBackground />
          <div className="relative z-10">
            <AppProviders>
              {children}
            </AppProviders>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}


