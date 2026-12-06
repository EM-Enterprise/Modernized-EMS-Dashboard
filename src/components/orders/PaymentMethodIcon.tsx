import { IconBrandPaypalFilled, IconBrandStripeFilled } from '@tabler/icons-react'
import { CreditCard } from 'lucide-react'

export default function PaymentMethodIcon({ method, title }: { method: string; title: string }) {
  const identifier = method.trim().toLowerCase()
  const label = title.toLowerCase()
  const iconProps = { 'aria-hidden': true, 'className': 'size-4 shrink-0 text-muted-foreground' } as const

  // Card labels describe the payment method more precisely than the gateway ID.
  if (/\b(?:kredit|debit|credit)(?:karte|card)?\b/.test(label)) return <CreditCard {...iconProps} />
  if (/^(paypal|ppcp)([_-]|$)/.test(identifier) || /\bpaypal\b/.test(label)) return <IconBrandPaypalFilled {...iconProps} />
  if (/^stripe([_-]|$)/.test(identifier) || /\bstripe\b/.test(label)) return <IconBrandStripeFilled {...iconProps} />
  return <CreditCard {...iconProps} />
}
