"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  Star,
  Target,
  AlertTriangle,
  Lightbulb,
  BarChart3,
  BookOpen,
  Award,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface Subject {
  code: string
  name: string
  semester: number
  credits: number
  grade: string | null
  marks: number | null
  max_marks: number
  status: string
  is_backlog: boolean
  is_repeated: boolean
  attendance_percentage: number
  total_classes: number
  attended_classes: number
}

interface SemesterResult {
  semester: number
  sgpa: number
  cgpa: number
  total_credits: number
  earned_credits: number
  year: number
}

interface AcademicsData {
  student: {
    current_cgpa: number
    total_credits_earned: number
    total_credits_required: number
    course_completion_percentage: number
  }
  subjects: Subject[]
  semesterResults: SemesterResult[]
  backlogs: Subject[]
  repeatedSubjects: Subject[]
  incompleteSubjects: Subject[]
  strongSubjects: { code: string; name: string; grade: string; marks: number; semester: number }[]
  weakSubjects: { code: string; name: string; grade: string | null; marks: number | null; semester: number }[]
}

function generateImprovementSuggestions(data: AcademicsData): string[] {
  const suggestions: string[] = []
  const { backlogs, weakSubjects, strongSubjects, subjects, semesterResults } = data

  // Backlog-specific suggestions
  if (backlogs.length > 0) {
    suggestions.push(
      `Priority: Clear ${backlogs.length} backlog subject${backlogs.length > 1 ? "s" : ""} (${backlogs.map(b => b.code).join(", ")}). Register for the upcoming backlog examinations and dedicate focused study time.`
    )
    suggestions.push(
      "Attend all backlog clearing classes and request previous year question papers from faculty to understand exam patterns."
    )
  }

  // Weak subjects guidance
  if (weakSubjects.length > 0) {
    const weakNames = weakSubjects.slice(0, 3).map(s => s.name).join(", ")
    suggestions.push(
      `Focus on fundamentals in weak areas: ${weakNames}. Consider forming study groups and scheduling regular tutoring sessions.`
    )
  }

  // Attendance-based suggestions
  const lowAttendanceSubjects = subjects.filter(
    s => s.attendance_percentage < 80 && (s.status === "In Progress" || s.status === "Backlog")
  )
  if (lowAttendanceSubjects.length > 0) {
    suggestions.push(
      `Improve attendance in ${lowAttendanceSubjects.map(s => s.code).join(", ")} (currently below 80%). Regular class attendance strongly correlates with better grades.`
    )
  }

  // CGPA trend analysis
  if (semesterResults.length >= 2) {
    const latest = semesterResults[semesterResults.length - 1]
    const previous = semesterResults[semesterResults.length - 2]
    if (latest.sgpa < previous.sgpa) {
      suggestions.push(
        `SGPA dropped from ${previous.sgpa.toFixed(2)} to ${latest.sgpa.toFixed(2)} in the last semester. Identify the subjects that caused the dip and create a targeted revision plan.`
      )
    } else if (latest.sgpa > previous.sgpa) {
      suggestions.push(
        `Great improvement! SGPA increased from ${previous.sgpa.toFixed(2)} to ${latest.sgpa.toFixed(2)}. Continue the current study approach and aim to maintain this upward trend.`
      )
    }
  }

  // Strong subjects leverage
  if (strongSubjects.length > 0) {
    suggestions.push(
      `Leverage strengths in ${strongSubjects.slice(0, 2).map(s => s.name).join(" and ")} to explore advanced topics, research opportunities, or competitive exam preparation in these areas.`
    )
  }

  // General academic suggestions
  if (data.student.current_cgpa < 7.5) {
    suggestions.push(
      "Schedule a meeting with your class advisor to discuss a personalized academic improvement plan."
    )
  }

  if (data.student.course_completion_percentage < 50) {
    suggestions.push(
      "Focus on completing core credit requirements on schedule. Plan elective choices strategically to balance workload."
    )
  }

  // Always include general tips
  suggestions.push(
    "Maintain a consistent daily study schedule of at least 2-3 hours beyond class time. Use active recall and spaced repetition techniques."
  )

  return suggestions
}

function getGradeColor(grade: string | null) {
  if (!grade) return "text-muted-foreground"
  if (["A+", "A"].includes(grade)) return "text-green-600"
  if (["B+", "B"].includes(grade)) return "text-blue-600"
  if (["C+", "C"].includes(grade)) return "text-amber-600"
  return "text-red-600"
}

