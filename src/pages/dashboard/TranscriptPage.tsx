import { useEffect, useState } from 'react'
import { Download, FileText, Youtube } from 'lucide-react'

import SearchBar from '@/components/core/SearchBar'
import Typography from '@/components/core/Typography'
import { InputField } from '@/components/fields/InputField'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import { POSITION } from '@/module/common/constants/common'
import { useLoader } from '@/module/loader/LoaderContext'
import {
  useChannelTranscriptsAsync,
  useVideoTranscript
} from '@/module/transcript/hooks'
import type {
  ChannelTranscriptsData,
  TranscriptItem,
  VideoTranscriptData
} from '@/module/transcript/types'

const TRANSCRIPT_TAB = {
  VIDEO: 'video',
  CHANNEL: 'channel'
} as const

const TranscriptPage = () => {
  const { showLoader, hideLoader } = useLoader()
  const [activeTab, setActiveTab] = useState<string>(TRANSCRIPT_TAB.VIDEO)
  const [videoUrl, setVideoUrl] = useState('')
  const [channelUrl, setChannelUrl] = useState('')
  const [videoCount, setVideoCount] = useState('20')

  const videoMutation = useVideoTranscript()
  const channelMutation = useChannelTranscriptsAsync()

  const isLoading = videoMutation.isPending || channelMutation.isPending

  const handleVideoSubmit = () => {
    if (!videoUrl?.trim()) return
    videoMutation.mutate({ videoUrl: videoUrl.trim() })
  }

  const handleChannelSubmit = () => {
    if (!channelUrl?.trim()) return
    const n = Math.min(100, Math.max(1, parseInt(videoCount, 10) || 20))
    channelMutation.mutate({ channelUrl: channelUrl.trim(), n })
  }

  const handleVideoCountChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const v = e.target.value
    if (v === '' || /^\d*$/.test(v)) setVideoCount(v)
  }

  const videoCountNum = parseInt(videoCount, 10)
  const isVideoCountValid =
    !Number.isNaN(videoCountNum) && videoCountNum >= 1 && videoCountNum <= 100

  const downloadChannelTranscriptsCsv = (data: ChannelTranscriptsData) => {
    const header = 'videoId,videoUrl,title,transcript'
    const rows = data.transcripts.map((t) =>
      [
        t.videoId,
        t.videoUrl,
        t.title,
        `"${(t.transcript || '').replace(/"/g, '""')}"`
      ].join(',')
    )
    const csv = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    triggerDownload(blob, data, 'csv')
  }

  const downloadChannelTranscriptsJson = (data: ChannelTranscriptsData) => {
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], {
      type: 'application/json;charset=utf-8;'
    })
    triggerDownload(blob, data, 'json')
  }

  const triggerDownload = (
    blob: Blob,
    data: ChannelTranscriptsData,
    ext: 'csv' | 'json'
  ) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `transcripts-${data.channel.channelName.replace(/\W/g, '-')}.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const videoData = videoMutation.data
  const channelData = channelMutation.data

  useEffect(() => {
    if (videoMutation.isPending) {
      showLoader({
        message: 'Fetching transcript...',
        variant: 'dotStream'
      })
      return
    }

    if (channelMutation.isPending) {
      const progressMessage =
        channelMutation.progressMessage ?? 'Processing channel transcripts...'
      const progressValue = channelMutation.progress ?? 0
      showLoader({
        message: `${progressMessage} (${progressValue}%)`,
        variant: 'dotStream'
      })
      return
    }

    hideLoader()
  }, [
    channelMutation.isPending,
    channelMutation.progress,
    channelMutation.progressMessage,
    hideLoader,
    showLoader,
    videoMutation.isPending
  ])

  return (
    <section className="mx-auto w-full space-y-4 2xl:space-y-6">
      <SectionHeader
        title={strings.transcript.header.title}
        subtitle={strings.transcript.header.subtitle}
        icon={<Youtube className="size-8 text-blue-400" />}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-9 rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-1">
          <TabsTrigger
            value={TRANSCRIPT_TAB.VIDEO}
            className="rounded-lg border border-transparent bg-transparent px-4 text-sm text-gray-400 transition-all data-[state=active]:border-blue-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/80 data-[state=active]:to-blue-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20"
          >
            {strings.transcript.tabs.videoTranscript}
          </TabsTrigger>
          <TabsTrigger
            value={TRANSCRIPT_TAB.CHANNEL}
            className="rounded-lg border border-transparent bg-transparent px-4 text-sm text-gray-400 transition-all data-[state=active]:border-blue-500/30 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500/80 data-[state=active]:to-blue-600/80 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/20"
          >
            {strings.transcript.tabs.channelTranscript}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={TRANSCRIPT_TAB.VIDEO} className="mt-4 space-y-4">
          <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
            <Typography variant="extraSmall" className="mb-3 text-gray-300">
              {strings.transcript.video.label}
            </Typography>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <SearchBar
                value={videoUrl}
                setSearchQuery={setVideoUrl}
                disabled={isLoading}
                placeholder={strings.transcript.video.placeholder}
                className="flex-1 [&>div]:h-9 2xl:[&>div]:h-12"
              />
              <Button
                type="button"
                variant="gradient"
                icon={<FileText className="size-4" />}
                iconPosition={POSITION.LEFT}
                isLoading={videoMutation.isPending}
                onClick={handleVideoSubmit}
                disabled={isLoading || !videoUrl?.trim()}
              >
                {strings.transcript.video.button}
              </Button>
            </div>
          </div>
          {videoData && <VideoTranscriptResult data={videoData} />}
        </TabsContent>

        <TabsContent value={TRANSCRIPT_TAB.CHANNEL} className="mt-4 space-y-4">
          <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Typography variant="extraSmall" className="text-gray-300">
                  {strings.transcript.channel.label}
                </Typography>
                <SearchBar
                  value={channelUrl}
                  setSearchQuery={setChannelUrl}
                  disabled={isLoading}
                  placeholder={strings.transcript.channel.placeholder}
                  className="[&>div]:h-9 2xl:[&>div]:h-12"
                />
              </div>
              <div className="flex flex-col gap-2">
                <InputField
                  name="videoCount"
                  type="text"
                  inputMode="numeric"
                  label={strings.transcript.channel.videoCountLabel}
                  value={videoCount}
                  onChange={handleVideoCountChange}
                  placeholder={strings.transcript.channel.videoCountPlaceholder}
                  disabled={isLoading}
                />
              </div>
              <div className="col-span-1 self-end">
                <Button
                  type="button"
                  variant="gradient"
                  icon={<FileText className="size-4" />}
                  iconPosition={POSITION.LEFT}
                  isLoading={channelMutation.isPending}
                  onClick={handleChannelSubmit}
                  disabled={
                    isLoading || !channelUrl?.trim() || !isVideoCountValid
                  }
                >
                  {strings.transcript.channel.button}
                </Button>
              </div>
            </div>
          </div>
          {channelData && (
            <ChannelTranscriptsResult
              data={channelData}
              onDownloadCsv={downloadChannelTranscriptsCsv}
              onDownloadJson={downloadChannelTranscriptsJson}
            />
          )}
        </TabsContent>
      </Tabs>
    </section>
  )
}

function VideoTranscriptResult({ data }: { data: VideoTranscriptData }) {
  return (
    <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
      <Typography variant="title" className="mb-3 font-semibold text-white">
        {strings.transcript.result.title}
      </Typography>
      <pre className="whitespace-pre-wrap rounded-lg bg-black/30 p-4 text-sm text-gray-300">
        {data.transcript || strings.transcript.result.noTranscript}
      </pre>
    </div>
  )
}

function ChannelTranscriptsResult({
  data,
  onDownloadCsv,
  onDownloadJson
}: {
  data: ChannelTranscriptsData
  onDownloadCsv: (data: ChannelTranscriptsData) => void
  onDownloadJson: (data: ChannelTranscriptsData) => void
}) {
  const { channel, transcripts, transcriptsFound } = data
  const downloadBtnClass =
    'border-zinc-700 text-gray-300 hover:border-blue-400/50 hover:bg-zinc-700/50'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
        <Typography variant="extraSmall" className="text-gray-400">
          {channel.channelName} •{' '}
          {strings.transcript.result.foundCount.replace(
            '{{found}}',
            String(transcriptsFound)
          )}
        </Typography>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Download className="size-4" />}
            iconPosition={POSITION.LEFT}
            onClick={() => onDownloadCsv(data)}
            className={downloadBtnClass}
          >
            {strings.transcript.result.downloadCsv}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Download className="size-4" />}
            iconPosition={POSITION.LEFT}
            onClick={() => onDownloadJson(data)}
            className={downloadBtnClass}
          >
            {strings.transcript.result.downloadJson}
          </Button>
        </div>
      </div>
      {transcripts.map((item) => (
        <TranscriptCard key={item.videoId} item={item} />
      ))}
    </div>
  )
}

function TranscriptCard({ item }: { item: TranscriptItem }) {
  const formatNumberCompact = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value)
  }

  const formatPublishedAt = (value: string): string | null => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return null
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const viewsText =
    typeof item.views === 'number' ? formatNumberCompact(item.views) : null
  const likesText =
    typeof item.likes === 'number' ? formatNumberCompact(item.likes) : null
  const publishedAtText =
    typeof item.publishedAt === 'string'
      ? formatPublishedAt(item.publishedAt)
      : null

  return (
    <div className="rounded-lg border border-zinc-800/50 bg-zinc-900/50 p-4 backdrop-blur-xl">
      <div className="mb-2 flex items-start justify-between gap-3">
        <Typography variant="subtitle" className="font-medium text-white">
          {item.title}
        </Typography>

        <Button
          type="button"
          variant="outline"
          size="sm"
          icon={<Youtube className="size-4" />}
          iconPosition={POSITION.LEFT}
          onClick={() => {
            if (!item.videoUrl) return
            window.open(item.videoUrl, '_blank', 'noopener,noreferrer')
          }}
          className="border-zinc-700 bg-zinc-800/50 text-gray-300 hover:border-blue-400/50 hover:bg-zinc-700/50"
        >
          {strings.transcript.card.watchNow}
        </Button>
      </div>
      <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/30 p-4 text-sm text-gray-300">
        {item.transcript || strings.transcript.result.noTranscript}
      </pre>

      {(viewsText || likesText || publishedAtText) && (
        <div className="mt-3 grid grid-cols-1 gap-1 text-[11px] text-gray-400 sm:grid-cols-3 2xl:text-xs">
          {viewsText && (
            <div>
              <span className="text-gray-300">
                {strings.transcript.card.views}
              </span>{' '}
              {viewsText}
            </div>
          )}
          {likesText && (
            <div>
              <span className="text-gray-300">
                {strings.transcript.card.likes}
              </span>{' '}
              {likesText}
            </div>
          )}
          {publishedAtText && (
            <div>
              <span className="text-gray-300">
                {strings.transcript.card.publishedAt}
              </span>{' '}
              {publishedAtText}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default TranscriptPage
