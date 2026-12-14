import type { ReactNode } from 'react'

export function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='space-y-4 rounded-lg border border-border p-5'>
      <h2 className='text-base font-semibold'>{title}</h2>
      <div className='flex flex-wrap items-start gap-5'>{children}</div>
    </section>
  )
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className='w-full max-w-xl space-y-4'>{children}</div>
}
