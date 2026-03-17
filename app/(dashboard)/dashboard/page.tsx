"use client"

import { useAuth } from "@/contexts/auth-context"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import {
  BarChart3,
  CalendarCheck,
  CreditCard,
  AlertTriangle,
  Bell,
  TrendingUp,
  MessageSquare,
  GraduationCap,
  BookOpen,
  Loader2,
  Lightbulb,
} from "lucide-react"

interface OverviewData {
  student: Record<string, unknown>
  subjects: Record<string, unknown>[]
  semesterResults: Record<string, unknown>[]
  pendingFees: Record<string, unknown>[]
  notifications: Record<string, unknown>[]
  backlogs: Record<string, unknown>[]
  overallAttendance: number
}

export default function DashboardPage() {
  const { session } = useAuth()
  const [data, setData] = useState<OverviewData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=overview")
        if (res.ok) {
          const json = await res.json()
          setData(json)
        }
      } catch (error) {
        console.error("Failed to fetch overview:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  const student = data.student as Record<string, unknown>
  const pendingAmount = data.pendingFees.reduce(
    (sum, f) => sum + ((f.amount as number) - (f.paid_amount as number)),
    0
  )

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Welcome, {session?.parentName}
        </h1>
        <p className="mt-1 text-slate-600">
          Viewing academic information for <span className="font-semibold text-slate-900">{session?.studentName}</span> ({session?.registrationNumber})
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100">
                <CalendarCheck className="size-6 text-sky-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Overall Attendance</p>
                <p className="text-2xl font-bold text-slate-900">{data.overallAttendance}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100">
                <BarChart3 className="size-6 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Current CGPA</p>
                <p className="text-2xl font-bold text-slate-900">{student.current_cgpa as number}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-rose-100">
                <AlertTriangle className="size-6 text-rose-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Backlogs</p>
                <p className="text-2xl font-bold text-slate-900">{data.backlogs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-orange-100">
                <CreditCard className="size-6 text-orange-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Pending Fees</p>
                <p className="text-2xl font-bold text-slate-900">Rs. {pendingAmount.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Progress & CGPA Trend */}
       <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <GraduationCap className="size-5" />
              Course Progress
            </CardTitle>
            <CardDescription className="text-slate-500">
              Semester {student.semester as number} | {student.program as string}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2 text-slate-600">
                <span>Credits Earned</span>
                <span className="font-semibold text-slate-900">{student.total_credits_earned as number} / {student.total_credits_required as number}</span>
              </div>
              <Progress value={student.course_completion_percentage as number} className="h-2.5" />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-lg border border-slate-200/70 bg-slate-50/70 p-3 text-center">
                <p className="text-2xl font-bold text-slate-900">{student.semester as number}</p>
                <p className="text-xs text-slate-500">Current Semester</p>
              </div>
              <div className="rounded-lg border border-slate-200/70 bg-slate-50/70 p-3 text-center">
                <p className="text-2xl font-bold text-slate-900">{(student.course_completion_percentage as number).toFixed(0)}%</p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <TrendingUp className="size-5" />
              CGPA Trend
            </CardTitle>
            <CardDescription className="text-slate-500">Semester-wise performance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.semesterResults.map((sr) => (
                <div key={sr.semester as number} className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 w-14">Sem {sr.semester as number}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${((sr.sgpa as number) / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-slate-900 w-10">{(sr.sgpa as number).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications & Quick Actions */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Bell className="size-5" />
              Recent Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.notifications.map((n, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-200/70 bg-slate-50/70 p-3">
                  <Badge
                    variant={
                      (n.type as string) === "fee" ? "destructive"
                      : (n.type as string) === "exam" ? "default"
                      : (n.type as string) === "attendance" ? "secondary"
                      : "outline"
                    }
                    className="mt-0.5 shrink-0 text-xs"
                  >
                    {(n.type as string).charAt(0).toUpperCase() + (n.type as string).slice(1)}
                  </Badge>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 leading-tight">{n.title as string}</p>
                    <p className="text-xs text-slate-500 mt-1">{n.date as string}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <BookOpen className="size-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/chat">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <MessageSquare className="size-5 text-slate-900" />
                  <span className="text-xs text-slate-600">Ask AI</span>
                </Button>
              </Link>
              <Link href="/attendance">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <CalendarCheck className="size-5 text-sky-600" />
                  <span className="text-xs text-slate-600">Attendance</span>
                </Button>
              </Link>
              <Link href="/academics">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <BarChart3 className="size-5 text-emerald-600" />
                  <span className="text-xs text-slate-600">Academics</span>
                </Button>
              </Link>
              <Link href="/fees">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <CreditCard className="size-5 text-orange-600" />
                  <span className="text-xs text-slate-600">Fees</span>
                </Button>
              </Link>
              <Link href="/insights">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <Lightbulb className="size-5 text-amber-600" />
                  <span className="text-xs text-slate-600">Insights</span>
                </Button>
              </Link>
              <Link href="/notifications">
                <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
                  <Bell className="size-5 text-indigo-600" />
                  <span className="text-xs text-slate-600">Notifications</span>
                </Button>
              </Link>
            </div>

            {/* Backlog Alert */}
            {data.backlogs.length > 0 && (
              <div className="mt-4 rounded-lg border border-rose-200/70 bg-rose-50/70 p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="size-4 text-rose-700" />
                  <p className="text-sm font-semibold text-rose-700">Backlog Alert</p>
                </div>
                {data.backlogs.map((b, i) => (
                  <p key={i} className="text-xs text-rose-700 ml-6">
                    {b.code as string} - {b.name as string}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
