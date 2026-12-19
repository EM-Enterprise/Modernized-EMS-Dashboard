'use server'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import _logger from '@/src/lib/log/Logger'
import { ParkedInvoiceStatus } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

export async function deleteParkedInvoiceAction(
  id: Extract<ParkedInvoiceStatus, { state: 'found' }>['parkedInvoices'][number]['id'],
  reason: Parameters<ReturnType<typeof getHellocashAPI>['deleteParkedInvoice']>['1']['reason'] = '.',
) {
  const { deleteParkedInvoice } = getHellocashAPI()

  try {
    await deleteParkedInvoice(id, { employee_id: 345190, reason })
    return { success: true } as const
  } catch (e) {
    logger.error(`Failed to delete parked invoice (id: ${id})`, e)
    return { success: false } as const
  }
}
