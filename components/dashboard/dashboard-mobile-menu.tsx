'use client'

import { Menu } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'

export function DashboardMobileMenu() {
  return (
    <SidebarTrigger
      className="!flex !h-9 !w-9 !shrink-0 items-center justify-center rounded-lg border border-border bg-background md:!hidden"
      aria-label="Mở menu điều hướng"
    >
      <Menu className="h-5 w-5" />
    </SidebarTrigger>
  )
}