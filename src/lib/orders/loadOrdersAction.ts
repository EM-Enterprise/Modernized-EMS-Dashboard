'use server'

import { toOrderRow } from '@/src/components/orders/order-row'
import { getOrdersPage } from './queries'

export async function loadOrdersAction(page: number, customerId?: number) {
  try {
    const { orders, hasMore } = await getOrdersPage(page, customerId)
    return { success: true, orders: orders.map(toOrderRow), hasMore } as const
  } catch {
    return { success: false } as const
  }
}
