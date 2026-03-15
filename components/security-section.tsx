import { Shield, IdCard, Smartphone, KeyRound } from "lucide-react"

const securityFeatures = [
  {
    icon: IdCard,
    title: "Registration Number Verification",
    description: "Verify student identity through unique registration numbers linked to parent accounts.",
  },
  {
    icon: Smartphone,
    title: "Phone Number Verification",
    description: "Secure phone number verification ensures only authorized parents access student data.",
  },
  {
    icon: KeyRound,
    title: "OTP Authentication",
    description: "Multi-factor authentication with one-time passwords for secure access every time.",
  },
]

export function SecuritySection() {
  return (
    <section id="security" className="relative px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-muted/30" />
      
      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <Shield className="size-4" />
              Enterprise-Grade Security
            </div>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">
              Student Data Protection with Multi-Layer Verification
            </h2>
            <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
              We take student privacy seriously. Our platform employs multiple layers of security to ensure only verified parents can access their children&apos;s academic information.
            </p>
          </div>

          <div className="space-y-4">
            {securityFeatures.map((feature, index) => (
              <div
                key={feature.title}
                className="group flex gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-lg hover:border-primary/30"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-colors duration-300 group-hover:bg-primary/20">
                  <feature.icon className="size-6 text-primary" />
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                    <h3 className="font-semibold text-card-foreground">{feature.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
