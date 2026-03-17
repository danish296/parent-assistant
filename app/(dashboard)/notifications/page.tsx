"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Bell,
  Calendar,
  Loader2,
  AlertTriangle,
  CreditCard,
  CalendarCheck,
  BookOpen,
  Megaphone,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface Notification {
  id: number
  student_id: number | null
  title: string
  message: string
  type: string
  date: string
  is_read: boolean
}

const typeConfig: Record<string, { icon: typeof Bell; color: string; bg: string; label: string }> = {
  exam: { icon: CalendarCheck, color: "text-blue-700", bg: "bg-blue-100", label: "Exam" },
  assignment: { icon: BookOpen, color: "text-purple-700", bg: "bg-purple-100", label: "Assignment" },
  fee: { icon: CreditCard, color: "text-rose-700", bg: "bg-rose-100", label: "Fee" },
  attendance: { icon: AlertTriangle, color: "text-amber-700", bg: "bg-amber-100", label: "Attendance" },
  general: { icon: Megaphone, color: "text-slate-700", bg: "bg-slate-100", label: "General" },
}

function getTypeConfig(type: string) {
  return typeConfig[type] || typeConfig.general
}

function getBadgeVariant(type: string): "default" | "secondary" | "destructive" | "outline" {
  switch (type) {
    case "exam": return "default"
    case "assignment": return "secondary"
    case "fee": return "destructive"
    case "attendance": return "outline"
    default: return "secondary"
  }
}

