import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type CalendarPayload = {
  id?: number;
  title: string;
  event_date: string;
  category: string;
  description?: string | null;
};

function isMissingTableError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const maybeError = error as { code?: string; message?: string };
  return maybeError.code === "42P01" || maybeError.message?.toLowerCase().includes("academic_calendar") === true;
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await supabase
      .from("academic_calendar")
      .select("*")
      .order("event_date", { ascending: true })
      .order("id", { ascending: false });

    if (error && isMissingTableError(error)) {
      const fallback = await supabase
        .from("notifications")
        .select("id, title, message, type, date")
        .is("student_id", null)
        .order("date", { ascending: true })
        .order("id", { ascending: false });

      if (fallback.error) return NextResponse.json({ error: fallback.error.message }, { status: 500 });

      const mapped = (fallback.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        event_date: item.date,
        category: item.type || "general",
        description: item.message,
      }));

      return NextResponse.json({ data: mapped, fallback: "notifications" });
    }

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
    const isBatch = Array.isArray(body);
    const rows: CalendarPayload[] = (isBatch ? body : [body]).map((item: CalendarPayload) => ({
      title: item.title,
      event_date: item.event_date,
      category: item.category || "general",
      description: item.description ?? null,
    }));
    const { data, error } = await supabase.from("academic_calendar").insert(isBatch ? rows : rows[0]).select();

    if (error && isMissingTableError(error)) {
      const fallbackRows = rows.map((item) => ({
        student_id: null,
        title: item.title,
        message: item.description || item.title,
        type: item.category || "general",
        date: item.event_date,
      }));

      const fallback = await supabase
        .from("notifications")
        .insert(isBatch ? fallbackRows : fallbackRows[0])
        .select("id, title, message, type, date");

      if (fallback.error) return NextResponse.json({ error: fallback.error.message }, { status: 400 });

      const mapped = (fallback.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        event_date: item.date,
        category: item.type || "general",
        description: item.message,
      }));

      return NextResponse.json({ data: isBatch ? mapped : mapped[0] ?? null, fallback: "notifications" }, { status: 201 });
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
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const { id, ...fields } = body as CalendarPayload;
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const payload = {
      title: fields.title,
      event_date: fields.event_date,
      category: fields.category || "general",
      description: fields.description ?? null,
    };

    const { data, error } = await supabase
      .from("academic_calendar")
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (error && isMissingTableError(error)) {
      const fallback = await supabase
        .from("notifications")
        .update({
          title: payload.title,
          message: payload.description || payload.title,
          type: payload.category,
          date: payload.event_date,
        })
        .eq("id", id)
        .is("student_id", null)
        .select("id, title, message, type, date")
        .single();

      if (fallback.error) return NextResponse.json({ error: fallback.error.message }, { status: 400 });

      return NextResponse.json({
        data: {
          id: fallback.data.id,
          title: fallback.data.title,
          event_date: fallback.data.date,
          category: fallback.data.type || "general",
          description: fallback.data.message,
        },
        fallback: "notifications",
      });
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
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await request.json();
    if (!id) return NextResponse.json({ error: "ID is required" }, { status: 400 });

    const { error } = await supabase.from("academic_calendar").delete().eq("id", id);

    if (error && isMissingTableError(error)) {
      const fallback = await supabase.from("notifications").delete().eq("id", id).is("student_id", null);
      if (fallback.error) return NextResponse.json({ error: fallback.error.message }, { status: 400 });
      return NextResponse.json({ success: true, fallback: "notifications" });
    }

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
