"use client"

import { useEffect, useState } from "react"
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CalendarCheck,
  AlertTriangle,
  TrendingDown,
  Loader2,
  CheckCircle2,
} from "lucide-react"

interface Subject {
  code: string
  name: string
  semester: number
  attendance_percentage: number
  total_classes: number
  attended_classes: number
  status: string
}

interface SemesterAttendance {
  semester: number
  attended: number
  total: number
  percentage: number
}

interface AttendanceData {
  subjects: Subject[]
  attendanceBySemester: SemesterAttendance[]
  overallAttendance: number
  lowAttendance: { code: string; name: string; semester: number; attendance_percentage: number }[]
}

export default function AttendancePage() {
  const [data, setData] = useState<AttendanceData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=attendance")
        if (res.ok) {
          setData(await res.json())
        }
      } catch (error) {
        console.error("Failed to fetch attendance:", error)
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

  const currentSemester = Math.max(...data.subjects.map(s => s.semester))
  const currentSubjects = data.subjects.filter(s => s.semester === currentSemester)
  const semesters = [...new Set(data.subjects.map(s => s.semester))].sort()

  function getAttendanceColor(pct: number) {
    if (pct >= 90) return "text-green-600 dark:text-green-400"
    if (pct >= 80) return "text-blue-600 dark:text-blue-400"
    if (pct >= 75) return "text-amber-600 dark:text-amber-400"
    return "text-red-600 dark:text-red-400"
  }

  function getAttendanceBg(pct: number) {
    if (pct >= 90) return "bg-green-500"
    if (pct >= 80) return "bg-blue-500"
    if (pct >= 75) return "bg-amber-500"
    return "bg-red-500"
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[28px] border border-slate-200/60 bg-white/90 p-6 shadow-[0_10px_30px_-22px_rgba(15,23,42,0.35)] backdrop-blur">
        <h1 className="text-3xl font-semibold text-slate-900">Attendance</h1>
        <p className="mt-1 text-sm text-slate-500">Overall and subject-wise attendance records</p>
      </div>

      {/* Overall Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
          <div className="text-center">
            <div className="relative inline-flex">
              <div className="flex size-20 items-center justify-center rounded-full border-4 border-slate-900">
                <span className="text-2xl font-bold text-slate-900">{data.overallAttendance}%</span>
              </div>
            </div>
            <p className="text-sm text-slate-500 mt-2">Overall Attendance</p>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-100">
              <TrendingDown className="size-6 text-rose-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{data.lowAttendance.length}</p>
              <p className="text-sm text-slate-500">Low Attendance Subjects</p>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100">
              <CheckCircle2 className="size-6 text-emerald-700" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{data.subjects.filter(s => s.attendance_percentage >= 80 && (s.status === "In Progress" || s.status === "Completed")).length}</p>
              <p className="text-sm text-slate-500">Good Attendance</p>
            </div>
          </div>
        </div>
      </div>

      {/* Low Attendance Alerts */}
      {data.lowAttendance.length > 0 && (
        <div className="rounded-[28px] border border-rose-200/70 bg-rose-50/70 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
          <CardHeader className="p-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="size-5" />
              Low Attendance Alerts
            </CardTitle>
            <CardDescription className="text-slate-500">Subjects with attendance below 80% (minimum required: 75%)</CardDescription>
          </CardHeader>
          <div className="space-y-3">
            {data.lowAttendance.map((s, i) => (
              <div key={i} className="flex items-center justify-between rounded-2xl border border-rose-200/60 bg-white/90 p-3">
                <div>
                  <p className="font-medium text-sm">{s.code} - {s.name}</p>
                  <p className="text-xs text-slate-500">Semester {s.semester}</p>
                </div>
                <Badge variant="destructive">{s.attendance_percentage}%</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabbed Content */}
      <Tabs defaultValue="current">
        <TabsList className="rounded-full border border-slate-200/70 bg-white/90 p-1 shadow-[0_6px_20px_-16px_rgba(15,23,42,0.35)]">
          <TabsTrigger className="rounded-full px-4 text-xs font-medium data-[state=active]:bg-slate-900 data-[state=active]:text-white" value="current">
            Current Semester
          </TabsTrigger>
          <TabsTrigger className="rounded-full px-4 text-xs font-medium data-[state=active]:bg-slate-900 data-[state=active]:text-white" value="semester">
            Semester-wise
          </TabsTrigger>
          <TabsTrigger className="rounded-full px-4 text-xs font-medium data-[state=active]:bg-slate-900 data-[state=active]:text-white" value="all">
            All Subjects
          </TabsTrigger>
        </TabsList>

        {/* Current Semester */}
        <TabsContent value="current">
          <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
            <CardHeader className="p-0 pb-4">
              <CardTitle className="flex items-center gap-2">
                <CalendarCheck className="size-5" />
                Semester {currentSemester} Attendance
              </CardTitle>
            </CardHeader>
            <div className="space-y-4">
              {currentSubjects.map((s) => (
                <div key={`${s.code}-${s.status}`} className="rounded-2xl border border-slate-200/70 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{s.code}</span>
                      <span className="text-sm text-slate-500">{s.name}</span>
                      {s.status === "Backlog" && (
                        <Badge variant="destructive" className="text-xs">Backlog</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {s.attended_classes}/{s.total_classes}
                      </span>
                      <span className={`text-sm font-bold ${getAttendanceColor(s.attendance_percentage)}`}>
                        {s.attendance_percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${getAttendanceBg(s.attendance_percentage)}`}
                      style={{ width: `${s.attendance_percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Semester-wise */}
        <TabsContent value="semester">
          <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
            <CardHeader className="p-0 pb-4">
              <CardTitle>Semester-wise Attendance Summary</CardTitle>
            </CardHeader>
            <div className="space-y-4">
              {data.attendanceBySemester.map((sa) => (
                <div key={sa.semester} className="rounded-2xl border border-slate-200/70 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Semester {sa.semester}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {sa.attended}/{sa.total} classes
                      </span>
                      <span className={`text-sm font-bold ${getAttendanceColor(sa.percentage)}`}>
                        {sa.percentage}%
                      </span>
                    </div>
                  </div>
                  <Progress value={sa.percentage} className="mt-3 h-2" />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* All Subjects */}
        <TabsContent value="all">
          <div className="rounded-[28px] border border-slate-200/60 bg-white/95 p-6 shadow-[0_18px_45px_-30px_rgba(15,23,42,0.45)]">
            <CardHeader className="p-0 pb-4">
              <CardTitle>Complete Attendance Record</CardTitle>
            </CardHeader>
            {semesters.map((sem) => (
              <div key={sem} className="mb-6 last:mb-0">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Semester {sem}</h3>
                <div className="rounded-2xl border border-slate-200/70 overflow-hidden bg-white">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs text-slate-500">Code</TableHead>
                        <TableHead className="text-xs text-slate-500">Subject</TableHead>
                        <TableHead className="text-center text-xs text-slate-500">Attended</TableHead>
                        <TableHead className="text-center text-xs text-slate-500">Total</TableHead>
                        <TableHead className="text-right text-xs text-slate-500">%</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.subjects.filter(s => s.semester === sem).map((s) => (
                        <TableRow key={`${s.code}-${s.semester}-${s.status}`}>
                          <TableCell className="font-medium">
                            {s.code}
                            {s.status === "Backlog" && (
                              <Badge variant="destructive" className="ml-2 text-xs">B</Badge>
                            )}
                          </TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell className="text-center">{s.attended_classes}</TableCell>
                          <TableCell className="text-center">{s.total_classes}</TableCell>
                          <TableCell className={`text-right font-bold ${getAttendanceColor(s.attendance_percentage)}`}>
                            {s.attendance_percentage}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
