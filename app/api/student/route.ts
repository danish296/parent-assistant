import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const section = searchParams.get("section") || "overview";
    const supabase = await createClient();
    const studentId = session.studentId;

    switch (section) {
      case "overview": {
        const [
          { data: student },
          { data: subjects },
          { data: semesterResults },
          { data: pendingFees },
          { data: notifications },
        ] = await Promise.all([
          supabase.from("students").select("*").eq("id", studentId).single(),
          supabase.from("subjects").select("*").eq("student_id", studentId).order("semester").order("code"),
          supabase.from("semester_results").select("*").eq("student_id", studentId).order("semester"),
          supabase.from("fees").select("*").eq("student_id", studentId).neq("status", "Paid"),
          supabase.from("notifications").select("*").or(`student_id.eq.${studentId},student_id.is.null`).order("date", { ascending: false }).limit(5),
        ]);

        const allSubjects = subjects || [];
        const backlogs = allSubjects.filter(s => s.is_backlog === true);

        // Calculate overall attendance
        const activeSubjects = allSubjects.filter(s => s.status === "In Progress" || s.status === "Completed");
        const totalAttended = activeSubjects.reduce((sum, s) => sum + (s.attended_classes || 0), 0);
        const totalClasses = activeSubjects.reduce((sum, s) => sum + (s.total_classes || 0), 0);
        const overallAttendance = totalClasses > 0
          ? parseFloat(((totalAttended / totalClasses) * 100).toFixed(1))
          : 0;

        return NextResponse.json({
          student,
          subjects: allSubjects,
          semesterResults: semesterResults || [],
          pendingFees: pendingFees || [],
          notifications: notifications || [],
          backlogs,
          overallAttendance,
        });
      }

      case "attendance": {
        const { data: subjects } = await supabase
          .from("subjects")
          .select("code, name, semester, attendance_percentage, total_classes, attended_classes, status")
          .eq("student_id", studentId)
          .order("semester")
          .order("code");

        const allSubjects = subjects || [];

        // Calculate attendance by semester in JS
        const semesterMap = new Map<number, { attended: number; total: number }>();
        allSubjects.forEach(s => {
          const existing = semesterMap.get(s.semester) || { attended: 0, total: 0 };
          existing.attended += s.attended_classes || 0;
          existing.total += s.total_classes || 0;
          semesterMap.set(s.semester, existing);
        });
        const attendanceBySemester = Array.from(semesterMap.entries())
          .sort(([a], [b]) => a - b)
          .map(([semester, data]) => ({
            semester,
            attended: data.attended,
            total: data.total,
            percentage: data.total > 0 ? parseFloat(((data.attended / data.total) * 100).toFixed(1)) : 0,
          }));

        // Overall attendance
        const totalAttended = allSubjects.reduce((sum, s) => sum + (s.attended_classes || 0), 0);
        const totalClasses = allSubjects.reduce((sum, s) => sum + (s.total_classes || 0), 0);

        // Low attendance subjects
        const lowAttendance = allSubjects.filter(
          s => Number(s.attendance_percentage) < 80 && (s.status === "In Progress" || s.status === "Backlog")
        ).sort((a, b) => Number(a.attendance_percentage) - Number(b.attendance_percentage));

        return NextResponse.json({
          subjects: allSubjects,
          attendanceBySemester,
          overallAttendance: totalClasses > 0
            ? parseFloat(((totalAttended / totalClasses) * 100).toFixed(1))
            : 0,
          lowAttendance,
        });
      }

      case "academics": {
        const [
          { data: student },
          { data: subjects },
          { data: semesterResults },
        ] = await Promise.all([
          supabase.from("students").select("current_cgpa, total_credits_earned, total_credits_required, course_completion_percentage").eq("id", studentId).single(),
          supabase.from("subjects").select("*").eq("student_id", studentId).order("semester").order("code"),
          supabase.from("semester_results").select("*").eq("student_id", studentId).order("semester"),
        ]);

        const allSubjects = subjects || [];
        const backlogs = allSubjects.filter(s => s.is_backlog === true);
        const repeatedSubjects = allSubjects.filter(s => s.is_repeated === true);
        const incompleteSubjects = allSubjects.filter(s => s.status === "In Progress");

        // Strong subjects (marks >= 85)
        const strongSubjects = allSubjects
          .filter(s => s.marks !== null && s.marks >= 85 && s.grade !== null)
          .sort((a, b) => (b.marks || 0) - (a.marks || 0))
          .map(s => ({ code: s.code, name: s.name, grade: s.grade, marks: s.marks, semester: s.semester }));

        // Weak subjects (marks < 70 or backlog)
        const weakSubjects = allSubjects
          .filter(s => (s.marks !== null && s.marks < 70) || s.is_backlog === true)
          .sort((a, b) => (a.marks || 0) - (b.marks || 0))
          .map(s => ({ code: s.code, name: s.name, grade: s.grade, marks: s.marks, semester: s.semester }));

        return NextResponse.json({
          student,
          subjects: allSubjects,
          semesterResults: semesterResults || [],
          backlogs,
          repeatedSubjects,
          incompleteSubjects,
          strongSubjects,
          weakSubjects,
        });
      }

      case "fees": {
        const [
          { data: fees },
          { data: scholarships },
        ] = await Promise.all([
          supabase.from("fees").select("*").eq("student_id", studentId).order("semester", { ascending: false }).order("id"),
          supabase.from("scholarships").select("*").eq("student_id", studentId),
        ]);

        const allFees = fees || [];
        const totalFees = allFees.reduce((sum, f) => sum + Number(f.amount), 0);
        const totalPaid = allFees.reduce((sum, f) => sum + Number(f.paid_amount), 0);
        const pendingAmount = totalFees - totalPaid;

        return NextResponse.json({
          fees: allFees,
          scholarships: scholarships || [],
          totalFees,
          totalPaid,
          pendingAmount,
        });
      }

      case "notifications": {
        const { data: notifications } = await supabase
          .from("notifications")
          .select("*")
          .or(`student_id.eq.${studentId},student_id.is.null`)
          .order("date", { ascending: false });

        return NextResponse.json({ notifications: notifications || [] });
      }

      case "contacts": {
        const [
          { data: student },
          { data: faculty },
        ] = await Promise.all([
          supabase.from("students").select("class_advisor, class_advisor_email, class_advisor_phone, department").eq("id", studentId).single(),
          supabase.from("faculty").select("*").order("department").order("name"),
        ]);

        if (!student) {
          return NextResponse.json({ error: "Student not found" }, { status: 404 });
        }

        const allFaculty = faculty || [];

        // Group by department
        const departmentFaculty = allFaculty.filter(f => f.department === student.department);
        const otherFaculty = allFaculty.filter(f => f.department !== student.department);

        return NextResponse.json({
          classAdvisor: {
            name: student.class_advisor,
            email: student.class_advisor_email,
            phone: student.class_advisor_phone,
          },
          departmentFaculty,
          otherFaculty,
          academicOffice: {
            email: "academic.office@university.edu",
            phone: "+91-9876500001",
            address: "Admin Block, Room 105",
          },
        });
      }

      default:
        return NextResponse.json({ error: "Invalid section" }, { status: 400 });
    }
  } catch (error) {
    console.error("Student data error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
