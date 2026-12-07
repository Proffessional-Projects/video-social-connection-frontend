import AsyncListState from '@/components/core/AsyncListState'
import Typography from '@/components/core/Typography'
import SectionHeader from '@/components/project_components/SectionHeader'
import { Skeleton } from '@/components/ui/skeleton'
import strings from '@/locales/en.json'
import { AUTH_PROVIDER } from '@/module/auth/constant'
import { useAuthStore } from '@/module/auth/store'
import { useDashboardKPIs } from '@/module/dashboard/hooks'
import { ChangePasswordForm } from '@/module/settings/components/ChangePasswordForm'
import ConnectedAccounts from '@/module/settings/components/ConnectedAccounts'
import { DangerZone } from '@/module/settings/components/DangerZone'
import { ProfileForm } from '@/module/settings/components/ProfileForm'
import { savedContentItems } from '@/module/settings/constants'
// import { useSettingsUser } from '@/module/settings/hooks'

const SettingsPage = () => {
  const { settings } = strings

  const { authStorage } = useAuthStore()
  // const userQuery = useSettingsUser()
  // const user = userQuery.data ?? authStorage?.user
  const user = authStorage?.user

  const niches = user?.contentNiches ?? user?.niches ?? []

  // Fetch dashboard KPIs for saved content analytics
  const { data: kpis, isLoading: kpisLoading } = useDashboardKPIs()

  return (
    <section className="relative z-10 mx-auto w-full max-w-4xl space-y-6">
      <SectionHeader
        title={settings.profileSettings.header.title}
        subtitle={settings.profileSettings.header.subtitle}
      />

      {/* Profile Information */}
      <ProfileForm />

      {/* Content Niches */}
      <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-4 text-white">
          {settings.profileSettings.niches.title}
        </Typography>
        <AsyncListState
          // isLoading={userQuery.isLoading && !authStorage?.user}
          isLoading={false}
          items={niches}
          loader={
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={`skeleton-${idx}`}
                  className="h-9 w-28 animate-pulse rounded-lg border border-zinc-800/50 bg-zinc-900/50"
                />
              ))}
            </div>
          }
          emptyFallback={
            <Typography variant="extraSmall" className="text-gray-400">
              {settings.profileSettings.niches.none}
            </Typography>
          }
        >
          {(items) => (
            <div className="flex flex-wrap gap-2">
              {items.map((niche) => (
                <span
                  key={niche}
                  className="rounded-lg border border-blue-500/30 bg-blue-500/20 px-4 py-2 text-blue-400"
                >
                  {niche}
                </span>
              ))}
            </div>
          )}
        </AsyncListState>
      </div>

      {/* Connected Accounts */}
      <ConnectedAccounts />

      {/* Change Password */}
      {user?.provider === AUTH_PROVIDER.CUSTOM && <ChangePasswordForm />}

      {/* Saved Content */}
      <div className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-6 backdrop-blur-xl">
        <Typography variant="subtitle" className="mb-4 text-white">
          {settings.profileSettings.savedContent.title}
        </Typography>

        <div className="grid grid-cols-2 gap-4">
          {savedContentItems(
            kpis ?? {
              savedVideos: 0,
              savedScripts: 0,
              channelsAnalyzed: 0,
              postsThisMonth: 0
            }
          ).map((item) => (
            <div
              key={item.key}
              className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 text-center"
            >
              {kpisLoading ? (
                <Skeleton className="mx-auto mb-1 h-8 w-12" />
              ) : (
                <Typography variant="title" className="mb-1 text-white">
                  {item.value}
                </Typography>
              )}
              <Typography variant="extraSmall" className="text-gray-400">
                {item.label}
              </Typography>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <DangerZone />
    </section>
  )
}

export default SettingsPage
