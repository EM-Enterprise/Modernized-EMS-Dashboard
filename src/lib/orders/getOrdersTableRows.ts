import 'server-only'
import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import { toOrderDetails } from '@/src/components/orders/order-details'
import { getOrderStatus } from './(status)/getOrderStatus'

export async function getOrdersTableRows(orders: Order[]) {
  const rows = []
  // Limit concurrent register lookups when loading a page of orders.
  for (let index = 0; index < orders.length; index += 4) {
    rows.push(
      ...(await Promise.all(
        orders.slice(index, index + 4).map(async (order) => {
          const details = toOrderDetails(order, null)
          return { ...details, orderStatus: await getOrderStatus(details) }
        }),
      )),
    )
  }
  return rows
}

export type OrdersTableRow = Awaited<ReturnType<typeof getOrdersTableRows>>[number]
