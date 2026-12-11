import { PackageSearch } from 'lucide-react'
import Link from 'next/link'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { getCurrentLocale, getScopedI18n } from '@/src/i18n/server-localization'

export default async function OrderNotFound() {
  const t = await getScopedI18n('OrderDetails')
  const locale = await getCurrentLocale()
  return (
    <div className='flex min-h-80 flex-col items-center justify-center gap-4 text-center'>
      <PackageSearch aria-hidden='true' className='size-10 text-muted-foreground' />
      <h1 className='text-xl font-semibold'>{t('notFound')}</h1>
      <p className='text-sm text-muted-foreground'>{t('notFoundDescription')}</p>
      <Button asChild variant='outline'>
        <Link href={`/${locale}/orders`}>{t('allOrders')}</Link>
      </Button>
    </div>
  )
}
