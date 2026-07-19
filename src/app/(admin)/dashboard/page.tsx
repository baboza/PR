"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { getScreens } from "@/lib/api/screens";
import { getContents } from "@/lib/api/contents";
import { getVoiceAnnouncements, getTickerAnnouncements } from "@/lib/api/announcements";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Image as ImageIcon, Megaphone, Activity, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function DashboardOverviewPage() {
  const { tenantId, user, loading: authLoading } = useAuth();
  
  const [stats, setStats] = useState({
    screens: 0,
    onlineScreens: 0,
    contents: 0,
    announcements: 0,
  });

  const [loading, setLoading] = useState(true);
  type ActivityItem = { id: string, type: 'content' | 'announcement', title: string, date: Date };
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);

  useEffect(() => {
    const loadStats = async () => {
      if (authLoading) return; // Wait for auth to finish
      
      if (!tenantId) {
        setLoading(false);
        return;
      }

      try {
        const [screens, contents, voiceAnnouncements, tickerAnnouncements] = await Promise.all([
          getScreens(tenantId),
          getContents(tenantId),
          getVoiceAnnouncements(tenantId),
          getTickerAnnouncements(tenantId)
        ]);
        const announcements = [...voiceAnnouncements, ...tickerAnnouncements];

        setStats({
          screens: screens.length,
          onlineScreens: screens.filter(s => {
            const lastSeenTime = s.lastSeen ? new Date(s.lastSeen).getTime() : 0;
            return (Date.now() - lastSeenTime) < 120000;
          }).length,
          contents: contents.length,
          announcements: announcements.length,
        });

        // Mix contents and announcements for a unified activity feed
        const mixedActivity = [
          ...contents.map(c => ({ id: c.id, type: 'content' as const, title: c.title, date: new Date(c.createdAt) })),
          ...announcements.map(a => ({ id: a.id, type: 'announcement' as const, title: a.text, date: new Date(a.createdAt) }))
        ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

        setRecentActivity(mixedActivity);
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [tenantId, authLoading]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Welcome back, {user?.displayName || user?.email?.split('@')[0] || "Admin"}
        </h1>
        <p className="text-slate-400">Here's what's happening with your Smart PR network today.</p>
      </div>

      {/* KPI Cards */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={itemVariants}>
          <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-md overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Monitor className="w-16 h-16 text-brand-500" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Screens</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-white">{stats.screens}</div>
              <p className="text-xs text-brand-400 mt-2 flex items-center">
                <span className="w-2 h-2 rounded-full bg-brand-500 mr-2 animate-pulse" />
                {stats.onlineScreens} Online right now
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-md overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <ImageIcon className="w-16 h-16 text-blue-500" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Media Library</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-white">{stats.contents}</div>
              <p className="text-xs text-slate-500 mt-2">Active images and videos</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="bg-slate-900/60 border-slate-800 backdrop-blur-md overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Megaphone className="w-16 h-16 text-purple-500" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">Total Broadcasts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-white">{stats.announcements}</div>
              <p className="text-xs text-slate-500 mt-2">Voice announcements sent</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="bg-brand-900/20 border-brand-500/30 backdrop-blur-md overflow-hidden relative">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-brand-400">System Status</CardTitle>
              <Activity className="h-4 w-4 text-brand-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-brand-500 mb-2">Optimal</div>
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-600 to-brand-400 w-full" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Main Content Area */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-slate-900/40 border-slate-800 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg text-slate-200">Network Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-500">
            <div className="w-full flex items-end gap-2 h-40 px-4">
              {/* CSS Fake Chart Bars */}
              {[40, 70, 45, 90, 65, 80, 50].map((h, i) => (
                <div key={i} className="flex-1 bg-brand-500/20 rounded-t-sm hover:bg-brand-500/40 transition-colors relative group">
                  <div 
                    className="absolute bottom-0 w-full bg-gradient-to-t from-brand-600 to-brand-400 rounded-t-sm" 
                    style={{ height: `${h}%` }} 
                  />
                </div>
              ))}
            </div>
            <div className="flex w-full justify-between mt-4 text-xs font-medium px-4 opacity-50">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 bg-slate-900/40 border-slate-800 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg text-slate-200">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className={`p-2 rounded-full mt-0.5 ${activity.type === 'content' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                    {activity.type === 'content' ? <ImageIcon className="w-4 h-4" /> : <Megaphone className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-200 line-clamp-1">{activity.title}</p>
                    <div className="flex items-center text-xs text-slate-500 mt-1">
                      <Clock className="w-3 h-3 mr-1" />
                      {activity.date.toLocaleDateString()} {activity.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              {recentActivity.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">No recent activity found.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
