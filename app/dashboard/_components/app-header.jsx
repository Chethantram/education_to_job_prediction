'use client'

import { Bell, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DarkModeToggle } from '@/components/DarkModeToggle'
import Link from 'next/link'

export default function AppHeader({
  title = 'Dashboard',
  subtitle,
  userName = 'User',
  userRole = 'Premium Plan',
  user
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className=" flex items-center justify-between px-8 py-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* DarkMode Toggle */}
          <DarkModeToggle/>
          {/* Notification Bell */}
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground"
          >
            <Bell className="h-5 w-5" />
          </Button>

          {/* Settings */}
          <Link href="/dashboard/settings">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
            >
            <Settings className="h-5 w-5" />
          </Button>
          </Link>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="gap-2 pr-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-200 text-orange-900 font-bold text-sm">
                  {userName.split(' ').map(name => name[0]).join('').toUpperCase()}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-foreground">{userName.charAt(0).toUpperCase() + userName.slice(1)}</p>
                  <p className="text-xs text-muted-foreground">{userRole}</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            {/* <DropdownMenuContent align="end">
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Sign out</DropdownMenuItem>
            </DropdownMenuContent> */}
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
