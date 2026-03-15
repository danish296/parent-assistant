import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { updateSession } from "@/lib/supabase/middleware";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "eduparent-secret-key-change-in-production-2025"
);

// Parent-facing protected paths (use JWT auth)
const parentProtectedPaths = ["/dashboard", "/chat", "/attendance", "/academics", "/fees", "/contacts"];
const parentAuthPaths = ["/login"];

// Admin-facing protected paths (use Supabase Auth)
const adminProtectedPaths = ["/admin"];
const adminAuthPaths = ["/admin/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ─── ADMIN ROUTES (Supabase Auth) ───
  if (pathname.startsWith("/admin")) {
    // Refresh Supabase session and check auth
    const { user, supabaseResponse } = await updateSession(request);

    // Admin login page: redirect to admin dashboard if already authenticated
    if (adminAuthPaths.some((p) => pathname === p)) {
      if (user) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return supabaseResponse;
    }

    // Admin protected pages: redirect to admin login if not authenticated
    if (adminProtectedPaths.some((p) => pathname.startsWith(p))) {
      if (!user) {
        return NextResponse.redirect(new URL("/admin/login", request.url));
      }
      return supabaseResponse;
    }

    return supabaseResponse;
  }

  // ─── PARENT ROUTES (JWT Auth) ───
  const token = request.cookies.get("eduparent_session")?.value;
  let isAuthenticated = false;

  if (token) {
    try {
      await jwtVerify(token, JWT_SECRET);
      isAuthenticated = true;
    } catch {
      // Token invalid or expired
    }
  }

  // Redirect authenticated parents away from login page
  if (isAuthenticated && parentAuthPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect unauthenticated users to login for protected paths
  if (!isAuthenticated && parentProtectedPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/chat/:path*",
    "/attendance/:path*",
    "/academics/:path*",
    "/fees/:path*",
    "/contacts/:path*",
    "/login",
    "/admin/:path*",
  ],
};
