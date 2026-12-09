'use server'
import { ArticleResource } from '@em-enterprise/hellocash-api/schemas'
import { useWoocommerce as getWoocommerceClient } from '@em-enterprise/woocommerce-utils/internal/api/useWoocommerce'
import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import { unstable_cache } from 'next/cache'
import z from 'zod'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'
import requireAuthentication from '@/src/lib/auth/requireAuthentication'
import _logger from '@/src/lib/log/Logger'
import { lookupParkedInvoice } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'
import env from '@/src/lib/Shared/Env'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const ARTICLE_CACHE_REVALIDATE_SECONDS = 24 * 60 * 60
const PRODUCT_METADATA_CACHE_REVALIDATE_SECONDS = 6 * 60 * 60

async function fetchAllArticles(): Promise<ArticleResource[]> {
  const { getArticles } = getHellocashAPI()
  const articles: ArticleResource[] = []
  const limit = 100
  const delay = 250

  let offset = 0
  let hasMore = true

  while (hasMore) {
    const { data, pagination } = await getArticles({
      limit,
      offset,
      status: 'all',
    })

    articles.push(...data)

    hasMore = pagination.has_more
    const next = pagination.offset + pagination.limit
    if (hasMore && (!data.length || next <= offset)) throw new Error('Invalid article pagination')
    offset = next

    if (hasMore) {
      await sleep(delay)
    }
  }

  return articles
}

// Share the catalog across orders and actions. Refresh on demand daily.
const getAllArticles = unstable_cache(fetchAllArticles, ['hellocash-articles'], {
  revalidate: ARTICLE_CACHE_REVALIDATE_SECONDS,
})

const inputSchema = z.object({
  orderId: z.number().int().positive(),
  mappings: z.array(z.object({ itemId: z.number().int().positive(), articleId: z.number().int().positive().nullable() })).max(100),
  allowUnmapped: z.boolean(),
})

async function authorize() {
  if (env.NEXT_PUBLIC_MODE !== 'development') await requireAuthentication()
}

type InvoiceProduct = Pick<ArticleResource, 'id' | 'name' | 'code'>
type InvoiceMapping = { itemId: number; articleId: number | null }

async function getProducts(): Promise<InvoiceProduct[]> {
  const articles = await getAllArticles()
  return articles.filter((article) => article.status === 'active').map(({ id, name, code }) => ({ id, name, code }))
}

async function getOrder(orderId: number) {
  const api = await getWoocommerceApi()
  const orders = await api.getOrders({ include: [orderId], per_page: 1, status: 'any' })
  const order = orders.find((order) => order.id === orderId)
  if (!order) throw new Error('Order missing')
  return order
}

// The order utility omits tax percentages. Read the referenced tax records rather
// than deriving percentages from rounded monetary amounts.
async function getTaxRates(order: Order) {
  const ids = [...new Set([...order.items, ...order.shipping_lines, ...order.fee_lines].flatMap((line) => line.taxes.map((tax) => tax.id)))]
  const { get } = getWoocommerceClient()
  const rates = await Promise.all(
    ids.map(async (id) => {
      const tax = z.object({ rate: z.coerce.number().nonnegative(), compound: z.boolean() }).parse(await get(`taxes/${id}`))
      if (tax.compound) throw new Error('Compound taxes are unsupported')
      return [id, tax.rate] as const
    }),
  )
  return new Map(rates)
}

export async function loadInvoiceMappings(orderId: number) {
  await authorize()
  if (!Number.isSafeInteger(orderId) || orderId <= 0) throw new Error('Invalid order ID')

  const [order, articles] = await Promise.all([getOrder(orderId), getAllArticles()])
  const hellocash_mappings = await Promise.all(order.items.map(resolveHelloCashArticleId).filter(Boolean))

  const result = {
    orderItems: order.items,
    articles,
    mappings: order.items
      .map((item, i) => {
        if (hellocash_mappings[i] === undefined) return undefined
        return { woocmmerce_product_id: item.id, hellocash_article_id: hellocash_mappings[i] }
      })
      .filter(Boolean),
  }

  return result
}

