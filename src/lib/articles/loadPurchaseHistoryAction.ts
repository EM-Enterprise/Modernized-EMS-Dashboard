'use server'

import getMongoDBClient from '@/src/lib/auth/mongoDBClient'
import _logger from '@/src/lib/log/Logger'
import env from '@/src/lib/Shared/Env'
import { type ArticlePurchase, type PurchaseInvoice, purchasesFromInvoice } from './purchase-history'
import { purchaseHistoryPipeline, type PurchaseHistoryRequest, purchaseHistoryRequestSchema } from './purchase-history-query'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

/** Build history from stored invoices in a single MongoDB query, without helloCash calls. */
export async function loadPurchaseHistoryAction(input: PurchaseHistoryRequest) {
  const parsed = purchaseHistoryRequestSchema.safeParse(input)
  if (!parsed.success) return { success: false } as const

  try {
    const { ids, range } = parsed.data
    const invoices = getMongoDBClient().db(env.MONGODB_DATABASE_NAME).collection('invoices')
    const cursor = invoices.aggregate<PurchaseInvoice>(purchaseHistoryPipeline(parsed.data), { maxTimeMS: 15000 })
    const purchases: ArticlePurchase[] = []
    let invoiceCount = 0
    try {
      for await (const invoice of cursor) {
        purchases.push(...purchasesFromInvoice(invoice, ids, range))
        invoiceCount++
      }
    } finally {
      await cursor.close()
    }
    return { success: true, purchases, invoiceCount } as const
  } catch (error) {
    logger.error('Failed to load article purchase history from MongoDB', error)
    return { success: false } as const
  }
}
