'use client'

import { PlusIcon } from 'lucide-react'
import { Button, SimpleButton, type SimpleButtonProps } from '@/src/components/shadcn/button'

const variants = ['primary', 'outline', 'secondary', 'ghost', 'link', 'base', 'input'] as const satisfies readonly NonNullable<SimpleButtonProps['variant']>[]
const sizes = ['default', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'] as const satisfies readonly NonNullable<SimpleButtonProps['size']>[]

const implementations = [
  { name: 'Button (ripple)', Component: Button },
  { name: 'SimpleButton', Component: SimpleButton },
] as const

export default function ButtonShowcase() {
  return (
    <div className='space-y-10'>
      <header className='space-y-2'>
        <h1 className='text-2xl font-semibold'>Button showcase</h1>
        <p>All shared button variants and sizes. Hover, click, and use Tab to inspect interactive states. Use the dashboard theme switch to compare light and dark appearances.</p>
      </header>

      <section className='space-y-4 rounded-lg border border-neutral-300 bg-neutral-50 p-5 dark:border-neutral-700 dark:bg-neutral-900'>
        <div className='space-y-1'>
          <h2 className='text-lg font-semibold'>Hierarchy in context</h2>
          <p className='text-sm text-neutral-600 dark:text-neutral-400'>Primary for the main action, secondary for an alternative, ghost for a lower-priority action.</p>
        </div>
        <div className='flex flex-wrap items-center justify-end gap-3'>
          <Button type='button' variant='ghost'>
            Reset
          </Button>
          <Button type='button' variant='secondary'>
            Cancel
          </Button>
          <Button type='button' variant='primary'>
            Save changes
          </Button>
        </div>
      </section>

      {implementations.map(({ name, Component }) => (
        <section key={name} className='space-y-6'>
          <h2 className='text-xl font-semibold'>{name}</h2>

          <div className='overflow-x-auto'>
            <table className='w-full border-separate border-spacing-4 text-left'>
              <caption className='text-left font-medium'>Variants and states · default size</caption>
              <thead>
                <tr>
                  {['Variant', 'Default', 'With icon', 'Disabled', 'Loading', 'Loading + disabled', 'Invalid'].map((label) => (
                    <th key={label} scope='col' className='whitespace-nowrap'>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {variants.map((variant) => (
                  <tr key={variant}>
                    <th scope='row' className='font-mono text-sm font-normal'>
                      {variant}
                    </th>
                    <td>
                      <Component type='button' variant={variant}>
                        Button
                      </Component>
                    </td>
                    <td>
                      <Component type='button' variant={variant}>
                        <PlusIcon aria-hidden='true' />
                        Button
                      </Component>
                    </td>
                    <td>
                      <Component type='button' variant={variant} disabled>
                        Button
                      </Component>
                    </td>
                    <td>
                      <Component type='button' variant={variant} isLoading aria-busy='true'>
                        Button
                      </Component>
                    </td>
                    <td>
                      <Component type='button' variant={variant} isLoading disabled aria-busy='true'>
                        Button
                      </Component>
                    </td>
                    <td>
                      <Component type='button' variant={variant} aria-invalid='true'>
                        Button
                      </Component>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className='space-y-4'>
            <h3 className='font-medium'>Sizes · primary variant</h3>
            <div className='flex flex-wrap items-end gap-6'>
              {sizes.map((size) => (
                <div key={size} className='flex flex-col items-center gap-3'>
                  <Component type='button' variant='primary' size={size} aria-label={size.startsWith('icon') ? `Add (${size})` : undefined}>
                    {size.startsWith('icon') ? <PlusIcon aria-hidden='true' /> : 'Button'}
                  </Component>
                  <span className='font-mono text-sm'>{size}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
