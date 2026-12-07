import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ChevronLeft, Library } from 'lucide-react'

import AsyncListState from '@/components/core/AsyncListState'
import PaginationWrapper from '@/components/core/Pagination'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import strings from '@/locales/en.json'
import {
  SCRIPT_SAVED_TABS,
  ScriptAnalyzerTab
} from '@/module/scriptAnalyzer/constants'
import { useSavedScriptsWithPagination } from '@/module/scriptAnalyzer/hooks'

import SavedScriptCard from './components/SavedScriptCard'

const { scriptSaved } = strings

const ScriptSaved = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ScriptAnalyzerTab | 'all'>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const { data, isLoading, error } = useSavedScriptsWithPagination(
    currentPage,
    itemsPerPage,
    activeTab === 'all' ? undefined : activeTab
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [activeTab])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value as ScriptAnalyzerTab)
  }

  const savedScripts = data?.data ?? []
  const pagination = data?.pagination

  return (
    <section className="relative z-10 mx-auto w-full max-w-6xl space-y-4">
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          icon={<ChevronLeft className="!size-5" />}
          className="w-fit hover:bg-transparent"
          onClick={() => navigate(-1)}
        />
        <SectionHeader
          title={scriptSaved.title}
          subtitle={scriptSaved.subtitle}
          icon={<Library className="size-6 text-orange-400" />}
        />
      </div>

      {/* Tabs: All | Analyzer | Rewriter */}
      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="h-9 w-fit rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-1">
          {SCRIPT_SAVED_TABS.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={tab.className}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Error State */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
          <AlertCircle className="size-4 flex-shrink-0 text-red-400" />
          <div>
            <Typography
              variant="extraSmall"
              className="font-semibold text-red-200"
            >
              {scriptSaved.error.title}
            </Typography>
            <Typography variant="verySmall" className="text-red-300/70">
              {error instanceof Error
                ? error.message
                : scriptSaved.error.fallbackMessage}
            </Typography>
          </div>
        </div>
      )}

      {/* Scripts Grid */}
      <AsyncListState
        isLoading={isLoading}
        items={savedScripts}
        emptyIcon={<Library className="size-5 text-zinc-600" />}
        emptyHeading={scriptSaved.empty.heading}
        emptyDescription={scriptSaved.empty.description}
        loader={
          <div className="flex flex-col gap-y-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={`skeleton-${idx}`}
                className="animate-pulse space-y-3 rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4"
              >
                <div className="h-4 w-3/4 rounded bg-zinc-800" />
                <div className="h-16 rounded bg-zinc-800" />
                <div className="h-3 w-1/2 rounded bg-zinc-800" />
              </div>
            ))}
          </div>
        }
      >
        {(scripts) => (
          <div className="space-y-4">
            {scripts.map((script) => (
              <SavedScriptCard
                key={script._id}
                script={
                  script as Parameters<typeof SavedScriptCard>[0]['script']
                }
              />
            ))}
          </div>
        )}
      </AsyncListState>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && !isLoading && (
        <div className="flex items-center justify-center">
          <PaginationWrapper
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            maxVisiblePages={5}
          />
        </div>
      )}

      {/* Results Info */}
      {pagination && !isLoading && (
        <div className="text-center">
          <Typography variant="verySmall" className="text-zinc-500">
            {scriptSaved.results.showing
              .replace('{{count}}', savedScripts.length.toString())
              .replace('{{total}}', pagination.totalItems.toString())}
            {pagination.totalPages > 1 &&
              ` ${scriptSaved.results.pageInfo
                .replace('{{current}}', pagination.currentPage.toString())
                .replace('{{totalPages}}', pagination.totalPages.toString())}`}
          </Typography>
        </div>
      )}
    </section>
  )
}

export default ScriptSaved
