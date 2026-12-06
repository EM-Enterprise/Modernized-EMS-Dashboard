'use client'

import { CalendarDays, Check, CircleDollarSign, Clock3, CreditCard, Mail, MapPin, Package, Phone, ShoppingBag, Truck, UserRound } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/src/components/shadcn/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { GenericBreadcrumb } from '@/src/components/Shared/Breadcrumb/GenericBreadcrumb'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'
import { OrderStatus } from '@/src/lib/orders/(status)/getOrderStatus'
import type { OrderDetailsData } from './order-details'
import { OrderActionButton, OrderActionsMenu } from './OrderActions'
import { OrderActionsProvider, useOrderActions } from './OrderActionsProvider'
import OrderStatusBadge from './OrderStatusBadge'
import { CustomerRegisteredBadge, InvoiceParkedBadge } from './OrderStatusBadges'
import PaymentMethodIcon from './PaymentMethodIcon'

function Section({ title, icon: Icon, children, status }: { title: string; icon: typeof Package; children: ReactNode; status?: ReactNode }) {
  return (
    <Card className='gap-5 bg-background-z-1/30 shadow-none'>
      <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-3'>
        <CardTitle>
          <h2 className='flex items-center gap-2 text-sm font-semibold'>
            <Icon aria-hidden='true' className='size-4 text-muted-foreground' />
            {title}
          </h2>
        </CardTitle>
        {status && <div className='ml-auto flex flex-wrap justify-end gap-2'>{status}</div>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export default function OrderDetails({ order, orderStatus }: { order: OrderDetailsData; orderStatus: OrderStatus }) {
  return (
    <OrderActionsProvider key={order.id} order={order} orderStatus={orderStatus}>
      <OrderDetailsContent order={order} />
    </OrderActionsProvider>
  )
}

function OrderDetailsContent({ order }: { order: OrderDetailsData }) {
  const shared = useScopedI18n('Orders')
  const t = useScopedI18n('OrderDetails')
  const locale = useCurrentLocale()

  const { actions, orderStatus, isRefreshing } = useOrderActions()
  const base = `/${locale}/orders`
  const money = (value: number) => new Intl.NumberFormat(locale, { style: 'currency', currency: order.currency }).format(value)
  const countryNames = new Intl.DisplayNames([locale], { type: 'region' })
  const address = (value: OrderDetailsData['billing']) => {
    let country = value.country
    if (/^[A-Z]{2}$/.test(country)) country = countryNames.of(country) || country
    return value.lines.length || value.country ? (
      <address className='space-y-1 text-sm/relaxed not-italic'>
        <p className='font-medium'>{value.name}</p>
        {value.lines.map((line, index) => (
          <p key={index} className='text-muted-foreground'>
            {line}
          </p>
        ))}
        {country && <p className='text-muted-foreground'>{country}</p>}
      </address>
    ) : (
      <p className='text-sm text-muted-foreground'>{t('noAddress')}</p>
    )
  }
  const eventIcons = { created: ShoppingBag, paid: CircleDollarSign, shipmentCreated: Package, shipped: Truck, completed: Check }
  const eventLabels = { created: t('eventCreated'), paid: t('eventPaid'), shipmentCreated: t('eventShipmentCreated'), shipped: t('eventShipped'), completed: t('eventCompleted') }
  const totalRow = (label: string, value: number, strong = false, description?: string, key?: number) => (
    <div key={key} className={`flex items-baseline justify-between gap-4 ${strong ? 'border-t pt-4 text-base font-semibold' : 'text-sm'}`}>
      <dt className={strong ? '' : 'text-muted-foreground'}>
        {label}
        {description && <span className='mt-1 block text-xs text-muted-foreground'>{description}</span>}
      </dt>
      <dd className='shrink-0 tabular-nums'>{money(value)}</dd>
    </div>
  )

  return (
    <div className='@container/order-details mx-auto w-full max-w-[120rem] space-y-6'>
      <GenericBreadcrumb currentPageLabel={`#${order.number}`} />
      <header className='flex flex-wrap items-start justify-between gap-4'>
        <div className='space-y-2'>
          <div className='flex flex-wrap items-center gap-3'>
            <h1 id='page-heading' className='text-2xl font-semibold tracking-tight'>
              {t('title', { number: order.number })}
            </h1>
            <OrderStatusBadge status={order.status} dot />
          </div>
          <p className='flex items-center gap-2 text-sm text-muted-foreground'>
            <CalendarDays aria-hidden='true' className='size-4' />
            {t('placedOn')} <time dateTime={order.date}>{order.dateLabel}</time>
          </p>
        </div>
        <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
          <OrderActionsMenu actions={actions} />
        </div>
      </header>

      <div className='grid gap-6 @xl/order-details:grid-cols-2 @2xl/order-details:grid-cols-4'>
        {[
          { label: shared('total'), icon: ShoppingBag, content: <span className='text-lg font-semibold tabular-nums'>{money(order.total)}</span> },
          { label: shared('payment'), icon: CircleDollarSign, content: <OrderStatusBadge status={order.payment} /> },
          {
            label: shared('paymentMethod'),
            icon: CreditCard,
            content: order.paymentMethodTitle ? (
              <span className='flex min-w-0 items-center gap-2 text-sm font-medium'>
                <PaymentMethodIcon method={order.paymentMethod} title={order.paymentMethodTitle} />
                <span className='min-w-0 wrap-break-word'>{order.paymentMethodTitle}</span>
              </span>
            ) : (
              '—'
            ),
          },
          { label: shared('fulfillment'), icon: Truck, content: <OrderStatusBadge status={order.fulfillment} dot /> },
        ].map(({ label, icon: Icon, content }) => (
          <Card key={label} className='gap-3 bg-background-z-1/30 py-4 shadow-none'>
            <CardContent className='space-y-3'>
              <p className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Icon aria-hidden='true' className='size-4' />
                {label}
              </p>
              <div className='flex min-h-7 items-center'>{content}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1.8fr)_minmax(18rem,1fr)] @min-[100rem]/order-details:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_22rem]'>
        <div className='min-w-0 space-y-6 @min-[100rem]/order-details:contents @min-[100rem]/order-details:space-y-0'>
          <div className='min-w-0 space-y-6'>
            <Section title={t('orderedItems', { count: order.itemCount })} icon={Package}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('product')}</TableHead>
                    <TableHead className='text-right'>{t('unitPrice')}</TableHead>
                    <TableHead className='text-center'>{t('quantity')}</TableHead>
                    <TableHead className='text-right'>{shared('total')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.length ? (
                    order.items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className='min-w-48 py-4 whitespace-normal'>
                          <p className='font-medium'>{item.name}</p>
                          {item.sku && <p className='mt-1 text-xs text-muted-foreground'>SKU: {item.sku}</p>}
                          {item.options.map((option) => (
                            <p key={option.id} className='mt-1 text-xs text-muted-foreground'>
                              {option.name}: {option.value}
                            </p>
                          ))}
                        </TableCell>
                        <TableCell className='text-right tabular-nums'>{money(item.unitPrice)}</TableCell>
                        <TableCell className='text-center tabular-nums'>{item.quantity}</TableCell>
                        <TableCell className='text-right tabular-nums'>
                          {item.subtotal !== item.total && <span className='mr-2 text-xs text-muted-foreground line-through'>{money(item.subtotal)}</span>}
                          {money(item.total)}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className='py-8 text-center text-muted-foreground'>
                        {t('noItems')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <p className='mt-3 text-xs text-muted-foreground'>{t('pricesExcludeTax')}</p>
            </Section>

            <div className='grid gap-6 sm:grid-cols-2'>
              <Section title={t('billingAddress')} icon={MapPin}>
                {address(order.billing)}
              </Section>
              <Section title={t('shippingAddress')} icon={Truck}>
                {address(order.shipping)}
              </Section>
            </div>
          </div>

          <div className='min-w-0 space-y-6'>
            <Section title={t('timeline')} icon={Clock3}>
              <ol className='space-y-0'>
                {order.events.map((event, index) => {
                  const Icon = eventIcons[event.kind]
                  return (
                    <li key={event.id} className='relative flex gap-3 pb-6 last:pb-0'>
                      {index < order.events.length - 1 && <span aria-hidden='true' className='absolute top-7 bottom-0 left-3.5 w-px bg-border' />}
                      <span className='relative flex size-7 shrink-0 items-center justify-center rounded-full border bg-background'>
                        <Icon aria-hidden='true' className='size-3.5 text-muted-foreground' />
                      </span>
                      <div className='flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2 pt-1 text-sm'>
                        <div>
                          <p className='font-medium'>{eventLabels[event.kind]}</p>
                          {event.provider && <p className='mt-1 text-muted-foreground'>{event.provider}</p>}
                        </div>
                        <time dateTime={event.date} className='text-xs text-muted-foreground tabular-nums'>
                          {event.dateLabel}
                        </time>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </Section>
            {order.note && (
              <Section title={t('customerNote')} icon={Mail}>
                <p className='text-sm/relaxed whitespace-pre-wrap text-muted-foreground'>{order.note}</p>
              </Section>
            )}
          </div>
        </div>

        <aside className='min-w-0 space-y-6'>
          <Section
            title={shared('customer')}
            icon={UserRound}
            status={
              <div className='space-y-2 text-right' aria-live='polite' aria-busy={isRefreshing}>
                <div className='flex flex-wrap justify-end gap-2'>
                  <CustomerRegisteredBadge orderStatus={orderStatus} isRefreshing={isRefreshing} />
                </div>
              </div>
            }>
            <div className='space-y-4'>
              <div>
                <p className='font-medium'>{order.customer || shared('guest')}</p>
              </div>
              <div className='space-y-2 text-sm'>
                {order.email && (
                  <a className='flex items-start gap-2 break-all hover:underline' href={`mailto:${order.email}`}>
                    <Mail aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
                    {order.email}
                  </a>
                )}
                {order.phone && (
                  <a className='flex items-start gap-2 break-all hover:underline' href={`tel:${order.phone}`}>
                    <Phone aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
                    {order.phone}
                  </a>
                )}
              </div>
              {order.customerId > 0 && (
                <div className='space-y-3 border-t pt-4'>
                  <>
                    {order.history ? (
                      <>
                        {order.history.total !== null && (
                          <div className='space-y-1'>
                            <div className='flex items-baseline justify-between gap-3'>
                              <span className='text-sm text-muted-foreground'>{t('orderCount')}</span>
                              <span className='text-lg font-semibold tabular-nums'>{order.history.total}</span>
                            </div>
                            <p className='text-xs text-muted-foreground'>{t('countIncludesCurrent')}</p>
                          </div>
                        )}
                        {order.history.previous ? (
                          <div className='space-y-1 text-sm'>
                            <p className='text-muted-foreground'>{t('previousOrder')}</p>
                            <Link className='font-medium underline underline-offset-4' href={`${base}/${order.history.previous.id}`}>
                              #{order.history.previous.number}
                            </Link>
                            <time className='block text-xs text-muted-foreground' dateTime={order.history.previous.date}>
                              {order.history.previous.dateLabel}
                            </time>
                          </div>
                        ) : (
                          <p className='text-sm text-muted-foreground'>{t('noPreviousOrder')}</p>
                        )}
                      </>
                    ) : (
                      <p className='text-sm text-muted-foreground'>{t('historyUnavailable')}</p>
                    )}
                    <Button asChild variant='outline' size='sm' className='w-full'>
                      <Link href={`${base}?customer=${order.customerId}`}>{t('viewCustomerOrders')}</Link>
                    </Button>
                  </>
                </div>
              )}

              <div className='space-y-3 border-t pt-4'>
                <OrderActionButton action={actions.createCustomer} fullWidth />
              </div>
            </div>
          </Section>

          <Section title={t('paymentSummary')} icon={CreditCard} status={<OrderStatusBadge status={order.payment} />}>
            <dl className='space-y-3'>
              {totalRow(t('subtotal'), order.subtotal)}
              {order.discount > 0 && totalRow(t('discount'), -order.discount, false, order.coupons.join(', '))}
              {totalRow(t('shipping'), order.shippingTotal, false, order.shippingMethods.join(', '))}
              {order.fees.map((fee) => totalRow(fee.name || t('fees'), fee.total, false, undefined, fee.id))}
              {totalRow(t('tax'), order.tax)}
              {totalRow(shared('total'), order.total, true)}
              {order.refunded > 0 && totalRow(shared('refunded'), order.refunded)}
            </dl>
            <div className='mt-5 space-y-4 border-t pt-4'>
              <div className='flex flex-col gap-1'>
                <div className='flex flex-wrap items-center justify-between gap-2 text-sm' aria-live='polite' aria-busy={isRefreshing}>
                  <span className='text-muted-foreground'>{t('register.invoiceLabel')}</span>
                  <InvoiceParkedBadge status={orderStatus.invoice} isRefreshing={isRefreshing} />
                </div>
                {orderStatus.invoice.state === 'found' && (
                  <p className='text-xs text-muted-foreground'>{t('register.invoiceReference', { names: orderStatus.invoice.parkedInvoices.map((i) => i.name).join(', ') })}</p>
                )}
              </div>
              <OrderActionButton action={actions.parkInvoice} fullWidth />
            </div>
          </Section>

          <Section title={t('shipmentTracking')} icon={Truck}>
            {order.tracking.length ? (
              <ul className='space-y-3'>
                {order.tracking.map((tracking) => (
                  <li key={tracking.id} className='flex items-start gap-2 text-sm'>
                    <Package aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-muted-foreground' />
                    {tracking.url ? (
                      <a
                        href={tracking.url}
                        target='_blank'
                        rel='noopener noreferrer'
                        aria-label={shared('openTracking', { number: tracking.number })}
                        className='break-all underline decoration-ring-subtle underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
                        {tracking.number}
                      </a>
                    ) : (
                      <span className='break-all'>{tracking.number}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className='text-sm/relaxed text-muted-foreground'>{t('noTracking')}</p>
            )}
          </Section>
        </aside>
      </div>
    </div>
  )
}
