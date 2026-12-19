'use client'

import { type KeyboardEvent, memo, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ArticleResource } from '@em-enterprise/hellocash-api/schemas'
import { type Cell, type ColumnDef, flexRender, getCoreRowModel, getSortedRowModel, type RowSelectionState, type SortingState, useReactTable, type VisibilityState } from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ArrowDown, ArrowUp, ArrowUpDown, History, Package, Search, SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'
import { SimpleButton as Button } from '@/src/components/shadcn/button'
import { Checkbox } from '@/src/components/shadcn/checkbox'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@/src/components/shadcn/dropdown-menu'
import { Input } from '@/src/components/shadcn/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { useCurrentLocale, useScopedI18n } from '@/src/i18n/client-localization'

// Selection is an explicit prop: TanStack row objects stay stable when selection changes.
const ArticleTableRow = memo(function ArticleTableRow({
  id,
  index,
  cells,
  selected,
  onToggleSelection,
  measureElement,
}: {
  id: string
  index: number
  cells: Cell<ArticleResource, unknown>[]
  selected: boolean
  onToggleSelection: (id: string) => void
  measureElement: (node: HTMLTableRowElement | null) => void
}) {
  return (
    <TableRow
      ref={measureElement}
      data-article-id={id}
      data-index={index}
      aria-rowindex={index + 2}
      aria-selected={selected}
      data-state={selected ? 'selected' : undefined}
      className='h-11 cursor-pointer'
      onClick={(event) => {
        // Controls handle their own clicks, including checkbox keyboard activation.
        if (event.target instanceof Element && event.target.closest('button, a, input, select, textarea, [role="checkbox"]')) return
        onToggleSelection(id)
      }}>
      {cells.map((cell) => (
        <TableCell key={cell.id} className='h-11 overflow-hidden px-3 py-0 text-sm text-ellipsis text-muted-foreground first:pl-6 last:pr-4'>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
})

export function ArticlesTable({ articles }: { articles: ArticleResource[] }) {
  const t = useScopedI18n('Articles')
  const locale = useCurrentLocale()
  const [search, setSearch] = useState('')
  const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }])
  const [visibility, setVisibility] = useState<VisibilityState>({ ean_code: false })
  const [selection, setSelection] = useState<RowSelectionState>({})
  const toggleSelection = useCallback((id: string) => {
    setSelection((current) => ({ ...current, [id]: !current[id] }))
  }, [])
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(locale)
    return articles.filter((article) => [article.name, article.short_name, article.code, article.ean_code, String(article.id)].some((value) => value.toLocaleLowerCase(locale).includes(query)))
  }, [articles, search, locale])
  const articleIds = useMemo(() => new Set(articles.map((article) => String(article.id))), [articles])
  const selectedIds = useMemo(() => Object.keys(selection).filter((id) => selection[id] && articleIds.has(id)), [selection, articleIds])
  const filteredSelection = useMemo(() => {
    const count = filtered.reduce((total, article) => total + (selection[String(article.id)] ? 1 : 0), 0)
    return { all: count > 0 && count === filtered.length, some: count > 0 }
  }, [filtered, selection])
  const priceFormatter = useMemo(() => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), [locale])
  const columns = useMemo<ColumnDef<ArticleResource>[]>(
    () => [
      {
        id: 'select',
        size: 52,
        enableSorting: false,
        enableHiding: false,
        header: t('selectAll'),
        cell: ({ row }) => <Checkbox aria-label={t('selectArticle', { name: row.original.name })} checked={row.getIsSelected()} onCheckedChange={(checked) => row.toggleSelected(checked === true)} />,
      },
      { accessorKey: 'id', header: t('id'), size: 88 },
      {
        accessorKey: 'name',
        size: 280,
        header: t('articleName'),
        enableHiding: false,
        cell: ({ row }) => (
          <span className='block truncate font-medium text-foreground' title={row.original.name}>
            {row.original.name}
          </span>
        ),
      },
      { accessorKey: 'code', size: 160, header: t('code'), cell: ({ getValue }) => getValue<string>() || '—' },
      { accessorKey: 'ean_code', size: 180, header: t('ean'), cell: ({ getValue }) => getValue<string>() || '—' },
      {
        accessorKey: 'gross_selling_price',
        size: 132,
        header: t('price'),
        cell: ({ getValue }) => <span className='tabular-nums'>{priceFormatter.format(getValue<number>())}</span>,
      },
      { accessorKey: 'unit', size: 96, header: t('unit'), cell: ({ getValue }) => getValue<string>() || '—' },
    ],
    [t, priceFormatter],
  )
  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting, columnVisibility: visibility, rowSelection: selection },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    onRowSelectionChange: setSelection,
    enableRowSelection: true,
    getRowId: (row) => String(row.id),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  const scrollContainer = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const { rows } = table.getRowModel()
  const visibleColumns = table.getVisibleLeafColumns()
  const getItemKey = useCallback((index: number) => rows[index].id, [rows])
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => scrollContainer.current,
    estimateSize: () => 44,
    getItemKey,
    overscan: 8,
    // The header occupies the first 40 pixels of the scroll container.
    scrollMargin: 40,
    scrollPaddingStart: 40,
    initialRect: { width: 0, height: 600 },
  })
  const virtualRows = virtualizer.getVirtualItems()
  const paddingTop = virtualRows.length ? virtualRows[0].start - 40 : 0
  const paddingBottom = virtualRows.length ? virtualizer.getTotalSize() - (virtualRows[virtualRows.length - 1].end - 40) : 0

  const focusPendingRow = useCallback(() => {
    if (!pendingFocus.current) return
    const checkbox = scrollContainer.current?.querySelector<HTMLButtonElement>(`tr[data-article-id="${pendingFocus.current}"] [role="checkbox"]`)
    if (checkbox) {
      checkbox.focus({ preventScroll: true })
      pendingFocus.current = null
    }
  }, [])
  useLayoutEffect(() => {
    focusPendingRow()
  })
  const navigateRows = (event: KeyboardEvent<HTMLTableSectionElement>) => {
    if (!(event.target instanceof HTMLElement) || event.target.getAttribute('role') !== 'checkbox') return
    const index = Number(event.target.closest('tr')?.dataset.index)
    let next: number
    if (event.key === 'ArrowDown' || (event.key === 'Tab' && !event.shiftKey)) next = index + 1
    else if (event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey)) next = index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = rows.length - 1
    else return
    if (next < 0 || next >= rows.length) return
    event.preventDefault()
    pendingFocus.current = rows[next].id
    virtualizer.scrollToIndex(next, { align: 'auto' })
    focusPendingRow()
  }
  const changeSearch = (value: string) => {
    scrollContainer.current?.scrollTo({ top: 0 })
    setSearch(value)
  }

  return (
    <section aria-label={t('title')} className='min-w-0 space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          {selectedIds.length ? (
            <Button asChild variant='secondary'>
              <Link href={`/${locale}/article-buy-history/${selectedIds.join(',')}`}>
                <History aria-hidden='true' />
                {t('showHistory')}
              </Link>
            </Button>
          ) : (
            <Button variant='secondary' disabled>
              <History aria-hidden='true' />
              {t('showHistory')}
            </Button>
          )}
          {selectedIds.length > 0 && (
            <>
              <span aria-live='polite' className='text-sm text-muted-foreground'>
                {t('selected', { count: selectedIds.length })}
              </span>
              <Button variant='ghost' size='sm' onClick={() => setSelection({})}>
                {t('clearSelection')}
              </Button>
            </>
          )}
        </div>
        <div className='flex items-center gap-2'>
          <div className='relative'>
            <Search aria-hidden='true' className='pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground' />
            <Input type='search' aria-label={t('search')} placeholder={t('search')} value={search} onChange={(event) => changeSearch(event.target.value)} className='h-9 w-48 pl-8 sm:w-56' />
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
      <div className='overflow-hidden rounded-lg border'>
        <Table
          tableContainerRef={scrollContainer}
          tableContainerClassName='max-h-[63vh] overflow-auto'
          className='table-fixed'
          style={{ minWidth: table.getTotalSize() }}
          aria-rowcount={rows.length + 1}>
          <colgroup>
            {visibleColumns.map((column) => (
              <col key={column.id} style={column.id === 'name' ? undefined : { width: column.getSize() }} />
            ))}
          </colgroup>
          <TableHeader className='sticky top-0 z-10 bg-background'>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted()
                  return (
                    <TableHead
                      key={header.id}
                      aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : undefined}
                      className='h-10 px-3 text-sm text-muted-foreground first:pl-6 last:pr-4'>
                      {header.column.id === 'select' ? (
                        <Checkbox
                          aria-label={t('selectAll')}
                          disabled={!filtered.length}
                          checked={filteredSelection.all ? true : filteredSelection.some ? 'indeterminate' : false}
                          onCheckedChange={(checked) => table.toggleAllRowsSelected(checked === true)}
                        />
                      ) : header.column.getCanSort() ? (
                        <button
                          type='button'
                          onClick={(event) => {
                            scrollContainer.current?.scrollTo({ top: 0 })
                            header.column.getToggleSortingHandler()?.(event)
                          }}
                          aria-label={t('sortBy', { column: String(header.column.columnDef.header) })}
                          className='flex cursor-pointer items-center gap-1.5 py-2 focus-visible:outline-2 focus-visible:outline-ring dark:focus-visible:outline-ring'>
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
          <TableBody onKeyDown={navigateRows}>
            {rows.length ? (
              <>
                {paddingTop > 0 && (
                  <TableRow aria-hidden='true' className='border-0'>
                    <TableCell colSpan={visibleColumns.length} className='border-0 p-0' style={{ height: paddingTop }} />
                  </TableRow>
                )}
                {virtualRows.map((virtualRow) => {
                  const row = rows[virtualRow.index]
                  return (
                    <ArticleTableRow
                      key={row.id}
                      id={row.id}
                      index={virtualRow.index}
                      cells={row.getVisibleCells()}
                      selected={row.getIsSelected()}
                      onToggleSelection={toggleSelection}
                      measureElement={virtualizer.measureElement}
                    />
                  )
                })}
                {paddingBottom > 0 && (
                  <TableRow aria-hidden='true' className='border-0'>
                    <TableCell colSpan={visibleColumns.length} className='border-0 p-0' style={{ height: paddingBottom }} />
                  </TableRow>
                )}
              </>
            ) : (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length} className='h-48 text-center'>
                  <Package aria-hidden='true' className='mx-auto mb-3 size-7 text-muted-foreground' />
                  <p className='font-medium'>{articles.length ? t('noMatches') : t('empty')}</p>
                  {search && (
                    <Button variant='outline' size='sm' className='mt-4' onClick={() => changeSearch('')}>
                      {t('clearSearch')}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <p className='text-xs text-muted-foreground'>{t('showing', { count: filtered.length, total: articles.length })}</p>
    </section>
  )
}
