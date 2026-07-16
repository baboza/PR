"use client";

import { useState, useEffect } from "react";
import { ScreenList } from "@/features/screen/components/ScreenList";
import { Screen } from "@/features/screen/schema";
import { getScreens, addScreen, updateScreen, deleteScreen } from "@/lib/api/screens";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, X, Loader2, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ScreensPage() {
  const { tenantId } = useAuth();
  const [screens, setScreens] = useState<Screen[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingScreen, setEditingScreen] = useState<Screen | null>(null);
  
  // Form state
  const [name, setName] = useState("");
  const [campus, setCampus] = useState("");
  const [faculty, setFaculty] = useState("");
  const [building, setBuilding] = useState("");
  const [floor, setFloor] = useState("");

  const loadScreens = async () => {
    const targetTenant = tenantId || "t-msu-music";
    setIsLoading(true);
    try {
      const data = await getScreens(targetTenant);
      setScreens(data);
    } catch (error) {
      console.error("Failed to load screens:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadScreens();
  }, [tenantId]);

  const openAddModal = () => {
    setEditingScreen(null);
    setName(""); setCampus(""); setFaculty(""); setBuilding(""); setFloor("");
    setIsModalOpen(true);
  };

  const openEditModal = (screen: Screen) => {
    setEditingScreen(screen);
    setName(screen.name);
    setCampus(screen.campus);
    setFaculty(screen.faculty);
    setBuilding(screen.building);
    setFloor(screen.floor);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music";
    
    setIsSubmitting(true);
    try {
      if (editingScreen) {
        await updateScreen(editingScreen.id, {
          name, campus, faculty, building, floor
        });
      } else {
        await addScreen(targetTenant, {
          name,
          campus,
          faculty,
          building,
          floor,
          status: "offline", // Default status
          currentPlaylist: "",
        });
      }
      setIsModalOpen(false);
      await loadScreens(); // Refresh list
    } catch (error) {
      console.error(error);
      alert(`Failed to ${editingScreen ? 'update' : 'add'} screen. Please check your permissions.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingScreen) return;
    if (!confirm("Are you sure you want to delete this screen?")) return;

    setIsSubmitting(true);
    try {
      await deleteScreen(editingScreen.id);
      setIsModalOpen(false);
      await loadScreens();
    } catch (error) {
      console.error(error);
      alert("Failed to delete screen.");
    } finally {
      setIsSubmitting(false);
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
          <h1 className="text-2xl font-bold tracking-tight text-white">Screens</h1>
          <p className="text-sm text-slate-400">Manage all digital signage screens in your organization.</p>
        </div>
        <Button onClick={openAddModal} className="bg-brand-500 hover:bg-brand-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Screen
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
        </div>
      ) : screens.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl">
          <p className="text-slate-400 mb-4">No screens registered yet.</p>
          <Button onClick={openAddModal} variant="outline" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
            <Plus className="w-4 h-4 mr-2" /> Register First Screen
          </Button>
        </div>
      ) : (
        <ScreenList screens={screens} onSettings={openEditModal} />
      )}

      {/* Add/Edit Screen Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800">
                <h2 className="text-xl font-semibold text-white">
                  {editingScreen ? "Edit Screen Settings" : "Register New Screen"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Screen Name</Label>
                  <Input id="name" value={name} onChange={e => setName(e.target.value)} required className="bg-slate-950 border-slate-800" placeholder="e.g. Main Lobby Display" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="campus">Campus</Label>
                    <Input id="campus" value={campus} onChange={e => setCampus(e.target.value)} required className="bg-slate-950 border-slate-800" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="faculty">Faculty</Label>
                    <Input id="faculty" value={faculty} onChange={e => setFaculty(e.target.value)} required className="bg-slate-950 border-slate-800" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="building">Building</Label>
                    <Input id="building" value={building} onChange={e => setBuilding(e.target.value)} required className="bg-slate-950 border-slate-800" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="floor">Floor</Label>
                    <Input id="floor" value={floor} onChange={e => setFloor(e.target.value)} required className="bg-slate-950 border-slate-800" />
                  </div>
                </div>
                <div className="pt-4 flex items-center justify-between">
                  {editingScreen ? (
                    <Button type="button" variant="destructive" size="sm" onClick={handleDelete} disabled={isSubmitting} className="bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white">
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                  ) : (
                    <div /> // Spacer
                  )}
                  <div className="flex gap-3">
                    <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting} className="bg-brand-500 hover:bg-brand-600 text-white">
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {editingScreen ? "Save Changes" : "Register Screen"}
                    </Button>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
