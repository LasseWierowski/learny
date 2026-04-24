import type { Metadata } from 'next'
import { Toaster } from 'sonner'
import { CreationQueueProvider } from '@/lib/context/CreationQueueContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'Learny',
  description: 'TikTok-style AI learning feed. Pick any topic, learn anything.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="de" className="h-full" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <CreationQueueProvider>
          {children}
          <Toaster position="top-center" richColors />
        </CreationQueueProvider>
      </body>
    </html>
  )
}
