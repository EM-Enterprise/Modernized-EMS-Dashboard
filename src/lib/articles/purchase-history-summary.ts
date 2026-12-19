import type { ArticlePurchase } from './purchase-history'

export type CustomerPurchase = {
  invoiceId: number
  invoiceNumber: string
  date: string
  items: ArticlePurchase[]
}

export type CustomerPurchaseHistory = {
  key: string
  name: string
  purchases: CustomerPurchase[]
}

/** An invoice containing several selected articles is still a single purchase. */
export function summarizePurchaseHistory(purchases: ArticlePurchase[]) {
  const customers = new Map<string, { key: string; name: string; invoices: Map<number, CustomerPurchase> }>()
  const invoiceIds = new Set<number>()
  const positions = new Set<string>()
  for (const purchase of purchases) {
    const position = `${purchase.invoiceId}:${purchase.articleId}`
    if (positions.has(position)) continue
    positions.add(position)
    invoiceIds.add(purchase.invoiceId)
    let customer = customers.get(purchase.customerKey)
    if (!customer) {
      customer = { key: purchase.customerKey, name: purchase.customerName, invoices: new Map() }
      customers.set(purchase.customerKey, customer)
    } else if (!customer.name && purchase.customerName) {
      customer.name = purchase.customerName
    }
    let invoice = customer.invoices.get(purchase.invoiceId)
    if (!invoice) {
      invoice = { invoiceId: purchase.invoiceId, invoiceNumber: purchase.invoiceNumber, date: purchase.date, items: [] }
      customer.invoices.set(purchase.invoiceId, invoice)
    }
    invoice.items.push(purchase)
  }
  const histories: CustomerPurchaseHistory[] = [...customers.values()].map(({ key, name, invoices }) => ({
    key,
    name,
    purchases: [...invoices.values()].sort((a, b) => a.date.localeCompare(b.date) || a.invoiceId - b.invoiceId),
  }))
  const identified = (customer: CustomerPurchaseHistory) => customer.key.startsWith('customer:')
  histories.sort((a, b) => Number(identified(b)) - Number(identified(a)) || a.name.localeCompare(b.name) || a.key.localeCompare(b.key))
  return { customers: histories, customerCount: histories.filter(identified).length, purchaseCount: invoiceIds.size }
}
