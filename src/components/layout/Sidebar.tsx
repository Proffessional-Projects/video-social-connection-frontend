import { NavLink } from 'react-router-dom'
import { LogOut } from 'lucide-react'

import logo from '@/assets/Vidso logo.avif'
import Typography from '@/components/core/Typography'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'
import {
  DASHBOARD_PRIMARY_NAV,
  DASHBOARD_SECONDARY_NAV
} from '@/module/common/constants/dashboard'
import { ROUTES } from '@/routes'

const { common, sidebar } = strings

const navLinkClass = (isActive: boolean) =>
  cn(
    'flex items-center gap-3 rounded-lg p-2 text-xs font-medium 2xl:text-sm',
    isActive
      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/30'
      : 'text-gray-300 hover:bg-zinc-800 hover:text-white'
  )

type SidebarProps = {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

const Sidebar = ({ mobileOpen = false, onMobileClose }: SidebarProps) => {
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    onMobileClose?.()
  }

  const sidebarContent = (
    <>
      <div className="flex h-14 items-center gap-3 border-b border-zinc-800 px-5 2xl:h-16">
        <div className="flex size-8 items-center justify-center">
          <img src={logo} alt={common.logoAlt} className="size-full" />
        </div>
        <Typography variant="verySmall" className="font-medium text-white">
          {common.appName}
        </Typography>
      </div>

      <nav className="flex flex-1 flex-col px-3 py-4">
        <div className="flex flex-col gap-2">
          {DASHBOARD_PRIMARY_NAV.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === ROUTES.DASHBOARD}
                onClick={onMobileClose}
                className={({ isActive }) => navLinkClass(isActive)}
              >
                <Icon className="size-4 shrink-0" />
                <span>{sidebar[item.labelKey]}</span>
              </NavLink>
            )
          })}
        </div>

        <div className="mt-auto pt-4">
          <div className="my-2 border-t border-zinc-800" />

          <div className="flex flex-col gap-1">
            {DASHBOARD_SECONDARY_NAV.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onMobileClose}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{sidebar[item.labelKey]}</span>
                </NavLink>
              )
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-lg p-2 text-xs font-medium text-red-400 transition-all duration-200 hover:bg-red-500/10 hover:text-red-300 2xl:text-sm"
            >
              <LogOut className="size-4 shrink-0" />
              <span>{sidebar.logout}</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  )

  return (
    <>
      <aside className="hidden w-48 shrink-0 border-r border-zinc-800 bg-zinc-900 md:flex md:flex-col 2xl:w-52">
        {sidebarContent}
      </aside>

      <Sheet
        open={mobileOpen}
        onOpenChange={(open) => !open && onMobileClose?.()}
      >
        <SheetContent
          side="left"
          className="flex w-48 flex-col border-zinc-800 bg-zinc-900 p-0 2xl:w-52"
        >
          {sidebarContent}
        </SheetContent>
      </Sheet>
    </>
  )
}

export default Sidebar
