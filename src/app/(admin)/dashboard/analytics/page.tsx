"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Users, MonitorPlay, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth/AuthContext";
import { getAnalyticsSummary } from "@/lib/api/analytics";
import { getScreens } from "@/lib/api/screens";

export default function AnalyticsPage() {
  const { tenantId } = useAuth();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalInteractions: 0,
    totalSignageViews: 0,
    uniqueVisitors: 0,
    activeScreens: 0,
    totalScreens: 0,
    chartData: [] as { date: string, count: number }[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const targetTenant = tenantId || "t-msu-music";
        const [summary, screens] = await Promise.all([
          getAnalyticsSummary(targetTenant, 7),
          getScreens(targetTenant)
        ]);

        // Calculate active screens (heartbeat in last 5 minutes)
        const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
        const activeCount = screens.filter(s => {
          if (!s.lastHeartbeat) return false;
          const hbDate = new Date(s.lastHeartbeat).getTime();
          return hbDate > fiveMinsAgo;
        }).length;

        setMetrics({
          ...summary,
          activeScreens: activeCount,
          totalScreens: screens.length
        });
      } catch (error) {
        console.error("Failed to load analytics", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [tenantId]);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  // Calculate max value for chart scaling
  const maxChartValue = Math.max(...metrics.chartData.map(d => d.count), 10);
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">System Analytics</h1>
        <p className="text-sm text-slate-400">Monitor engagement and system performance.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Total Interactions</CardTitle>
            <TrendingUp className="h-4 w-4 text-brand-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.totalInteractions.toLocaleString()}</div>
            <p className="text-xs text-slate-500 mt-1">Over the last 7 days</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Active Screens</CardTitle>
            <MonitorPlay className="h-4 w-4 text-cyan-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.activeScreens}/{metrics.totalScreens}</div>
            <p className="text-xs text-slate-500 mt-1">{metrics.totalScreens - metrics.activeScreens} offline</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Unique Visitors</CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.uniqueVisitors.toLocaleString()}</div>
            <p className="text-xs text-slate-500 mt-1">Based on hourly sessions</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-300">Content Views</CardTitle>
            <BarChart3 className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{metrics.totalSignageViews.toLocaleString()}</div>
            <p className="text-xs text-slate-500 mt-1">Total signage impressions</p>
          </CardContent>
        </Card>
      </div>

      <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 mt-6">
        <h2 className="text-lg font-semibold text-white mb-6">Interactions Overview (Last 7 Days)</h2>
        
        <div className="h-64 flex items-end justify-between gap-2 md:gap-4">
          {metrics.chartData.map((data, index) => {
            const heightPercent = (data.count / maxChartValue) * 100;
            return (
              <div key={data.date} className="flex flex-col items-center flex-1 gap-2 group">
                <div className="w-full relative h-full flex items-end justify-center">
                  {/* Tooltip */}
                  <div className="absolute -top-10 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                    {data.count} interactions
                  </div>
                  {/* Bar */}
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${heightPercent}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="w-full max-w-[40px] bg-brand-500/80 hover:bg-brand-400 rounded-t-md transition-colors"
                  />
                </div>
                <div className="text-xs text-slate-400 font-medium whitespace-nowrap">{data.date}</div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
