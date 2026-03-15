import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const { phone, otp, studentId } = await request.json();

    if (!phone || !otp || !studentId) {
      return NextResponse.json(
        { error: "Phone, OTP, and student ID are required" },
        { status: 400 }
      );
    }

    const normalizedPhone = phone.replace(/[\s\-\(\)]/g, "").replace(/^\+91/, "");

    const supabase = await createClient();

    // Find matching OTP session
    const { data: otpSession, error: otpError } = await supabase
      .from("otp_sessions")
      .select("*")
      .eq("phone", normalizedPhone)
      .eq("otp", otp)
      .eq("student_id", studentId)
      .eq("verified", false)
      .single();

    if (otpError || !otpSession) {
      return NextResponse.json(
        { error: "Invalid OTP. Please try again." },
        { status: 401 }
      );
    }

    // Check expiry
    if (new Date(otpSession.expires_at) < new Date()) {
      await supabase.from("otp_sessions").delete().eq("id", otpSession.id);
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 401 }
      );
    }

    // Mark as verified
    await supabase
      .from("otp_sessions")
      .update({ verified: true })
      .eq("id", otpSession.id);

    // Get student and parent info for session
    const { data: student } = await supabase
      .from("students")
      .select("*")
      .eq("id", studentId)
      .single();

    const { data: parent } = await supabase
      .from("parents")
      .select("*")
      .eq("student_id", studentId)
      .eq("phone", normalizedPhone)
      .single();

    if (!student || !parent) {
      return NextResponse.json(
        { error: "Student or parent record not found." },
        { status: 404 }
      );
    }

    // Create JWT session
    const token = await createSession({
      studentId: student.id,
      registrationNumber: student.registration_number,
      studentName: student.name,
      parentName: parent.name,
      parentPhone: parent.phone,
    });

    // Clean up OTP records
    await supabase.from("otp_sessions").delete().eq("phone", normalizedPhone);

    return NextResponse.json({
      success: true,
      token,
      studentName: student.name,
      parentName: parent.name,
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
