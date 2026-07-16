"use client";

import { useState, useEffect } from "react";
import { getContents } from "@/lib/api/contents";
import { Content } from "@/features/content/schema";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

export function SignagePlayer({ screenId }: { screenId: string }) {
  const [contents, setContents] = useState<Content[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // In a real app, tenantId would be determined by the screen's registered info
  const DEMO_TENANT_ID = "t-msu-music";

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        const data = await getContents(DEMO_TENANT_ID);
        const todayString = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD format

        // Filter out items that are strictly for interactive menu (like news articles if we separate them)
        // For now, play everything that is image or video AND has showOnSlide !== false
        const playable = data.filter(c => {
          if (c.showOnSlide === false) return false;
          if (c.eventDate && c.eventDate < todayString) return false;
          
          return c.type === "image" || c.type === "poster" || c.type === "video" || c.type === "news";
        });
        setContents(playable);
      } catch (error) {
        console.error("Failed to load playlist", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaylist();
    
    // Poll for updates every 5 minutes
    const interval = setInterval(fetchPlaylist, 300000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (contents.length === 0) return;

    const currentContent = contents[currentIndex];
    
    // If it's a video, the video element's onEnded event will handle the transition.
    // We only set a timeout for images/posters.
    let timer: NodeJS.Timeout;
    
    if (currentContent.type !== "video") {
      const durationMs = (currentContent.duration || 10) * 1000;
      timer = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % contents.length);
      }, durationMs);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [currentIndex, contents]);

  const handleVideoEnded = () => {
    setCurrentIndex((prev) => (prev + 1) % contents.length);
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950">
        <Loader2 className="w-12 h-12 text-emerald-500 animate-spin mb-4" />
        <p className="text-slate-400 font-medium tracking-widest uppercase">Loading Playlist...</p>
      </div>
    );
  }

  if (contents.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
        <div className="z-10 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">MSU Smart PR</h1>
          <p className="text-xl text-slate-300">No content assigned to this screen yet.</p>
        </div>
      </div>
    );
  }

  const currentContent = contents[currentIndex];

  return (
    <div className="w-full h-full overflow-hidden bg-black relative">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentContent.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full flex items-center justify-center"
        >
          {currentContent.type === "video" ? (
            <video
              src={currentContent.url}
              autoPlay
              muted
              playsInline
              onEnded={handleVideoEnded}
              className="w-full h-full object-cover"
            />
          ) : (
            <div 
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${currentContent.url})` }}
            />
          )}
        </motion.div>
      </AnimatePresence>
      
      {/* Progress indicator (Optional, for UX) */}
      <div className="absolute top-0 left-0 h-1 bg-emerald-500/50 z-50 transition-all ease-linear" 
           style={{ 
             width: '100%', 
             animation: currentContent.type !== 'video' ? `progress ${currentContent.duration}s linear` : 'none' 
           }} 
      />
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}} />
    </div>
  );
}
