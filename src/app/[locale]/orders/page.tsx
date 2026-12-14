import Link from 'next/link'
import { notFound } from 'next/navigation'
import { toOrderRow } from '@/src/components/orders/order-row'
import OrdersTable from '@/src/components/orders/OrdersTable'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import PageHeading from '@/src/components/Shared/PageHeading'
import { getCurrentLocale, getScopedI18n } from '@/src/i18n/server-localization'
import { getOrdersTableRows } from '@/src/lib/orders/getOrdersTableRows'
import { getWoocommerceOrdersByPage } from '@/src/lib/orders/getWoocommerceOrders'
export const dynamic = 'force-dynamic'

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ customer?: string | string[] }> }) {
  const t = await getScopedI18n('Orders')
  const { customer } = await searchParams
  if (customer !== undefined && (typeof customer !== 'string' || !/^\d+$/.test(customer) || !Number.isSafeInteger(Number(customer)) || Number(customer) <= 0)) notFound()
  const customerId = customer ? Number(customer) : undefined
  const locale = await getCurrentLocale()
  let result
  try {
    result = await getWoocommerceOrdersByPage(1)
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

  const { orders, hasMore } = result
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
      <OrdersTable key={customerId ?? 'all'} initialOrders={await getOrdersTableRows(orders)} initialHasMore={hasMore} customerId={customerId} />
    </>
  )
}
