import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import PublicPageAnalytics from '@/components/PublicPageAnalytics'
import { ThemeProvider } from '@/components/theme-provider'
import { Inter } from 'next/font/google'
import Header from '@/components/Header/Header'
import Footer from '@/components/Footer/Footer'
import { Analytics } from '@vercel/analytics/react'
import './globals.css'
import { cn } from '@/lib/utils'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Medhavy',
  description: 'Adaptive learning platform — white-label, institution-deployable AI education infrastructure.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('min-h-screen bg-background font-sans antialiased', inter.className)}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <div className="relative flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </ThemeProvider>
        <Analytics />
        <PublicPageAnalytics />
      </body>
    </html>
  )
}
