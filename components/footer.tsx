import { GraduationCap } from "lucide-react"
import Link from "next/link"

export function Footer() {
  return (
    <footer id="contact" className="border-t border-border/60 bg-card px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="mb-4 flex items-center gap-2">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
                <GraduationCap className="size-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold text-foreground">EduParent AI</span>
            </Link>
            <p className="mb-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Empowering parents with real-time access to their children&apos;s academic journey through AI-powered insights.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Quick Links</h4>
            <ul className="space-y-2">
              {["Home", "Features", "Security", "Contact"].map((item) => (
                <li key={item}>
                  <Link
                    href={`#${item.toLowerCase()}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Support</h4>
            <ul className="space-y-2">
              {["Help Center", "Parent Guide", "Privacy Policy", "Terms of Service"].map((item) => (
                <li key={item}>
                  <Link
                    href="#"
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4 text-sm font-semibold text-foreground">Contact</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="mailto:support@eduparent.ai"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  support@eduparent.ai
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@eduparent.ai"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  info@eduparent.ai
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border/60 pt-8">
          <p className="text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} EduParent AI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
