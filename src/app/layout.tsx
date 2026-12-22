import type { Metadata, Viewport } from 'next'
import { QueryProvider } from '@/shared/lib/QueryProvider'
import './globals.css'

export const metadata: Metadata = {
  title: '청약 알리미',
  description: '내 조건에 맞는 청약 공고를 매일 대신 찾아 알려 드려요.',
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f2f4f6' }

const RootLayout = ({ children }: LayoutProps<'/'>) => (
  <html lang="ko">
    <body className="min-h-dvh font-sans antialiased">
      <QueryProvider>{children}</QueryProvider>
    </body>
  </html>
)

export default RootLayout
