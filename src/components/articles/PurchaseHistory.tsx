'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, CalendarRange, LoaderCircle, ReceiptText, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/shadcn/card'
import { Input } from '@/src/components/shadcn/input'
import { Skeleton } from '@/src/components/shadcn/skeleton'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'
import { loadPurchaseHistoryAction } from '@/src/lib/articles/loadPurchaseHistoryAction'
import { type ArticlePurchase, HISTORY_TIME_ZONE, type HistoryRange } from '@/src/lib/articles/purchase-history'
import { summarizePurchaseHistory } from '@/src/lib/articles/purchase-history-summary'
import CustomerPurchaseCard from './CustomerPurchaseCard'
import PurchaseHistoryOverview from './PurchaseHistoryOverview'

const emptyPurchases: ArticlePurchase[] = []
const gridClasses = 'grid items-stretch gap-6 @[1400px]:gap-8 grid-cols-1 @[1200px]/purchase-history:grid-cols-2'

export default function PurchaseHistory({ articles, range, invalidRange = false }: { articles: { id: number; name: string }[]; range: HistoryRange; invalidRange?: boolean }) {
  const t = useScopedI18n('Articles')
  const locale = useCurrentLocale()
  const [response, setResponse] = useState<{ key: string; attempt: number; result: Awaited<ReturnType<typeof loadPurchaseHistoryAction>> } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const ids = useMemo(() => [...new Set(articles.map((article) => article.id))], [articles])
  const key = JSON.stringify([ids, range.from, range.to])
  // Reuse a pending request during effect re-runs, including React Strict Mode.
  const request = useRef<{ key: string; attempt: number; promise: ReturnType<typeof loadPurchaseHistoryAction> } | null>(null)
  useEffect(() => {
    if (invalidRange) return
    let active = true
    if (!request.current || request.current.key !== key || request.current.attempt !== attempt) {
      request.current = { key, attempt, promise: loadPurchaseHistoryAction({ ids, range }) }
    }
    void request.current.promise.then(
      (result) => {
        if (active) setResponse({ key, attempt, result })
      },
      () => {
        if (active) setResponse({ key, attempt, result: { success: false } })
      },
    )
    return () => {
      active = false
    }
  }, [ids, range, key, attempt, invalidRange])
  const result = !invalidRange && response?.key === key && response.attempt === attempt ? response.result : null
  const loading = !invalidRange && result === null
  const error = result?.success === false
  const purchases = result?.success ? result.purchases : emptyPurchases
  const summary = useMemo(() => summarizePurchaseHistory(purchases), [purchases])
  const articleNames = useMemo(() => new Map(articles.map((article) => [article.id, article.name])), [articles])
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: HISTORY_TIME_ZONE }), [locale])

  return (
    <div className='@container/purchase-history min-w-0 space-y-6'>
      <PurchaseHistoryOverview articles={articles} customerCount={result?.success ? summary.customerCount : null} purchaseCount={result?.success ? summary.purchaseCount : null} loading={loading} />

      <Card className='gap-4'>
        <CardHeader>
          <CardTitle>
            <h2 className='flex items-center gap-2 text-sm'>
              <CalendarRange aria-hidden='true' className='size-4 text-muted-foreground' />
              {t('dateRangeTitle')}
            </h2>
          </CardTitle>
          <CardDescription>{t('dateRangeDescription')}</CardDescription>
        </CardHeader>
        <CardContent className='space-y-3'>
          <form
            action={`/${locale}/article-buy-history/${ids.join(',')}`}
            aria-describedby='history-range-hint'
            className='grid items-end gap-3 @min-[32rem]/purchase-history:grid-cols-[1fr_1fr_auto]'>
            <label className='space-y-1.5 text-sm font-medium' htmlFor='history-from'>
              <span>{t('from')}</span>
              <Input
                key={`from-${range.from}`}
                id='history-from'
                name='from'
                type='date'
                defaultValue={range.from}
                aria-invalid={invalidRange || undefined}
                aria-describedby={invalidRange ? 'history-range-error' : undefined}
                required
              />
            </label>
            <label className='space-y-1.5 text-sm font-medium' htmlFor='history-to'>
              <span>{t('to')}</span>
              <Input
                key={`to-${range.to}`}
                id='history-to'
                name='to'
                type='date'
                defaultValue={range.to}
                aria-invalid={invalidRange || undefined}
                aria-describedby={invalidRange ? 'history-range-error' : undefined}
                required
              />
            </label>
            <Button type='submit' variant='secondary'>
              <SlidersHorizontal aria-hidden='true' />
              {t('applyRange')}
            </Button>
          </form>
          <p id='history-range-hint' className='text-xs/relaxed text-muted-foreground'>
            {t('rangeHint')}
          </p>
          {invalidRange && (
            <p id='history-range-error' role='alert' className='text-sm text-destructive'>
              {t('invalidRange')}
            </p>
          )}
        </CardContent>
      </Card>

      <section aria-labelledby='customer-history-heading' className='space-y-4'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='space-y-1'>
            <h2 id='customer-history-heading' className='text-base font-semibold'>
              {t('customerHistory')}
            </h2>
            <p className='text-sm text-muted-foreground'>{t('customerHistoryDescription')}</p>
          </div>
          <Button asChild variant='outline' size='sm'>
            <Link href={`/${locale}/articles`}>
              <ArrowLeft aria-hidden='true' />
              {t('backToArticles')}
            </Link>
          </Button>
        </div>
        {!invalidRange && (
          <div
            role={error ? 'alert' : 'status'}
            aria-live='polite'
            className={result?.success ? 'sr-only' : 'flex flex-wrap items-center gap-3 rounded-lg border bg-background-z-1/30 px-4 py-3 text-sm text-muted-foreground'}>
            {loading && <LoaderCircle aria-hidden='true' className='size-4 animate-spin' />}
            <span>{error ? t('historyError') : result?.success ? t('historyLoaded', { count: summary.purchaseCount }) : t('historyLoading')}</span>
            {error && (
              <Button variant='outline' size='sm' onClick={() => setAttempt((value) => value + 1)}>
                {t('retry')}
              </Button>
            )}
          </div>
        )}
        {loading && (
          <div aria-hidden='true' className={gridClasses}>
            {[0, 1, 2].map((index) => (
              <Card key={index} className='gap-4 p-4'>
                <Skeleton className='h-8 w-40' />
                <Skeleton className='h-24 w-full' />
                <Skeleton className='h-24 w-full' />
              </Card>
            ))}
          </div>
        )}
        {result?.success &&
          (summary.customers.length ? (
            <div className={gridClasses}>
              {summary.customers.map((customer) => (
                <CustomerPurchaseCard key={customer.key} customer={customer} articleNames={articleNames} dateFormatter={dateFormatter} />
              ))}
            </div>
          ) : (
            <Card className='items-center gap-2 px-6 py-10 text-center'>
              <ReceiptText aria-hidden='true' className='mb-2 size-7 text-muted-foreground' />
              <h3 className='text-sm font-medium'>{t('historyEmpty')}</h3>
              <p className='text-sm text-muted-foreground'>{t('historyEmptyDescription')}</p>
            </Card>
          ))}
      </section>
    </div>
  )
}
