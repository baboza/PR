"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSettings } from "@/components/providers/SettingsProvider";
import { useAuth } from "@/lib/auth/AuthContext";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  MonitorPlay, 
  Images, 
  Settings, 
  Megaphone,
  Type,
  Building2,
  BarChart3,
  UserRoundSearch,
  Map,
  CalendarDays,
  Users,
  Link as LinkIcon
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Screens", href: "/dashboard/screens", icon: MonitorPlay },
  { name: "Contents", href: "/dashboard/contents", icon: Images },
  { name: "Directory", href: "/dashboard/directory", icon: UserRoundSearch },
  { name: "Campus Map", href: "/dashboard/map", icon: Map },
  { name: "Schedules", href: "/dashboard/schedule", icon: CalendarDays },
  { name: "E-Services", href: "/dashboard/eservices", icon: LinkIcon },
  { name: "Voice Broadcasts", href: "/dashboard/announcements", icon: Megaphone },
  { name: "Ticker Tape", href: "/dashboard/ticker", icon: Type },
  { name: "Users", href: "/dashboard/users", icon: Users },
  { name: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { name: "Organization", href: "/dashboard/organization", icon: Building2 },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { settings } = useSettings();
  const { role } = useAuth(); // Import useAuth to get current role

  // Define allowed routes for different roles
  const getVisibleNavigation = () => {
    return navigation.filter((item) => {
      // System Admin sees everything
      if (role === "System_Admin") return true;
      
      // Tenant Admin sees most things, maybe restrict some global settings if needed, but usually sees all
      if (role === "Tenant_Admin") return true;

      // Editor restricted from system management, sees only Dashboard and Contents
      if (role === "Editor") {
        return ["Dashboard", "Contents"].includes(item.name);
      }

      // Viewer only sees read-only dashboards
      if (role === "Viewer") {
        return ["Dashboard", "Analytics", "Screens"].includes(item.name);
      }

      // Default fallback (e.g. Guest)
      return item.name === "Dashboard";
    });
  };

  const visibleNav = getVisibleNavigation();

  return (
    <div className="hidden border-r border-slate-800 bg-slate-900/50 md:block md:w-64 lg:w-72 flex-col">
      <div className="flex h-16 items-center border-b border-slate-800 px-6 bg-slate-900 gap-3">
        {settings?.logoUrl ? (
          <img src={settings.logoUrl} alt="Logo" className="w-8 h-8 object-contain" />
        ) : null}
        <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-brand-400">
          Smart PR
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-4">
          {visibleNav.map((item) => {
            const isActive = item.href === '/dashboard' 
              ? pathname === '/dashboard' 
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-slate-800 text-brand-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                    isActive ? "text-brand-400" : "text-slate-500 group-hover:text-slate-300"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
