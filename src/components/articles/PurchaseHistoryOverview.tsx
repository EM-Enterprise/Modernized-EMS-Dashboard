'use client'

import { type ReactNode, useState } from 'react'
import { ArrowUpRight, Package, ReceiptText, Users } from 'lucide-react'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Card, CardContent } from '@/src/components/shadcn/card'
import { Skeleton } from '@/src/components/shadcn/skeleton'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/src/components/Shared/Dialog'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'

function Metric({
  label,
  value,
  loading,
  description,
  icon: Icon,
  children,
}: {
  label: string
  value: string | null
  loading?: boolean
  description?: string
  icon: typeof Package
  children?: ReactNode
}) {
  return (
    <Card className='gap-0 py-5'>
      <CardContent className='flex h-full flex-col gap-3 px-5'>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-sm font-medium text-muted-foreground'>{label}</span>
          <Icon aria-hidden='true' className='size-4 shrink-0 text-muted-foreground' />
        </div>
        {loading ? <Skeleton className='h-9 w-20' /> : <p className='text-3xl font-semibold tracking-tight tabular-nums'>{value ?? '—'}</p>}
        <div className='mt-auto min-h-8'>{children || <p className='text-xs/relaxed text-muted-foreground'>{description}</p>}</div>
      </CardContent>
    </Card>
  )
}

export default function PurchaseHistoryOverview({
  articles,
  customerCount,
  purchaseCount,
  loading,
}: {
  articles: { id: number; name: string }[]
  customerCount: number | null
  purchaseCount: number | null
  loading: boolean
}) {
  const t = useScopedI18n('Articles')
  const locale = useCurrentLocale()
  const [open, setOpen] = useState(false)
  const number = new Intl.NumberFormat(locale)
  return (
    <div aria-label={t('historySummary')} className='grid gap-3 @min-[36rem]/purchase-history:grid-cols-3'>
      <Metric label={t('selectedArticles')} value={number.format(articles.length)} icon={Package}>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant='ghost' size='sm' className='-ml-2 h-8 gap-1 px-2 text-xs'>
              {t('viewSelectedArticles')}
              <ArrowUpRight aria-hidden='true' className='size-3.5' />
            </Button>
          </DialogTrigger>
          {open && (
            <DialogContent className='max-h-[85dvh] sm:max-w-xl'>
              <DialogHeader>
                <DialogTitle>{t('selectedArticles')}</DialogTitle>
                <DialogDescription>{t('selectedArticlesDescription')}</DialogDescription>
              </DialogHeader>
              <ul className='max-h-[50dvh] divide-y overflow-y-auto rounded-lg border px-4'>
                {articles.map((article) => (
                  <li key={article.id} className='flex items-start justify-between gap-4 py-3 text-sm'>
                    <span className='min-w-0 font-medium wrap-anywhere'>{article.name}</span>
                    <span className='shrink-0 text-xs text-muted-foreground'>#{article.id}</span>
                  </li>
                ))}
              </ul>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant='outline'>{t('closeDialog')}</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          )}
        </Dialog>
      </Metric>
      <Metric label={t('differentCustomers')} value={customerCount === null ? null : number.format(customerCount)} loading={loading} description={t('customersMetricHint')} icon={Users} />
      <Metric label={t('purchaseMetric')} value={purchaseCount === null ? null : number.format(purchaseCount)} loading={loading} description={t('purchasesMetricHint')} icon={ReceiptText} />
    </div>
  )
}
