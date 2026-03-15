import { Button } from "@/components/ui/button"
import { ArrowRight, Bot, BarChart3, Bell, Users } from "lucide-react"
import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
      {/* Background gradient */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[600px] rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <Bot className="size-4" />
              AI-Powered Education Platform
            </div>
            <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight text-foreground text-balance sm:text-5xl lg:text-6xl">
              Smart Parent Access to Student Academic Information
            </h1>
            <p className="mb-8 max-w-xl text-lg leading-relaxed text-muted-foreground text-pretty lg:max-w-none">
              A secure AI-powered chatbot that allows parents to instantly check attendance, academic progress, CGPA, fees, and notifications through a simple conversational interface.
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
              <Link href="/login">
                <Button size="lg" className="gap-2 w-full sm:w-auto">
                  Get Started
                  <ArrowRight className="size-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Parent Login
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero Illustration */}
          <div className="relative">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Main card */}
              <div className="rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xl backdrop-blur-sm">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-card-foreground">EduParent Assistant</p>
                    <p className="text-sm text-muted-foreground">Online</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-sm text-muted-foreground">{"How is my child's attendance this semester?"}</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-3">
                    <p className="text-sm text-foreground">{"Your child Rahul has 92% attendance this semester. Overall status: Excellent! He has been regular in all subjects."}</p>
                  </div>
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-sm text-muted-foreground">{"What about his CGPA?"}</p>
                  </div>
                  <div className="rounded-lg bg-primary/10 p-3">
                    <p className="text-sm text-foreground">{"Rahul's current CGPA is 8.54. His performance has been consistently improving each semester."}</p>
                  </div>
                </div>
              </div>

              {/* Floating cards */}
              <div className="absolute -left-4 top-8 hidden rounded-xl border border-border/60 bg-card/90 p-4 shadow-lg backdrop-blur-sm sm:block lg:-left-12">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10">
                    <BarChart3 className="size-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">CGPA</p>
                    <p className="text-lg font-bold text-accent">8.54</p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 bottom-24 hidden rounded-xl border border-border/60 bg-card/90 p-4 shadow-lg backdrop-blur-sm sm:block lg:-right-8">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <Bell className="size-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">Notifications</p>
                    <p className="text-xs text-muted-foreground">3 new updates</p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-4 left-8 hidden rounded-xl border border-border/60 bg-card/90 p-4 shadow-lg backdrop-blur-sm sm:block">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-chart-4/20">
                    <Users className="size-5 text-chart-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">Attendance</p>
                    <p className="text-lg font-bold text-chart-4">92%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
