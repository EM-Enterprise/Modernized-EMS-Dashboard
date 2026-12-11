import 'server-only'
import type { OrderDetailsData } from '@/src/components/orders/order-details'
import { CustomerRegisteredStatus, lookupCustomer } from '@/src/lib/orders/(status)/customer/lookupCustomer'
import { lookupParkedInvoice, ParkedInvoiceStatus } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'
import { buildCreateCustomer, sameCustomerAddress } from '../extendedCustomerSchema'

export type OrderStatus = { billing: CustomerRegisteredStatus; shipping: CustomerRegisteredStatus; invoice: ParkedInvoiceStatus }

/**
 * This function returns a `orderStatus` which looksup up whether a given order customer (billing, shipping) exists in the register and whether a given invoice is parked for that order
 * @param order The order for which the order-status should be computed
 * @returns The order status that includes the customer-state and invoice-state
 */
export async function getOrderStatus(order: OrderDetailsData): Promise<OrderStatus> {
  const identicalAddresses = sameCustomerAddress(buildCreateCustomer(order, 'billing'), buildCreateCustomer(order, 'shipping'))

  const [billing, shipping, invoice] = await Promise.all([
    lookupCustomer(buildCreateCustomer(order, 'billing')),
    identicalAddresses ? (Promise.resolve() as unknown as Promise<CustomerRegisteredStatus>) : lookupCustomer(buildCreateCustomer(order, 'shipping')),
    lookupParkedInvoice(order.id),
  ])

  if (identicalAddresses) {
    return { billing, shipping: billing, invoice }
  }

  return { billing, shipping, invoice }
}
