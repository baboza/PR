"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Building2, Plus, Users, UserCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/AuthContext";
import { useSettings } from "@/components/providers/SettingsProvider";
import { getUsers } from "@/lib/api/users";
import { UserProfile } from "@/features/user/schema";
import { useRouter } from "next/navigation";

export default function OrganizationPage() {
  const { tenantId } = useAuth();
  const { settings } = useSettings();
  const router = useRouter();
  
  const [admins, setAdmins] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        const allUsers = await getUsers();
        // Filter to only show admins for this tenant or global admins
        const orgAdmins = allUsers.filter(u => 
          (u.role === "System_Admin" || u.role === "Tenant_Admin") && 
          (u.tenantId === tenantId || !u.tenantId || u.tenantId === "t-msu-music") &&
          u.status === "active"
        );
        setAdmins(orgAdmins);
      } catch (error) {
        console.error("Failed to load admins", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAdmins();
  }, [tenantId]);

  const orgName = settings?.organizationName || "MSU College of Music";
  const displayTenantId = tenantId || "t-msu-music";

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Organization Settings</h1>
          <p className="text-sm text-slate-400">Manage your tenant profile and administrative access.</p>
        </div>
        <Button onClick={() => router.push("/dashboard/users")} className="bg-brand-500 hover:bg-brand-600 text-white">
          <Users className="w-4 h-4 mr-2" /> Manage All Users
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-6">
        {/* Tenant Profile Card */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 h-fit">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <Building2 className="w-5 h-5 text-brand-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Tenant Profile</h2>
          </div>
          <div className="space-y-6">
            <div>
              <label className="text-sm font-medium text-slate-400">Organization Name</label>
              <div className="text-slate-200 mt-1 font-medium text-lg">{orgName}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-400">Tenant ID</label>
              <div className="text-slate-200 mt-1 font-mono text-sm bg-slate-950 inline-block px-3 py-1 rounded border border-slate-800">{displayTenantId}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-400">Status</label>
              <div className="block mt-1">
                <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User Management Summary Card */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Organization Admins</h2>
          </div>
          <div className="text-slate-400 text-sm mb-6">
            Active System and Tenant Administrators for this organization.
          </div>
          
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
              </div>
            ) : admins.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm border border-dashed border-slate-800 rounded-lg">
                No active administrators found.
              </div>
            ) : (
              admins.map(admin => (
                <div key={admin.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 transition-colors">
                  <div className="flex items-center gap-3">
                    {admin.photoURL ? (
                      <img src={admin.photoURL} alt={admin.displayName || "Admin"} className="w-10 h-10 rounded-full object-cover bg-slate-800 ring-2 ring-slate-800" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center ring-2 ring-slate-800 text-slate-300">
                        {admin.displayName ? admin.displayName.charAt(0).toUpperCase() : <UserCircle className="w-6 h-6 text-slate-400" />}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-medium text-slate-200">{admin.displayName || "Unnamed User"}</div>
                      <div className="text-xs text-slate-500">{admin.email}</div>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-md bg-slate-800 border border-slate-700 ${admin.role === 'System_Admin' ? 'text-brand-400' : 'text-blue-400'}`}>
                    {admin.role.replace("_", " ")}
                  </span>
                </div>
              ))
            )}
          </div>
          
          <Button 
            onClick={() => router.push("/dashboard/users")}
            variant="outline" 
            className="w-full mt-6 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            Manage Users & Roles
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
