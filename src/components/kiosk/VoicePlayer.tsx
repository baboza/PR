"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { markAnnouncementAsPlayed } from "@/lib/api/announcements";
import { Announcement } from "@/features/announcement/schema";
import { motion, AnimatePresence } from "framer-motion";

export function VoicePlayer({ tenantId, screenId }: { tenantId: string, screenId: string }) {
  const [playingAnnouncement, setPlayingAnnouncement] = useState<Announcement | null>(null);

  useEffect(() => {
    if (!tenantId) return;

    // Listen for queued announcements (we don't strictly filter by targetScreenId here for simplicity, 
    // but in production we could add an 'or' condition if supported or filter client-side)
    const ref = collection(db, "announcements");
    const q = query(
      ref, 
      where("tenantId", "==", tenantId),
      where("status", "==", "queued")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      // Process the first queued announcement we find
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added" || change.type === "modified") {
          const data = { id: change.doc.id, ...change.doc.data() } as Announcement;
          
          // Check if it's meant for us (either broadcast to all or specifically this screen)
          if (!data.targetScreenId || data.targetScreenId === screenId || data.targetScreenId === "") {
            
            // Only speak if not currently speaking to prevent overlap
            // In a robust system, we would push to a local queue Array
            if (!window.speechSynthesis.speaking) {
              speakAndMark(data);
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, [tenantId, screenId]);

  const speakAndMark = (announcement: Announcement) => {
    setPlayingAnnouncement(announcement);
    const isThai = /[\u0E00-\u0E7F]/.test(announcement.text);

    if (isThai) {
      // Fallback to Google TTS API for guaranteed Thai voice on any machine
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(announcement.text)}&tl=th&client=tw-ob`;
      const audio = new Audio(url);
      
      audio.onended = async () => {
        await markAnnouncementAsPlayed(announcement.id);
        setPlayingAnnouncement(null);
      };
      
      audio.onerror = async (e) => {
        console.error("Thai Audio TTS failed", e);
        await markAnnouncementAsPlayed(announcement.id);
        setPlayingAnnouncement(null);
      };
      
      setTimeout(() => {
        audio.play().catch(e => {
          console.error("Audio play blocked", e);
          markAnnouncementAsPlayed(announcement.id);
          setPlayingAnnouncement(null);
        });
      }, 100);

    } else {
      // Use Web Speech API for English
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(announcement.text);
      utterance.lang = "en-US";
      utterance.rate = 0.85;
      utterance.pitch = 1.0;

      utterance.onend = async () => {
        await markAnnouncementAsPlayed(announcement.id);
        setPlayingAnnouncement(null);
      };

      utterance.onerror = async (e) => {
        console.error("Speech synthesis failed", e);
        await markAnnouncementAsPlayed(announcement.id);
        setPlayingAnnouncement(null);
      };

      setTimeout(() => {
        window.speechSynthesis.speak(utterance);
      }, 100);
    }
  };

  return (
    <AnimatePresence>
      {playingAnnouncement && (
        <motion.div 
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={`absolute top-0 left-0 right-0 z-[100] px-8 py-4 shadow-2xl flex items-center justify-center ${
            playingAnnouncement.priority === 'emergency' ? 'bg-red-600' : 'bg-blue-600'
          }`}
        >
          <p className="text-white text-3xl font-bold tracking-wider animate-pulse">
            {playingAnnouncement.priority === 'emergency' ? '🚨 EMERGENCY: ' : '🔊 ANNOUNCEMENT: '}
            {playingAnnouncement.text}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
