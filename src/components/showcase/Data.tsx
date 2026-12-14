'use client'

import { useState } from 'react'
import { type ColumnDef } from '@tanstack/react-table'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { Badge } from '@/src/components/shadcn/badge'
import { Button } from '@/src/components/shadcn/button'
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '@/src/components/shadcn/chart'
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/src/components/shadcn/table'
import { TooltipProvider } from '@/src/components/shadcn/tooltip'
import { DataTable } from '@/src/components/Shared/Table/DataTable'
import { Example } from './Example'

const rows = Array.from({ length: 24 }, (_, i) => ({ id: i + 1, name: `Sample customer ${String(i + 1).padStart(2, '0')}`, status: i % 3 === 0 ? 'Pending' : 'Complete', total: (i + 1) * 12.5 }))
type SampleRow = (typeof rows)[number]
const columns: ColumnDef<SampleRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { id: 'primary', accessorKey: 'name', header: 'Customer' },
  { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant={row.original.status === 'Complete' ? 'green' : 'neutral'}>{row.original.status}</Badge> },
  { accessorKey: 'total', header: 'Total', cell: ({ row }) => `€${row.original.total.toFixed(2)}` },
]

export function TableDemo() {
  return (
    <>
      <Example title='Populated table and selected row'>
        <Table>
          <TableCaption>Sample invoices, using local data.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className='text-right'>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.slice(0, 3).map((row, i) => (
              <TableRow key={row.id} data-state={i === 1 ? 'selected' : undefined}>
                <TableCell>INV-{row.id}</TableCell>
                <TableCell>{row.status}</TableCell>
                <TableCell className='text-right'>€{row.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Total</TableCell>
              <TableCell className='text-right'>€75.00</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Example>
      <Example title='Empty table'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={2} className='h-24 text-center'>
                No results.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Example>
    </>
  )
}

export function DataTableDemo() {
  const [empty, setEmpty] = useState(false)
  return (
    <TooltipProvider>
      <Example title='Sort columns, change visibility and paginate sample rows'>
        <div className='w-full space-y-5'>
          <Button type='button' variant='secondary' onClick={() => setEmpty((value) => !value)}>
            {empty ? 'Show sample rows' : 'Show empty state'}
          </Button>
          <DataTable data={empty ? [] : rows} columns={columns} columnHideOrder={['status', 'total']} />
        </div>
      </Example>
    </TooltipProvider>
  )
}

const chartData = [
  { month: 'Jan', completed: 42, pending: 12 },
  { month: 'Feb', completed: 58, pending: 18 },
  { month: 'Mar', completed: 37, pending: 9 },
  { month: 'Apr', completed: 68, pending: 21 },
]
export function ChartDemo() {
  return (
    <Example title='Sample chart, tooltip and legend'>
      <ChartContainer className='min-h-64 w-full max-w-3xl' config={{ completed: { label: 'Completed', color: 'var(--chart-1)' }, pending: { label: 'Pending', color: 'var(--chart-2)' } }}>
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey='month' tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey='completed' fill='var(--color-completed)' radius={4} />
          <Bar dataKey='pending' fill='var(--color-pending)' radius={4} />
        </BarChart>
      </ChartContainer>
    </Example>
  )
}
