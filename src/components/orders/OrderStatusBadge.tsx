'use client'

import { Badge } from '@/src/components/shadcn/badge'
import { useScopedI18n } from '@/src/i18n/client-localization'

const variants = {
  success: 'green',
  waiting: 'amber',
  ready: 'blue',
  transit: 'sky',
  partial: 'orange',
  refunded: 'purple',
  failed: 'red',
  neutral: 'neutral',
} as const
const statuses = {
  'paid': ['paid', 'success'],
  'delivered': ['delivered', 'success'],
  'completed': ['completed', 'success'],
  'pending': ['pending', 'waiting'],
  'on-hold': ['onHold', 'waiting'],
  'not-shipped': ['unfulfilled', 'waiting'],
  'ready-for-shipping': ['ready', 'ready'],
  'processing': ['processing', 'ready'],
  'shipped': ['fulfilled', 'transit'],
  'partially-shipped': ['partial', 'partial'],
  'refunded': ['refunded', 'refunded'],
  'failed': ['failed', 'failed'],
  'cancelled': ['cancelled', 'neutral'],
  'trash': ['trash', 'neutral'],
  'no-shipping-needed': ['noShipping', 'neutral'],
} as const

export function orderStatusLabelKey(status: string) {
  return Object.hasOwn(statuses, status) ? statuses[status as keyof typeof statuses][0] : null
}

export default function OrderStatusBadge({ status, dot = false }: { status: string; dot?: boolean }) {
  const t = useScopedI18n('Orders')
  const entry = Object.hasOwn(statuses, status) ? statuses[status as keyof typeof statuses] : null
  return (
    <Badge variant={entry ? variants[entry[1]]! : variants.neutral} className='gap-1.5 rounded-sm px-1.5 py-0 text-xs'>
      {dot && <span aria-hidden='true' className='size-1.5 rounded-full bg-current' />}
      {entry ? t(entry[0]) : status}
    </Badge>
  )
}
