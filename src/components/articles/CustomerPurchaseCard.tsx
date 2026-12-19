'use client'

import { UserRound } from 'lucide-react'
import { Badge } from '@/src/components/shadcn/badge'
import { Card, CardHeader, CardTitle } from '@/src/components/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { useScopedI18n } from '@/src/i18n/client-localization'
import type { CustomerPurchaseHistory } from '@/src/lib/articles/purchase-history-summary'
import { cn } from '@/src/lib/Shared/utils'

export default function CustomerPurchaseCard({ customer, articleNames, dateFormatter }: { customer: CustomerPurchaseHistory; articleNames: Map<number, string>; dateFormatter: Intl.DateTimeFormat }) {
  const t = useScopedI18n('Articles')
  const knownCustomer = customer.key.startsWith('customer:')
  const name = knownCustomer ? customer.name || t('customerFallback', { id: customer.key.slice('customer:'.length) }) : t('guest')
  return (
    <Card className='h-full min-w-0 gap-0 overflow-hidden py-0'>
      <CardHeader className='flex shrink-0 flex-row items-start justify-between gap-3 border-b bg-input/70 p-4 dark:bg-input/40'>
        <div className='flex min-w-0 items-center gap-3'>
          <div className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'>
            <UserRound aria-hidden='true' className='size-4' />
          </div>
          <div className='min-w-0'>
            <CardTitle>
              <h3 className='truncate text-sm/5' title={name}>
                {name}
              </h3>
            </CardTitle>
            <p className='mt-0.5 text-xs text-muted-foreground'>{knownCustomer ? t('customerNumber', { id: customer.key.slice('customer:'.length) }) : t('unassignedPurchases')}</p>
          </div>
        </div>
        <Badge className='mt-0.5 shrink-0'>{t('purchaseCount', { count: customer.purchases.length })}</Badge>
      </CardHeader>
      <div
        role='region'
        aria-label={t('purchasesFor', { customer: name })}
        tabIndex={0}
        className='max-h-112 min-h-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring dark:focus-visible:outline-ring'>
        <div key={customer.key} className='overflow-hidden rounded-lg'>
          <Table>
            <TableHeader>
              <TableRow className='*:text-muted-foreground'>
                <TableHead className='pl-4'>{t('date')}</TableHead>
                <TableHead className='pr-3'>{t('articleName')}</TableHead>
                <TableHead className='text-right'>{t('quantity')}</TableHead>
                <TableHead>{t('invoice-number')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customer.purchases
                .toSorted((a, b) => b.date.localeCompare(a.date))
                .map((purchase) =>
                  purchase.items.map((i) => (
                    <TableRow
                      key={purchase.invoiceId + i.articleId}
                      className={cn(purchase.items.length >= 2 && purchase.items.indexOf(i) === purchase.items.length - 1 && 'border-b-secondary-foreground/60')}>
                      <TableCell className='w-12 pl-4 tabular-nums'>
                        <time dateTime={purchase.date}>{dateFormatter.format(new Date(purchase.date))}</time>
                      </TableCell>
                      <TableCell className='max-w-12 truncate pl-3'>{articleNames.get(i.articleId)}</TableCell>
                      <TableCell className='w-12 text-center tabular-nums'>{i.quantity}x</TableCell>
                      <TableCell className='w-12 text-center'>{purchase.invoiceNumber}</TableCell>
                    </TableRow>
                  )),
                )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Card>
  )
}
