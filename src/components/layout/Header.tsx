import { Menu } from 'lucide-react'

import ProfileAvatar from '@/components/core/ProfileAvatar'
import Typography from '@/components/core/Typography'
import strings from '@/locales/en.json'
import { useAuthStore } from '@/module/auth/store'

const { common } = strings

type HeaderProps = {
  onMenuClick?: () => void
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const { user } = useAuthStore()

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-900">
      <div className="mx-auto flex h-14 w-full items-center justify-between gap-4 px-4 md:justify-end md:px-6 2xl:h-16">
        {onMenuClick ? (
          <button
            type="button"
            onClick={onMenuClick}
            className="flex size-10 shrink-0 items-center justify-center rounded-lg text-gray-300 transition-colors hover:bg-zinc-800 hover:text-white md:hidden"
            aria-label={common.openMenu}
          >
            <Menu className="size-6" />
          </button>
        ) : null}
        <div className="flex items-center gap-3">
          <ProfileAvatar
            src={user?.avatar}
            name={user?.name}
            containerClassName="!flex-row items-center"
            showName={false}
          />
          <div className="flex flex-col">
            <Typography variant="verySmall" className="font-medium text-white">
              {user?.name ?? common.user}
            </Typography>
            <Typography
              variant="verySmall"
              className="break-all text-gray-400 2xl:text-sm"
            >
              {user?.email}
            </Typography>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
