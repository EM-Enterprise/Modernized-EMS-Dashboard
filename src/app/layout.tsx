import './globals.css'
import type { Metadata } from 'next'
import getTheme from '@/lib/Shared/getTheme'
import RootProviders from '@/src/components/root/RootProviders'

export const metadata: Metadata = {
  title: {
    default: 'EMS Dashboard',
    template: '%s | EMS Dashboard',
  },
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const theme = await getTheme()

  return (
    <html lang='en' data-theme={theme}>
      <body className={`antialiased scheme-light dark:scheme-dark`}>
        <RootProviders defaultTheme={theme}>{children}</RootProviders>
      </body>
    </html>
  )
}
