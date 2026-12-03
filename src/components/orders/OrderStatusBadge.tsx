'use client'

import { Badge } from '@/src/components/shadcn/badge'
import { useScopedI18n } from '@/src/i18n/client-localization'
import { cn } from '@/src/lib/Shared/utils'

const tones = {
  success: 'border-success/30 bg-success/10 text-success-700 dark:text-success-300',
  waiting: 'border-warning/30 bg-warning/10 text-warning-700 dark:text-warning-200',
  ready: 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300',
  transit: 'border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-400/30 dark:bg-blue-500/10 dark:text-blue-400',
  partial: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-400/30 dark:bg-orange-400/10 dark:text-orange-300',
  refunded: 'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
  failed: 'border-destructive/30 bg-destructive/10 text-destructive',
  neutral: 'border-ring-subtle bg-muted text-muted-foreground',
}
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
    <Badge variant='outline' className={cn('gap-1.5 rounded-sm px-1.5 py-0 text-xs', entry ? tones[entry[1]] : tones.neutral)}>
      {dot && <span aria-hidden='true' className='size-1.5 rounded-full bg-current' />}
      {entry ? t(entry[0]) : status}
    </Badge>
  )
}
