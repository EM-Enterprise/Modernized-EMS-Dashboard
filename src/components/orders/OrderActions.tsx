'use client'

import { ChevronDown, FilePlus2, FileText, RefreshCw, UserPlus } from 'lucide-react'
import { toast } from 'react-toastify'
import { SimpleButton as Button, SimpleButtonProps } from '@/src/components/shadcn/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/src/components/shadcn/dropdown-menu'
import { useScopedI18n } from '@/src/i18n/client-localization'
import type { OrderDetailsData } from './order-details'

export function useOrderActions(order: OrderDetailsData) {
  const t = useScopedI18n('OrderActions')
  const placeholder = (label: string) => toast.info(t('placeholder', { action: label, number: order.number }))

  return {
    draftInvoice: { label: t('draftInvoice'), icon: FilePlus2, onClick: () => placeholder(t('draftInvoice')) },
    createCustomer: { label: t('createCustomer'), icon: UserPlus, onClick: () => placeholder(t('createCustomer')) },
    parkInvoice: { label: t('parkInvoice'), icon: FileText, onClick: () => placeholder(t('parkInvoice')) },
    refreshStatus: { label: t('refreshStatus'), icon: RefreshCw, onClick: () => placeholder(t('refreshStatus')) },
  }
}

type Actions = ReturnType<typeof useOrderActions>
type Action = Actions[keyof Actions]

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
    <Button type='button' variant={primary ? 'primary' : variant} size='sm' className={fullWidth ? 'w-full' : undefined} onClick={action.onClick}>
      <Icon aria-hidden='true' />
      {action.label}
    </Button>
  )
}

export function OrderActionsMenu({ actions }: { actions: Actions }) {
  const t = useScopedI18n('OrderActions')
  const menuItem = (key: keyof Actions) => {
    const action = actions[key]
    const Icon = action.icon
    return (
      <DropdownMenuItem
        key={key}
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

export function RegisterActionPlaceholder({ kind, actions }: { kind: 'customer' | 'invoice'; actions: Actions }) {
  const t = useScopedI18n('OrderActions')
  return (
    <div className='space-y-3 border-t pt-4'>
      <dl className='text-sm'>
        <div className='flex flex-wrap items-baseline justify-between gap-2'>
          <dt className='text-muted-foreground'>{t(kind === 'customer' ? 'createCustomer_card_label' : 'parkInvoice_card_label')}</dt>
          <dd>{t('notChecked')}</dd>
        </div>
      </dl>
      <OrderActionButton action={kind === 'customer' ? actions.createCustomer : actions.parkInvoice} fullWidth />
    </div>
  )
}
