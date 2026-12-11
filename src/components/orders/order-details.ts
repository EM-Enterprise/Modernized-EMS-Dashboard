import type { Order } from '@em-enterprise/woocommerce-utils/schemas/orders/Order'
import { formatDatetime } from '@/src/lib/Shared/formatDatetime'
import { toOrderRow } from './order-row'

export type CustomerHistory = { total: number | null; previous: Order | null } | null

export function toOrderDetails(order: Order, history: CustomerHistory) {
  const row = toOrderRow(order)
  const address = (value: Order['billing'] | Order['shipping']) => ({
    name: [value.first_name, value.last_name].filter(Boolean).join(' '),
    lines: [value.company, value.address_1, value.address_2, [value.postcode, value.city].filter(Boolean).join(' '), value.state].filter((line): line is string => !!line?.trim()),
    country: value.country,
  })
  const dated = (date: Date) => ({ date: date.toISOString(), dateLabel: formatDatetime(date) })
  const events: { id: string; kind: 'created' | 'paid' | 'shipmentCreated' | 'shipped' | 'completed'; date: string; dateLabel: string; provider?: string }[] = [
    { id: 'created', kind: 'created', ...dated(order.date_created) },
  ]
  if (order.date_paid) events.push({ id: 'paid', kind: 'paid', ...dated(order.date_paid) })
  if (order.date_completed) events.push({ id: 'completed', kind: 'completed', ...dated(order.date_completed) })
  for (const shipment of order.shipments ?? []) {
    events.push({
      id: `shipment-${shipment.id}`,
      kind: shipment.date_sent ? 'shipped' : 'shipmentCreated',
      ...dated(shipment.date_sent || shipment.date_created),
      provider: shipment.tracking_provider || order.shipping_provider,
    })
  }
  events.sort((a, b) => b.date.localeCompare(a.date))

  return {
    ...row,
    status: order.status,
    customerId: order.customer_id,
    email: order.billing.email,
    phone: order.billing.phone,
    billing: address(order.billing),
    shipping: address(order.shipping),
    customerAddresses: {
      billing: { ...order.billing },
      shipping: { ...order.shipping },
    },
    note: order.customer_note,
    items: order.items.map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.quantity ? item.subtotal / item.quantity : item.price,
      subtotal: item.subtotal,
      total: item.total,
      options: item.meta_data
        .filter((meta) => !meta.key.startsWith('_') && ['string', 'number'].includes(typeof meta.value))
        .map((meta) => ({ id: meta.id, name: meta.key, value: String(meta.value) })),
    })),
    subtotal: order.items.reduce((sum, item) => sum + item.subtotal, 0),
    discount: order.discount_total,
    coupons: order.coupon_lines.map((coupon) => coupon.code),
    shippingTotal: order.shipping_total,
    shippingMethods: order.shipping_lines.map((line) => line.method_title),
    fees: order.fee_lines.map((fee) => ({ id: fee.id, name: fee.name, total: Number(fee.total) })),
    tax: order.total_tax,
    refunded: order.refunds.reduce((sum, refund) => sum + Math.abs(Number(refund.total)), 0),
    history: history ? { total: history.total, previous: history.previous ? { id: history.previous.id, number: history.previous.number, ...dated(history.previous.date_created) } : null } : null,
    events,
  }
}

export type OrderDetailsData = ReturnType<typeof toOrderDetails>
