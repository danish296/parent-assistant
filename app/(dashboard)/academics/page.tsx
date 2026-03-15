"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  GraduationCap,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Loader2,
  Award,
  BookOpen,
  Star,
  Target,
} from "lucide-react"

interface Subject {
  code: string
  name: string
  semester: number
  credits: number
  grade: string | null
  marks: number | null
  max_marks: number
  status: string
  is_backlog: number
  is_repeated: number
  attendance_percentage: number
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

export default function AcademicsPage() {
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

  const semesters = [...new Set(data.subjects.map(s => s.semester))].sort()

  function getGradeColor(grade: string | null) {
    if (!grade) return "text-muted-foreground"
    if (["A+", "A"].includes(grade)) return "text-green-600 dark:text-green-400"
    if (["B+", "B"].includes(grade)) return "text-blue-600 dark:text-blue-400"
    if (["C+", "C"].includes(grade)) return "text-amber-600 dark:text-amber-400"
    return "text-red-600 dark:text-red-400"
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Academic Performance</h1>
        <p className="mt-1 text-slate-600">Detailed academic records and performance analysis</p>
      </div>

      {/* Key Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100">
                <TrendingUp className="size-6 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Current CGPA</p>
                <p className="text-2xl font-bold text-slate-900">{data.student.current_cgpa}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100">
                <BookOpen className="size-6 text-sky-700" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Credits Earned</p>
                <p className="text-2xl font-bold text-slate-900">{data.student.total_credits_earned}/{data.student.total_credits_required}</p>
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
                <p className="text-sm text-slate-600">Backlogs</p>
                <p className="text-2xl font-bold text-slate-900">{data.backlogs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-100">
                <Target className="size-6 text-indigo-700" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Completion</p>
                <p className="text-2xl font-bold text-slate-900">{data.student.course_completion_percentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Completion Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <GraduationCap className="size-5" />
            Course Completion Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Progress</span>
              <span className="font-semibold text-slate-900">{data.student.total_credits_earned} / {data.student.total_credits_required} credits</span>
            </div>
            <Progress value={data.student.course_completion_percentage} className="h-4" />
            <p className="text-xs text-slate-500">
              {data.student.total_credits_required - data.student.total_credits_earned} credits remaining
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="cgpa">
        <TabsList>
          <TabsTrigger value="cgpa">CGPA Trend</TabsTrigger>
          <TabsTrigger value="subjects">Subject Marks</TabsTrigger>
          <TabsTrigger value="insights">Performance Insights</TabsTrigger>
          <TabsTrigger value="backlogs">Backlogs</TabsTrigger>
        </TabsList>

        {/* CGPA Trend */}
        <TabsContent value="cgpa">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Semester-wise Performance</CardTitle>
                <CardDescription>SGPA and cumulative CGPA across semesters</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {data.semesterResults.map((sr) => (
                    <div key={sr.semester} className="rounded-lg border p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="font-medium text-sm">Semester {sr.semester}</span>
                          <span className="text-xs text-muted-foreground ml-2">({sr.year})</span>
                        </div>
                        <div className="flex gap-3">
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">SGPA</p>
                            <p className="font-bold text-primary">{sr.sgpa.toFixed(2)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-muted-foreground">CGPA</p>
                            <p className="font-bold">{sr.cgpa.toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{ width: `${(sr.sgpa / 10) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Credits: {sr.earned_credits}/{sr.total_credits}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Year-wise CGPA</CardTitle>
              </CardHeader>
              <CardContent>
                {(() => {
                  const years = [...new Set(data.semesterResults.map(s => s.year))].sort()
                  return (
                    <div className="space-y-4">
                      {years.map((year) => {
                        const yearResults = data.semesterResults.filter(s => s.year === year)
                        const avgCgpa = yearResults.reduce((sum, s) => sum + s.cgpa, 0) / yearResults.length
                        return (
                          <div key={year} className="rounded-lg border p-4 text-center">
                            <p className="text-sm text-muted-foreground mb-1">Academic Year {year}</p>
                            <p className="text-3xl font-bold text-primary">{avgCgpa.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {yearResults.map(s => `Sem ${s.semester}`).join(", ")}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Subject-wise Marks */}
        <TabsContent value="subjects">
          <Card>
            <CardHeader>
              <CardTitle>Subject-wise Marks & Grades</CardTitle>
            </CardHeader>
            <CardContent>
              {semesters.map((sem) => (
                <div key={sem} className="mb-6 last:mb-0">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">Semester {sem}</h3>
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Code</TableHead>
                          <TableHead>Subject</TableHead>
                          <TableHead className="text-center">Credits</TableHead>
                          <TableHead className="text-center">Marks</TableHead>
                          <TableHead className="text-center">Grade</TableHead>
                          <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.subjects.filter(s => s.semester === sem).map((s) => (
                          <TableRow key={`${s.code}-${s.semester}-${s.status}`}>
                            <TableCell className="font-medium">{s.code}</TableCell>
                            <TableCell>{s.name}</TableCell>
                            <TableCell className="text-center">{s.credits}</TableCell>
                            <TableCell className="text-center">
                              {s.marks !== null ? `${s.marks}/${s.max_marks}` : "-"}
                            </TableCell>
                            <TableCell className={`text-center font-bold ${getGradeColor(s.grade)}`}>
                              {s.grade || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <Badge
                                variant={
                                  s.status === "Completed" ? "default"
                                  : s.status === "In Progress" ? "secondary"
                                  : s.status === "Backlog" ? "destructive"
                                  : "outline"
                                }
                              >
                                {s.status}
                                {s.is_repeated ? " (R)" : ""}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Insights */}
        <TabsContent value="insights">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600 dark:text-green-400">
                  <Star className="size-5" />
                  Strong Subjects
                </CardTitle>
                <CardDescription>Subjects with marks 85 and above</CardDescription>
              </CardHeader>
              <CardContent>
                {data.strongSubjects.length > 0 ? (
                  <div className="space-y-2">
                    {data.strongSubjects.map((s, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{s.code} - {s.name}</p>
                          <p className="text-xs text-muted-foreground">Semester {s.semester}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600 dark:text-green-400">{s.marks}/100</p>
                          <Badge variant="outline" className="text-xs">{s.grade}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No strong subjects recorded yet</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <TrendingDown className="size-5" />
                  Areas for Improvement
                </CardTitle>
                <CardDescription>Subjects with marks below 70 or backlogs</CardDescription>
              </CardHeader>
              <CardContent>
                {data.weakSubjects.length > 0 ? (
                  <div className="space-y-2">
                    {data.weakSubjects.map((s, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-3">
                        <div>
                          <p className="text-sm font-medium">{s.code} - {s.name}</p>
                          <p className="text-xs text-muted-foreground">Semester {s.semester}</p>
                        </div>
                        <div className="text-right">
                          {s.marks !== null ? (
                            <p className="font-bold text-amber-600 dark:text-amber-400">{s.marks}/100</p>
                          ) : (
                            <Badge variant="destructive" className="text-xs">Backlog</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No weak subjects - keep it up!</p>
                )}

                {/* Improvement Suggestions */}
                <div className="mt-4 rounded-lg bg-muted/50 p-3">
                  <p className="text-sm font-medium mb-2">Improvement Suggestions:</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc pl-4">
                    {data.backlogs.length > 0 && (
                      <li>Clear backlog subjects by attending extra coaching classes and solving previous year papers.</li>
                    )}
                    {data.weakSubjects.length > 0 && (
                      <li>Focus on understanding fundamentals in weak subjects. Consider group study sessions.</li>
                    )}
                    <li>Maintain consistent study schedule and attend all classes regularly.</li>
                    <li>Consult with the class advisor for personalized academic guidance.</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Backlogs */}
        <TabsContent value="backlogs">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="size-5 text-red-500" />
                Backlog & Repeated Subjects
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.backlogs.length > 0 ? (
                <div className="space-y-3">
                  {data.backlogs.map((s, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-red-200 dark:border-red-900 p-4">
                      <div>
                        <p className="font-medium">{s.code} - {s.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Originally: Semester {s.semester} | Credits: {s.credits}
                        </p>
                        {s.is_repeated === 1 && (
                          <Badge variant="secondary" className="mt-1 text-xs">Repeated</Badge>
                        )}
                      </div>
                      <Badge variant="destructive">Backlog</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="size-12 text-green-500 mx-auto mb-3" />
                  <p className="text-lg font-medium">No Backlogs!</p>
                  <p className="text-sm text-muted-foreground">All subjects cleared successfully.</p>
                </div>
              )}

              {data.incompleteSubjects.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-muted-foreground mb-3">Currently In Progress</h3>
                  <div className="space-y-2">
                    {data.incompleteSubjects.map((s, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="text-sm font-medium">{s.code} - {s.name}</p>
                          <p className="text-xs text-muted-foreground">Semester {s.semester} | Credits: {s.credits}</p>
                        </div>
                        <Badge variant="secondary">In Progress</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
