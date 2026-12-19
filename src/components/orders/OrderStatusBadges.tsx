'use client'
import { Check, CircleHelp, XIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge, BadgeProps } from '@/src/components/shadcn/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/shadcn/tooltip'
import { useScopedI18n } from '@/src/i18n/client-localization'
import { CustomerRegisteredStatus } from '@/src/lib/orders/(status)/customer/lookupCustomer'
import { OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import { ParkedInvoiceStatus } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'

function StatusBadge({ state, children, description }: { state: CustomerRegisteredStatus['state']; children: ReactNode; description: string }) {
  const Icon = state === 'found' ? Check : state === 'missing' ? XIcon : CircleHelp
  let variant: BadgeProps['variant'] = 'neutral'

  switch (state) {
    case 'found': {
      variant = 'green'
      break
    }

    case 'ambiguous': {
      variant = 'amber'
      break
    }

    case 'missing': {
      variant = 'purple'
      break
    }

    case 'incomplete':
    case 'unavailable': {
      variant = 'red'
    }
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant={variant} tabIndex={0} className='gap-1.5'>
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

  if (orderStatus.billing.state === 'ambiguous' || orderStatus.shipping.state === 'ambiguous') {
    return (
      <StatusBadge state='ambiguous' description={t('ambiguousDescription')}>
        {t('ambiguous')}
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
