import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type AttendancePayload = {
  id?: number;
  student_id: number;
  code: string;
  name: string;
  semester: number;
  total_classes: number;
  attended_classes: number;
  attendance_percentage?: number;
  credits?: number;
  status?: string;
};

function normalizeAttendance(item: AttendancePayload) {
  const totalClasses = Number(item.total_classes || 0);
  const attendedClasses = Number(item.attended_classes || 0);
  const computedPercentage =
    totalClasses > 0 ? Number(((attendedClasses / totalClasses) * 100).toFixed(2)) : 0;

  return {
    student_id: Number(item.student_id),
    code: item.code?.toUpperCase().trim(),
    name: item.name?.trim(),
    semester: Number(item.semester || 1),
    total_classes: totalClasses,
    attended_classes: attendedClasses,
    attendance_percentage:
      item.attendance_percentage !== undefined
        ? Number(item.attendance_percentage)
        : computedPercentage,
    credits: Number(item.credits || 3),
    status: item.status || "In Progress",
  };
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("subjects")
      .select("id, student_id, code, name, semester, status, total_classes, attended_classes, attendance_percentage, students(id, name, registration_number)")
      .order("id", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const items: AttendancePayload[] = Array.isArray(body) ? body : [body];

    const upserted = [];

    for (const rawItem of items) {
      const item = normalizeAttendance(rawItem);

      if (!item.student_id || !item.code || !item.name) {
        return NextResponse.json(
          { error: "student_id, code and name are required" },
          { status: 400 }
        );
      }

      const { data: existing, error: existingError } = await supabase
        .from("subjects")
        .select("id")
        .eq("student_id", item.student_id)
        .eq("code", item.code)
        .eq("semester", item.semester)
        .maybeSingle();

      if (existingError) {
        return NextResponse.json({ error: existingError.message }, { status: 400 });
      }

      if (existing?.id) {
        const { data, error } = await supabase
          .from("subjects")
          .update({
            total_classes: item.total_classes,
            attended_classes: item.attended_classes,
            attendance_percentage: item.attendance_percentage,
            name: item.name,
            status: item.status,
          })
          .eq("id", existing.id)
          .select()
          .single();

        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        upserted.push(data);
      } else {
        const { data, error } = await supabase.from("subjects").insert(item).select().single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        upserted.push(data);
      }
    }

    return NextResponse.json({ data: Array.isArray(body) ? upserted : upserted[0] }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const totalClasses = Number(fields.total_classes || 0);
    const attendedClasses = Number(fields.attended_classes || 0);
    const attendancePercentage =
      fields.attendance_percentage !== undefined
        ? Number(fields.attendance_percentage)
        : totalClasses > 0
          ? Number(((attendedClasses / totalClasses) * 100).toFixed(2))
          : 0;

    const { data, error } = await supabase
      .from("subjects")
      .update({
        ...fields,
        code: fields.code?.toUpperCase().trim(),
        name: fields.name?.trim(),
        total_classes: totalClasses,
        attended_classes: attendedClasses,
        attendance_percentage: attendancePercentage,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const { error } = await supabase.from("subjects").delete().eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
