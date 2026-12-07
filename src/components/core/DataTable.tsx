import { type Dispatch, type SetStateAction, useEffect, useState } from 'react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  type Table as TanStackTable,
  useReactTable
} from '@tanstack/react-table'

import AsyncListState from './AsyncListState'
import PaginationWrapper from './Pagination'
import Typography from './Typography'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  loading?: boolean
  page: number
  setPage: Dispatch<SetStateAction<number>>
  pageCount?: number
  headerContainerClassName?: string
  headerClassName?: string
  onRowClick?: (row: TData) => void
}

export function DataTable<TData, TValue>({
  columns,
  data,
  loading = false,
  page,
  setPage,
  pageCount,
  headerClassName,
  headerContainerClassName,
  onRowClick
}: DataTableProps<TData, TValue>) {
  const [, setTablesState] = useState<TanStackTable<TData> | null>(null)

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    pageCount
  })

  useEffect(() => {
    setTablesState(table)
  }, [table])

  // Skeleton rows for loading state
  const renderSkeletonRows = () => {
    return Array(5)
      .fill(0)
      .map((_, rowIndex) => {
        const isLastRow = rowIndex === 4
        return (
          <TableRow
            key={`skeleton-row-${rowIndex}`}
            className={cn('border-b border-zinc-800/50', {
              'border-b-0': isLastRow
            })}
          >
            {columns.map((_, cellIndex) => {
              const { alignCenter } = columns[cellIndex] as {
                alignCenter?: boolean
              }

              return (
                <TableCell
                  key={`skeleton-cell-${rowIndex}-${cellIndex}`}
                  className={cn('p-4', {
                    'text-center': alignCenter
                  })}
                >
                  <div className="h-4 w-full animate-pulse rounded bg-zinc-800" />
                </TableCell>
              )
            })}
          </TableRow>
        )
      })
  }

  // Determine what to render in the table body
  const tableContent = (
    <AsyncListState
      isLoading={loading}
      items={data}
      loader={renderSkeletonRows()}
      emptyFallback={
        <TableRow>
          <TableCell colSpan={columns.length} className="h-24 p-4 text-center">
            <Typography variant="extraSmall" className="text-gray-400">
              {strings.common.noResultsFound}
            </Typography>
          </TableCell>
        </TableRow>
      }
    >
      {() =>
        table.getRowModel().rows.map((row, rowIndex) => {
          const isLastRow = rowIndex === table.getRowModel().rows.length - 1
          return (
            <TableRow
              key={`${rowIndex}-${row.id}`}
              className={cn(
                'border-b border-zinc-800/50 transition-colors hover:bg-zinc-800/30',
                {
                  'border-b-0': isLastRow,
                  'cursor-pointer': onRowClick
                }
              )}
              onClick={(e) => {
                // Don't trigger row click if clicking on a button or link
                const target = e.target as HTMLElement
                if (
                  target.closest('button') ||
                  target.closest('a') ||
                  target.tagName === 'BUTTON' ||
                  target.tagName === 'A'
                ) {
                  return
                }
                onRowClick?.(row.original)
              }}
            >
              {row.getVisibleCells().map((cell, cellIndex) => {
                const { alignCenter } = cell.column.columnDef as {
                  alignCenter?: boolean
                }
                return (
                  <TableCell
                    key={`${rowIndex}-${cellIndex}-${cell.id}`}
                    className={cn('p-4', {
                      'text-center': alignCenter
                    })}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                )
              })}
            </TableRow>
          )
        })
      }
    </AsyncListState>
  )

  return (
    <div>
      <div className="overflow-x-auto">
        <Table className="w-full">
          <TableHeader
            className={cn('border-b border-zinc-800', headerContainerClassName)}
          >
            {table.getHeaderGroups().map((headerGroup, index) => (
              <TableRow
                key={`${index}-${headerGroup.id}`}
                className="border-0 hover:bg-transparent"
              >
                {headerGroup.headers.map((header) => {
                  const { alignCenter } = header.column.columnDef as {
                    alignCenter?: boolean
                  }
                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        'p-4 text-left',
                        {
                          'text-center': alignCenter
                        },
                        headerClassName
                      )}
                    >
                      {header.isPlaceholder ? null : (
                        <>
                          {typeof header.column.columnDef.header ===
                          'string' ? (
                            <Typography
                              variant="verySmall"
                              className="font-bold text-gray-300"
                            >
                              {header.column.columnDef.header}
                            </Typography>
                          ) : (
                            flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )
                          )}
                        </>
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>{tableContent}</TableBody>
        </Table>
      </div>
      {pageCount && pageCount > 1 ? (
        <div className="mt-6">
          <PaginationWrapper
            currentPage={page}
            totalPages={pageCount}
            onPageChange={setPage}
          />
        </div>
      ) : null}
    </div>
  )
}
