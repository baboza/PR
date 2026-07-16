"use client";

import { motion } from "framer-motion";
import { Building2, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrganizationPage() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Organization Settings</h1>
          <p className="text-sm text-slate-400">Manage your tenant, departments, and user access.</p>
        </div>
        <Button className="bg-brand-500 hover:bg-brand-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Department
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <Building2 className="w-5 h-5 text-brand-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Tenant Profile</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-400">Organization Name</label>
              <div className="text-slate-200 mt-1">MSU College of Music</div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-400">Tenant ID</label>
              <div className="text-slate-200 mt-1 font-mono text-sm">t-msu-music</div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-400">Status</label>
              <div className="inline-flex items-center rounded-full border border-brand-500/20 bg-brand-500/10 px-2.5 py-0.5 text-xs font-semibold text-brand-500 mt-1">
                Active
              </div>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">User Management</h2>
          </div>
          <div className="text-slate-400 text-sm mb-4">
            Manage admin access and publishing permissions for your organization.
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-medium">A</div>
                <div>
                  <div className="text-sm font-medium text-slate-200">Admin User</div>
                  <div className="text-xs text-slate-500">admin@music.msu.ac.th</div>
                </div>
              </div>
              <span className="text-xs font-medium text-brand-400">Owner</span>
            </div>
          </div>
          
          <Button variant="outline" className="w-full mt-4 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
            Invite User
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
