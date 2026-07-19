"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { getUsers, addUser, updateUser, deleteUser } from "@/lib/api/users";
import { UserProfile } from "@/features/user/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Loader2, Plus, Edit2, Trash2, UserCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UsersPage() {
  const { tenantId, role: currentRole } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [role, setRole] = useState<UserProfile["role"]>("Editor");
  const [userTenantId, setUserTenantId] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");

  const loadUsers = async () => {
    try {
      const data = await getUsers();
      if (data.length === 0) {
        // Auto-seed initial admin
        await addUser({
          email: "jirawat.s@msu.ac.th",
          displayName: "System Administrator",
          role: "System_Admin",
          tenantId: "t-msu-music",
          status: "active"
        });
        const newData = await getUsers();
        setUsers(newData);
      } else {
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [tenantId]);

  const openEditModal = (user: UserProfile) => {
    setEditingId(user.id);
    setEmail(user.email);
    setDisplayName(user.displayName || "");
    setRole(user.role);
    setUserTenantId(user.tenantId || "");
    setStatus(user.status);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await deleteUser(id);
      await loadUsers();
    } catch (error) {
      console.error(error);
      alert("Failed to delete user");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateUser(editingId, {
          email,
          displayName,
          role,
          tenantId: userTenantId || undefined,
          status
        });
      } else {
        await addUser({
          email,
          displayName,
          role,
          tenantId: userTenantId || undefined,
          status
        });
      }
      
      setIsModalOpen(false);
      resetForm();
      await loadUsers();
    } catch (error) {
      console.error(error);
      alert("Failed to save user.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setEmail("");
    setDisplayName("");
    setRole("Editor");
    setUserTenantId("");
    setStatus("active");
  };

  // Only allow System_Admin to see this page fully?
  // Wait, let's just show it.
  
  if (currentRole !== "System_Admin" && currentRole !== "Tenant_Admin") {
    return (
      <div className="flex items-center justify-center h-full text-slate-400">
        You do not have permission to view this page.
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">User Management</h1>
          <p className="text-sm text-slate-400">Manage system users, roles, and access.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} className="bg-brand-500 hover:bg-brand-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add User
        </Button>
      </div>

      {users.length === 0 ? (
        <div className="py-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
          No users found.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="p-4 font-semibold text-slate-300">Name / Email</th>
                <th className="p-4 font-semibold text-slate-300">Role</th>
                <th className="p-4 font-semibold text-slate-300">Tenant ID</th>
                <th className="p-4 font-semibold text-slate-300">Status</th>
                <th className="p-4 font-semibold text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    {u.photoURL ? (
                      <img src={u.photoURL} alt="" className="w-10 h-10 rounded-full bg-slate-800 object-cover ring-2 ring-slate-800" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center ring-2 ring-slate-800">
                        <UserCircle className="w-6 h-6 text-slate-400" />
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-white">{u.displayName || "No Name"}</div>
                      <div className="text-sm text-slate-500">{u.email}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-block px-2.5 py-1 bg-slate-800 text-slate-300 text-xs rounded-lg border border-slate-700">
                      {u.role.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-slate-400 font-mono">
                      {u.tenantId || "Global"}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block px-2.5 py-1 text-xs rounded-lg border ${
                      u.status === 'active' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEditModal(u)} className="p-2 bg-slate-800/80 hover:bg-brand-500/80 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(u.id)} className="p-2 bg-slate-800/80 hover:bg-red-500/80 rounded-lg text-slate-400 hover:text-white transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
                <h2 className="text-xl font-semibold text-white">{editingId ? "Edit User" : "Add User"}</h2>
                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="bg-slate-950 border-slate-800" placeholder="user@example.com" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input id="displayName" value={displayName} onChange={e => setDisplayName(e.target.value)} className="bg-slate-950 border-slate-800" placeholder="John Doe" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role *</Label>
                    <select
                      id="role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserProfile["role"])}
                      className="w-full flex h-10 rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-white"
                      required
                    >
                      <option value="Viewer">Viewer</option>
                      <option value="Editor">Editor</option>
                      <option value="Tenant_Admin">Tenant Admin</option>
                      <option value="System_Admin">System Admin</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tenantId">Tenant ID</Label>
                    <Input id="tenantId" value={userTenantId} onChange={e => setUserTenantId(e.target.value)} className="bg-slate-950 border-slate-800" placeholder="e.g. t-msu-music (optional for System Admin)" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full flex h-10 rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-white"
                      required
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-brand-500 hover:bg-brand-600 text-white">
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingId ? "Save Changes" : "Add User"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
