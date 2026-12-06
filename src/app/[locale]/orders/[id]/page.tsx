import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toOrderDetails } from '@/src/components/orders/order-details'
import OrderDetails from '@/src/components/orders/OrderDetails'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'
import { getScopedI18n } from '@/src/i18n/server-localization'
import { getOrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import { getCustomerHistory } from '@/src/lib/orders/queries'

export const dynamic = 'force-dynamic'

export default async function OrderDetailsPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) notFound()
  let order
  try {
    const { getOrders } = await getWoocommerceApi()
    const orders = await getOrders({ include: [Number(id)], per_page: 1, status: 'any' })
    order = orders.find((order) => order.id === Number(id))
  } catch {
    const t = await getScopedI18n('Orders')
    return (
      <div className='space-y-4'>
        <div role='alert' className='rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm'>
          {t('loadError')}
        </div>
        <Button asChild variant='outline' size='sm'>
          <Link href={`/${locale}/orders`}>{t('title')}</Link>
        </Button>
      </div>
    )
  }
  if (!order) notFound()
  const [history, orderStatus] = await Promise.all([getCustomerHistory(order), getOrderStatus(toOrderDetails(order, null))])
  return <OrderDetails key={order.id} order={toOrderDetails(order, history)} orderStatus={orderStatus} />
}
