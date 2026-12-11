import React from 'react'
import { I18nProvider } from '@/src/components/root/I18nProvider'
import SideBar from '@/src/components/root/Navigation/SideBar'
import ToastBox from '@/src/components/Shared/Toast/ToastBox'

export default async function LocaleRootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <I18nProvider locale={locale}>
      <SideBar>
        {children}
        <ToastBox />
      </SideBar>
    </I18nProvider>
  )
}
