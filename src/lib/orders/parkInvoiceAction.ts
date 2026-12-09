'use server'

import getHellocashAPI from '@/src/hooks/Shared/HelloCash'
import requireAuthentication from '@/src/lib/auth/requireAuthentication'
import { lookupParkedInvoice } from '@/src/lib/orders/(status)/invoice/lookupParkedInvoice'
import env from '@/src/lib/Shared/Env'
import { getHellocashArticles } from './invoice-parking/articles'
import { buildParkedInvoice } from './invoice-parking/buildParkedInvoice'
import { type ParkedInvoiceInput, parkInvoiceSchema } from './invoice-parking/schema'
import { getOrder, getOrderTaxRates, resolveHelloCashArticleId } from './invoice-parking/woocommerce'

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
    mappings: order.items.flatMap((item, index) => {
      const articleId = articleIds[index]
      return articleId === undefined ? [] : [{ woocmmerce_product_id: item.id, hellocash_article_id: articleId }]
    }),
  }
}

export async function parkInvoiceAction(input: unknown): Promise<{ success: true } | { success: false; error: 'invalid' | 'duplicate' | 'lookupFailed' | 'failed'; uncertain?: boolean }> {
  await authorize()
  const parsed = parkInvoiceSchema.safeParse(input)

  if (!parsed.success) return { success: false, error: 'invalid' }

  const { orderId, mappings, allowUnmapped } = parsed.data
  let invoice: ParkedInvoiceInput

  try {
    const [order, products, existing] = await Promise.all([getOrder(orderId), getHellocashArticles(), lookupParkedInvoice(orderId)])
    if (existing.state === 'found') return { success: false, error: 'duplicate' }
    if (existing.state !== 'missing') return { success: false, error: 'lookupFailed' }
    invoice = buildParkedInvoice({ order, mappings, products, allowUnmapped, taxRates: await getOrderTaxRates(order) })
  } catch {
    return { success: false, error: 'invalid' }
  }

  try {
    await getHellocashAPI().parkInvoice(invoice)
    return { success: true }
  } catch {
    return { success: false, error: 'failed', uncertain: true }
  }
}
