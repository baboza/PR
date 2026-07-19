"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { getDirectory, addDirectoryMember, updateDirectoryMember, deleteDirectoryMember, uploadDirectoryImage } from "@/lib/api/directory";
import { DirectoryMember } from "@/features/directory/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, X, Loader2, Plus, Edit2, Trash2, GripHorizontal } from "lucide-react";
import { motion, AnimatePresence, Reorder } from "framer-motion";

const CATEGORIES = [
  "ผู้บริหาร",
  "ผู้เชี่ยวชาญ",
  "ภาควิชาดนตรีศึกษา",
  "ภาควิชาดุริยางคศาสตร์",
  "สำนักงานเลขานุการ",
  "อื่นๆ" // Fallback
];

export default function DirectoryPage() {
  const { tenantId } = useAuth();
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [position, setPosition] = useState("");
  const [positionEn, setPositionEn] = useState("");
  const [cvUrl, setCvUrl] = useState("");
  const [departments, setDepartments] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);

  const loadMembers = async () => {
    const targetTenant = tenantId || "t-msu-music";
    try {
      const data = await getDirectory(targetTenant);
      setMembers(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [tenantId]);

  const openEditModal = (member: DirectoryMember) => {
    setEditingId(member.id);
    setName(member.name);
    setNameEn(member.nameEn || "");
    setPosition(member.position);
    setPositionEn(member.positionEn || "");
    setCvUrl(member.cvUrl || "");
    
    let memberDepts: string[] = [];
    if (member.departments && member.departments.length > 0) {
      memberDepts = member.departments;
    } else if (member.department) {
      memberDepts = [member.department];
    }
    
    // Fallback if empty or none matching
    if (memberDepts.length === 0) {
      memberDepts = ["อื่นๆ"];
    }

    setDepartments(memberDepts);
    setFile(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this member?")) return;
    try {
      await deleteDirectoryMember(id);
      await loadMembers();
    } catch (error) {
      console.error(error);
      alert("Failed to delete member");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music";
    
    setIsSubmitting(true);
    try {
      let imageUrl = "";
      if (file) {
        imageUrl = await uploadDirectoryImage(targetTenant, file);
      }
      
      const finalDepartments = departments.length > 0 ? departments : ["อื่นๆ"];

      if (editingId) {
        const updateData: Partial<DirectoryMember> = { name, nameEn, position, positionEn, cvUrl, departments: finalDepartments };
        if (imageUrl) updateData.imageUrl = imageUrl;
        await updateDirectoryMember(editingId, updateData);
      } else {
        await addDirectoryMember(targetTenant, {
          name,
          nameEn,
          position,
          positionEn,
          cvUrl,
          departments: finalDepartments,
          imageUrl,
          order: members.length + 1
        });
      }
      
      setIsModalOpen(false);
      setEditingId(null);
      setName(""); setNameEn(""); setPosition(""); setPositionEn(""); setCvUrl(""); setDepartments([]); setFile(null);
      await loadMembers();
    } catch (error) {
      console.error(error);
      alert("Failed to save member.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDepartmentChange = (cat: string, checked: boolean) => {
    if (checked) {
      setDepartments(prev => [...prev, cat]);
    } else {
      setDepartments(prev => prev.filter(d => d !== cat));
    }
  };

  // Group members by category and sort them by their global order
  const groupedMembers = CATEGORIES.map(cat => ({
    category: cat,
    members: members.filter(m => {
      const depts = m.departments?.length ? m.departments : (m.department ? [m.department] : ["อื่นๆ"]);
      return depts.includes(cat) || (cat === "อื่นๆ" && !depts.some(d => CATEGORIES.slice(0, -1).includes(d)));
    }).sort((a, b) => (a.order || 0) - (b.order || 0))
  })).filter(g => g.members.length > 0);

  const handleReorder = async (category: string, reorderedGroupMembers: DirectoryMember[]) => {
    // 1. Get original order values for these specific members
    const oldOrders = reorderedGroupMembers.map(m => m.order || 0).sort((a, b) => a - b);
    
    // 2. Map new positions to the sorted old orders
    const updates = reorderedGroupMembers.map((member, index) => ({
      id: member.id,
      order: oldOrders[index] // The first item gets the smallest order, etc.
    }));

    // 3. Optimistic UI update
    setMembers(prev => prev.map(m => {
      const update = updates.find(u => u.id === m.id);
      return update ? { ...m, order: update.order } : m;
    }));

    // 4. Background save
    try {
      await Promise.all(updates.map(u => updateDirectoryMember(u.id, { order: u.order })));
    } catch (e) {
      console.error("Failed to save reorder", e);
      loadMembers(); // rollback on fail
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Executive Directory</h1>
          <p className="text-sm text-slate-400">Manage profiles for the interactive kiosk directory.</p>
        </div>
        <Button onClick={() => { setEditingId(null); setName(""); setNameEn(""); setPosition(""); setPositionEn(""); setCvUrl(""); setDepartments([]); setFile(null); setIsModalOpen(true); }} className="bg-brand-500 hover:bg-brand-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      {members.length === 0 ? (
        <div className="py-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl">
          No members added yet. Click "Add Member" to create a profile.
        </div>
      ) : (
        <div className="space-y-10">
          {groupedMembers.map(group => (
            <div key={group.category}>
              <h2 className="text-xl font-semibold text-white mb-4 border-b border-slate-800 pb-2">
                {group.category}
              </h2>
              <Reorder.Group 
                as="div" 
                axis="y" 
                values={group.members} 
                onReorder={(newOrder) => handleReorder(group.category, newOrder)}
                className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6"
              >
                {group.members.map((member) => (
                  <Reorder.Item 
                    key={member.id} 
                    value={member} 
                    as="div"
                    className="relative bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden p-6 text-center hover:border-brand-500/30 transition-colors group cursor-grab active:cursor-grabbing"
                  >
                    <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity text-slate-500">
                      <GripHorizontal className="w-5 h-5" />
                    </div>
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button onClick={() => openEditModal(member)} className="p-2 bg-slate-800/80 hover:bg-brand-500/80 rounded-lg text-slate-300 hover:text-white transition-colors backdrop-blur-sm">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(member.id)} className="p-2 bg-slate-800/80 hover:bg-red-500/80 rounded-lg text-slate-300 hover:text-white transition-colors backdrop-blur-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-slate-800 overflow-hidden border-2 border-slate-700 pointer-events-none">
                      {member.imageUrl ? (
                        <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover" draggable={false} />
                      ) : (
                        <Users className="w-12 h-12 text-slate-500 mx-auto mt-6" />
                      )}
                    </div>
                    <h3 className="font-semibold text-white truncate pointer-events-none">{member.name}</h3>
                    {member.nameEn && <h4 className="text-xs text-slate-400 truncate pointer-events-none">{member.nameEn}</h4>}
                    <p className="text-brand-400 text-sm mt-1 truncate pointer-events-none">{member.position}</p>
                    {member.positionEn && <p className="text-xs text-brand-400/70 truncate pointer-events-none">{member.positionEn}</p>}
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            </div>
          ))}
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
                <h2 className="text-xl font-semibold text-white">{editingId ? "Edit Member" : "Add Directory Member"}</h2>
                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name (TH) *</Label>
                      <Input id="name" value={name} onChange={e => setName(e.target.value)} required className="bg-slate-950 border-slate-800" placeholder="e.g. รศ.ดร. จอห์น โด" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nameEn">Full Name (EN)</Label>
                      <Input id="nameEn" value={nameEn} onChange={e => setNameEn(e.target.value)} className="bg-slate-950 border-slate-800" placeholder="e.g. Assoc. Prof. Dr. John Doe" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="position">Position (TH) *</Label>
                      <Input id="position" value={position} onChange={e => setPosition(e.target.value)} required className="bg-slate-950 border-slate-800" placeholder="e.g. คณบดี" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="positionEn">Position (EN)</Label>
                      <Input id="positionEn" value={positionEn} onChange={e => setPositionEn(e.target.value)} className="bg-slate-950 border-slate-800" placeholder="e.g. Dean of Music" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cvUrl">CV URL</Label>
                    <Input id="cvUrl" value={cvUrl} onChange={e => setCvUrl(e.target.value)} className="bg-slate-950 border-slate-800" placeholder="e.g. https://example.com/cv.pdf" />
                  </div>

                  <div className="space-y-3">
                    <Label>Categories (can select multiple)</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-950 border border-slate-800 rounded-md">
                      {CATEGORIES.map(cat => (
                        <label key={cat} className="flex items-center space-x-3 cursor-pointer group">
                          <div className="relative flex items-center justify-center">
                            <input 
                              type="checkbox" 
                              checked={departments.includes(cat)}
                              onChange={(e) => handleDepartmentChange(cat, e.target.checked)}
                              className="peer sr-only"
                            />
                            <div className="w-5 h-5 border border-slate-600 rounded bg-slate-900 peer-checked:bg-brand-500 peer-checked:border-brand-500 transition-all flex items-center justify-center">
                              <svg className="w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          </div>
                          <span className="text-sm text-slate-300 group-hover:text-white transition-colors select-none">
                            {cat}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="file">Profile Image {editingId && "(Leave blank to keep current)"}</Label>
                    <Input id="file" type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="bg-slate-950 border-slate-800 file:text-white" accept="image/*" />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-brand-500 hover:bg-brand-600 text-white">
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingId ? "Save Changes" : "Save Member"}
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
