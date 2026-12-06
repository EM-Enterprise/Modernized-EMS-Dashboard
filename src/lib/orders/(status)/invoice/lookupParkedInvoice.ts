'use server'
import { ParkedInvoiceResource } from '@em-enterprise/hellocash-api/schemas'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import _logger from '@/src/lib/log/Logger'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)
export type ParkedInvoiceStatus = { state: 'found'; parkedInvoices: ParkedInvoiceResource[] } | { state: 'missing' | 'unavailable' }

export async function lookupParkedInvoice(orderId: number): Promise<ParkedInvoiceStatus> {
  const { getParkedInvoices } = getHellocashAPI()
  try {
    let responsePagination: Partial<Awaited<ReturnType<typeof getParkedInvoices>>['pagination']> = { has_more: true }

    do {
      const { pagination, data } = await getParkedInvoices()
      responsePagination = pagination

      const matches = data.filter((parkedInvoice) => parkedInvoice.name.includes(orderId.toString()))
      if (matches.length > 0) {
        logger.verbose(`Found ${data.length} parked invoices on this page of which ${matches.length} parked-invoices include the order-id: `, orderId.toString())
        return { state: 'found', parkedInvoices: matches }
      }
    } while (responsePagination.has_more)

    return { state: 'missing' }
  } catch (e) {
    return { state: 'unavailable' }
  }
}
