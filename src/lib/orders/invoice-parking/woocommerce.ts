import 'server-only'
import { useWoocommerce as getWoocommerceClient } from '@em-enterprise/woocommerce-utils/internal/api/useWoocommerce'
import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import { unstable_cache } from 'next/cache'
import z from 'zod'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'

const PRODUCT_METADATA_CACHE_REVALIDATE_SECONDS = 6 * 60 * 60

export async function getOrder(orderId: number) {
  const api = await getWoocommerceApi()
  const orders = await api.getOrders({ include: [orderId], per_page: 1, status: 'any' })
  const order = orders.find((order) => order.id === orderId)
  if (!order) throw new Error('Order missing')
  return order
}

// The order utility omits tax percentages. Read the referenced tax records rather
// than deriving percentages from rounded monetary amounts.
export async function getOrderTaxRates(order: Order) {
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

export async function resolveHelloCashArticleId(item: Pick<Order['items'][number], 'product_id' | 'variation_id'>): Promise<number | undefined> {
  const metaData = await getProductMetaData(item.product_id, item.variation_id)
  const mapping = metaData.find((meta) => meta.key === '_hellocash_matching_article_id')

  return mapping?.value == null ? undefined : parseInt(String(mapping.value))
}
