import 'server-only'
import { type Order, validateOrders } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import env from '@/src/lib/Shared/Env'
import { formatDatetime } from '@/src/lib/Shared/formatDatetime'

// The package's public order filters omit customer/before and discard pagination headers.
// Keep this extension server-only and validate its responses with the same package schema.
export async function getCustomerOrders(customerId: number, options: { perPage?: number; before?: Date; exclude?: number } = {}) {
  if (!Number.isSafeInteger(customerId) || customerId <= 0) throw new Error('Invalid customer ID')
  const url = new URL(`${env.WOOCOMMERCE_API_DOMAIN.replace(/\/$/, '')}/wp-json/wc/v3/orders`)
  url.search = new URLSearchParams({ customer: String(customerId), per_page: String(options.perPage ?? 20), page: '1', status: 'any', orderby: 'date', order: 'desc' }).toString()
  if (options.before) url.searchParams.set('before', formatDatetime(options.before).replace(' ', 'T'))
  if (options.exclude) url.searchParams.set('exclude', String(options.exclude))
  const response = await fetch(url, {
    headers: { Authorization: `Basic ${Buffer.from(`${env.WOOCOMMERCE_CONSUMER_KEY}:${env.WOOCOMMERCE_CONSUMER_SECRET}`).toString('base64')}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Customer orders request failed (${response.status})`)
  const orders = validateOrders(await response.json())
  const header = response.headers.get('x-wp-total')
  const total = header !== null && /^\d+$/.test(header) ? Number(header) : null
  return { orders, total }
}

export async function getCustomerHistory(order: Order) {
  if (!order.customer_id) return null
  try {
    const [all, previous] = await Promise.all([
      getCustomerOrders(order.customer_id, { perPage: 1 }),
      getCustomerOrders(order.customer_id, { perPage: 1, before: order.date_created, exclude: order.id }),
    ])
    return { total: all.total, previous: previous.orders[0] ?? null }
  } catch {
    // History is supplementary: an unavailable lookup must not hide the order itself.
    return null
  }
}
