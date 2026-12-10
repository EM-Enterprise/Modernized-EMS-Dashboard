import { toOrderRow } from '@/src/components/orders/order-row'
import OrdersTable from '@/src/components/orders/OrdersTable'
import PageHeading from '@/src/components/Shared/PageHeading'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'
import { getScopedI18n } from '@/src/i18n/server-localization'
export const dynamic = 'force-dynamic'

export default async function OrdersPage() {
  const t = await getScopedI18n('Orders')
  let orders
  try {
    const { getOrders } = await getWoocommerceApi()
    // WooCommerce defaults to descending order; the package exposes orderby but not order.
    orders = await getOrders({ per_page: 20, page: 1, orderby: 'date', status: 'any' })
  } catch {
    return (
      <>
        <PageHeading title={t('title')} description={t('description')} />
        <div role='alert' className='rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm'>
          {t('loadError')}
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeading title={t('title')} description={t('description')} />
      <OrdersTable orders={orders.map(toOrderRow)} />
    </>
  )
}
