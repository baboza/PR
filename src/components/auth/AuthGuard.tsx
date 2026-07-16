"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading, tenantId } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // Require both a valid login AND a valid tenant assignment (Admin rights)
      if (!user || !tenantId) {
        router.push("/login");
      }
    }
  }, [user, loading, tenantId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          <p className="text-slate-400 text-sm">Checking permissions...</p>
        </div>
      </div>
    );
  }

  if (!user || !tenantId) {
    return null; // Will redirect in useEffect
  }

  return <>{children}</>;
}
