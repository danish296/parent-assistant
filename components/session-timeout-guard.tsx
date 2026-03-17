"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { useAuth } from "@/contexts/auth-context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Shield, Clock } from "lucide-react"

// Session timeout: 24 hours total, warn 5 minutes before
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000 // 24h
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000 // 30 min inactivity auto-logout
const WARNING_BEFORE_MS = 5 * 60 * 1000 // Warn 5 min before inactivity logout

export function SessionTimeoutGuard() {
  const { isAuthenticated, logout, refreshSession } = useAuth()
  const [showWarning, setShowWarning] = useState(false)
  const [countdown, setCountdown] = useState(300) // 5 min in seconds
  const lastActivityRef = useRef<number>(Date.now())
  const warningTimerRef = useRef<NodeJS.Timeout | null>(null)
  const logoutTimerRef = useRef<NodeJS.Timeout | null>(null)
  const countdownRef = useRef<NodeJS.Timeout | null>(null)

  const resetTimers = useCallback(() => {
    lastActivityRef.current = Date.now()
    setShowWarning(false)

    // Clear existing timers
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current)
    if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current)
    if (countdownRef.current) clearInterval(countdownRef.current)

    // Set warning timer (show warning at 25 min of inactivity)
    warningTimerRef.current = setTimeout(() => {
      setShowWarning(true)
      setCountdown(Math.floor(WARNING_BEFORE_MS / 1000))

      // Start countdown
      countdownRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }, INACTIVITY_TIMEOUT_MS - WARNING_BEFORE_MS)

    // Set logout timer (auto-logout at 30 min of inactivity)
    logoutTimerRef.current = setTimeout(() => {
      logout()
    }, INACTIVITY_TIMEOUT_MS)
  }, [logout])

  const handleStayLoggedIn = useCallback(() => {
    setShowWarning(false)
    resetTimers()
    refreshSession()
  }, [resetTimers, refreshSession])

  const handleLogout = useCallback(() => {
    setShowWarning(false)
    logout()
  }, [logout])

  // Track user activity
  useEffect(() => {
    if (!isAuthenticated) return

    const activityEvents = ["mousedown", "keydown", "scroll", "touchstart", "mousemove"]

    const handleActivity = () => {
      // Only reset if warning is NOT showing (don't auto-dismiss warning)
      if (!showWarning) {
        resetTimers()
      }
    }

    activityEvents.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true })
    })

    // Initial timer setup
    resetTimers()

    return () => {
      activityEvents.forEach(event => {
        window.removeEventListener(event, handleActivity)
      })
      if (warningTimerRef.current) clearTimeout(warningTimerRef.current)
      if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current)
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [isAuthenticated, resetTimers, showWarning])

  if (!isAuthenticated) return null

  const minutes = Math.floor(countdown / 60)
  const seconds = countdown % 60

  return (
    <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <Shield className="size-5 text-amber-500" />
            Session Timeout Warning
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Your session will expire due to inactivity. For security, you will be automatically logged out.
            </p>
            <div className="flex items-center justify-center gap-2 rounded-lg bg-amber-50 border border-amber-200 p-4">
              <Clock className="size-5 text-amber-600" />
              <span className="text-2xl font-bold text-amber-700 font-mono">
                {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
              </span>
            </div>
            <p className="text-center text-xs text-slate-500">
              Click &quot;Stay Logged In&quot; to continue your session.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleLogout}>
            Logout Now
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleStayLoggedIn}>
            Stay Logged In
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
