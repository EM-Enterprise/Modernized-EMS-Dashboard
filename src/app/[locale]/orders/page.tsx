import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toOrderRow } from '@/src/components/orders/order-row'
import OrdersTable from '@/src/components/orders/OrdersTable'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import PageHeading from '@/src/components/Shared/PageHeading'
import getWoocommerceApi from '@/src/hooks/Shared/Woocommerce'
import { getCurrentLocale, getScopedI18n } from '@/src/i18n/server-localization'
import { getCustomerOrders } from '@/src/lib/orders/queries'
export const dynamic = 'force-dynamic'

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ customer?: string | string[] }> }) {
  const t = await getScopedI18n('Orders')
  const { customer } = await searchParams
  if (customer !== undefined && (typeof customer !== 'string' || !/^\d+$/.test(customer) || !Number.isSafeInteger(Number(customer)) || Number(customer) <= 0)) notFound()
  const customerId = customer ? Number(customer) : undefined
  const locale = await getCurrentLocale()
  let orders
  try {
    if (customerId) {
      orders = (await getCustomerOrders(customerId)).orders
    } else {
      const { getOrders } = await getWoocommerceApi()
      // WooCommerce defaults to descending order; the package exposes orderby but not order.
      orders = await getOrders({ per_page: 20, page: 1, orderby: 'date', status: 'any' })
    }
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
      <PageHeading title={t('title')} description={customerId ? t('customerDescription', { id: customerId }) : t('description')} />
      {customerId && (
        <div className='mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-background-z-1/30 px-4 py-3 text-sm'>
          <span>{t('customerFilter', { customer: (orders[0] ? toOrderRow(orders[0]).customer : '') || `#${customerId}` })}</span>
          <Button asChild variant='outline' size='sm'>
            <Link href={`/${locale}/orders`}>{t('all')}</Link>
          </Button>
        </div>
      )}
      <OrdersTable key={customerId ?? 'all'} orders={orders.map(toOrderRow)} />
    </>
  )
}
