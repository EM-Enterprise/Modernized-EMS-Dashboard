'use client'

import { ChevronDown } from 'lucide-react'
import { SimpleButton as Button, SimpleButtonProps } from '@/src/components/shadcn/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/src/components/shadcn/dropdown-menu'
import { useScopedI18n } from '@/src/i18n/client-localization'
import type { OrderAction as Action, OrderActions as Actions } from './OrderActionsProvider'

export function OrderActionButton({
  action,
  primary = false,
  fullWidth = false,
  variant = 'outline',
}: {
  action: Action
  primary?: boolean
  fullWidth?: boolean
  variant?: SimpleButtonProps['variant']
}) {
  const Icon = action.icon
  return (
    <Button type='button' variant={primary ? 'primary' : variant} size='sm' className={fullWidth ? 'w-full' : undefined} onClick={action.onClick} disabled={action.disabled}>
      <Icon aria-hidden='true' />
      {action.label}
    </Button>
  )
}

export function OrderActionsMenu({ actions }: { actions: Actions }) {
  const t = useScopedI18n('OrderActions')
  const menuItem = (key: keyof Actions) => {
    const action: Action = actions[key]
    const Icon = action.icon
    return (
      <DropdownMenuItem
        key={key}
        disabled={action.disabled}
        className='ml-2'
        onSelect={() => {
          action.onClick()
        }}>
        <Icon aria-hidden='true' />
        {action.label}
      </DropdownMenuItem>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type='button' variant='outline' size='sm'>
          {t('menu')}
          <ChevronDown aria-hidden='true' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' sideOffset={8} collisionPadding={8} className='w-64 max-w-[calc(100vw-2rem)]'>
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground italic'>{t('customers_section_title')}</DropdownMenuLabel>
          {(['createCustomer'] as const).map(menuItem)}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className='text-muted-foreground italic'>{t('invoices_section_title')}</DropdownMenuLabel>
          {menuItem('parkInvoice')}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {menuItem('refreshStatus')}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function RegisterActionPlaceholder({ kind, actions, customerId }: { kind: 'customer' | 'invoice'; actions: Actions; customerId?: number }) {
  const t = useScopedI18n('OrderActions')
  return (
    <div className='space-y-3 border-t pt-4'>
      <dl className='text-sm'>
        <div className='flex flex-wrap items-baseline justify-between gap-2'>
          <dt className='text-muted-foreground'>{t(kind === 'customer' ? 'createCustomer_card_label' : 'parkInvoice_card_label')}</dt>
          <dd>{kind === 'customer' && customerId !== undefined ? t('customerCreated', { id: customerId }) : t('notChecked')}</dd>
        </div>
      </dl>
      <OrderActionButton action={kind === 'customer' ? actions.createCustomer : actions.parkInvoice} fullWidth />
    </div>
  )
}
