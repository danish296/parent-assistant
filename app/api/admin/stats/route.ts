import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Verify admin auth
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch all counts in parallel
    const [
      { count: studentCount },
      { count: parentCount },
      { count: subjectCount },
      { count: feeCount },
      { count: facultyCount },
      { count: notificationCount },
      { count: scholarshipCount },
      { data: fees },
      { data: pendingFees },
    ] = await Promise.all([
      supabase.from("students").select("*", { count: "exact", head: true }),
      supabase.from("parents").select("*", { count: "exact", head: true }),
      supabase.from("subjects").select("*", { count: "exact", head: true }),
      supabase.from("fees").select("*", { count: "exact", head: true }),
      supabase.from("faculty").select("*", { count: "exact", head: true }),
      supabase.from("notifications").select("*", { count: "exact", head: true }),
      supabase.from("scholarships").select("*", { count: "exact", head: true }),
      supabase.from("fees").select("amount, paid_amount"),
      supabase.from("fees").select("amount, paid_amount").neq("status", "Paid"),
    ]);

    const totalRevenue = (fees || []).reduce((sum, f) => sum + Number(f.paid_amount), 0);
    const pendingAmount = (pendingFees || []).reduce(
      (sum, f) => sum + (Number(f.amount) - Number(f.paid_amount)),
      0
    );

    return NextResponse.json({
      stats: {
        students: studentCount || 0,
        parents: parentCount || 0,
        subjects: subjectCount || 0,
        fees: feeCount || 0,
        faculty: facultyCount || 0,
        notifications: notificationCount || 0,
        scholarships: scholarshipCount || 0,
        totalRevenue,
        pendingAmount,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