// Calendar helpers
function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=notifications")
        if (res.ok) {
          const json = await res.json()
          setNotifications(json.notifications || [])
        }
      } catch (error) {
        console.error("Failed to fetch notifications:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  // Categorize notifications
  const examNotifications = notifications.filter(n => n.type === "exam")
  const assignmentNotifications = notifications.filter(n => n.type === "assignment")
  const feeNotifications = notifications.filter(n => n.type === "fee")
  const attendanceNotifications = notifications.filter(n => n.type === "attendance")
  const generalNotifications = notifications.filter(n => n.type === "general")

  // Calendar logic
  const daysInMonth = getDaysInMonth(calendarYear, calendarMonth)
  const firstDay = getFirstDayOfMonth(calendarYear, calendarMonth)

  // Map notifications to dates for the calendar
  const notificationsByDate: Record<string, Notification[]> = {}
  notifications.forEach(n => {
    const dateKey = n.date
    if (!notificationsByDate[dateKey]) {
      notificationsByDate[dateKey] = []
    }
    notificationsByDate[dateKey].push(n)
  })

  const calendarDays: { day: number; dateStr: string; isToday: boolean; notifications: Notification[] }[] = []
  const today = new Date()
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    calendarDays.push({
      day: d,
      dateStr,
      isToday: today.getFullYear() === calendarYear && today.getMonth() === calendarMonth && today.getDate() === d,
      notifications: notificationsByDate[dateStr] || [],
    })
  }

  const selectedNotifications = selectedDate ? (notificationsByDate[selectedDate] || []) : []

  function prevMonth() {
    if (calendarMonth === 0) {
      setCalendarMonth(11)
      setCalendarYear(calendarYear - 1)
    } else {
      setCalendarMonth(calendarMonth - 1)
    }
    setSelectedDate(null)
  }

  function nextMonth() {
    if (calendarMonth === 11) {
      setCalendarMonth(0)
      setCalendarYear(calendarYear + 1)
    } else {
      setCalendarMonth(calendarMonth + 1)
    }
    setSelectedDate(null)
  }

  // Upcoming events (future dated notifications)
  const todayStr = today.toISOString().split("T")[0]
  const upcomingEvents = notifications
    .filter(n => n.date >= todayStr && (n.type === "exam" || n.type === "assignment"))
    .sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Notifications & Calendar</h1>
        <p className="mt-1 text-slate-600">Academic notifications, upcoming exams, assignment deadlines, and events</p>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100">
                <CalendarCheck className="size-5 text-blue-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Exams</p>
                <p className="text-xl font-bold text-slate-900">{examNotifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-purple-100">
                <BookOpen className="size-5 text-purple-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Assignments</p>
                <p className="text-xl font-bold text-slate-900">{assignmentNotifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-rose-100">
                <CreditCard className="size-5 text-rose-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Fee Alerts</p>
                <p className="text-xl font-bold text-slate-900">{feeNotifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100">
                <AlertTriangle className="size-5 text-amber-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500">Attendance</p>
                <p className="text-xl font-bold text-slate-900">{attendanceNotifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-slate-100">
                <Megaphone className="size-5 text-slate-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500">General</p>
                <p className="text-xl font-bold text-slate-900">{generalNotifications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Events Banner */}
      {upcomingEvents.length > 0 && (
        <Card className="border-blue-200/70">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-blue-700 text-base">
              <Clock className="size-5" />
              Upcoming Exams & Deadlines
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {upcomingEvents.map((event) => {
                const cfg = getTypeConfig(event.type)
                const daysUntil = Math.ceil((new Date(event.date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                return (
                  <div key={event.id} className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
                    <div className={`flex size-8 items-center justify-center rounded-lg ${cfg.bg}`}>
                      <cfg.icon className={`size-4 ${cfg.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{event.title}</p>
                      <p className="text-xs text-slate-500 truncate">{event.message}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium text-blue-700">
                        {daysUntil === 0 ? "Today" : daysUntil === 1 ? "Tomorrow" : `${daysUntil} days`}
                      </p>
                      <p className="text-xs text-slate-500">{event.date}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Notifications</TabsTrigger>
          <TabsTrigger value="calendar">Academic Calendar</TabsTrigger>
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
        </TabsList>

        {/* All Notifications */}
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <Bell className="size-5" />
                All Notifications
              </CardTitle>
              <CardDescription className="text-slate-600">
                {notifications.length} notification{notifications.length !== 1 ? "s" : ""} total
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map((n) => {
                    const cfg = getTypeConfig(n.type)
                    return (
                      <div key={n.id} className="flex items-start gap-3 rounded-lg border border-slate-200/70 bg-slate-50/50 p-4 transition-colors hover:bg-white">
                        <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}>
                          <cfg.icon className={`size-5 ${cfg.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                              <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                            </div>
                            <Badge variant={getBadgeVariant(n.type)} className="shrink-0 text-xs">
                              {cfg.label}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Calendar className="size-3 text-slate-400" />
                            <span className="text-xs text-slate-500">{n.date}</span>
                            {n.student_id === null && (
                              <Badge variant="outline" className="text-xs ml-2">Global</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Bell className="size-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-lg font-medium text-slate-600">No Notifications</p>
                  <p className="text-sm text-slate-500">You are all caught up!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Academic Calendar */}
        <TabsContent value="calendar">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-slate-900">
                    <Calendar className="size-5" />
                    Academic Calendar
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="size-8" onClick={prevMonth}>
                      <ChevronLeft className="size-4" />
                    </Button>
                    <span className="text-sm font-medium text-slate-900 min-w-[140px] text-center">
                      {MONTH_NAMES[calendarMonth]} {calendarYear}
                    </span>
                    <Button variant="outline" size="icon" className="size-8" onClick={nextMonth}>
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Day headers */}
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {DAY_NAMES.map(day => (
                    <div key={day} className="text-center text-xs font-medium text-slate-500 py-2">
                      {day}
                    </div>
                  ))}
                </div>
                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty cells for offset */}
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-12" />
                  ))}
                  {/* Day cells */}
                  {calendarDays.map((cd) => {
                    const hasNotifications = cd.notifications.length > 0
                    const isSelected = selectedDate === cd.dateStr
                    const hasExam = cd.notifications.some(n => n.type === "exam")
                    const hasAssignment = cd.notifications.some(n => n.type === "assignment")
                    const hasFee = cd.notifications.some(n => n.type === "fee")

                    return (
                      <button
                        key={cd.day}
                        onClick={() => setSelectedDate(isSelected ? null : cd.dateStr)}
                        className={`
                          relative h-12 rounded-lg text-sm font-medium transition-all
                          ${cd.isToday ? "ring-2 ring-primary ring-offset-1" : ""}
                          ${isSelected ? "bg-primary text-white" : hasNotifications ? "bg-slate-100 hover:bg-slate-200" : "hover:bg-slate-50"}
                          ${!isSelected ? "text-slate-900" : ""}
                        `}
                      >
                        {cd.day}
                        {/* Notification dots */}
                        {hasNotifications && !isSelected && (
                          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                            {hasExam && <span className="size-1.5 rounded-full bg-blue-500" />}
                            {hasAssignment && <span className="size-1.5 rounded-full bg-purple-500" />}
                            {hasFee && <span className="size-1.5 rounded-full bg-rose-500" />}
                          </div>
                        )}
                      </button>
                    )
                  })}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 mt-4 pt-4 border-t">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-blue-500" />
                    <span className="text-xs text-slate-500">Exam</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-purple-500" />
                    <span className="text-xs text-slate-500">Assignment</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-rose-500" />
                    <span className="text-xs text-slate-500">Fee Due</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full ring-2 ring-primary" />
                    <span className="text-xs text-slate-500">Today</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Selected date details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm text-slate-900">
                  {selectedDate
                    ? `Events on ${selectedDate}`
                    : "Select a Date"
                  }
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedDate ? (
                  selectedNotifications.length > 0 ? (
                    <div className="space-y-3">
                      {selectedNotifications.map((n) => {
                        const cfg = getTypeConfig(n.type)
                        return (
                          <div key={n.id} className="rounded-lg border p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <cfg.icon className={`size-4 ${cfg.color}`} />
                              <Badge variant={getBadgeVariant(n.type)} className="text-xs">{cfg.label}</Badge>
                            </div>
                            <p className="text-sm font-medium text-slate-900">{n.title}</p>
                            <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="size-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-500">No events on this date</p>
                    </div>
                  )
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="size-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Click on a date to view events</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Exams Tab */}
        <TabsContent value="exams">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <CalendarCheck className="size-5" />
                Exam Notifications
              </CardTitle>
              <CardDescription className="text-slate-600">Upcoming exams and exam-related announcements</CardDescription>
            </CardHeader>
            <CardContent>
              {examNotifications.length > 0 ? (
                <div className="space-y-3">
                  {examNotifications.map((n) => (
                    <div key={n.id} className="flex items-start gap-3 rounded-lg border border-blue-100 bg-blue-50/50 p-4">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                        <CalendarCheck className="size-5 text-blue-700" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                        <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Calendar className="size-3 text-slate-400" />
                          <span className="text-xs text-slate-500">{n.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CalendarCheck className="size-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-lg font-medium text-slate-600">No Exam Notifications</p>
                  <p className="text-sm text-slate-500">No upcoming exam announcements at this time.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <BookOpen className="size-5" />
                Assignment Deadlines
              </CardTitle>
              <CardDescription className="text-slate-600">Assignment submissions and project deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              {assignmentNotifications.length > 0 ? (
                <div className="space-y-3">
                  {assignmentNotifications.map((n) => (
                    <div key={n.id} className="flex items-start gap-3 rounded-lg border border-purple-100 bg-purple-50/50 p-4">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-purple-100">
                        <BookOpen className="size-5 text-purple-700" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                        <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Clock className="size-3 text-slate-400" />
                          <span className="text-xs text-slate-500">Deadline: {n.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <BookOpen className="size-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-lg font-medium text-slate-600">No Assignment Deadlines</p>
                  <p className="text-sm text-slate-500">No upcoming assignment deadlines at this time.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
