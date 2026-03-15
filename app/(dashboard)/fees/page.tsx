"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CreditCard,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  IndianRupee,
  Award,
  Receipt,
} from "lucide-react"

interface Fee {
  id: number
  semester: number
  description: string
  amount: number
  paid_amount: number
  due_date: string | null
  paid_date: string | null
  status: string
  transaction_id: string | null
}

interface Scholarship {
  id: number
  name: string
  amount: number
  status: string
  awarded_date: string | null
  valid_until: string | null
}

interface FeesData {
  fees: Fee[]
  scholarships: Scholarship[]
  totalFees: number
  totalPaid: number
  pendingAmount: number
}

export default function FeesPage() {
  const [data, setData] = useState<FeesData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=fees")
        if (res.ok) {
          setData(await res.json())
        }
      } catch (error) {
        console.error("Failed to fetch fees:", error)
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

  const paidFees = data.fees.filter(f => f.status === "Paid")
  const pendingFees = data.fees.filter(f => f.status !== "Paid")

  function getStatusIcon(status: string) {
    switch (status) {
      case "Paid": return <CheckCircle2 className="size-4 text-green-600" />
      case "Partial": return <Clock className="size-4 text-amber-600" />
      case "Pending": return <AlertTriangle className="size-4 text-red-600" />
      default: return <Clock className="size-4" />
    }
  }

  function getStatusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
    switch (status) {
      case "Paid": return "default"
      case "Partial": return "secondary"
      case "Pending": return "destructive"
      default: return "outline"
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Fee Information</h1>
        <p className="mt-1 text-slate-600">Fee payment status, history, and scholarship details</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-sky-100">
                <IndianRupee className="size-6 text-sky-700" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Fees</p>
                <p className="text-2xl font-bold text-slate-900">Rs. {data.totalFees.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-100">
                <CheckCircle2 className="size-6 text-emerald-700" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Paid</p>
                <p className="text-2xl font-bold text-emerald-700">Rs. {data.totalPaid.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={data.pendingAmount > 0 ? "border-rose-200/70" : ""}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className={`flex size-12 items-center justify-center rounded-xl ${data.pendingAmount > 0 ? "bg-rose-100" : "bg-emerald-100"}`}>
                {data.pendingAmount > 0 ? (
                  <AlertTriangle className="size-6 text-rose-700" />
                ) : (
                  <CheckCircle2 className="size-6 text-emerald-700" />
                )}
              </div>
              <div>
                <p className="text-sm text-slate-600">Pending Amount</p>
                <p className={`text-2xl font-bold ${data.pendingAmount > 0 ? "text-rose-700" : "text-emerald-700"}`}>
                  Rs. {data.pendingAmount.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Fees Alert */}
      {pendingFees.length > 0 && (
        <Card className="border-rose-200/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-rose-700">
              <AlertTriangle className="size-5" />
              Pending Payments
            </CardTitle>
            <CardDescription className="text-slate-600">The following fees require immediate attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingFees.map((fee) => (
                <div key={fee.id} className="flex items-center justify-between rounded-lg border border-rose-200/60 bg-rose-50/70 p-4">
                  <div>
                    <p className="font-medium text-sm">{fee.description}</p>
                    <p className="text-xs text-slate-500">
                      Due: {fee.due_date || "N/A"}
                      {fee.status === "Partial" && ` | Paid: Rs. ${fee.paid_amount.toLocaleString()}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-rose-700">
                      Rs. {(fee.amount - fee.paid_amount).toLocaleString()}
                    </p>
                    <Badge variant={getStatusVariant(fee.status)} className="text-xs">
                      {fee.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="history">
        <TabsList>
          <TabsTrigger value="history">Payment History</TabsTrigger>
          <TabsTrigger value="scholarship">Scholarships</TabsTrigger>
        </TabsList>

        {/* Payment History */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="size-5" />
                Complete Payment History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Semester</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead className="text-right">Paid</TableHead>
                      <TableHead className="text-center">Due Date</TableHead>
                      <TableHead className="text-center">Paid Date</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead>Transaction ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.fees.map((fee) => (
                      <TableRow key={fee.id}>
                        <TableCell className="font-medium">{fee.semester}</TableCell>
                        <TableCell>{fee.description}</TableCell>
                        <TableCell className="text-right">Rs. {fee.amount.toLocaleString()}</TableCell>
                        <TableCell className="text-right">Rs. {fee.paid_amount.toLocaleString()}</TableCell>
                        <TableCell className="text-center text-sm">{fee.due_date || "-"}</TableCell>
                        <TableCell className="text-center text-sm">{fee.paid_date || "-"}</TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            {getStatusIcon(fee.status)}
                            <Badge variant={getStatusVariant(fee.status)} className="text-xs">
                              {fee.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fee.transaction_id || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Scholarships */}
        <TabsContent value="scholarship">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="size-5 text-amber-500" />
                Scholarship Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.scholarships.length > 0 ? (
                <div className="space-y-3">
                  {data.scholarships.map((s) => (
                    <div key={s.id} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Awarded: {s.awarded_date || "N/A"} | Valid until: {s.valid_until || "N/A"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-primary">Rs. {s.amount.toLocaleString()}</p>
                          <Badge variant={s.status === "Active" ? "default" : "secondary"}>
                            {s.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Award className="size-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-lg font-medium">No Scholarships</p>
                  <p className="text-sm text-muted-foreground">No scholarship records found. Check with the academic office for eligibility.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
