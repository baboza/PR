"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Announcement } from "@/features/announcement/schema";
import { addAnnouncement, getAnnouncements } from "@/lib/api/announcements";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AnnouncementsPage() {
  const { tenantId } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<"normal"|"emergency">("normal");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    if (!tenantId) return;
    const data = await getAnnouncements(tenantId);
    setAnnouncements(data);
  };

  useEffect(() => {
    loadData();
    // In a real app, we might use onSnapshot here to auto-refresh the list
  }, [tenantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music"; // Fallback if not logged in
    if (!text.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addAnnouncement(targetTenant, { text, priority, targetScreenId: "" });
      setText("");
      setPriority("normal");
      await loadData(); // refresh
    } catch (error) {
      alert("Failed to send announcement. Please check your Firebase Firestore permissions.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Live Announcements</h1>
        <p className="text-sm text-slate-400">Broadcast text-to-speech messages directly to screens.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Form */}
        <Card className="lg:col-span-1 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-400" /> New Broadcast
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
                  placeholder="e.g. Please proceed to the main hall..."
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
                  <option value="emergency">Emergency (Interrupts instantly)</option>
                </select>
              </div>
              <Button type="submit" disabled={isSubmitting || !text.trim()} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white">
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Broadcast Now"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* History Log */}
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200">Broadcast History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {announcements.map(item => (
                <div key={item.id} className="flex justify-between items-start p-4 rounded-lg bg-slate-950/50 border border-slate-800">
                  <div className="space-y-1">
                    <p className="text-slate-200">{item.text}</p>
                    <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={item.priority === 'emergency' ? 'destructive' : 'secondary'} className={item.priority === 'emergency' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}>
                      {item.priority.toUpperCase()}
                    </Badge>
                    <span className={`text-xs font-semibold ${item.status === 'played' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-8 text-slate-500">No broadcasts sent yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </motion.div>
  );
}
