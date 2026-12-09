import type HellocashApi from '@em-enterprise/hellocash-api'
import z from 'zod'

export const parkInvoiceSchema = z.object({
  orderId: z.number().int().positive(),
  mappings: z.array(z.object({ itemId: z.number().int().positive(), articleId: z.number().int().positive().nullable() })).max(100),
  allowUnmapped: z.boolean(),
})

export type InvoiceMapping = z.infer<typeof parkInvoiceSchema>['mappings'][number]
export type ParkedInvoiceInput = Parameters<HellocashApi['parkInvoice']>[0]
