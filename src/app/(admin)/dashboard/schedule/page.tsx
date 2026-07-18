"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { ScheduleEvent } from "@/features/schedule/schema";
import { getScheduleEvents, createScheduleEvent, deleteScheduleEvent, subscribeToScheduleEvents } from "@/lib/api/schedule";
import { subscribeToContents } from "@/lib/api/contents";
import { Content } from "@/features/content/schema";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Plus, CalendarDays, Trash2, Clock, MapPin, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ScheduleManagerPage() {
  const { tenantId } = useAuth();
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [contents, setContents] = useState<Content[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [loadingContents, setLoadingContents] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "10:30",
  });

  useEffect(() => {
    const targetTenant = tenantId || "t-msu-music";
    
    const unsubscribeSchedule = subscribeToScheduleEvents(targetTenant, (data) => {
      setEvents(data);
      setLoadingSchedule(false);
    });
    
    const unsubscribeContents = subscribeToContents(targetTenant, (data) => {
      setContents(data);
      setLoadingContents(false);
    });

    return () => {
      unsubscribeSchedule();
      unsubscribeContents();
    };
  }, [tenantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const targetTenant = tenantId || "t-msu-music";
      await createScheduleEvent(targetTenant, formData);
      setIsAdding(false);
      setFormData({
        title: "",
        description: "",
        location: "",
        date: new Date().toISOString().split("T")[0],
        startTime: "09:00",
        endTime: "10:30",
      });
    } catch (error) {
      console.error(error);
      alert("Failed to create event");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const targetTenant = tenantId || "t-msu-music";
      await deleteScheduleEvent(targetTenant, id);
    } catch (error) {
      console.error(error);
      alert("Failed to delete event");
    }
  };

  // Combine schedules with content events
  const contentEvents: (ScheduleEvent & { isContent: boolean })[] = contents
    .filter(c => c.eventDate)
    .map(c => ({
      id: c.id,
      title: c.title,
      description: c.textBody || "See News/Poster for details.",
      location: "Announcement",
      date: c.eventDate!,
      startTime: "All Day",
      endTime: "",
      createdAt: c.createdAt,
      isContent: true
    }));

  const allEvents = [...events.map(e => ({...e, isContent: false})), ...contentEvents];

  // Group events by date
  const groupedEvents = allEvents.reduce((acc, event) => {
    if (!acc[event.date]) acc[event.date] = [];
    acc[event.date].push(event);
    return acc;
  }, {} as Record<string, (ScheduleEvent & { isContent: boolean })[]>);

  // Sort groups internally
  Object.keys(groupedEvents).forEach(date => {
    groupedEvents[date].sort((a, b) => {
      if (a.startTime === "All Day") return -1;
      if (b.startTime === "All Day") return 1;
      return a.startTime.localeCompare(b.startTime);
    });
  });
  
  const loading = loadingSchedule || loadingContents;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-brand-500" />
            Daily Schedules
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage events, classes, and schedules for the interactive kiosk.</p>
        </div>
        <Button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-brand-500 hover:bg-brand-600 text-white"
        >
          {isAdding ? "Cancel" : <><Plus className="w-4 h-4 mr-2" /> Add Event</>}
        </Button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-hidden"
            onSubmit={handleSubmit}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-200">Event Title <span className="text-rose-500">*</span></Label>
                <Input 
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="bg-slate-950 border-slate-800 text-white" 
                  placeholder="e.g. Masterclass with Guest Artist" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-200">Location / Room <span className="text-rose-500">*</span></Label>
                <Input 
                  required
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  className="bg-slate-950 border-slate-800 text-white" 
                  placeholder="e.g. Grand Theater (MU300)" 
                />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-200">Date <span className="text-rose-500">*</span></Label>
                <Input 
                  required
                  type="date"
                  value={formData.date}
                  onChange={e => setFormData({...formData, date: e.target.value})}
                  className="bg-slate-950 border-slate-800 text-white" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-200">Start Time <span className="text-rose-500">*</span></Label>
                  <Input 
                    required
                    type="time"
                    value={formData.startTime}
                    onChange={e => setFormData({...formData, startTime: e.target.value})}
                    className="bg-slate-950 border-slate-800 text-white" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-200">End Time <span className="text-rose-500">*</span></Label>
                  <Input 
                    required
                    type="time"
                    value={formData.endTime}
                    onChange={e => setFormData({...formData, endTime: e.target.value})}
                    className="bg-slate-950 border-slate-800 text-white" 
                  />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-slate-200">Description (Optional)</Label>
                <Input 
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="bg-slate-950 border-slate-800 text-white" 
                  placeholder="Additional details about the event..." 
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button type="submit" disabled={isSubmitting} className="bg-brand-500 hover:bg-brand-600 w-32">
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Event"}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : allEvents.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/50">
          <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No scheduled events yet. Add one to display on the interactive screen.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedEvents).map(([date, dayEvents]) => (
            <div key={date} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="bg-slate-950 px-6 py-3 border-b border-slate-800 font-semibold text-brand-400">
                {new Date(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
              <div className="divide-y divide-slate-800/50">
                {dayEvents.map(event => (
                  <div key={event.id} className="p-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between hover:bg-slate-800/50 transition-colors">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-white mb-1">{event.title}</h3>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-brand-500" />
                          {event.startTime} - {event.endTime}
                        </div>
                        <div className="flex items-center gap-1">
                          {event.isContent ? <Newspaper className="w-4 h-4 text-blue-400" /> : <MapPin className="w-4 h-4 text-cyan-500" />}
                          {event.location}
                        </div>
                      </div>
                      {event.description && <p className="text-sm text-slate-500 mt-2">{event.description}</p>}
                    </div>
                    {event.isContent ? (
                      <div className="text-xs text-slate-500 px-3 py-1 bg-slate-800 rounded-full">
                        From News
                      </div>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => handleDelete(event.id)}
                        className="text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 flex-shrink-0"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
