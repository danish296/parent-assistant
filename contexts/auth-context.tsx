"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

interface Student {
  id: number;
  registration_number: string;
  name: string;
  email: string;
  department: string;
  program: string;
  semester: number;
  year_of_admission: number;
  current_cgpa: number;
  total_credits_earned: number;
  total_credits_required: number;
  course_completion_percentage: number;
  class_advisor: string;
  class_advisor_email: string;
  class_advisor_phone: string;
}

interface SessionData {
  studentId: number;
  registrationNumber: string;
  studentName: string;
  parentName: string;
  parentPhone: string;
  student: Student;
}

interface AuthContextType {
  session: SessionData | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  isLoading: true,
  isAuthenticated: false,
  refreshSession: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/session");
      if (res.ok) {
        const data = await res.json();
        setSession(data.session);
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setSession(null);
      window.location.href = "/";
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        isAuthenticated: !!session,
        refreshSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
