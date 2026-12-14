'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { type ColumnDef, flexRender, getCoreRowModel, getSortedRowModel, type SortingState, useReactTable, type VisibilityState } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays, CircleDollarSign, CreditCard, Eye, Hash, Layers, LoaderCircle, Package, Search, SlidersHorizontal, Truck, UserRound, X } from 'lucide-react'
import Link from 'next/link'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/src/components/shadcn/dropdown-menu'
import { Input } from '@/src/components/shadcn/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/src/components/shadcn/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/shadcn/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/src/components/shadcn/tooltip'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'
import type { OrdersTableRow } from '@/src/lib/orders/getOrdersTableRows'
import { loadOrdersAction } from '@/src/lib/orders/loadOrdersAction'
import type { OrderRow } from './order-row'
import { OrderActionsMenu } from './OrderActions'
import { OrderActionsProvider, useOrderActions } from './OrderActionsProvider'
import OrderStatusBadge, { orderStatusLabelKey } from './OrderStatusBadge'
import { CustomerRegisteredBadge } from './OrderStatusBadges'
import PaymentMethodIcon from './PaymentMethodIcon'

const views = ['all', 'unfulfilled', 'unpaid', 'open', 'closed', 'localDelivery'] as const
type View = (typeof views)[number]
const fulfilled = (order: OrderRow) => ['shipped', 'delivered', 'no-shipping-needed'].includes(order.fulfillment)

function CustomerStateCell() {
  const { orderStatus, isRefreshing } = useOrderActions()
  return <CustomerRegisteredBadge orderStatus={orderStatus} isRefreshing={isRefreshing} />
}

function ActionsCell({ number }: { number: OrderRow['number'] }) {
  const { actions } = useOrderActions()
  const t = useScopedI18n('Orders')
  return (
    <div className='flex justify-end'>
      <OrderActionsMenu actions={actions} compact label={t('orderActions', { number })} />
    </div>
  )
}

