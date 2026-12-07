import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Header from '@/components/layout/Header'
import Sidebar from '@/components/layout/Sidebar'

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="mesh-gradient relative min-h-screen overflow-hidden">
      {/* Static gradient orbs - no animation to avoid high CPU usage */}
      <div
        className="pointer-events-none absolute left-0 top-0 size-96 rounded-full bg-blue-400/10 blur-2xl"
        aria-hidden
      />
      <div
        className="bg-blue-500/8 pointer-events-none absolute bottom-0 right-0 size-96 rounded-full blur-2xl"
        aria-hidden
      />

      <div className="relative z-10 flex h-screen overflow-hidden">
        <Sidebar
          mobileOpen={sidebarOpen}
          onMobileClose={() => setSidebarOpen(false)}
        />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <Header onMenuClick={() => setSidebarOpen(true)} />
          <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardLayout
