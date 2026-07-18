"use client";

import { useEffect, useState } from "react";
import { subscribeToActiveTickerAnnouncements } from "@/lib/api/announcements";
import { Announcement } from "@/features/announcement/schema";
import { Megaphone, AlertTriangle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { WeatherWidget } from "./WeatherWidget";
import { ClockWidget } from "./ClockWidget";

export function TickerTape({ tenantId }: { tenantId: string }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const unsubscribe = subscribeToActiveTickerAnnouncements(tenantId, (data) => {
      setAnnouncements(data);
    });
    return () => unsubscribe();
  }, [tenantId]);

  const isEmergency = announcements.some(a => a.priority === "emergency");

  return (
    <>
      <div className={`absolute bottom-0 left-0 right-0 z-[60] h-16 flex items-center overflow-hidden border-t shadow-[0_-10px_30px_rgba(0,0,0,0.5)] ${
        isEmergency 
          ? "bg-rose-600 border-rose-400/50" 
          : "bg-slate-900/95 backdrop-blur-md border-brand-500/30"
      }`}>
        
        {/* 1. Left Widget: Weather */}
        <WeatherWidget />

        {/* 2. Middle: Ticker Tape */}
        <div className="flex-1 overflow-hidden relative h-full flex items-center whitespace-nowrap px-4">
          {announcements.length > 0 ? (
            <div className="flex animate-[marquee_30s_linear_infinite] hover:[animation-play-state:paused]">
              {[...announcements, ...announcements].map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="flex items-center mx-12">
                  {isEmergency ? (
                    <AlertTriangle className="w-5 h-5 text-white mr-4 animate-pulse" />
                  ) : (
                    <Megaphone className="w-5 h-5 text-brand-400 mr-4" />
                  )}
                  <span className={`text-xl font-medium ${isEmergency ? "text-white font-bold" : "text-slate-200"}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center w-full text-slate-400 opacity-50 px-8">
              <span className="text-sm tracking-widest uppercase font-medium">MSU Smart Public Relations Screen</span>
            </div>
          )}
        </div>

        {/* 3. Right Widget: Clock */}
        <ClockWidget />

      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}} />
    </>
  );
}
