import { 
  CalendarCheck, 
  GraduationCap, 
  AlertCircle, 
  Bell, 
  CreditCard, 
  MessageSquare 
} from "lucide-react"

const features = [
  {
    icon: CalendarCheck,
    title: "Attendance Monitoring",
    description: "Parents can view overall and subject-wise attendance in real-time.",
    gradient: "from-primary/20 to-accent/20",
    iconColor: "text-primary",
  },
  {
    icon: GraduationCap,
    title: "Academic Performance",
    description: "CGPA, semester results, and subject marks at your fingertips.",
    gradient: "from-accent/20 to-chart-4/20",
    iconColor: "text-accent",
  },
  {
    icon: AlertCircle,
    title: "Backlog Status",
    description: "Track pending subjects and academic progress instantly.",
    gradient: "from-chart-5/20 to-primary/20",
    iconColor: "text-chart-5",
  },
  {
    icon: Bell,
    title: "Exam Notifications",
    description: "Upcoming exams, assignment deadlines, and important dates.",
    gradient: "from-chart-4/20 to-accent/20",
    iconColor: "text-chart-4",
  },
  {
    icon: CreditCard,
    title: "Fee Status",
    description: "Fee payment status and pending balances made transparent.",
    gradient: "from-primary/20 to-chart-3/20",
    iconColor: "text-primary",
  },
  {
    icon: MessageSquare,
    title: "Parent Communication",
    description: "Faculty contacts and advisor details readily available.",
    gradient: "from-chart-3/20 to-accent/20",
    iconColor: "text-chart-3",
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">
            Everything Parents Need
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
            Access comprehensive student information through our intuitive AI-powered platform designed for modern education.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/30"
            >
              {/* Gradient background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
              
              <div className="relative">
                <div className={`mb-4 flex size-12 items-center justify-center rounded-xl bg-muted/50 transition-colors duration-300 group-hover:bg-card`}>
                  <feature.icon className={`size-6 ${feature.iconColor}`} />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
