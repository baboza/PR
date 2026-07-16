"use client";

import { useState, useEffect } from "react";
import { SignagePlayer } from "@/components/kiosk/SignagePlayer";
import { InteractiveMenu } from "@/components/kiosk/InteractiveMenu";
import { VoicePlayer } from "@/components/kiosk/VoicePlayer";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "next/navigation";
import { updateScreenHeartbeat } from "@/lib/api/screens";

// Hardcoded tenant for demonstration on public screen, normally would be derived from URL or screen registry
const DEMO_TENANT_ID = "t-msu-music"; 

export default function ScreenPage() {
  const params = useParams();
  const screenId = params.screenId as string;

  // mode can be "signage" or "interactive"
  const [mode, setMode] = useState<"signage" | "interactive">("signage");

  // Initialize Speech Synthesis API (forces browser to load voices)
  useEffect(() => {
    window.speechSynthesis.getVoices();
  }, []);

  // Heartbeat emitter
  useEffect(() => {
    if (!screenId) return;
    
    // Fire heartbeat immediately on mount
    updateScreenHeartbeat(screenId);
    
    // Fire heartbeat every 30 seconds
    const intervalId = setInterval(() => {
      updateScreenHeartbeat(screenId);
    }, 30000);
    
    return () => clearInterval(intervalId);
  }, [screenId]);

  // Handle any touch on the screen
  const handleTouch = () => {
    if (mode === "signage") {
      setMode("interactive");
    }
  };

  return (
    <main 
      className="relative w-full h-full bg-black cursor-none md:cursor-auto"
      onClick={handleTouch}
      onTouchStart={handleTouch}
    >
      {/* Background listener that speaks announcements */}
      <VoicePlayer tenantId={DEMO_TENANT_ID} screenId={screenId} />

      <AnimatePresence mode="wait">
        {mode === "signage" ? (
          <motion.div
            key="signage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 w-full h-full"
          >
            <SignagePlayer screenId={screenId} />
            
            {/* Touch to start overlay hint */}
            <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none">
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="px-6 py-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white/80 font-medium tracking-wide flex items-center shadow-2xl"
              >
                <span className="mr-2 text-xl animate-pulse">👆</span> 
                Touch screen to interact
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="interactive"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, type: "spring", bounce: 0.2 }}
            className="absolute inset-0 w-full h-full z-50"
          >
            <InteractiveMenu onClose={() => setMode("signage")} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
