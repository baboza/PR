"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Announcement } from "@/features/announcement/schema";
import { addTickerAnnouncement, getTickerAnnouncements, toggleAnnouncementStatus, deleteAnnouncement } from "@/lib/api/announcements";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Loader2, Trash2, Power, Type } from "lucide-react";
import { motion } from "framer-motion";

export default function TickerPage() {
  const { tenantId } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<"normal"|"emergency">("normal");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    // Force fallback to demo tenant for debugging
    const activeTenant = tenantId || "t-msu-music";
    console.log("Loading data for tenant:", activeTenant);
    const data = await getTickerAnnouncements(activeTenant);
    console.log("Data loaded in TickerPage:", data);
    setAnnouncements(data);
  };

  useEffect(() => {
    // Fetch immediately on mount regardless of auth delay
    loadData();
  }, [tenantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music"; // Fallback if not logged in
    console.log("Submitting ticker with tenant:", targetTenant);
    if (!text.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addTickerAnnouncement(targetTenant, { text, priority, targetScreenId: "" });
      setText("");
      setPriority("normal");
      await loadData();
    } catch (error) {
      alert("Failed to create ticker announcement.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";
    await toggleAnnouncementStatus(id, newStatus);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this ticker message?")) return;
    await deleteAnnouncement(id);
    await loadData();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Type className="w-6 h-6 text-emerald-400" />
          Ticker Tape
        </h1>
        <p className="text-sm text-slate-400">Manage the scrolling text announcements at the bottom of the screens.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Form */}
        <Card className="lg:col-span-1 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-400" /> New Message
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Message Text</label>
                <textarea 
                  value={text}
                  onChange={e => setText(e.target.value)}
                  required
                  rows={4}
                  className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Welcome to the College of Music..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Priority</label>
                <select 
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="normal">Normal</option>
                  <option value="emergency">Emergency (Red Bar)</option>
                </select>
              </div>
              <Button type="submit" disabled={isSubmitting || !text.trim()} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white">
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Add to Ticker"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* History Log */}
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200">Ticker Messages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {announcements.map(item => (
                <div key={item.id} className="flex justify-between items-start p-4 rounded-lg bg-slate-950/50 border border-slate-800 transition-colors hover:border-slate-700">
                  <div className="space-y-1 max-w-[70%]">
                    <p className={`text-slate-200 ${item.status === 'inactive' ? 'opacity-50' : ''}`}>{item.text}</p>
                    <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Badge variant={item.priority === 'emergency' ? 'destructive' : 'secondary'} className={item.priority === 'emergency' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}>
                      {item.priority.toUpperCase()}
                    </Badge>
                    <div className="flex gap-2 mt-2">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className={`border-slate-700 h-8 px-2 ${item.status === 'active' ? 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 hover:text-emerald-300' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                        onClick={() => handleToggle(item.id, item.status)}
                      >
                        <Power className="w-4 h-4 mr-1" />
                        {item.status === 'active' ? 'Active' : 'Inactive'}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="border-slate-700 h-8 px-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        onClick={() => handleDelete(item.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-8 text-slate-500">No ticker messages found.</div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </motion.div>
  );
}
