import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import { formatDatetime } from '@/src/lib/Shared/formatDatetime'

function trackingUrl(trackingNumber: string) {
  try {
    const url = new URL('https://www.post.at/v2/tnt/en/item-details')
    url.searchParams.append('snr', trackingNumber)

    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined
  } catch {
    return undefined
  }
}

export function toOrderRow(order: Order) {
  const stopped = ['cancelled', 'refunded', 'failed', 'trash'].includes(order.status)
  const closed = stopped || order.status === 'completed'
  const payment = order.status === 'refunded' ? 'refunded' : order.status === 'failed' ? 'failed' : order.date_paid ? 'paid' : order.status === 'cancelled' ? 'cancelled' : 'pending'
  const fulfillment = stopped ? order.status : order.shipping_status || (order.status === 'completed' ? 'shipped' : 'not-shipped')

  return {
    id: order.id,
    number: order.number,
    customerKey: order.customer_id ? `customer-${order.customer_id}` : `guest-${order.id}`,
    customer: [order.billing.first_name, order.billing.last_name].filter(Boolean).join(' ').trim() || order.billing.company || '',
    total: order.total,
    currency: order.currency,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    date: order.date_created.toISOString(),
    dateLabel: formatDatetime(order.date_created),
    payment,
    paymentMethod: order.payment_method,
    paymentMethodTitle: order.payment_method_title,
    fulfillment,
    closed,
    localDelivery: order.shipping_lines.some((line) => line.method_id === 'local_delivery'),
    tracking: (order.shipments || []).filter((shipment) => shipment.tracking_id).map((shipment) => ({ id: shipment.id, number: shipment.tracking_id, url: trackingUrl(shipment.tracking_id) })),
  }
}

export type OrderRow = ReturnType<typeof toOrderRow>