function Filter({
  label,
  value,
  onChange,
  options,
  icon: Icon,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  icon: typeof UserRound
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger size='sm' className='max-w-64 rounded-full text-muted-foreground' aria-label={label}>
        <Icon aria-hidden='true' className='size-3.5' />
        <SelectValue />
      </SelectTrigger>
      <SelectContent side='bottom' avoidCollisions collisionPadding={8}>
        <SelectItem value='all'>{label}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const ENABLE_INFINITY_LOADING = false

export default function OrdersTable({ initialOrders, initialHasMore, customerId }: { initialOrders: OrdersTableRow[]; initialHasMore: boolean; customerId?: number }) {
  const t = useScopedI18n('Orders')
  const locale = useCurrentLocale()
  const [view, setView] = useState<View>('all')
  const [search, setSearch] = useState('')
  const [customer, setCustomer] = useState('all')
  const [payment, setPayment] = useState('all')
  const [method, setMethod] = useState('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date', desc: true }])
  const [visibility, setVisibility] = useState<VisibilityState>({ fulfillment: false, tracking: false })
  const [orders, setOrders] = useState(initialOrders)
  const [hasMore, setHasMore] = useState(initialHasMore)
  const [nextPage, setNextPage] = useState(2)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const pending = useRef(false)
  const mounted = useRef(false)
  const hasFilters = search.trim() !== '' || customer !== 'all' || payment !== 'all' || method !== 'all' || view !== 'all'

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const loadMore = useCallback(async () => {
    if (pending.current || !hasMore) return
    pending.current = true
    setLoading(true)
    setLoadError(false)
    try {
      const result = await loadOrdersAction(nextPage)
      if (!mounted.current) return
      if (!result.success) {
        setLoadError(true)
        return
      }
      setOrders((previous) => {
        const existing = new Set(previous.map((order) => order.id))
        return [...previous, ...result.orders.filter((order) => !existing.has(order.id))]
      })
      setHasMore(result.hasMore)
      setNextPage((page) => page + 1)
    } catch {
      if (mounted.current) setLoadError(true)
    } finally {
      pending.current = false
      if (mounted.current) setLoading(false)
    }
  }, [hasMore, nextPage, customerId])

  const paymentLabel = (value: string) => {
    const key = orderStatusLabelKey(value)
    return key ? t(key) : value
  }

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale)
    return orders.filter((order) => {
      const matchesView =
        view === 'all' ||
        (view === 'unfulfilled' && !order.closed && !fulfilled(order)) ||
        (view === 'unpaid' && !order.closed && order.payment === 'pending') ||
        (view === 'open' && !order.closed) ||
        (view === 'closed' && order.closed) ||
        (view === 'localDelivery' && order.localDelivery)
      const matchesSearch = !query || [String(order.number), order.customer, ...order.tracking.map((tracking) => tracking.number)].some((value) => value.toLocaleLowerCase(locale).includes(query))
      return (
        matchesView &&
        matchesSearch &&
        (customer === 'all' || customer === order.customerKey) &&
        (payment === 'all' || payment === order.payment) &&
        (method === 'all' || method === order.paymentMethod)
      )
    })
  }, [orders, view, search, customer, payment, method, locale])

  useEffect(() => {
    if (!ENABLE_INFINITY_LOADING) return

    const target = sentinel.current
    if (!target || !hasMore || loadError || typeof IntersectionObserver === 'undefined') return

    //? disable infinity-loading when filters are used; only load when load-more button is pressed by user
    if (hasFilters) return

    let active = true
    const observer = new IntersectionObserver(
      (entries) => {
        if (active && entries.some((entry) => entry.isIntersecting)) void loadMore()
      },
      { rootMargin: '200px' },
    )
    observer.observe(target)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [hasFilters, hasMore, loadError, loadMore, filtered.length])

  const columns: ColumnDef<OrdersTableRow>[] = [
    {
      accessorKey: 'number',
      header: t('orderId'),
      cell: ({ row }) => (
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <Link
              href={`/${locale}/orders/${row.original.id}`}
              aria-label={t('viewOrder', { number: row.original.number })}
              className='group -my-1 inline-flex min-h-8 items-center gap-2 rounded-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
              <span className='underline decoration-ring-subtle underline-offset-4 group-hover:decoration-current'>{row.original.number}</span>
              <span className='inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors group-hover:bg-muted group-hover:text-foreground group-focus-visible:bg-muted group-focus-visible:text-foreground'>
                <Eye aria-hidden='true' className='size-4' />
              </span>
            </Link>
          </TooltipTrigger>
          <TooltipContent sideOffset={4}>{t('viewOrderDetails')}</TooltipContent>
        </Tooltip>
      ),
    },
    { accessorKey: 'customer', header: t('customer'), cell: ({ row }) => <span className='text-foreground'>{row.original.customer || t('guest')}</span> },
    { id: 'customerState', header: t('customerState'), cell: () => <CustomerStateCell /> },
    {
      accessorKey: 'total',
      header: t('total'),
      cell: ({ row }) => <span className='tabular-nums'>{new Intl.NumberFormat(locale, { style: 'currency', currency: row.original.currency }).format(row.original.total)}</span>,
    },
    { accessorKey: 'itemCount', header: t('items'), cell: ({ row }) => t('itemCount', { count: row.original.itemCount }) },
    {
      accessorKey: 'date',
      header: t('orderDate'),
      cell: ({ row }) => (
        <time dateTime={row.original.date} className='tabular-nums'>
          {row.original.dateLabel}
        </time>
      ),
    },
    {
      accessorKey: 'payment',
      header: t('payment'),
      cell: ({ row }) => <OrderStatusBadge status={row.original.payment} />,
    },
    {
      accessorKey: 'paymentMethodTitle',
      header: t('paymentMethod'),
      cell: ({ row }) =>
        row.original.paymentMethodTitle ? (
          <span className='inline-flex items-center gap-2'>
            <PaymentMethodIcon method={row.original.paymentMethod} title={row.original.paymentMethodTitle} />
            {row.original.paymentMethodTitle}
          </span>
        ) : (
          '—'
        ),
    },
    {
      accessorKey: 'fulfillment',
      header: t('fulfillment'),
      cell: ({ row }) => <OrderStatusBadge status={row.original.fulfillment} dot />,
    },
    {
      id: 'tracking',
      accessorFn: (row) => row.tracking.map((tracking) => tracking.number).join(', '),
      header: t('trackingNumber'),
      cell: ({ row }) =>
        row.original.tracking.length ? (
          <div className='flex flex-col gap-1'>
            {row.original.tracking.map((tracking) => (
              <span key={tracking.id} className='inline-flex items-center gap-2'>
                <Package aria-hidden='true' className='size-3.5' />
                {tracking.url ? (
                  <a
                    href={tracking.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={t('openTracking', { number: tracking.number })}
                    className='rounded-sm underline decoration-ring-subtle underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
                    {tracking.number}
                  </a>
                ) : (
                  tracking.number
                )}
              </span>
            ))}
          </div>
        ) : (
          '—'
        ),
    },
    {
      id: 'actions',
      header: () => <span className='sr-only'>{t('actions')}</span>,
      enableHiding: false,
      enableSorting: false,
      cell: ({ row }) => <ActionsCell number={row.original.number} />,
    },
  ]
  const icons: Record<string, typeof Hash> = {
    number: Hash,
    customer: UserRound,
    customerState: UserRound,
    total: CircleDollarSign,
    itemCount: Layers,
    date: CalendarDays,
    payment: CircleDollarSign,
    paymentMethodTitle: CreditCard,
    fulfillment: Truck,
    tracking: Package,
  }
  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, columnVisibility: visibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    enableRowSelection: false,
    getRowId: (row) => String(row.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })
  const customers = [...new Map(orders.map((order) => [order.customerKey, { value: order.customerKey, label: order.customer || t('guest') }])).values()]
  const methods = [
    ...new Map(orders.filter((order) => order.paymentMethod).map((order) => [order.paymentMethod, { value: order.paymentMethod, label: order.paymentMethodTitle || order.paymentMethod }])).values(),
  ]
  const reset = () => {
    setSearch('')
    setCustomer('all')
    setPayment('all')
    setMethod('all')
    setView('all')
  }

  return (
    <section aria-label={t('title')} className='min-w-0'>
      <Tabs value={view} onValueChange={(value) => setView(value as View)} className='gap-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='-m-1 max-w-full overflow-x-auto p-1'>
            <TabsList aria-label={t('views')} className='flex gap-1 bg-transparent p-0'>
              {views.map((value) => (
                <TabsTrigger key={value} value={value} className='px-3'>
                  {t(value)}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          <div className='flex items-center gap-2'>
            <div className='relative'>
              <Search aria-hidden='true' className='pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground' />
              <Input type='search' aria-label={t('search')} placeholder={t('search')} value={search} onChange={(event) => setSearch(event.target.value)} className='h-9 w-48 pl-8 sm:w-56' />
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='secondary' size='icon' aria-label={t('columns')}>
                  <SlidersHorizontal aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                {table
                  .getAllLeafColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => (
                    <DropdownMenuCheckboxItem key={column.id} checked={column.getIsVisible()} onCheckedChange={(checked) => column.toggleVisibility(checked)}>
                      {String(column.columnDef.header)}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className='flex flex-wrap items-center gap-2'>
          <Filter label={t('customer')} value={customer} onChange={setCustomer} options={customers} icon={UserRound} />
          <Filter
            label={t('payment')}
            value={payment}
            onChange={setPayment}
            options={['paid', 'pending', 'failed', 'refunded', 'cancelled'].map((value) => ({ value, label: paymentLabel(value) }))}
            icon={CircleDollarSign}
          />
          <Filter label={t('paymentMethod')} value={method} onChange={setMethod} options={methods} icon={CreditCard} />
          {hasFilters && (
            <Button variant='ghost' size='sm' onClick={reset}>
              <X aria-hidden='true' />
              {t('clearFilters')}
            </Button>
          )}
        </div>
        <TabsContent value={view} className='m-0'>
          <div className='overflow-hidden rounded-lg border'>
            <Table>
              <TableHeader className='bg-input/50'>
                {table.getHeaderGroups().map((group) => (
                  <TableRow key={group.id}>
                    {group.headers.map((header) => {
                      const Icon = icons[header.column.id]
                      const direction = header.column.getIsSorted()
                      return (
                        <TableHead
                          key={header.id}
                          aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
                          className='h-10 px-3 text-sm text-muted-foreground first:pl-6 last:pr-4'>
                          {header.column.getCanSort() ? (
                            <button
                              type='button'
                              onClick={header.column.getToggleSortingHandler()}
                              className='flex cursor-pointer items-center gap-1.5 py-2 focus-visible:outline-2 focus-visible:outline-ring'
                              aria-label={t('sortBy', { column: String(header.column.columnDef.header) })}>
                              {Icon && <Icon aria-hidden='true' className='size-3.5' />}
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {direction === 'asc' ? (
                                <ArrowUp aria-hidden='true' className='size-3' />
                              ) : direction === 'desc' ? (
                                <ArrowDown aria-hidden='true' className='size-3' />
                              ) : (
                                <ArrowUpDown aria-hidden='true' className='size-3 opacity-40' />
                              )}
                            </button>
                          ) : (
                            flexRender(header.column.columnDef.header, header.getContext())
                          )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <OrderActionsProvider key={row.id} order={row.original} orderStatus={row.original.orderStatus}>
                      <TableRow>
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className='px-3 py-2.5 text-sm text-muted-foreground first:pl-6 last:pr-4'>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    </OrderActionsProvider>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={table.getVisibleLeafColumns().length} className='h-48 text-center'>
                      <Package aria-hidden='true' className='mx-auto mb-3 size-7 text-muted-foreground' />
                      <p className='font-medium'>{orders.length ? (hasMore ? t('noMatchesLoaded', { count: orders.length }) : t('noMatches')) : t('empty')}</p>
                      <p className='mt-1 text-sm text-muted-foreground'>{orders.length ? (hasMore ? t('searchLoaded') : t('adjustFilters')) : t('emptyDescription')}</p>
                      {hasFilters && (
                        <Button variant='outline' size='sm' className='mt-4' onClick={reset}>
                          {t('clearFilters')}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          {orders.length > 0 && hasFilters && (
            <div aria-live='polite' className='flex flex-wrap items-center justify-between gap-2 px-1 pt-4 text-xs text-muted-foreground'>
              <span>{hasMore ? t('showing', { count: filtered.length, total: orders.length }) : t('showingAll', { count: filtered.length })}</span>
              {hasMore && filtered.length > 0 && <span>{t('searchLoaded')}</span>}
            </div>
          )}
          <div ref={sentinel} className='flex min-h-16 items-center justify-center gap-2 py-4 text-sm text-muted-foreground' aria-live='polite' aria-busy={loading}>
            {loading ? (
              <>
                <LoaderCircle aria-hidden='true' className='size-4 animate-spin' />
                {t('loadingMore')}
              </>
            ) : loadError ? (
              <div role='alert' className='flex flex-wrap items-center justify-center gap-3'>
                <span>{t('loadMoreError')}</span>
                <Button variant='outline' size='sm' onClick={() => void loadMore()}>
                  {t('retry')}
                </Button>
              </div>
            ) : hasMore ? (
              <Button variant='ghost' size='sm' onClick={() => void loadMore()}>
                {hasFilters ? t('loadNextBatch') : t('loadMore')}
              </Button>
            ) : orders.length > 0 ? (
              t('allLoaded')
            ) : null}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  )
}
