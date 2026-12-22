import type { MetadataRoute } from 'next'

const manifest = (): MetadataRoute.Manifest => ({
  name: '청약 알리미',
  short_name: '청약 알리미',
  description: '내 조건에 맞는 청약 공고를 매일 대신 찾아 알려 드려요.',
  start_url: '/',
  display: 'standalone',
  background_color: '#f2f4f6',
  theme_color: '#f2f4f6',
  lang: 'ko',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
})

export default manifest
