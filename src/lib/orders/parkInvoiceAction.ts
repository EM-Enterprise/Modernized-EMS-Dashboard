'use server'

import z from 'zod'
import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import requireAuthentication from '@/src/lib/auth/requireAuthentication'
import _logger from '@/src/lib/log/Logger'
import { lookupParkedInvoice } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'
import env from '@/src/lib/Shared/Env'
import { getHellocashArticles } from './invoice-parking/articles'
import { buildParkedInvoice } from './invoice-parking/buildParkedInvoice'
import { type ParkInvoiceInput, ParkInvoiceMappingsSchema } from './invoice-parking/schema'
import { getOrder, getOrderTaxRates, resolveHelloCashArticleId } from './invoice-parking/woocommerce'

const logger = _logger.createModuleLogger('/' + import.meta.url.split('/').reverse().slice(0, 2).reverse().join('/')!)

async function authorize() {
  if (env.NEXT_PUBLIC_MODE !== 'development') await requireAuthentication()
}

export async function loadInvoiceMappings(orderId: number) {
  await authorize()
  if (!Number.isSafeInteger(orderId) || orderId <= 0) throw new Error('Invalid order ID')

  const [order, articles] = await Promise.all([getOrder(orderId), getHellocashArticles()])
  const articleIds = await Promise.all(order.items.map(resolveHelloCashArticleId))

  return {
    orderItems: order.items,
    articles,
    mappings: order.items.flatMap((item, index): z.infer<typeof ParkInvoiceMappingsSchema>['mappings'] => {
      const hellocash_article_id = articleIds[index]
      return hellocash_article_id === undefined ? [] : [{ woocommerce_product_id: item.id, hellocash_article_id }]
    }),
  }
}

export async function parkInvoiceAction(
  input: z.input<typeof ParkInvoiceMappingsSchema> | unknown,
): Promise<{ success: true } | { success: false; error: 'invalid' | 'duplicate' | 'lookupFailed' | 'failed'; uncertain?: boolean }> {
  await authorize()
  const { parkInvoice } = getHellocashAPI()
  const parsedInvoiceMappings = ParkInvoiceMappingsSchema.safeParse(input)

  if (!parsedInvoiceMappings.success) {
    logger.error('Failed to parse woocommerce <-> hellocash article mappings', parsedInvoiceMappings.error)
    return { success: false, error: 'invalid' }
  }

  const { orderId, mappings, allowUnmapped } = parsedInvoiceMappings.data
  let invoice: ParkInvoiceInput

  try {
    const [order, existing] = await Promise.all([getOrder(orderId), lookupParkedInvoice(orderId)])
    if (existing.state === 'found') return { success: false, error: 'duplicate' }
    if (existing.state !== 'missing') return { success: false, error: 'lookupFailed' }

    const taxRates = await getOrderTaxRates(order)

    invoice = buildParkedInvoice({ order, mappings, allowUnmapped, taxRates })
  } catch (e) {
    _logger.error('Failed to build park-invoice', e)
    return { success: false, error: 'invalid' }
  }

  try {
    await parkInvoice(invoice)
    return { success: true }
  } catch (e) {
    _logger.error('Failed to park invoice', e)
    return { success: false, error: 'failed', uncertain: true }
  }
}
