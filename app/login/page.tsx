"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, ArrowRight, Phone, Shield, CheckCircle2, Loader2, ArrowLeft, KeyRound } from "lucide-react"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

type Step = "registration" | "phone" | "otp"

export default function LoginPage() {
  const router = useRouter()
  const { refreshSession } = useAuth()
  const [step, setStep] = useState<Step>("registration")
  const [isLoading, setIsLoading] = useState(false)

  // Form data
  const [registrationNumber, setRegistrationNumber] = useState("")
  const [studentId, setStudentId] = useState<number | null>(null)
  const [studentName, setStudentName] = useState("")
  const [department, setDepartment] = useState("")
  const [phone, setPhone] = useState("")
  const [parentName, setParentName] = useState("")
  const [otp, setOtp] = useState("")
  const [demoOtp, setDemoOtp] = useState("")

  async function handleVerifyRegistration(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/verify-registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationNumber: registrationNumber.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Verification failed")
        return
      }

      setStudentId(data.studentId)
      setStudentName(data.studentName)
      setDepartment(data.department)
      setStep("phone")
      toast.success(`Student found: ${data.studentName}`)
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleVerifyPhone(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/verify-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId, phone: phone.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "Phone verification failed")
        return
      }

      setParentName(data.parentName)
      setDemoOtp(data.otp) // Demo only - in production this would be sent via SMS
      setStep("otp")
      toast.success(data.message)
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    if (otp.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP")
      return
    }
    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.trim(), otp, studentId }),
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || "OTP verification failed")
        return
      }

      toast.success("Authentication successful! Redirecting...")
      await refreshSession()
      router.push("/dashboard")
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const steps = [
    { key: "registration", label: "Registration", icon: GraduationCap },
    { key: "phone", label: "Phone", icon: Phone },
    { key: "otp", label: "OTP", icon: Shield },
  ]

  const currentStepIndex = steps.findIndex(s => s.key === step)

  return (
    <div className="relative min-h-screen flex flex-col bg-[#fafafa]">
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            repeating-linear-gradient(45deg, rgba(0, 0, 0, 0.1) 0, rgba(0, 0, 0, 0.1) 1px, transparent 1px, transparent 20px),
            repeating-linear-gradient(-45deg, rgba(0, 0, 0, 0.1) 0, rgba(0, 0, 0, 0.1) 1px, transparent 1px, transparent 20px)
          `,
          backgroundSize: "40px 40px",
        }}
      />
      {/* Header */}
      <header className="relative z-10 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
              <GraduationCap className="size-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">EduParent AI</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Step Indicator */}
          <div className="mb-8 flex items-center justify-center gap-2">
            {steps.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <div
                  className={`flex size-10 items-center justify-center rounded-full border-2 transition-colors ${
                    i < currentStepIndex
                      ? "border-primary bg-primary text-primary-foreground"
                      : i === currentStepIndex
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-muted-foreground/30 bg-muted text-muted-foreground"
                  }`}
                >
                  {i < currentStepIndex ? (
                    <CheckCircle2 className="size-5" />
                  ) : (
                    <s.icon className="size-5" />
                  )}
                </div>
                {i < steps.length - 1 && (
                  <div
                    className={`h-0.5 w-8 sm:w-12 ${
                      i < currentStepIndex ? "bg-primary" : "bg-muted-foreground/30"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Step 1: Registration Number */}
          {step === "registration" && (
            <Card>
              <CardHeader className="text-center">
                <CardTitle className="text-2xl">Parent Verification</CardTitle>
                <CardDescription>
                  Enter your child&apos;s registration number to begin the verification process.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerifyRegistration} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="registration">Student Registration Number</Label>
                    <Input
                      id="registration"
                      placeholder="e.g., 2022CSE001"
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value.toUpperCase())}
                      required
                      autoFocus
                      className="uppercase"
                    />
                    <p className="text-xs text-muted-foreground">
                      Demo accounts: 2022CSE001 (Rahul Sharma) or 2023ECE015 (Priya Patel)
                    </p>
                  </div>
                  <Button type="submit" className="w-full gap-2" disabled={isLoading || !registrationNumber.trim()}>
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <ArrowRight className="size-4" />
                    )}
                    Verify Registration
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Phone Verification */}
          {step === "phone" && (
            <Card>
              <CardHeader className="text-center">
                <div className="mb-2 mx-auto flex size-12 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle2 className="size-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Student Verified</CardTitle>
                <CardDescription>
                  <span className="font-medium text-foreground">{studentName}</span>
                  <br />
                  {department}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerifyPhone} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Registered Parent Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="e.g., 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      required
                      autoFocus
                      maxLength={10}
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter the 10-digit phone number registered with the institution.
                    </p>
                  </div>
                  <Button type="submit" className="w-full gap-2" disabled={isLoading || phone.length < 10}>
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Phone className="size-4" />
                    )}
                    Send OTP
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full gap-2"
                    onClick={() => {
                      setStep("registration")
                      setPhone("")
                    }}
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 3: OTP Verification */}
          {step === "otp" && (
            <Card>
              <CardHeader className="text-center">
                <div className="mb-2 mx-auto flex size-12 items-center justify-center rounded-full bg-blue-100">
                  <KeyRound className="size-6 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Enter OTP</CardTitle>
                <CardDescription>
                  Hello <span className="font-medium text-foreground">{parentName}</span>, an OTP has been sent to your registered phone number ending in ***{phone.slice(-3)}.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  {/* Demo OTP Display */}
                  {demoOtp && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center">
                      <p className="text-xs text-amber-600 mb-1">Demo Mode - OTP for testing:</p>
                      <p className="text-2xl font-bold tracking-[0.5em] text-amber-700">{demoOtp}</p>
                    </div>
                  )}

                  <div className="flex justify-center">
                    <InputOTP
                      maxLength={6}
                      value={otp}
                      onChange={(value) => setOtp(value)}
                      autoFocus
                    >
                      <InputOTPGroup>
                        <InputOTPSlot index={0} />
                        <InputOTPSlot index={1} />
                        <InputOTPSlot index={2} />
                        <InputOTPSlot index={3} />
                        <InputOTPSlot index={4} />
                        <InputOTPSlot index={5} />
                      </InputOTPGroup>
                    </InputOTP>
                  </div>

                  <Button type="submit" className="w-full gap-2" disabled={isLoading || otp.length !== 6}>
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Shield className="size-4" />
                    )}
                    Verify & Login
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full gap-2"
                    onClick={() => {
                      setStep("phone")
                      setOtp("")
                      setDemoOtp("")
                    }}
                  >
                    <ArrowLeft className="size-4" />
                    Back
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Info text */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Your data is secured with 3-step verification.{" "}
            <Link href="/" className="text-primary hover:underline">
              Learn more
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
