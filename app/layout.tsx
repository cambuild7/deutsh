import type { Metadata } from 'next'
import '@fontsource-variable/inter'
import '@fontsource-variable/source-serif-4'
import './globals.css'
export const metadata: Metadata = {
  title: 'Deutsch · Your German tutor',
  description: 'Learn practical German through everyday conversation, listening and guided recall.',
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
