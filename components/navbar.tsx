"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { GraduationCap, Menu, X, LogOut, LayoutDashboard, Bell } from "lucide-react"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"

const publicNavItems = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "Security", href: "/#security" },
  { label: "Contact", href: "/#contact" },
]

const dashboardNavItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Chat", href: "/chat" },
  { label: "Attendance", href: "/attendance" },
  { label: "Academics", href: "/academics" },
  { label: "Fees", href: "/fees" },
  { label: "Insights", href: "/insights" },
  { label: "Notifications", href: "/notifications" },
  { label: "Contacts", href: "/contacts" },
]

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isAuthenticated, session, logout, isLoading } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!isAuthenticated) return
    async function fetchUnread() {
      try {
        const res = await fetch("/api/student?section=notifications")
        if (res.ok) {
          const data = await res.json()
          if (data.data) {
            const unread = data.data.filter((n: { is_read: boolean }) => !n.is_read).length
            setUnreadCount(unread)
          }
        }
      } catch {
        // silently fail
      }
    }
    fetchUnread()
  }, [isAuthenticated])

  const navItems = isAuthenticated ? dashboardNavItems : publicNavItems

  return (
    <header className="sticky top-0 z-50 w-full bg-transparent">
      <div className="mx-auto flex h-16 w-full max-w-none items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link href={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-slate-900">
            <GraduationCap className="size-5 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-900">EduParent AI</span>
        </Link>

        <nav className="hidden items-center rounded-full border border-slate-200/70 bg-white/90 px-6 py-2 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.35)] backdrop-blur md:flex">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isLoading ? (
            <div className="h-9 w-24 animate-pulse rounded-md bg-muted" />
          ) : isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/notifications" className="relative rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900">
                <Bell className="size-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
              <div className="flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/90 px-2 py-1.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.35)] backdrop-blur">
              <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white">
                {session?.parentName}
              </span>
              <Button variant="ghost" size="sm" onClick={logout} className="gap-2 px-2">
                <LogOut className="size-4" />
                Logout
              </Button>
              </div>
            </div>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link href="/login">
                <Button size="sm" className="gap-2">
                  <LayoutDashboard className="size-4" />
                  Parent Login
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="flex size-9 items-center justify-center rounded-md md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200/70 bg-white/90 px-4 py-4 md:hidden backdrop-blur">
          <nav className="flex flex-col gap-4">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-4">
              {isAuthenticated ? (
                <>
                  <p className="text-sm text-muted-foreground px-2">
                    Welcome, {session?.parentName}
                  </p>
                  <Button variant="ghost" size="sm" onClick={logout} className="gap-2 justify-start">
                    <LogOut className="size-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <Button size="sm" className="w-full">Parent Login</Button>
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
