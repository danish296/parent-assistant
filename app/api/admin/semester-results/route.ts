import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SemesterResultPayload = {
  id?: number;
  student_id: number;
  semester: number;
  sgpa: number;
  cgpa: number;
  total_credits: number;
  earned_credits: number;
  year: number;
  subject_wise_marks?: unknown;
  result_status?: string;
  remarks?: string | null;
};

function baseResultPayload(body: SemesterResultPayload) {
  return {
    student_id: body.student_id,
    semester: body.semester,
    sgpa: body.sgpa,
    cgpa: body.cgpa,
    total_credits: body.total_credits,
    earned_credits: body.earned_credits,
    year: body.year,
  };
}

function extendedResultPayload(body: SemesterResultPayload) {
  return {
    ...baseResultPayload(body),
    subject_wise_marks: body.subject_wise_marks ?? [],
    result_status: body.result_status ?? "Published",
    remarks: body.remarks ?? null,
  };
}

function missingColumnError(error: unknown, column: string) {
  if (!error || typeof error !== "object") return false;
  const maybeError = error as { code?: string; message?: string };
  return maybeError.code === "42703" && maybeError.message?.includes(column) === true;
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("semester_results")
      .select("*, students(id, name, registration_number)")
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
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const isBatch = Array.isArray(body);
    const rows: SemesterResultPayload[] = isBatch ? body : [body];

    const { data, error } = await supabase
      .from("semester_results")
      .insert(isBatch ? rows.map(extendedResultPayload) : extendedResultPayload(rows[0]))
      .select();

    if (
      error &&
      (missingColumnError(error, "subject_wise_marks") ||
        missingColumnError(error, "result_status") ||
        missingColumnError(error, "remarks"))
    ) {
      const retry = await supabase
        .from("semester_results")
        .insert(isBatch ? rows.map(baseResultPayload) : baseResultPayload(rows[0]))
        .select();

      if (retry.error) return NextResponse.json({ error: retry.error.message }, { status: 400 });
      return NextResponse.json({ data: isBatch ? retry.data : retry.data?.[0] ?? null, partial: true }, { status: 201 });
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data: isBatch ? data : data?.[0] ?? null }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const payload = extendedResultPayload(fields as SemesterResultPayload);
    const { data, error } = await supabase
      .from("semester_results")
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (
      error &&
      (missingColumnError(error, "subject_wise_marks") ||
        missingColumnError(error, "result_status") ||
        missingColumnError(error, "remarks"))
    ) {
      const retry = await supabase
        .from("semester_results")
        .update(baseResultPayload(fields as SemesterResultPayload))
        .eq("id", id)
        .select()
        .single();

      if (retry.error) return NextResponse.json({ error: retry.error.message }, { status: 400 });
      return NextResponse.json({ data: retry.data, partial: true });
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const { error } = await supabase.from("semester_results").delete().eq("id", id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
