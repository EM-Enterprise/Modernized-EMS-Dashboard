'use server'
import { getOrdersTableRows } from './getOrdersTableRows'
import { getWoocommerceOrdersByPage } from './getWoocommerceOrders'

export async function loadOrdersAction(page: number) {
  try {
    const { orders, hasMore } = await getWoocommerceOrdersByPage(page)
    return { success: true, orders: await getOrdersTableRows(orders), hasMore } as const
  } catch {
    return { success: false } as const
  }
}
