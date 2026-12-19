import type { InvoiceDetailResource } from '@em-enterprise/hellocash-api/schemas'
import { z } from 'zod'

export const HISTORY_TIME_ZONE = 'Europe/Vienna'
export const articleIdsSchema = z.array(z.number().int().positive().safe()).min(1)
export const historyRangeSchema = z.object({ from: z.iso.date(), to: z.iso.date() }).refine(({ from, to }) => from <= to)
export type HistoryRange = z.infer<typeof historyRangeSchema>

export function parseArticleIds(value: string) {
  const result = articleIdsSchema.safeParse([...new Set(value.split(',').map(Number))])
  if (result.error) {
    console.log(result.error)
    return null
  }
  return result.data
}

const historyDateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: HISTORY_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

export function historyDate(date: Date) {
  return historyDateFormatter.format(date)
}

export function defaultHistoryRange(now = new Date()): HistoryRange {
  const to = historyDate(now)
  const start = new Date(`${to}T12:00:00Z`)
  start.setUTCFullYear(start.getUTCFullYear() - 4)
  return { from: start.toISOString().slice(0, 10), to }
}

export type ArticlePurchase = {
  articleId: number
  invoiceId: number
  invoiceNumber: string
  date: string
  customerKey: string
  customerName: string
  quantity: number
  total: number
  currency: string
}

export type PurchaseInvoice = Pick<InvoiceDetailResource, 'id' | 'type' | 'status' | 'invoice_number' | 'currency' | 'created_at'> & {
  customer: Pick<NonNullable<InvoiceDetailResource['customer']>, 'id' | 'name' | 'first_name' | 'last_name'> | null
  items: Pick<InvoiceDetailResource['items'][number], 'article_id' | 'quantity' | 'total'>[]
}

/** Only completed sales count; repeated positions of an article become one purchase per invoice. */
export function purchasesFromInvoice(invoice: PurchaseInvoice, ids: number[], range: HistoryRange): ArticlePurchase[] {
  if (invoice.type !== 'invoice' || invoice.status !== 'completed') return []
  const day = historyDate(invoice.created_at)
  if (day < range.from || day > range.to) return []
  const purchases = new Map<number, ArticlePurchase>()
  const customerName = invoice.customer?.name.trim() || [invoice.customer?.first_name, invoice.customer?.last_name].filter(Boolean).join(' ')
  // Without an account ID, keep invoice recipients separate rather than merging unrelated names or guests.
  const customerKey = invoice.customer?.id != null ? `customer:${invoice.customer.id}` : `unknown`
  for (const item of invoice.items) {
    if (item.article_id === null || !ids.includes(item.article_id)) continue
    const existing = purchases.get(item.article_id)
    if (existing) {
      existing.quantity += item.quantity
      existing.total += item.total
    } else {
      purchases.set(item.article_id, {
        articleId: item.article_id,
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoice_number || String(invoice.id),
        date: invoice.created_at.toISOString(),
        customerKey,
        customerName,
        quantity: item.quantity,
        total: item.total,
        currency: invoice.currency,
      })
    }
  }
  return [...purchases.values()]
}

export function groupArticlePurchases(purchases: ArticlePurchase[], articleId: number) {
  const groups = new Map<string, { key: string; name: string; purchases: ArticlePurchase[] }>()
  const seen = new Set<number>()
  for (const purchase of purchases) {
    if (purchase.articleId !== articleId || seen.has(purchase.invoiceId)) continue
    seen.add(purchase.invoiceId)
    let group = groups.get(purchase.customerKey)
    if (!group) {
      group = { key: purchase.customerKey, name: purchase.customerName, purchases: [] }
      groups.set(purchase.customerKey, group)
    }
    group.purchases.push(purchase)
  }
  for (const group of groups.values()) group.purchases.sort((a, b) => a.date.localeCompare(b.date) || a.invoiceId - b.invoiceId)
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key))
}
