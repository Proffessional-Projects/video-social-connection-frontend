import { useNavigate } from 'react-router-dom'
import { Calendar, Eye, TrendingUp } from 'lucide-react'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import strings from '@/locales/en.json'
import type { Creator } from '@/module/advancedSearch/types'
import { formatNumber } from '@/module/viral/utils'
import { ROUTES } from '@/routes'
import { type ColumnDef } from '@tanstack/react-table'

interface UseAdvancedSearchTableColumnsProps {
  onAnalyze: (creatorId: string) => void
}

export const useAdvancedSearchTableColumns = ({
  onAnalyze
}: UseAdvancedSearchTableColumnsProps): ColumnDef<Creator>[] => {
  const navigate = useNavigate()

  const handleAnalyzeClick = (creator: Creator) => {
    onAnalyze(creator.channelId)
    navigate(
      `${ROUTES.SHORTS_ANALYTICS}?channelUrl=${encodeURIComponent(creator.channelUrl)}`
    )
  }

  return [
    {
      accessorKey: 'channelName',
      header: strings.advancedSearch.table.columns.channel,
      cell: ({ row }) => (
        <ProfileAvatar
          src={row.original.thumbnail}
          name={row.original.channelName}
          size="sm"
          textClassName="text-white"
        />
      )
    },
    {
      accessorKey: 'niche',
      header: strings.advancedSearch.table.columns.niche,
      cell: ({ row }) => (
        <span className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/20 px-3 py-1 text-xs text-blue-400">
          {row.original.niche}
        </span>
      )
    },
    {
      accessorKey: 'avgViews',
      header: strings.advancedSearch.table.columns.avgViews,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Eye className="size-4 text-gray-400" />
          <Typography variant="verySmall" className="text-gray-400">
            {formatNumber(row.original.avgViews)}
          </Typography>
        </div>
      )
    },
    {
      accessorKey: 'subscribers',
      header: strings.advancedSearch.table.columns.subscribers,
      cell: ({ row }) => (
        <Typography variant="verySmall" className="text-gray-400">
          {formatNumber(row.original.subscribers)}
        </Typography>
      )
    },
    {
      accessorKey: 'growth',
      header: strings.advancedSearch.table.columns.growth,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <TrendingUp className="size-4 text-green-400" />
          <Typography variant="verySmall" className="text-green-400">
            {row.original.growth ?? 'N/A'}
          </Typography>
        </div>
      )
    },
    {
      accessorKey: 'lastUpload',
      header: strings.advancedSearch.table.columns.lastUpload,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Calendar className="size-4 text-gray-400" />
          <Typography variant="verySmall" className="text-gray-400">
            {row.original.lastUpload}
          </Typography>
        </div>
      )
    },
    {
      id: 'action',
      header: strings.advancedSearch.table.columns.action,
      cell: ({ row }) => (
        <Button
          size="sm"
          type="button"
          variant="gradient"
          onClick={() => handleAnalyzeClick(row.original)}
        >
          {strings.advancedSearch.table.analyze}
        </Button>
      )
    }
  ]
}
