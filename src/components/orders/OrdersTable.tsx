'use client'

import { useMemo, useState } from 'react'
import { type ColumnDef, flexRender, getCoreRowModel, getSortedRowModel, type RowSelectionState, type SortingState, useReactTable, type VisibilityState } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays, CircleDollarSign, CreditCard, Hash, Layers, Package, Search, SlidersHorizontal, Truck, UserRound, X } from 'lucide-react'
import { Badge } from '@/src/components/shadcn/badge'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Checkbox } from '@/src/components/shadcn/checkbox'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/src/components/shadcn/dropdown-menu'
import { Input } from '@/src/components/shadcn/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/src/components/shadcn/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/shadcn/tabs'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'
import { cn } from '@/src/lib/Shared/utils'
import type { OrderRow } from './order-row'

const views = ['all', 'unfulfilled', 'unpaid', 'open', 'closed', 'localDelivery'] as const
type View = (typeof views)[number]
const fulfilled = (order: OrderRow) => ['shipped', 'delivered', 'no-shipping-needed'].includes(order.fulfillment)

const statusTones = {
  success: 'border-success/30 bg-success/10 text-success-700 dark:text-success-300',
  waiting: 'border-warning/30 bg-warning/10 text-warning-700 dark:text-warning-200',
  ready: 'border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-300',
  transit: 'border-cyan-300 bg-cyan-50 text-cyan-800 dark:border-cyan-400/30 dark:bg-blue-500/10 dark:text-blue-400',
  partial: 'border-orange-300 bg-orange-50 text-orange-800 dark:border-orange-400/30 dark:bg-orange-400/10 dark:text-orange-300',
  refunded: 'border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-400/30 dark:bg-violet-400/10 dark:text-violet-300',
  failed: 'border-destructive/30 bg-destructive/10 text-destructive',
  neutral: 'border-ring-subtle bg-muted text-muted-foreground',
}
const statusStyles: Record<string, string> = {
  'paid': statusTones.success,
  'delivered': statusTones.success,
  'pending': statusTones.waiting,
  'not-shipped': statusTones.waiting,
  'ready-for-shipping': statusTones.ready,
  'shipped': statusTones.transit,
  'partially-shipped': statusTones.partial,
  'refunded': statusTones.refunded,
  'failed': statusTones.failed,
  'cancelled': statusTones.neutral,
  'trash': statusTones.neutral,
  'no-shipping-needed': statusTones.neutral,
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
      <SelectTrigger size='sm' className='max-w-64 rounded-full bg-transparent text-muted-foreground' aria-label={label}>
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

export default function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const t = useScopedI18n('Orders')
  const locale = useCurrentLocale()
  const [view, setView] = useState<View>('all')
  const [search, setSearch] = useState('')
  const [customer, setCustomer] = useState('all')
  const [payment, setPayment] = useState('all')
  const [method, setMethod] = useState('all')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'date', desc: true }])
  const [visibility, setVisibility] = useState<VisibilityState>({})
  const [selection, setSelection] = useState<RowSelectionState>({})

  const paymentLabel = (value: string) => {
    switch (value) {
      case 'paid':
        return t('paid')
      case 'failed':
        return t('failed')
      case 'refunded':
        return t('refunded')
      case 'cancelled':
        return t('cancelled')
      default:
        return t('pending')
    }
  }
  const fulfillmentLabel = (value: string) => {
    switch (value) {
      case 'shipped':
        return t('fulfilled')
      case 'delivered':
        return t('delivered')
      case 'no-shipping-needed':
        return t('noShipping')
      case 'not-shipped':
        return t('unfulfilled')
      case 'partially-shipped':
        return t('partial')
      case 'ready-for-shipping':
        return t('ready')
      case 'cancelled':
        return t('cancelled')
      case 'refunded':
        return t('refunded')
      case 'failed':
        return t('failed')
      case 'trash':
        return t('trash')
      default:
        return value
    }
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

  const columns: ColumnDef<OrderRow>[] = [
    {
      id: 'select',
      enableHiding: false,
      enableSorting: false,
      header: ({ table }) => (
        <Checkbox
          aria-label={t('selectAll')}
          checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && 'indeterminate')}
          onCheckedChange={(checked) => table.toggleAllRowsSelected(!!checked)}
        />
      ),
      cell: ({ row }) => <Checkbox aria-label={t('selectOrder', { number: row.original.number })} checked={row.getIsSelected()} onCheckedChange={(checked) => row.toggleSelected(!!checked)} />,
    },
    { accessorKey: 'number', header: t('orderId'), cell: ({ row }) => <span className='font-medium text-foreground'>{row.original.number}</span> },
    { accessorKey: 'customer', header: t('customer'), cell: ({ row }) => <span className='text-foreground'>{row.original.customer || t('guest')}</span> },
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
      cell: ({ row }) => (
        <Badge variant='outline' className={cn('rounded-sm px-1.5 py-0 text-xs', statusStyles[row.original.payment] || statusTones.neutral)}>
          {paymentLabel(row.original.payment)}
        </Badge>
      ),
    },
    {
      accessorKey: 'paymentMethodTitle',
      header: t('paymentMethod'),
      cell: ({ row }) =>
        row.original.paymentMethodTitle ? (
          <span className='inline-flex items-center gap-2'>
            <CreditCard aria-hidden='true' className='size-4 text-muted-foreground' />
            {row.original.paymentMethodTitle}
          </span>
        ) : (
          '—'
        ),
    },
    {
      accessorKey: 'fulfillment',
      header: t('fulfillment'),
      cell: ({ row }) => (
        <Badge variant='outline' className={cn('gap-1.5 rounded-sm px-1.5 py-0 text-xs', statusStyles[row.original.fulfillment] || statusTones.neutral)}>
          <span aria-hidden='true' className='size-1.5 rounded-full bg-current' />
          {fulfillmentLabel(row.original.fulfillment)}
        </Badge>
      ),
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
  ]
  const icons: Record<string, typeof Hash> = {
    number: Hash,
    customer: UserRound,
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
    state: { sorting, columnVisibility: visibility, rowSelection: selection },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setSelection,
    getRowId: (row) => String(row.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })
  const customers = [...new Map(orders.map((order) => [order.customerKey, { value: order.customerKey, label: order.customer || t('guest') }])).values()]
  const methods = [
    ...new Map(orders.filter((order) => order.paymentMethod).map((order) => [order.paymentMethod, { value: order.paymentMethod, label: order.paymentMethodTitle || order.paymentMethod }])).values(),
  ]
  const hasFilters = search !== '' || customer !== 'all' || payment !== 'all' || method !== 'all' || view !== 'all'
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
                <Button variant='outline' size='icon' aria-label={t('columns')}>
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
                        <TableHead key={header.id} aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined} className='h-10 px-3 text-sm text-muted-foreground'>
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
                    <TableRow key={row.id} data-state={row.getIsSelected() ? 'selected' : undefined}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className='px-3 py-2.5 text-sm text-muted-foreground'>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={table.getVisibleLeafColumns().length} className='h-48 text-center'>
                      <Package aria-hidden='true' className='mx-auto mb-3 size-7 text-muted-foreground' />
                      <p className='font-medium'>{orders.length ? t('noMatches') : t('empty')}</p>
                      <p className='mt-1 text-sm text-muted-foreground'>{orders.length ? t('adjustFilters') : t('emptyDescription')}</p>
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
          <div aria-live='polite' className='flex flex-wrap items-center justify-between gap-2 px-1 pt-4 text-xs text-muted-foreground'>
            <span>{t('showing', { count: filtered.length, total: orders.length })}</span>
            {table.getSelectedRowModel().rows.length > 0 && <span>{t('selected', { count: table.getSelectedRowModel().rows.length })}</span>}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  )
}
