"use client";

import { useState, useEffect } from "react";
import { getContents } from "@/lib/api/contents";
import { Content } from "@/features/content/schema";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useSettings } from "@/components/providers/SettingsProvider";
import { logAnalyticsEvent } from "@/lib/api/analytics";

// Helper function to convert standard URLs to embeddable iframe URLs
function getEmbedUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    
    // YouTube
    if (urlObj.hostname.includes("youtube.com") || urlObj.hostname.includes("youtu.be")) {
      let videoId = "";
      if (urlObj.hostname.includes("youtu.be")) {
        videoId = urlObj.pathname.slice(1);
      } else {
        videoId = urlObj.searchParams.get("v") || "";
      }
      
      if (videoId) {
        // Add autoplay, mute, and hide controls for signage player
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}`;
      }
    }
    
    // Canva
    if (urlObj.hostname.includes("canva.com")) {
      // Canva embed URLs usually end with /view?embed
      // If the user pastes a /view link, append ?embed
      if (urlObj.pathname.endsWith("/view")) {
        urlObj.searchParams.set("embed", "");
        return urlObj.toString();
      }
      // If they paste an edit link, we can try to guess the view link, but it's risky.
      // Assuming they provided a public view link or it's already an embed link.
    }
    
    // Google Slides/Docs
    if (urlObj.hostname.includes("docs.google.com")) {
      if (url.includes("/edit") || url.includes("/view")) {
        return url.replace(/\/(edit|view).*/, "/embed?start=true&loop=true&delayms=5000");
      }
    }

    return url;
  } catch (e) {
    return url; // Return original if parsing fails
  }
}


export function SignagePlayer({ screenId }: { screenId: string }) {
  const [contents, setContents] = useState<Content[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();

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
          return c.type === "image" || c.type === "poster" || c.type === "video" || c.type === "news" || c.type === "embed";
        }).sort((a, b) => (a.order || 0) - (b.order || 0));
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
    
    // Log Analytics Impression
    logAnalyticsEvent(DEMO_TENANT_ID, screenId, "SIGNAGE_IMPRESSION", currentContent.title);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [currentIndex, contents, screenId]);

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
    if (settings?.fallbackMediaUrl) {
      return (
        <div className="w-full h-full overflow-hidden bg-black relative">
          {settings.fallbackMediaUrl.includes('.mp4') ? (
            <video src={settings.fallbackMediaUrl} autoPlay loop muted playsInline className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${settings.fallbackMediaUrl})` }} />
          )}
        </div>
      );
    }
    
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
          ) : currentContent.type === "embed" ? (
            <iframe 
              src={getEmbedUrl(currentContent.url)}
              className="w-full h-full border-none bg-white"
              allow="autoplay; fullscreen; picture-in-picture"
              title={currentContent.title}
            />
          ) : (
            <div 
              className="w-full h-full bg-[length:100%_100%] bg-center bg-no-repeat absolute inset-0 z-10"
              style={{ backgroundImage: `url(${currentContent.url})` }}
            />
          )}

          {/* News Overlay */}
          {currentContent.type === "news" && currentContent.textBody && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
              className="absolute bottom-12 left-12 max-w-3xl bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <div className="text-brand-400 font-bold uppercase tracking-widest text-sm mb-3">News & Announcement</div>
              <h2 className="text-4xl font-bold text-white mb-4 leading-tight">{currentContent.title}</h2>
              <p className="text-xl text-slate-200 line-clamp-4 leading-relaxed">{currentContent.textBody}</p>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 right-8 z-50 pointer-events-none"
      >
        <div className="flex items-center gap-3 bg-brand-500/20 backdrop-blur-md border border-brand-500/30 rounded-full px-6 py-3 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
          <div className="w-2 h-2 rounded-full bg-brand-400 animate-ping" />
          <span className="text-brand-100 font-medium tracking-wide animate-pulse">Tap Screen to Interact</span>
        </div>
      </motion.div>
      
      {/* Progress indicator (Optional, for UX) */}
      <div className="absolute top-0 left-0 h-1 bg-brand-500/50 z-50 transition-all ease-linear" 
           style={{ 
             width: '100%', 
             animation: currentContent.type !== 'video' ? `progress ${currentContent.duration || 10}s linear` : 'none' 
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
