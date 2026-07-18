"use client";

import { useState, useEffect } from "react";

export function ClockWidget() {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-4 px-6 shrink-0 h-full bg-slate-900 border-l border-white/10 shadow-[-10px_0_20px_rgba(0,0,0,0.3)] z-10 relative">
        <div className="text-right flex flex-col justify-center min-w-[120px]">
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 px-6 shrink-0 h-full bg-slate-900 border-l border-white/10 shadow-[-10px_0_20px_rgba(0,0,0,0.3)] z-10 relative">
      <div className="text-right flex flex-col justify-center">
        <div className="text-2xl font-bold text-white tracking-wider leading-none">
          {time.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="text-xs text-brand-400 font-semibold tracking-wide mt-1">
          {time.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
        </div>
      </div>
    </div>
  );
}
