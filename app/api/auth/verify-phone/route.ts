import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const { studentId, phone } = await request.json();

    if (!studentId || !phone) {
      return NextResponse.json(
        { error: "Student ID and phone number are required" },
        { status: 400 }
      );
    }

    // Normalize phone: strip spaces, dashes, and country code prefix
    const normalizedPhone = phone.replace(/[\s\-\(\)]/g, "").replace(/^\+91/, "");

    const supabase = await createClient();
    const { data: parent, error } = await supabase
      .from("parents")
      .select("id, name, phone, relationship")
      .eq("student_id", studentId)
      .eq("phone", normalizedPhone)
      .single();

    if (error || !parent) {
      return NextResponse.json(
        { error: "Phone number does not match any registered parent for this student." },
        { status: 404 }
      );
    }

    // Generate OTP (6 digits)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP (expires in 5 minutes)
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

    // Delete existing OTP sessions for this phone
    await supabase.from("otp_sessions").delete().eq("phone", normalizedPhone);

    // Insert new OTP session
    await supabase.from("otp_sessions").insert({
      phone: normalizedPhone,
      otp,
      student_id: studentId,
      expires_at: expiresAt,
    });

    // In production, you'd send OTP via SMS. For demo, we return it.
    console.log(`[OTP] Sent OTP ${otp} to phone ${normalizedPhone}`);

    return NextResponse.json({
      success: true,
      parentName: parent.name,
      relationship: parent.relationship,
      // DEMO ONLY: In production, remove this line and send via SMS
      otp: otp,
      message: `OTP sent to ${normalizedPhone.slice(0, 3)}****${normalizedPhone.slice(-3)}`,
    });
  } catch (error) {
    console.error("Phone verification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
