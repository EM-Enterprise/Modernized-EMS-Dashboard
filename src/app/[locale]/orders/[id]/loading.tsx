import { Skeleton } from '@/src/components/shadcn/skeleton'
import { getScopedI18n } from '@/src/i18n/server-localization'

export default async function LoadingOrder() {
  const t = await getScopedI18n('OrderDetails')
  return (
    <div role='status' className='@container/order-details mx-auto w-full max-w-[120rem] space-y-6'>
      <span className='sr-only'>{t('loading')}</span>
      <div aria-hidden='true' className='space-y-6'>
        <Skeleton className='h-5 w-48' />
        <Skeleton className='h-9 w-64' />
        <div className='grid gap-3 sm:grid-cols-3'>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className='h-28' />
          ))}
        </div>
        <div className='grid gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)] @min-[100rem]/order-details:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_22rem]'>
          <div className='space-y-6 @min-[100rem]/order-details:contents @min-[100rem]/order-details:space-y-0'>
            <div className='space-y-6'>
              <Skeleton className='h-72' />
              <Skeleton className='h-48' />
            </div>
            <Skeleton className='h-80' />
          </div>
          <Skeleton className='h-96' />
        </div>
      </div>
    </div>
  )
}
