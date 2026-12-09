import type HellocashApi from '@em-enterprise/hellocash-api'
import z from 'zod'

export const parkInvoiceSchema = z.object({
  orderId: z.number().int().positive(),
  mappings: z.array(z.object({ woocommerce_product_id: z.number().int().positive(), hellocash_article_id: z.number().int().positive().optional() })).max(100),
  allowUnmapped: z.boolean(),
})

export type InvoiceMapping = z.infer<typeof parkInvoiceSchema>['mappings'][number]
export type ParkedInvoiceInput = Parameters<HellocashApi['parkInvoice']>[0]
