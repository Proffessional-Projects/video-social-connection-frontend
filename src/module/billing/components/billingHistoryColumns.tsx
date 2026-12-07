import { Ellipsis, ExternalLink, FileText, type LucideIcon } from 'lucide-react'

import Typography from '@/components/core/Typography'
import Dropdown from '@/components/fields/Dropdown'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import type { InvoiceStatus } from '@/module/billing/invoices/constants'
import { getInvoiceStatusBadgeColor } from '@/module/billing/invoices/utils'
import type { BillingHistoryItem } from '@/module/billing/types'
import { ALIGNMENT } from '@/module/common/constants/common'
import type { DropdownMenuItemShape } from '@/module/common/types'
import type { ColumnDef } from '@tanstack/react-table'

const { billing } = strings

const ACTION_TRIGGER_LABEL_KEY = 'action' as const

type BillingActionUrlKey = 'invoiceUrl' | 'pdfUrl'

const BILLING_ACTION_MENU_ITEMS: ReadonlyArray<{
  key: string
  labelKey: 'viewInvoice' | 'viewPdf'
  urlKey: BillingActionUrlKey
  Icon: LucideIcon
}> = [
  {
    key: 'view-invoice',
    labelKey: 'viewInvoice',
    urlKey: 'invoiceUrl',
    Icon: ExternalLink
  },
  {
    key: 'view-pdf',
    labelKey: 'viewPdf',
    urlKey: 'pdfUrl',
    Icon: FileText
  }
]

export const createBillingHistoryColumns =
  (): ColumnDef<BillingHistoryItem>[] => {
    return [
      {
        accessorKey: 'date',
        header: billing.history.columns.date,
        cell: ({ row }) => (
          <Typography
            variant="extraSmall"
            className="text-nowrap text-gray-400"
          >
            {row.original.date}
          </Typography>
        )
      },
      {
        accessorKey: 'description',
        header: billing.history.columns.description,
        cell: ({ row }) => (
          <Typography
            variant="extraSmall"
            className="max-w-[220px] truncate text-white"
          >
            {row.original.description}
          </Typography>
        )
      },
      {
        accessorKey: 'amount',
        header: billing.history.columns.amount,
        cell: ({ row }) => (
          <Typography variant="extraSmall" className="text-nowrap text-white">
            {row.original.amount.toFixed(2)} {row.original.currency}
          </Typography>
        )
      },
      {
        accessorKey: 'startDate',
        header: billing.history.columns.startDate,
        cell: ({ row }) => (
          <Typography
            variant="extraSmall"
            className="text-nowrap text-gray-400"
          >
            {row.original.startDate}
          </Typography>
        )
      },
      {
        accessorKey: 'endDate',
        header: billing.history.columns.endDate,
        cell: ({ row }) => (
          <Typography
            variant="extraSmall"
            className="text-nowrap text-gray-400"
          >
            {row.original.endDate}
          </Typography>
        )
      },
      {
        accessorKey: 'status',
        header: billing.history.columns.status,
        cell: ({ row }) => (
          <span
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium',
              getInvoiceStatusBadgeColor(
                (row.original.statusRaw ?? row.original.status) as InvoiceStatus
              )
            )}
          >
            {row.original.status}
          </span>
        )
      },
      {
        accessorKey: 'number',
        header: billing.history.columns.invoice,
        cell: ({ row }) => (
          <Typography
            variant="extraSmall"
            className="text-nowrap text-gray-400"
          >
            {row.original.number ?? row.original.invoice}
          </Typography>
        )
      },
      {
        id: 'links',
        header: billing.history.columns[ACTION_TRIGGER_LABEL_KEY],
        cell: ({ row }) => {
          const item = row.original
          const options: DropdownMenuItemShape[] =
            BILLING_ACTION_MENU_ITEMS.filter(
              (menuItem) => item[menuItem.urlKey]
            ).map((menuItem) => {
              const url = item[menuItem.urlKey] as string
              return {
                key: menuItem.key,
                label: billing.history[menuItem.labelKey],
                icon: (
                  <menuItem.Icon className="size-3.5 shrink-0 text-gray-300" />
                ),
                onClick: () => window.open(url, '_blank', 'noopener,noreferrer')
              }
            })
          const hasOptions = options.length > 0
          return (
            <div className="w-fit">
              <Dropdown
                variant="menu"
                options={options}
                disabled={!hasOptions}
                align={ALIGNMENT.CENTER}
                menuClassName="min-w-[120px]"
                trigger={
                  <Ellipsis className="size-4 shrink-0 rotate-90 cursor-pointer text-current" />
                }
              />
            </div>
          )
        }
      }
    ]
  }
