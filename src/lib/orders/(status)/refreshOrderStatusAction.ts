'use server'
import { toOrderDetails } from '@/src/components/orders/order-details'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'
import { getOrderStatus, OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'

const unavailableOrderStatus: OrderStatus = { billing: { state: 'unavailable' }, shipping: { state: 'unavailable' }, invoice: { state: 'unavailable' } }

export async function refreshOrderStatus(orderId: number) {
  if (!Number.isSafeInteger(orderId) || orderId <= 0) throw new Error('Invalid order ID')

  try {
    const { getOrders } = await getWoocommerceApi()
    const orders = await getOrders({ include: [orderId], per_page: 1, status: 'any' })
    const order = orders.find((order) => order.id === orderId)
    return order ? await getOrderStatus(toOrderDetails(order, null)) : unavailableOrderStatus
  } catch {
    return unavailableOrderStatus
  }
}