export async function parkInvoiceAction(input: unknown): Promise<{ success: true } | { success: false; error: 'invalid' | 'duplicate' | 'lookupFailed' | 'failed'; uncertain?: boolean }> {
  await authorize()
  const { parkInvoice } = getHellocashAPI()
  const parsed = inputSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'invalid' }
  const { orderId, mappings, allowUnmapped } = parsed.data
  let invoice: Parameters<typeof parkInvoice>[0]
  try {
    const [order, products, existing] = await Promise.all([getOrder(orderId), getProducts(), lookupParkedInvoice(orderId)])
    if (existing.state === 'found') return { success: false, error: 'duplicate' }
    if (existing.state !== 'missing') return { success: false, error: 'lookupFailed' }
    invoice = buildParkedInvoice(order, mappings, products, allowUnmapped, await getTaxRates(order))
  } catch {
    return { success: false, error: 'invalid' }
  }
  try {
    await getHellocashAPI().parkInvoice(invoice)
    return { success: true }
  } catch {
    return { success: false, error: 'failed', uncertain: true }
  }
}

function buildParkedInvoice(
  order: Order,
  mappings: InvoiceMapping[],
  products: InvoiceProduct[],
  allowUnmapped: boolean,
  taxRates: Map<number, number>,
): Parameters<ReturnType<typeof getHellocashAPI>['parkInvoice']>[0] {
  if (mappings.length !== order.items.length || new Set(mappings.map((mapping) => mapping.itemId)).size !== mappings.length) throw new Error('Invalid mappings')
  const items = order.items.map((item) => {
    const mapping = mappings.find((mapping) => mapping.itemId === item.id)
    if (!mapping || (mapping.articleId === null && !allowUnmapped)) throw new Error('Missing mapping')
    if (mapping.articleId !== null && !products.some((product) => product.id === mapping.articleId)) throw new Error('Unavailable article')
    return { ...position(item.name, item.quantity, item.total, item.total_tax, rate(item.taxes, taxRates)), article_id: mapping.articleId, type: 'article' as const }
  })
  const extraItems = [
    ...order.shipping_lines.map((line) => position(line.method_title, 1, line.total, line.total_tax, rate(line.taxes, taxRates))),
    ...order.fee_lines.map((line) => position(line.name, 1, Number(line.total), Number(line.total_tax), rate(line.taxes, taxRates))),
  ]
  const positions = [...items, ...extraItems]
  // Refunded orders need a dedicated credit workflow; never silently park the original total.
  if (order.refunds.length || Math.abs(positions.reduce((sum, item) => sum + item.price * item.quantity, 0) - order.total) > 0.02) throw new Error('Unsupported order totals')
  return { name: `WooCommerce #${order.id} (Order ${order.number})`, items: positions }
}

function rate(taxes: { id: number }[], taxRates: Map<number, number>) {
  if (!taxes.length) return 0
  if (taxes.length !== 1) throw new Error('Multiple tax rates on one position are unsupported')
  const value = taxRates.get(taxes[0].id)
  if (value === undefined) throw new Error('Unknown order tax rate')
  return value
}

function position(name: string, quantity: number, net: number, tax: number, tax_rate: number) {
  if (quantity <= 0 || net < 0 || tax < 0 || ![quantity, net, tax, tax_rate].every(Number.isFinite)) throw new Error('Unsupported order position')
  if (Math.abs(Math.round(net * tax_rate) / 100 - tax) > 0.011) throw new Error('Order tax does not match its rate')
  return { name, quantity, price: (net + tax) / quantity, tax_rate }
}

type OrderItem = {
  id: number
  product_id: number
  variation_id: number
  quantity: number
}

type MetaData = {
  id: number
  key: string
  value: unknown
}

// Caching the retrieved meta-data entries for each product to prevent duplicate requests when handling multiple orders with overlapping products
const getProductMetaData = unstable_cache(
  async (productId: number, variationId: number): Promise<MetaData[]> => {
    const { get } = getWoocommerceClient()
    const endpoint = variationId > 0 ? `products/${productId}/variations/${variationId}` : `products/${productId}`
    const response = await get<{ id: number; meta_data: MetaData[] }>(endpoint, {
      _fields: 'id,meta_data',
    })
    return response.meta_data
  },
  ['woocommerce-product-metadata'],
  { revalidate: PRODUCT_METADATA_CACHE_REVALIDATE_SECONDS },
)

async function resolveHelloCashArticleId(item: OrderItem): Promise<number | undefined> {
  const metaData = await getProductMetaData(item.product_id, item.variation_id)
  const mapping = metaData.find((meta) => meta.key === '_hellocash_matching_article_id')

  return mapping?.value == null ? undefined : parseInt(String(mapping.value))
}
