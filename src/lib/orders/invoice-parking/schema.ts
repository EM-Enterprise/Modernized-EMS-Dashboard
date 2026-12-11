import type HellocashApi from '@em-enterprise/hellocash-api'
import z from 'zod'

export const ParkInvoiceMappingsSchema = z.object({
  orderId: z.number().int().positive(),
  mappings: z.array(z.object({ woocommerce_product_id: z.number().int().positive(), hellocash_article_id: z.number().int().positive().optional() })).max(100),
  allowUnmapped: z.boolean(),
})

export type OrderItem_Hellocash_Mapping = z.infer<typeof ParkInvoiceMappingsSchema>['mappings'][number]
export type ParkInvoiceInput = Parameters<HellocashApi['parkInvoice']>[0]
