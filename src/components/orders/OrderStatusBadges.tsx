'use client'

import { Check, CircleHelp, XIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '@/src/components/shadcn/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/shadcn/tooltip'
import { useScopedI18n } from '@/src/i18n/client-localization'
import { CustomerRegisteredStatus } from '@/src/lib/orders/(status)/customer/lookupCustomer'
import { OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import { ParkedInvoiceStatus } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'
import { cn } from '@/src/lib/Shared/utils'

function StatusBadge({ state, children, description }: { state: CustomerRegisteredStatus['state']; children: ReactNode; description: string }) {
  const Icon = state === 'found' ? Check : state === 'missing' ? XIcon : CircleHelp
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          variant='outline'
          tabIndex={0}
          className={cn(
            'gap-1.5',
            state === 'found' ? 'border-success/30 bg-success/10 text-success-700 dark:text-success-300' : 'border-destructive/30 bg-destructive/5 text-destructive-700 dark:text-destructive-300',
          )}>
          <Icon aria-hidden='true' />
          {children}
        </Badge>
      </TooltipTrigger>
      <TooltipContent className='max-w-72'>{description}</TooltipContent>
    </Tooltip>
  )
}

export function CustomerRegisteredBadge({ orderStatus, isRefreshing }: { orderStatus: Pick<OrderStatus, 'billing' | 'shipping'>; isRefreshing: boolean }) {
  const t = useScopedI18n('OrderDetails.register')

  if (isRefreshing)
    return (
      <StatusBadge state='unavailable' description={t('checking')}>
        {t('checking')}
      </StatusBadge>
    )

  if (orderStatus.billing.state === 'found' || orderStatus.shipping.state === 'found') {
    const source = orderStatus.billing.state === 'found' ? orderStatus.billing : (orderStatus.shipping as Extract<CustomerRegisteredStatus, { state: 'found' }>)

    return (
      <StatusBadge state='found' description={t('customerReference', { id: source.customerId })}>
        {t('found')}
      </StatusBadge>
    )
  }

  const missing = orderStatus.billing.state === 'missing' || orderStatus.shipping.state === 'missing'
  const description = missing
    ? t('bothMissingDescription')
    : `${t('customerUnconfirmedDescription')} ${t('billing')}: ${t(orderStatus.billing.state)}. ${t('shipping')}: ${t(orderStatus.shipping.state)}.`
  return (
    <StatusBadge state={missing ? 'missing' : 'unavailable'} description={description}>
      {missing ? t('missing') : t('unavailable')}
    </StatusBadge>
  )
}

export function InvoiceParkedBadge({ status, isRefreshing }: { status: ParkedInvoiceStatus; isRefreshing: boolean }) {
  const t = useScopedI18n('OrderDetails.register')
  const state = isRefreshing ? 'unavailable' : status.state
  const description =
    !isRefreshing && status.state === 'found'
      ? t('invoiceReference', { names: status.parkedInvoices.map((id) => `#${id}`).join(', ') })
      : t(isRefreshing ? 'checking' : state === 'missing' ? 'invoiceMissingDescription' : 'unavailableDescription')
  return (
    <StatusBadge state={state} description={description}>
      {isRefreshing ? t('checking') : status.state === 'found' ? t('parked') : status.state === 'missing' ? t('notParked') : t('unavailable')}
    </StatusBadge>
  )
}
