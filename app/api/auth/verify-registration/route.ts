import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { registrationNumber } = await request.json();

    if (!registrationNumber || typeof registrationNumber !== "string") {
      return NextResponse.json(
        { error: "Registration number is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: student, error } = await supabase
      .from("students")
      .select("id, name, department, program")
      .eq("registration_number", registrationNumber.trim().toUpperCase())
      .single();

    if (error || !student) {
      return NextResponse.json(
        { error: "Invalid registration number. Student not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      studentId: student.id,
      studentName: student.name,
      department: student.department,
      program: student.program,
    });
  } catch (error) {
    console.error("Registration verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
