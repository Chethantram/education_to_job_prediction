"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, History, Settings, UserCircle, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AppSidebar({ userId, logoutHandler }) {
  const pathname = usePathname();
  const sidebarItems = [
    {
      label: "Dashboard",
      href: `/dashboard?userId=${userId}`,
      icon: BarChart3,
    },
    {
      label: "Profile",
      href: `/dashboard/profile?userId=${userId}`,
      icon: UserCircle,
    },
    {
      label: "Analytics",
      href: `/dashboard/analytics?userId=${userId}`,
      icon: Zap,
    },
    {
      label: "History",
      href: `/dashboard/history?userId=${userId}`,
      icon: History,
    },
  ];
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-border bg-sidebar-background p-6 flex flex-col">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
          AI
        </div>
        <div>
          <h1 className="font-bold text-foreground">CareerAI</h1>
          <p className="text-xs text-muted-foreground">ML Career Predictor</p>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 space-y-2">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent",
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-border pt-4">
        <Link
          href="/dashboard/settings"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            pathname === "/dashboard/settings"
              ? "bg-blue-50 text-primary"
              : "text-sidebar-foreground hover:bg-sidebar-accent",
          )}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
      </div>

      {/* Predict Button */}
      <button
        onClick={logoutHandler}
        className="cursor-pointer w-full mt-4 bg-primary text-primary-foreground py-2 px-3 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
      >
        <Zap className="h-4 w-4" />
        Logout
      </button>
    </aside>
  );
}
