"use client";

import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, UserCircle } from "lucide-react";
import { auth } from "@/lib/firebase/client";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function Header() {
  const { user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-10 flex h-16 flex-shrink-0 items-center gap-x-4 border-b border-slate-800 bg-slate-900 px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      <Button variant="ghost" size="icon" className="-m-2.5 p-2.5 text-slate-400 md:hidden hover:bg-slate-800 hover:text-white">
        <span className="sr-only">Open sidebar</span>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </Button>

      {/* Separator */}
      <div className="h-6 w-px bg-slate-800 md:hidden" aria-hidden="true" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-between items-center">
        <div className="text-sm text-slate-400 font-medium">
          Dashboard
        </div>
        
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Tenant / User Info Placeholder */}
          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-slate-800" aria-hidden="true" />

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex lg:items-center lg:gap-3">
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt="Profile" 
                  className="h-8 w-8 rounded-full bg-slate-800 object-cover ring-2 ring-slate-800"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 ring-2 ring-slate-800">
                  <UserCircle className="h-5 w-5 text-slate-400" />
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-sm font-semibold leading-5 text-slate-200" aria-hidden="true">
                  {user?.displayName || "Admin User"}
                </span>
                <span className="text-xs font-medium leading-4 text-slate-400" aria-hidden="true">
                  {user?.email || ""}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
