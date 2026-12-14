import Link from 'next/link'
import { notFound } from 'next/navigation'
import AppVersion from '@/src/components/Shared/AppVersion'
import { GithubSocialButton } from '@/src/components/Shared/Authentication/GithubSocialButton'
import { GoogleSocialButton } from '@/src/components/Shared/Authentication/GoogleSocialButton'
import PageHeading from '@/src/components/Shared/PageHeading'
import Preview from '@/src/components/showcase/Preview'
import { showcaseCatalog } from '@/src/components/showcase/registry'

type Props = { params: Promise<{ locale: string; component: string }> }

export async function generateMetadata({ params }: Props) {
  const { component } = await params
  const entry = showcaseCatalog.find((item) => item.id === component)
  return { title: entry ? `${entry.title} showcase` : 'Component not found' }
}

export default async function ComponentShowcasePage({ params }: Props) {
  const { locale, component } = await params
  const entry = showcaseCatalog.find((item) => item.id === component)
  if (!entry) notFound()
  const index = showcaseCatalog.indexOf(entry)
  const previous = showcaseCatalog[index - 1]
  const next = showcaseCatalog[index + 1]

  return (
    <div className='space-y-8'>
      <header className='space-y-3'>
        <Link href={`/${locale}/showcase`} className='text-sm underline underline-offset-4'>
          All components
        </Link>
        <p className='text-sm text-muted-foreground'>{entry.group}</p>
        <h1 className='text-2xl font-semibold'>{entry.title}</h1>
        <p>{entry.description}</p>
        <p className='text-sm text-muted-foreground'>Compare light and dark modes using the dashboard theme switch. Hover, focus with Tab, and interact with the samples.</p>
      </header>
      {entry.id === 'page-heading' ? (
        <PageHeading title='Example page title' description='A short description of the current page.' showBreadcrumbs={false} />
      ) : entry.id === 'app-version' ? (
        <section className='space-y-3 rounded-lg border border-border p-5'>
          <p>Visibility follows the existing SHOW_APP_VERSION setting. When disabled, the component below renders no content.</p>
          <AppVersion />
        </section>
      ) : entry.id === 'auth-buttons' ? (
        <Preview id={entry.id}>
          <GithubSocialButton />
          <GoogleSocialButton />
        </Preview>
      ) : (
        <Preview id={entry.id} />
      )}
      <nav aria-label='Component review navigation' className='flex flex-wrap justify-between gap-4 border-t border-border pt-5 text-sm'>
        {previous ? (
          <Link href={`/${locale}/showcase/${previous.id}`} className='underline underline-offset-4'>
            Previous: {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${locale}/showcase/${next.id}`} className='underline underline-offset-4'>
            Next: {next.title}
          </Link>
        )}
      </nav>
    </div>
  )
}
