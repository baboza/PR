"use client";

import { useState, useEffect } from "react";
import { SignagePlayer } from "@/components/kiosk/SignagePlayer";
import { InteractiveMenu } from "@/components/kiosk/InteractiveMenu";
import { VoicePlayer } from "@/components/kiosk/VoicePlayer";
import { TickerTape } from "@/components/kiosk/TickerTape";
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

  // Dynamic Responsive Scaling for Kiosk mode (Method 2: Root font-size scaling)
  // This ensures perfect proportionality on giant 65" or 98" 4K displays.
  useEffect(() => {
    const handleResize = () => {
      // Base design width is 1920px (1080p).
      // Standard tailwind 1rem = 16px.
      // We calculate a scale factor based on the actual screen width.
      const baseWidth = 1920;
      const scaleFactor = window.innerWidth / baseWidth;
      
      // Calculate new base font size
      const newFontSize = 16 * scaleFactor;
      
      // Apply to root HTML element
      document.documentElement.style.fontSize = `${newFontSize}px`;
    };

    // Run on mount
    handleResize();
    
    // Run on window resize
    window.addEventListener("resize", handleResize);
    
    return () => {
      window.removeEventListener("resize", handleResize);
      // Reset to default on unmount (so Admin dashboard is not affected)
      document.documentElement.style.fontSize = "";
    };
  }, []);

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
            className="absolute top-0 left-0 right-0 bottom-16"
          >
            <SignagePlayer screenId={screenId} />
          </motion.div>
        ) : (
          <motion.div
            key="interactive"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, type: "spring", bounce: 0.2 }}
            className="absolute top-0 left-0 right-0 bottom-16 z-50"
          >
            <InteractiveMenu onClose={() => setMode("signage")} screenId={screenId} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Ticker Tape */}
      <TickerTape tenantId={DEMO_TENANT_ID} />
    </main>
  );
}
