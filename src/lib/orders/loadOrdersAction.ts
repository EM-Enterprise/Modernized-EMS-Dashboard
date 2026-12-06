'use server'
import { toOrderRow } from '@/src/components/orders/order-row'
import { getWoocommerceOrdersByPage } from './getWoocommerceOrders'

export async function loadOrdersAction(page: number) {
  try {
    const { orders, hasMore } = await getWoocommerceOrdersByPage(page)
    return { success: true, orders: orders.map(toOrderRow), hasMore } as const
  } catch {
    return { success: false } as const
  }
}
