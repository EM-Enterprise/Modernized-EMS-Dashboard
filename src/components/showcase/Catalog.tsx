'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Input } from '@/src/components/shadcn/input'
import { useCurrentLocale } from '@/src/i18n/client-localization'
import { showcaseCatalog } from './registry'

export default function Catalog() {
  const [query, setQuery] = useState('')
  const locale = useCurrentLocale()
  const matching = showcaseCatalog.filter((item) => `${item.title} ${item.group} ${item.description}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className='space-y-8'>
      <header className='space-y-3'>
        <h1 className='text-2xl font-semibold'>Component showcase</h1>
        <p>Review the actual system components, their variants and interactive states. Use the dashboard theme switch to compare light and dark modes.</p>
        <p className='text-sm text-muted-foreground'>
          Related component parts share a page. Providers and behavior-only helpers are exercised by their visual examples. Demo data stays local; authentication actions are intercepted.
        </p>
        <Input aria-label='Find a component' placeholder='Find a component or state…' value={query} onChange={(event) => setQuery(event.target.value)} className='w-full max-w-lg' />
        <p className='text-sm text-muted-foreground' role='status'>
          {matching.length} of {showcaseCatalog.length} pages
        </p>
      </header>
      {[...new Set(matching.map((item) => item.group))].map((group) => (
        <section key={group} className='space-y-3'>
          <h2 className='text-lg font-semibold'>{group}</h2>
          <div className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
            {matching
              .filter((item) => item.group === group)
              .map((item) => (
                <Link
                  key={item.id}
                  href={`/${locale}/showcase/${item.id}`}
                  className='focus-visible:outline-action-focus space-y-2 rounded-lg border border-border p-4 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2'>
                  <h3 className='font-medium'>{item.title}</h3>
                  <p className='text-sm text-muted-foreground'>{item.description}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
      {matching.length === 0 && <p>No components match your search.</p>}
    </div>
  )
}
