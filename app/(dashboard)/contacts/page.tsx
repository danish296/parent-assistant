"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Users,
  Loader2,
  Mail,
  Phone,
  MapPin,
  UserCheck,
  Building2,
  GraduationCap,
} from "lucide-react"

interface Faculty {
  id: number
  name: string
  designation: string
  department: string
  email: string
  phone: string | null
  office: string | null
  specialization: string | null
}

interface ContactsData {
  classAdvisor: {
    name: string
    email: string
    phone: string
  }
  departmentFaculty: Faculty[]
  otherFaculty: Faculty[]
  academicOffice: {
    email: string
    phone: string
    address: string
  }
}

export default function ContactsPage() {
  const [data, setData] = useState<ContactsData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/student?section=contacts")
        if (res.ok) {
          setData(await res.json())
        }
      } catch (error) {
        console.error("Failed to fetch contacts:", error)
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

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Contacts</h1>
        <p className="mt-1 text-slate-600">Faculty and administrative contact information</p>
      </div>

      {/* Class Advisor Card */}
      <Card className="border-slate-200/70 bg-white/80">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="size-5 text-slate-900" />
            Class Advisor
          </CardTitle>
          <CardDescription className="text-slate-600">Your child&apos;s assigned class advisor for academic guidance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-slate-900/10">
              <GraduationCap className="size-8 text-slate-900" />
            </div>
            <div className="space-y-1 flex-1">
              <p className="text-lg font-bold text-slate-900">{data.classAdvisor.name}</p>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="size-4" />
                <a href={`mailto:${data.classAdvisor.email}`} className="hover:text-slate-900 hover:underline">
                  {data.classAdvisor.email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="size-4" />
                <a href={`tel:${data.classAdvisor.phone}`} className="hover:text-slate-900 hover:underline">
                  {data.classAdvisor.phone}
                </a>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Academic Office */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="size-5" />
            Academic Office
          </CardTitle>
          <CardDescription className="text-slate-600">For general academic queries, fee-related issues, and official correspondence</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-slate-200/70 bg-slate-50/70 p-3">
              <Mail className="size-5 text-slate-900 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <a href={`mailto:${data.academicOffice.email}`} className="text-sm font-medium hover:text-slate-900 hover:underline">
                  {data.academicOffice.email}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200/70 bg-slate-50/70 p-3">
              <Phone className="size-5 text-slate-900 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <a href={`tel:${data.academicOffice.phone}`} className="text-sm font-medium hover:text-slate-900 hover:underline">
                  {data.academicOffice.phone}
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200/70 bg-slate-50/70 p-3">
              <MapPin className="size-5 text-slate-900 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Address</p>
                <p className="text-sm font-medium text-slate-900">{data.academicOffice.address}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Department Faculty */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5" />
            Department Faculty
          </CardTitle>
          <CardDescription className="text-slate-600">Faculty members in your child&apos;s department</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {data.departmentFaculty.map((f) => (
              <div key={f.id} className="rounded-lg border border-slate-200/70 bg-white/80 p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-900/10">
                    <GraduationCap className="size-5 text-slate-900" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm text-slate-900">{f.name}</p>
                    <Badge variant="outline" className="text-xs mt-0.5">{f.designation}</Badge>
                    {f.specialization && (
                      <p className="text-xs text-slate-500 mt-1">{f.specialization}</p>
                    )}
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Mail className="size-3" />
                        <a href={`mailto:${f.email}`} className="hover:text-slate-900 hover:underline truncate">
                          {f.email}
                        </a>
                      </div>
                      {f.phone && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone className="size-3" />
                          <a href={`tel:${f.phone}`} className="hover:text-slate-900 hover:underline">
                            {f.phone}
                          </a>
                        </div>
                      )}
                      {f.office && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="size-3" />
                          <span>{f.office}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Other Department Faculty */}
      {data.otherFaculty.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-5" />
              Other Department Faculty
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {data.otherFaculty.map((f) => (
                <div key={f.id} className="rounded-lg border border-slate-200/70 bg-white/80 p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-100">
                      <GraduationCap className="size-5 text-slate-500" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-slate-900">{f.name}</p>
                      <Badge variant="outline" className="text-xs mt-0.5">{f.designation}</Badge>
                      <p className="text-xs text-slate-500 mt-0.5">{f.department}</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Mail className="size-3" />
                          <a href={`mailto:${f.email}`} className="hover:text-slate-900 hover:underline truncate">
                            {f.email}
                          </a>
                        </div>
                        {f.phone && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Phone className="size-3" />
                            <a href={`tel:${f.phone}`} className="hover:text-slate-900 hover:underline">
                              {f.phone}
                            </a>
                          </div>
                        )}
                        {f.office && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="size-3" />
                            <span>{f.office}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
