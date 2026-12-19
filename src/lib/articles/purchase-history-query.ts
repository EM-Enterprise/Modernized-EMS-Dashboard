import type { Document } from 'mongodb'
import { z } from 'zod'
import { articleIdsSchema, HISTORY_TIME_ZONE, historyRangeSchema } from './purchase-history'

export const purchaseHistoryRequestSchema = z.object({ ids: articleIdsSchema, range: historyRangeSchema })
export type PurchaseHistoryRequest = z.infer<typeof purchaseHistoryRequestSchema>

/** Select and project root-level InvoiceDetailResource documents from `invoices`. */
export function purchaseHistoryPipeline({ ids, range }: PurchaseHistoryRequest): Document[] {
  return [
    // Match article positions first, allowing MongoDB to use an items.article_id index.
    { $match: { 'type': 'invoice', 'status': 'completed', 'items.article_id': { $in: ids } } },
    // Accept BSON Dates as well as ISO timestamps produced by JSON imports.
    { $set: { created_at: { $convert: { input: '$created_at', to: 'date', onError: null, onNull: null } } } },
    { $set: { purchaseDay: { $dateToString: { date: '$created_at', format: '%Y-%m-%d', timezone: HISTORY_TIME_ZONE, onNull: null } } } },
    // Calendar-day comparisons include the entire final day, including DST changes.
    { $match: { purchaseDay: { $gte: range.from, $lte: range.to } } },
    {
      $project: {
        '_id': 0,
        'id': '$_id',
        'type': 1,
        'status': 1,
        'invoice_number': 1,
        'currency': 1,
        'created_at': 1,
        'customer.id': 1,
        'customer.name': 1,
        'customer.first_name': 1,
        'customer.last_name': 1,
        'items': {
          $map: {
            input: { $filter: { input: '$items', as: 'item', cond: { $in: ['$$item.article_id', ids] } } },
            as: 'item',
            in: { article_id: '$$item.article_id', quantity: '$$item.quantity', total: '$$item.total' },
          },
        },
      },
    },
    { $sort: { created_at: 1, id: 1 } },
  ]
}
