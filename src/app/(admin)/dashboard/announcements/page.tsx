"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Announcement } from "@/features/announcement/schema";
import { addVoiceAnnouncement, getVoiceAnnouncements } from "@/lib/api/announcements";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Megaphone, Loader2, Mic, RefreshCw, Play } from "lucide-react";
import { motion } from "framer-motion";

export default function AnnouncementsPage() {
  const { tenantId } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<"normal"|"emergency">("normal");
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    if (!tenantId) return;
    const data = await getVoiceAnnouncements(tenantId);
    setAnnouncements(data);
  };

  useEffect(() => {
    loadData();
    // In a real app, we might use onSnapshot here to auto-refresh the list
  }, [tenantId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendAnnouncement(text, priority);
  };

  const handleResend = async (resendText: string, resendPriority: "normal"|"emergency", resendPlaybackRate: number) => {
    // Optionally set it to the form so user sees it
    setText(resendText);
    setPriority(resendPriority);
    setPlaybackRate(resendPlaybackRate);
    await sendAnnouncement(resendText, resendPriority, resendPlaybackRate);
  };

  const sendAnnouncement = async (announcementText: string, announcementPriority: "normal"|"emergency", rate: number = 1.0) => {
    const targetTenant = tenantId || "t-msu-music";
    if (!announcementText.trim()) return;
    
    setIsSubmitting(true);
    try {
      await addVoiceAnnouncement(targetTenant, { text: announcementText, priority: announcementPriority, targetScreenId: "", playbackRate: rate });
      setText("");
      setPriority("normal");
      setPlaybackRate(1.0);
      await loadData();
    } catch (error) {
      alert("Failed to send announcement.");
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestVoice = async () => {
    if (!text.trim()) {
      alert("Please enter some text to test.");
      return;
    }

    // Play chime
    try {
      const AudioContext = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof window.AudioContext }).webkitAudioContext;
      if (AudioContext) {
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
        playNote(783.99, 0);
        playNote(659.25, 0.4);
        playNote(523.25, 0.8);
        await new Promise(resolve => setTimeout(resolve, 1800));
      }
    } catch (e) {
      console.error(e);
    }

    let playCount = 0;
    const playText = async () => {
      try {
        const response = await fetch(`/api/tts?text=${encodeURIComponent(text)}&t=${Date.now()}`);
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(errText);
        }
        
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.playbackRate = playbackRate;
        
        audio.onended = () => {
          URL.revokeObjectURL(url);
          playCount++;
          if (playCount < 2) {
            setTimeout(() => playText(), 1000);
          }
        };

        audio.onerror = (e) => {
          console.error("Audio playback error", e);
          URL.revokeObjectURL(url);
        };
        
        await audio.play();
      } catch (err) {
        console.error("Failed to play test TTS", err);
        alert(`เกิดข้อผิดพลาดจากเซิร์ฟเวอร์: ${(err as Error).message}`);
      }
    };

    playText();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Mic className="w-6 h-6 text-brand-400" />
          Voice Broadcasts
        </h1>
        <p className="text-sm text-slate-400">Broadcast text-to-speech messages directly to Kiosk speakers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Form */}
        <Card className="lg:col-span-1 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-400" /> New Broadcast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Message Text</label>
                <textarea 
                  value={text}
                  onChange={e => setText(e.target.value)}
                  required
                  rows={4}
                  className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="e.g. Please proceed to the main hall..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Priority</label>
                <select 
                  value={priority}
                  onChange={e => setPriority(e.target.value as "normal" | "emergency")}
                  className="w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="normal">Normal</option>
                  <option value="emergency">Emergency (Interrupts instantly)</option>
                </select>
              </div>
              <div className="space-y-2 pb-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-300">Speech Speed</label>
                  <span className="text-xs text-brand-400 font-mono bg-brand-500/10 px-2 py-0.5 rounded">{playbackRate.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" 
                  min="0.5" 
                  max="2.0" 
                  step="0.1" 
                  value={playbackRate} 
                  onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                  className="w-full accent-brand-500 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 px-1">
                  <span>Slow (0.5x)</span>
                  <span>Fast (2.0x)</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={handleTestVoice} className="w-1/3 bg-slate-900 border-slate-700 text-slate-300 hover:text-white">
                  <Play className="mr-2 h-4 w-4" /> Test Local
                </Button>
                <Button type="submit" disabled={isSubmitting || !text.trim()} className="w-2/3 bg-emerald-500 hover:bg-emerald-600 text-white">
                  {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Broadcast to Kiosk"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* History Log */}
        <Card className="lg:col-span-2 bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-slate-200">Broadcast History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {announcements.map(item => (
                <div key={item.id} className="flex justify-between items-start p-4 rounded-lg bg-slate-950/50 border border-slate-800">
                  <div className="space-y-1">
                    <p className="text-slate-200">{item.text}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{new Date(item.createdAt).toLocaleString()}</span>
                      {item.playbackRate && item.playbackRate !== 1.0 && (
                        <span className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700">Speed: {item.playbackRate}x</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={item.priority === 'emergency' ? 'destructive' : 'secondary'} className={item.priority === 'emergency' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/20 text-blue-400'}>
                      {item.priority.toUpperCase()}
                    </Badge>
                    <span className={`text-xs font-semibold ${item.status === 'played' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      {item.status.toUpperCase()}
                    </span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleResend(item.text, item.priority as "normal" | "emergency", item.playbackRate || 1.0)}
                      disabled={isSubmitting}
                      className="mt-2 h-7 text-xs bg-transparent border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      Resend
                    </Button>
                  </div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-8 text-slate-500">No broadcasts sent yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </motion.div>
  );
}
