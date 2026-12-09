import { ArticleResource } from '@em-enterprise/hellocash-api/schemas'
import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import type { InvoiceMapping, ParkedInvoiceInput } from './schema'

type BuildParkedInvoiceInput = {
  order: Required<Pick<Order, 'id' | 'number' | 'items' | 'shipping_lines' | 'fee_lines' | 'refunds' | 'total'>> & Partial<Order>
  mappings: readonly InvoiceMapping[]
  products: readonly ArticleResource[]
  allowUnmapped: boolean
  taxRates: ReadonlyMap<number, number>
}

export function buildParkedInvoice({ order, mappings, products, allowUnmapped, taxRates }: BuildParkedInvoiceInput): ParkedInvoiceInput {
  if (mappings.length !== order.items.length || new Set(mappings.map((mapping) => mapping.itemId)).size !== mappings.length) throw new Error('Invalid mappings')

  const items = order.items.map((item) => {
    const mapping = mappings.find((mapping) => mapping.itemId === item.id)
    if (!mapping || (mapping.articleId === null && !allowUnmapped)) throw new Error('Missing mapping')
    if (mapping.articleId !== null && !products.some((product) => product.id === mapping.articleId)) throw new Error('Unavailable article')
    return { ...buildPosition(item.name, item.quantity, item.total, item.total_tax, getTaxRate(item.taxes, taxRates)), article_id: mapping.articleId, type: 'article' as const }
  })

  const extraItems = [
    ...order.shipping_lines.map((line) => buildPosition(line.method_title, 1, line.total, line.total_tax, getTaxRate(line.taxes, taxRates))),
    ...order.fee_lines.map((line) => buildPosition(line.name, 1, Number(line.total), Number(line.total_tax), getTaxRate(line.taxes, taxRates))),
  ]

  const positions = [...items, ...extraItems]

  // Refunded orders need a dedicated credit workflow; never silently park the original total.
  if (order.refunds.length || Math.abs(positions.reduce((sum, item) => sum + item.price * item.quantity, 0) - order.total) > 0.02) throw new Error('Unsupported order totals')

  return { name: `WooCommerce #${order.id} (Order ${order.number})`, items: positions }
}

function getTaxRate(taxes: { id: number }[], taxRates: ReadonlyMap<number, number>) {
  if (!taxes.length) return 0
  if (taxes.length !== 1) throw new Error('Multiple tax rates on one position are unsupported')
  const value = taxRates.get(taxes[0].id)
  if (value === undefined) throw new Error('Unknown order tax rate')
  return value
}

function buildPosition(name: string, quantity: number, net: number, tax: number, tax_rate: number) {
  if (quantity <= 0 || net < 0 || tax < 0 || ![quantity, net, tax, tax_rate].every(Number.isFinite)) throw new Error('Unsupported order position')
  if (Math.abs(Math.round(net * tax_rate) / 100 - tax) > 0.011) throw new Error('Order tax does not match its rate')
  return { name, quantity, price: (net + tax) / quantity, tax_rate }
}
