'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Database,
  Zap,
  Activity,
  Settings,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import axios from 'axios'
import { toast } from 'sonner'

const adminNav = [
  { label: 'Dashboard', href: '/admin', icon: BarChart3 },
  { label: 'Dataset Management', href: '/admin/dataset', icon: Database },
  { label: 'Model Training', href: '/admin/training', icon: Zap },
  { label: 'Audit Logs', href: '/admin/audit', icon: Activity },
]

export default function AdminLayout({
  children,
}) {
  const pathname = usePathname()

    const logoutHandler = async () => {
      try {
        const res = await axios.get("/api/auth/logout", {
          withCredentials: true,
        });
        if (res.status === 200) {
          toast.success(res.data.message || "Logged out successfully!");
          localStorage.removeItem("userData");
            window.location.href = "/login";
        } else {
          toast.error(res.data.message || "Logout failed");
        }
      } catch (err) {
        toast.error(
          err.response?.data?.message || "An error occurred during logout",
        );
      }
    };

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 border-r border-border bg-sidebar-background p-6 flex flex-col">
        {/* Logo */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              PA
            </div>
            <div>
              <h1 className="font-bold text-sm text-foreground">PredictAI</h1>
              <p className="text-xs text-muted-foreground">Admin Console v2.4</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {adminNav.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-primary'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* User Section */}
        <div className="border-t border-border pt-4 space-y-2">
          <Link
            href="#"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          >
            <Settings className="h-5 w-5" />
            Settings
          </Link>
          <button onClick={logoutHandler} className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>

        {/* User Info */}
        <div className="mt-4 p-3 bg-sidebar-accent rounded-lg">
          <p className="text-xs font-medium text-foreground">Marcus Chen</p>
          <p className="text-xs text-muted-foreground">Senior AI Admin</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="ml-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-border bg-background">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">System Management & Analytics</p>
            </div>
            <button className="h-10 w-10 rounded-full bg-orange-200 flex items-center justify-center text-orange-900 font-bold text-sm">
              MC
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
