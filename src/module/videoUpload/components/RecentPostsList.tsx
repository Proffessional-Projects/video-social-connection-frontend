import { ExternalLink, Info, Play } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { getRelativeTime } from '@/module/common/utils/dateTime'

import { UPLOAD_STATUS } from '../constants'
import type { UploadedPost } from '../types'
import {
  getPlatformEntries,
  getPlatformInfoMessage,
  getPlatformStatusStyle
} from '../utils'

interface RecentPostsListProps {
  posts: UploadedPost[]
  isLoading?: boolean
}

const {
  videoUpload: { recentPosts },
  common
} = strings

export const RecentPostsList = ({
  posts,
  isLoading = false
}: RecentPostsListProps) => {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 shadow-xl backdrop-blur-xl">
      <Typography
        variant="extraSmall"
        className="mb-3 font-semibold text-white 2xl:text-sm"
      >
        {recentPosts.title}
      </Typography>

      <AsyncListState
        isLoading={isLoading}
        items={posts}
        emptyHeading={recentPosts.emptyHeading}
        emptyDescription={recentPosts.emptyDescription}
      >
        {(items) => (
          <div className="space-y-4">
            {items.map((post) => {
              const platformEntries = getPlatformEntries(post.platforms)

              return (
                <div
                  key={post._id}
                  className="group rounded-xl border border-zinc-800 bg-gradient-to-br from-zinc-900/80 to-zinc-800/60 p-3 transition hover:border-zinc-700 hover:shadow-lg"
                >
                  {/* Header */}
                  <div className="flex gap-3">
                    {/* Thumbnail */}
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-700">
                      <Play className="size-5 text-gray-300" />
                      <div className="absolute inset-0 bg-black/10 opacity-0 transition group-hover:opacity-100" />
                    </div>

                    {/* Meta */}
                    <div className="min-w-0 flex-1">
                      <Typography
                        variant="extraSmall"
                        className="truncate font-semibold text-white 2xl:text-sm"
                      >
                        {post.caption || 'Untitled Post'}
                      </Typography>
                      <Typography
                        variant="verySmall"
                        className="mt-0.5 text-gray-400 2xl:text-xs"
                      >
                        {recentPosts.posted} {getRelativeTime(post.createdAt)}
                      </Typography>
                    </div>
                  </div>

                  {/* Platforms */}
                  <div className="mt-3 space-y-1.5 border-t border-zinc-800 pt-3">
                    {platformEntries.map(({ key, name, data }) => {
                      const statusLabel =
                        data.status === UPLOAD_STATUS.SUCCESS
                          ? recentPosts.success
                          : recentPosts.failed

                      const hasUrl =
                        typeof data.url === 'string' && data.url.length > 0

                      const infoMessage = getPlatformInfoMessage(key, data)

                      return (
                        <div
                          key={key}
                          className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg bg-zinc-900/80 px-2 py-1.5"
                        >
                          {/* Platform name */}
                          <div className="flex items-center gap-1.5">
                            <Typography
                              variant="verySmall"
                              className="font-medium text-gray-300 2xl:text-xs"
                            >
                              {name}
                            </Typography>

                            {infoMessage && (
                              <span
                                title={infoMessage}
                                aria-label={`${name} info`}
                                className="inline-flex items-center"
                              >
                                <Info className="size-3.5 text-gray-500" />
                              </span>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            {hasUrl && (
                              <a
                                href={data.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-[10px] text-blue-400 transition hover:text-blue-300 2xl:text-xs"
                              >
                                <ExternalLink className="size-3" />
                                {common.view}
                              </a>
                            )}

                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.5 text-[10px] font-medium 2xl:text-xs',
                                getPlatformStatusStyle(data.status)
                              )}
                            >
                              {statusLabel}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </AsyncListState>
    </div>
  )
}
