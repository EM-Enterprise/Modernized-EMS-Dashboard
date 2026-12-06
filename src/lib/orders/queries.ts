import 'server-only'
import { type Order, validateOrders } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import env from '@/src/lib/Shared/Env'
import { formatDatetime } from '@/src/lib/Shared/formatDatetime'

// The package's public order filters omit customer/before and discard pagination headers.
// Keep this extension server-only and validate its responses with the same package schema.
async function requestOrders(options: { customerId?: number; page?: number; perPage?: number; before?: Date; exclude?: number } = {}) {
  if (options.customerId !== undefined && (!Number.isSafeInteger(options.customerId) || options.customerId <= 0)) throw new Error('Invalid customer ID')
  const page = options.page ?? 1
  if (!Number.isSafeInteger(page) || page <= 0) throw new Error('Invalid page')
  const perPage = options.perPage ?? 20
  const url = new URL(`${env.WOOCOMMERCE_API_DOMAIN.replace(/\/$/, '')}/wp-json/wc/v3/orders`)
  url.search = new URLSearchParams({ per_page: String(perPage), page: String(page), status: 'any', orderby: 'date', order: 'desc' }).toString()
  if (options.customerId !== undefined) url.searchParams.set('customer', String(options.customerId))
  if (options.before) url.searchParams.set('before', formatDatetime(options.before).replace(' ', 'T'))
  if (options.exclude) url.searchParams.set('exclude', String(options.exclude))
  const response = await fetch(url, {
    headers: { Authorization: `Basic ${Buffer.from(`${env.WOOCOMMERCE_CONSUMER_KEY}:${env.WOOCOMMERCE_CONSUMER_SECRET}`).toString('base64')}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  })
  if (!response.ok) throw new Error(`Orders request failed (${response.status})`)
  const orders = validateOrders(await response.json())
  const header = response.headers.get('x-wp-total')
  const total = header !== null && /^\d+$/.test(header) ? Number(header) : null
  const hasMore = orders.length > 0 && (total !== null ? page * perPage < total : orders.length === perPage)
  return { orders, total, hasMore }
}

export async function getOrdersPage(page = 1, customerId?: number) {
  return requestOrders({ page, customerId })
}

export async function getCustomerOrders(customerId: number, options: { perPage?: number; before?: Date; exclude?: number } = {}) {
  if (!Number.isSafeInteger(customerId) || customerId <= 0) throw new Error('Invalid customer ID')
  return requestOrders({ ...options, customerId })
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
