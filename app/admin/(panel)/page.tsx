"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCircle, BookOpen, DollarSign, Contact, Bell, Award, BarChart3, IndianRupee } from "lucide-react";

interface Stats {
  students: number;
  parents: number;
  subjects: number;
  fees: number;
  faculty: number;
  notifications: number;
  scholarships: number;
  totalRevenue: number;
  pendingAmount: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.stats) setStats(data.stats);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Students", value: stats?.students, icon: Users, bg: "bg-slate-100" },
    { label: "Total Parents", value: stats?.parents, icon: UserCircle, bg: "bg-slate-100" },
    { label: "Subjects", value: stats?.subjects, icon: BookOpen, bg: "bg-slate-100" },
    { label: "Faculty", value: stats?.faculty, icon: Contact, bg: "bg-slate-100" },
    { label: "Fee Records", value: stats?.fees, icon: DollarSign, bg: "bg-slate-100" },
    { label: "Notifications", value: stats?.notifications, icon: Bell, bg: "bg-slate-100" },
    { label: "Scholarships", value: stats?.scholarships, icon: Award, bg: "bg-slate-100" },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          Overview of your institution&apos;s data
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500 font-medium">
                      {card.label}
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      {loading ? (
                        <span className="inline-block w-12 h-7 bg-slate-100 animate-pulse rounded" />
                      ) : (
                        card.value ?? 0
                      )}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${card.bg}`}>
                    <Icon className="h-5 w-5 text-slate-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Revenue Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <IndianRupee className="h-4 w-4" />
              Total Revenue Collected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">
              {loading ? (
                <span className="inline-block w-32 h-9 bg-slate-100 animate-pulse rounded" />
              ) : (
                `Rs. ${(stats?.totalRevenue || 0).toLocaleString()}`
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Pending Fees
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">
              {loading ? (
                <span className="inline-block w-32 h-9 bg-slate-100 animate-pulse rounded" />
              ) : (
                `Rs. ${(stats?.pendingAmount || 0).toLocaleString()}`
              )}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
