import 'server-only'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'

const PER_PAGE = 20

export async function getWoocommerceOrdersByPage(page = 1) {
  if (!Number.isSafeInteger(page) || page <= 0) throw new Error('Invalid page')
  const { getOrders } = await getWoocommerceApi()
  const filters = { per_page: PER_PAGE, page }

  const orders = await getOrders(filters)

  // The package returns data without pagination headers; a full batch may have a next page.
  return { orders, total: null, hasMore: orders.length === PER_PAGE }
}
