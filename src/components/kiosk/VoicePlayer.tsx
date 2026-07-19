"use client";

import { useEffect, useRef, useState } from "react";
import { subscribeToVoiceAnnouncements, markAnnouncementAsPlayed } from "@/lib/api/announcements";
import { Announcement } from "@/features/announcement/schema";
import { Volume2, VolumeX } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function VoicePlayer({ tenantId, screenId }: { tenantId: string, screenId?: string }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [isAudioEnabled, setIsAudioEnabled] = useState(true); // Assume enabled by default, fallback to user interaction if needed
  const queueRef = useRef<Announcement[]>([]);
  const isSpeakingRef = useRef(false);

  useEffect(() => {
    const unsubscribe = subscribeToVoiceAnnouncements(tenantId, (data) => {
      // Add new items to the queue that aren't already there
      const newItems = data.filter(d => !queueRef.current.some(q => q.id === d.id));
      if (newItems.length > 0) {
        queueRef.current = [...queueRef.current, ...newItems];
        processQueue();
      }
    });

    return () => unsubscribe();
  }, [tenantId]);

  const processQueue = () => {
    if (isSpeakingRef.current || queueRef.current.length === 0 || !isAudioEnabled) {
      return;
    }

    // Get the next announcement
    const nextAnnouncement = queueRef.current[0];
    speak(nextAnnouncement);
  };

  const playChime = () => {
    return new Promise<void>((resolve) => {
      try {
        const AudioContext = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
        if (!AudioContext) {
          resolve();
          return;
        }
        const ctx = new AudioContext();
        
        const playNote = (freq: number, startTime: number) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
          
          gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
          gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + startTime + 0.05);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startTime + 1.0);
          
          osc.connect(gain);
          gain.connect(ctx.destination);
          
          osc.start(ctx.currentTime + startTime);
          osc.stop(ctx.currentTime + startTime + 1.0);
        };

        // G5, E5, C5 (783.99, 659.25, 523.25)
        playNote(783.99, 0);
        playNote(659.25, 0.4);
        playNote(523.25, 0.8);
        
        // Wait for chime to finish
        setTimeout(() => {
          resolve();
        }, 1800);
      } catch (e) {
        console.error("Audio Context failed", e);
        resolve();
      }
    });
  };

  const speak = async (announcement: Announcement) => {
    isSpeakingRef.current = true;
    setIsPlaying(true);
    setCurrentText(announcement.text);

    // Play airport chime first
    await playChime();

    let playCount = 0;

    const playText = async () => {
      try {
        const response = await fetch(`/api/tts?text=${encodeURIComponent(announcement.text)}&t=${Date.now()}`);
        if (!response.ok) throw new Error("TTS API Failed");
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.playbackRate = announcement.playbackRate || 1.0;
        
        audio.onended = async () => {
          URL.revokeObjectURL(url);
          playCount++;
          if (playCount < 2) {
            // Play again after a short pause
            setTimeout(() => {
              playText();
            }, 1000);
          } else {
            // Finished playing twice, mark as played in the database
            if (announcement.id) {
              await markAnnouncementAsPlayed(announcement.id);
            }
            
            queueRef.current = queueRef.current.slice(1);
            isSpeakingRef.current = false;
            setIsPlaying(false);
            setCurrentText("");
            
            setTimeout(() => {
              processQueue();
            }, 1000);
          }
        };

        audio.onerror = (e) => {
          console.error("Audio playback error", e);
          URL.revokeObjectURL(url);
          if (announcement.id) {
            markAnnouncementAsPlayed(announcement.id);
          }
          queueRef.current = queueRef.current.slice(1);
          isSpeakingRef.current = false;
          setIsPlaying(false);
          setCurrentText("");
          
          setTimeout(() => {
            processQueue();
          }, 1000);
        };

        // Play audio
        await audio.play();
      } catch (err) {
        console.error("Failed to play TTS", err);
        if (announcement.id) {
          markAnnouncementAsPlayed(announcement.id);
        }
        queueRef.current = queueRef.current.slice(1);
        isSpeakingRef.current = false;
        setIsPlaying(false);
        setCurrentText("");
        setTimeout(() => processQueue(), 1000);
      }
    };

    // Start playing text
    playText();
  };

  // No longer need window.speechSynthesis.getVoices() effect

  return (
    <>
      {/* Hidden button to enable audio if browser blocks autoplay */}
      {!isAudioEnabled && (
        <div className="absolute top-4 right-4 z-[100]">
          <button 
            onClick={() => {
              setIsAudioEnabled(true);
              processQueue();
            }}
            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-full shadow-lg transition-colors animate-pulse"
          >
            <VolumeX className="w-5 h-5" />
            <span className="font-semibold text-sm">Tap to enable Voice Broadcasts</span>
          </button>
        </div>
      )}

      {/* Visual indicator when speaking */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="absolute top-8 left-1/2 -translate-x-1/2 z-[100] bg-slate-900/90 backdrop-blur-md border border-brand-500/50 rounded-2xl shadow-[0_10px_40px_rgba(16,185,129,0.3)] p-6 max-w-2xl w-[90%] text-center"
          >
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Volume2 className="w-10 h-10 text-brand-400" />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute inset-0 bg-brand-400 rounded-full"
                />
              </div>
            </div>
            <h3 className="text-brand-400 font-semibold tracking-widest uppercase text-sm mb-2">Voice Announcement</h3>
            <p className="text-2xl text-white font-medium leading-relaxed">
              "{currentText}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