export default function InsightsPage() {
  const [data, setData] = useState<AcademicsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=academics")
        if (res.ok) {
          setData(await res.json())
        }
      } catch (error) {
        console.error("Failed to fetch academics:", error)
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

  const suggestions = generateImprovementSuggestions(data)

  // Calculate additional insights
  const completedSubjects = data.subjects.filter(s => s.status === "Completed" && s.marks !== null)
  const avgMarks = completedSubjects.length > 0
    ? (completedSubjects.reduce((sum, s) => sum + (s.marks || 0), 0) / completedSubjects.length).toFixed(1)
    : "N/A"

  const highestMark = completedSubjects.length > 0
    ? completedSubjects.reduce((max, s) => (s.marks || 0) > (max.marks || 0) ? s : max, completedSubjects[0])
    : null

  const lowestMark = completedSubjects.length > 0
    ? completedSubjects.reduce((min, s) => (s.marks || 0) < (min.marks || 0) ? s : min, completedSubjects[0])
    : null

  // Semester performance trend
  const cgpaTrend = data.semesterResults.length >= 2
    ? data.semesterResults[data.semesterResults.length - 1].cgpa - data.semesterResults[data.semesterResults.length - 2].cgpa
    : 0

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Performance Insights</h1>
        <p className="mt-1 text-slate-600">Detailed analysis of academic performance with improvement suggestions</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100">
                <BarChart3 className="size-6 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Average Marks</p>
                <p className="text-2xl font-bold text-slate-900">{avgMarks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100">
                <Star className="size-6 text-sky-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Strong Subjects</p>
                <p className="text-2xl font-bold text-slate-900">{data.strongSubjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-100">
                <AlertTriangle className="size-6 text-amber-700" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Needs Improvement</p>
                <p className="text-2xl font-bold text-slate-900">{data.weakSubjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className={`flex size-12 items-center justify-center rounded-xl ${cgpaTrend >= 0 ? "bg-emerald-100" : "bg-rose-100"}`}>
                {cgpaTrend >= 0 ? (
                  <TrendingUp className="size-6 text-emerald-700" />
                ) : (
                  <TrendingDown className="size-6 text-rose-700" />
                )}
              </div>
              <div>
                <p className="text-sm text-slate-500">CGPA Trend</p>
                <p className={`text-2xl font-bold ${cgpaTrend >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                  {cgpaTrend >= 0 ? "+" : ""}{cgpaTrend.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Strong Subjects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-emerald-700">
              <Star className="size-5" />
              Strong Subjects
            </CardTitle>
            <CardDescription>Subjects with marks 85 and above</CardDescription>
          </CardHeader>
          <CardContent>
            {data.strongSubjects.length > 0 ? (
              <div className="space-y-2">
                {data.strongSubjects.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{s.code} - {s.name}</p>
                      <p className="text-xs text-slate-500">Semester {s.semester}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-700">{s.marks}/100</p>
                      <Badge variant="outline" className={`text-xs ${getGradeColor(s.grade)}`}>{s.grade}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 text-center py-4">No subjects with marks 85+ yet</p>
            )}
          </CardContent>
        </Card>

        {/* Weak Subjects */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <TrendingDown className="size-5" />
              Areas for Improvement
            </CardTitle>
            <CardDescription>Subjects with marks below 70 or backlogs</CardDescription>
          </CardHeader>
          <CardContent>
            {data.weakSubjects.length > 0 ? (
              <div className="space-y-2">
                {data.weakSubjects.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50/50 p-3">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{s.code} - {s.name}</p>
                      <p className="text-xs text-slate-500">Semester {s.semester}</p>
                    </div>
                    <div className="text-right">
                      {s.marks !== null ? (
                        <p className="font-bold text-amber-700">{s.marks}/100</p>
                      ) : (
                        <Badge variant="destructive" className="text-xs">Backlog</Badge>
                      )}
                      {s.grade && <Badge variant="outline" className={`text-xs ${getGradeColor(s.grade)}`}>{s.grade}</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <Award className="size-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm text-slate-500">No weak subjects - excellent performance!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Performance Highlights */}
      <div className="grid gap-4 lg:grid-cols-3">
        {highestMark && (
          <Card className="border-emerald-200/70">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Award className="size-5 text-emerald-600" />
                <p className="text-sm font-medium text-emerald-700">Highest Score</p>
              </div>
              <p className="text-2xl font-bold text-slate-900">{highestMark.marks}/100</p>
              <p className="text-sm text-slate-600">{highestMark.code} - {highestMark.name}</p>
              <p className="text-xs text-slate-500">Semester {highestMark.semester}</p>
            </CardContent>
          </Card>
        )}

        {lowestMark && (
          <Card className="border-amber-200/70">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Target className="size-5 text-amber-600" />
                <p className="text-sm font-medium text-amber-700">Lowest Score</p>
              </div>
              <p className="text-2xl font-bold text-slate-900">{lowestMark.marks}/100</p>
              <p className="text-sm text-slate-600">{lowestMark.code} - {lowestMark.name}</p>
              <p className="text-xs text-slate-500">Semester {lowestMark.semester}</p>
            </CardContent>
          </Card>
        )}

        <Card className="border-sky-200/70">
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="size-5 text-sky-600" />
              <p className="text-sm font-medium text-sky-700">Completion Rate</p>
            </div>
            <p className="text-2xl font-bold text-slate-900">{data.student.course_completion_percentage}%</p>
            <Progress value={data.student.course_completion_percentage} className="h-2 mt-2" />
            <p className="text-xs text-slate-500 mt-1">
              {data.student.total_credits_earned}/{data.student.total_credits_required} credits earned
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CGPA Progression */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <TrendingUp className="size-5" />
            Semester-wise CGPA Progression
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.semesterResults.map((sr, index) => {
              const prev = index > 0 ? data.semesterResults[index - 1] : null
              const change = prev ? sr.cgpa - prev.cgpa : 0
              return (
                <div key={sr.semester} className="flex items-center gap-4">
                  <span className="text-sm text-slate-500 w-20 shrink-0">Sem {sr.semester}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${(sr.cgpa / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-slate-900 w-12">{sr.cgpa.toFixed(2)}</span>
                      {index > 0 && (
                        <span className={`text-xs font-medium w-14 text-right ${change >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                          {change >= 0 ? "+" : ""}{change.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 w-12 shrink-0">SGPA {sr.sgpa.toFixed(2)}</span>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* AI-Powered Improvement Suggestions */}
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Lightbulb className="size-5 text-amber-500" />
            Academic Improvement Suggestions
          </CardTitle>
          <CardDescription>Personalized recommendations based on performance analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {suggestions.map((suggestion, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-slate-200/70 bg-slate-50/50 p-4">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 mt-0.5">
                  <span className="text-xs font-bold text-primary">{i + 1}</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{suggestion}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-center">
            <Link href="/chat">
              <Button className="gap-2">
                <Lightbulb className="size-4" />
                Ask AI for More Detailed Analysis
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
