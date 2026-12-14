'use client'

import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import LanguageSwitcher from '@/src/components/i18n/LanguageSwitcher'
import NavigationLink from '@/src/components/navigation-abortion/Link'
import NavigationAbortProvider, { useNavigationAbort } from '@/src/components/navigation-abortion/NavigationAbortProvider'
import ThemeSwitcher from '@/src/components/root/ThemeSwitcher'
import { Button } from '@/src/components/shadcn/button'
import { useCurrentLocale } from '@/src/i18n/client-localization'
import { Example, Stack } from './Example'

export function ThemeSwitcherDemo() {
  return (
    <Example title='Changes the actual application theme'>
      <ThemeSwitcher />
    </Example>
  )
}
export function LanguageSwitcherDemo() {
  return (
    <Example title='Changes the actual application language'>
      <LanguageSwitcher />
    </Example>
  )
}

function NavigationAbortContent() {
  const { enableNavigationAbort, clearNavigationAbort, isNavigationAbortSet, showNavigationAbortModal } = useNavigationAbort()
  const locale = useCurrentLocale()
  return (
    <Stack>
      <div className='flex flex-wrap gap-3'>
        <Button type='button' onClick={() => enableNavigationAbort({ title: 'Leave this preview?', description: 'This example contains sample unsaved changes.' })}>
          Mark as unsaved
        </Button>
        <Button type='button' variant='secondary' onClick={clearNavigationAbort}>
          Clear changes
        </Button>
        <Button type='button' variant='outline' onClick={() => showNavigationAbortModal(`/${locale}/showcase`)}>
          Open modal directly
        </Button>
      </div>
      <p role='status'>Unsaved changes: {isNavigationAbortSet ? 'yes' : 'no'}.</p>
      <NavigationLink href={`/${locale}/showcase`}>Return to the component catalog</NavigationLink>
    </Stack>
  )
}
export function NavigationAbortDemo() {
  return (
    <Example title='Unsaved state isolated from the rest of the dashboard'>
      <NavigationAbortProvider>
        <NavigationAbortContent />
      </NavigationAbortProvider>
    </Example>
  )
}

export function NavigationDemo() {
  const locale = useCurrentLocale()
  const [revision, setRevision] = useState(0)
  return (
    <>
      <Example title='The real app shell at desktop and mobile viewport widths'>
        <Stack>
          <p>The frames use the real navigation and current session banner. Links are intercepted inside the preview; sidebar controls remain interactive. The frames follow the surrounding theme.</p>
          <Button type='button' variant='secondary' onClick={() => setRevision((value) => value + 1)}>
            Reload previews
          </Button>
        </Stack>
        <div className='w-full overflow-x-auto'>
          <iframe
            key={`desktop-${revision}`}
            title='Desktop application navigation'
            src={`/${locale}/showcase/navigation-preview`}
            width={1100}
            height={650}
            className='rounded-lg border border-border'
          />
        </div>
        <iframe
          key={`mobile-${revision}`}
          title='Mobile application navigation'
          src={`/${locale}/showcase/navigation-preview`}
          width={390}
          height={650}
          className='max-w-full rounded-lg border border-border'
        />
      </Example>
    </>
  )
}

// Mounted only in the dedicated iframe route, never in the main dashboard.
export function NavigationPreviewContent() {
  const [message, setMessage] = useState('Use the menu, pin and toggle controls to inspect navigation.')
  useEffect(() => {
    if (window.parent === window) return
    const root = window.parent.document.documentElement
    const syncTheme = () => {
      document.documentElement.dataset.theme = root.dataset.theme
    }
    syncTheme()
    const observer = new MutationObserver(syncTheme)
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    const interceptLink = (event: MouseEvent) => {
      if ((event.target as HTMLElement).closest('a')) {
        event.preventDefault()
        event.stopPropagation()
        setMessage('Navigation intercepted in the preview frame.')
      }
    }
    document.addEventListener('click', interceptLink, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('click', interceptLink, true)
    }
  }, [])
  return (
    <div className='space-y-4'>
      <h1 className='text-xl font-semibold'>Navigation preview</h1>
      <p role='status'>{message}</p>
      <p className='text-sm text-muted-foreground'>This is the actual responsive application shell with sample content.</p>
    </div>
  )
}

export function ToastsDemo() {
  return (
    <Example title='Notifications use the existing global ToastBox'>
      {(['default', 'info', 'success', 'warning', 'error'] as const).map((type) => (
        <Button key={type} type='button' variant='outline' onClick={() => toast(`Sample ${type} notification`, { type, toastId: `showcase-${type}` })}>
          {type}
        </Button>
      ))}
      <Button type='button' variant='secondary' onClick={() => toast('Persistent sample notification', { toastId: 'showcase-persistent', autoClose: false })}>
        Persistent
      </Button>
      <Button
        type='button'
        variant='ghost'
        onClick={() => {
          for (const id of ['default', 'info', 'success', 'warning', 'error', 'persistent']) toast.dismiss(`showcase-${id}`)
        }}>
        Dismiss sample notifications
      </Button>
    </Example>
  )
}
