"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Users, Map, Newspaper, Info, ChevronRight, Loader2, CalendarDays, MapPin, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { getContents, subscribeToContents } from "@/lib/api/contents";
import { Content } from "@/features/content/schema";
import { getDirectory } from "@/lib/api/directory";
import { DirectoryMember } from "@/features/directory/schema";
import { getScheduleEvents, subscribeToScheduleEvents } from "@/lib/api/schedule";
import { ScheduleEvent } from "@/features/schedule/schema";
import { useSettings } from "@/components/providers/SettingsProvider";
import { CampusMapViewer } from "./CampusMapViewer";
import { logAnalyticsEvent } from "@/lib/api/analytics";

export function InteractiveMenu({ onClose, screenId }: { onClose: () => void, screenId: string }) {
  const [activeTab, setActiveTab] = useState<"home" | "news" | "executives" | "map" | "schedule" | "info">("home");
  const [newsList, setNewsList] = useState<Content[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [selectedNews, setSelectedNews] = useState<Content | null>(null);
  
  const [membersList, setMembersList] = useState<DirectoryMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);
  const [selectedCvUrl, setSelectedCvUrl] = useState<string | null>(null);
  const [selectedScheduleImage, setSelectedScheduleImage] = useState<string | null>(null);

  const [contentsList, setContentsList] = useState<Content[]>([]);
  const [scheduleList, setScheduleList] = useState<ScheduleEvent[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  
  const { settings } = useSettings();

  const DEMO_TENANT_ID = "t-msu-music";

  useEffect(() => {
    // Subscribe to all contents
    const unsubscribeNews = subscribeToContents(DEMO_TENANT_ID, (allContents) => {
      setContentsList(allContents);
      const todayString = new Date().toLocaleDateString("en-CA");
      const newsItems = allContents
        .filter(c => {
          if (c.eventDate && c.eventDate < todayString) return false;
          return c.type === "news" || c.type === "image" || c.type === "poster" || c.type === "video" || c.type === "embed";
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNewsList(newsItems);
      setLoadingNews(false);
    });

    // Subscribe to schedules
    const unsubscribeSchedule = subscribeToScheduleEvents(DEMO_TENANT_ID, (events) => {
      const today = new Date().toISOString().split("T")[0];
      // Filter for today's events or upcoming
      const upcoming = events
        .filter(e => e.date >= today)
        .sort((a, b) => {
          if (a.date !== b.date) return a.date.localeCompare(b.date);
          return a.startTime.localeCompare(b.startTime);
        });
      setScheduleList(upcoming);
      setLoadingSchedule(false);
    });
    
    const fetchMembers = async () => {
      try {
        const members = await getDirectory(DEMO_TENANT_ID);
        setMembersList(members);
      } catch (error) {
        console.error("Failed to load directory", error);
      } finally {
        setLoadingMembers(false);
      }
    };

    fetchMembers();
    
    return () => {
      unsubscribeNews();
      unsubscribeSchedule();
    };
  }, []);

  // Idle Timeout Logic (60 seconds)
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        onClose();
      }, 60000); // 60 seconds
    };

    // Initialize timer
    resetTimer();

    // Listen for interactions
    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("mousedown", resetTimer);
    window.addEventListener("touchstart", resetTimer);
    window.addEventListener("keydown", resetTimer);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("mousedown", resetTimer);
      window.removeEventListener("touchstart", resetTimer);
      window.removeEventListener("keydown", resetTimer);
    };
  }, [onClose]);

  const menuItems = [
    { id: "news", icon: Newspaper, title: "News & Events", desc: "Latest announcements and PR" },
    { id: "schedule", icon: CalendarDays, title: "Daily Schedule", desc: "Today's events and classes" },
    { id: "executives", icon: Users, title: "Executive Directory", desc: "Meet our leadership team" },
    { id: "map", icon: Map, title: "Campus Map", desc: "Find rooms and facilities" },
    { id: "info", icon: Info, title: "General Info", desc: "About College of Music" },
  ];

  return (
    <div className="w-full h-full bg-slate-950 text-white flex flex-col relative overflow-hidden bg-[url('https://images.unsplash.com/photo-1507838153414-b4b713384a76?q=80&w=2070')] bg-cover bg-center">
      {/* Glassmorphism background overlay */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-8 border-b border-white/10">
        <div className="flex items-center gap-4">
          {settings?.logoUrl && (
            <div className="w-16 h-16 bg-white/10 rounded-xl p-2 backdrop-blur-md border border-white/20">
              <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain drop-shadow-md" />
            </div>
          )}
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-cyan-400 drop-shadow-sm">
              MSU Smart PR
            </h1>
            <p className="text-slate-400 mt-1">College of Music Interactive Directory</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors border border-white/20 backdrop-blur-md"
        >
          <X className="w-5 h-5" />
          <span className="font-medium tracking-wide">Return to Screen</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex p-8 gap-8 min-h-0">
        
        {/* Sidebar Navigation */}
        <div className="w-80 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-2 pb-8">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setSelectedNews(null);
                logAnalyticsEvent(DEMO_TENANT_ID, screenId, "MENU_CLICK", item.id);
              }}
              className={`flex items-center p-5 rounded-2xl transition-all duration-300 text-left border ${
                activeTab === item.id 
                  ? "bg-brand-500/20 border-brand-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]" 
                  : "bg-white/5 border-white/10 hover:bg-white/10"
              }`}
            >
              <div className={`p-3 rounded-xl mr-4 ${activeTab === item.id ? "bg-brand-500 text-white" : "bg-white/10 text-slate-300"}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className={`font-semibold text-lg ${activeTab === item.id ? "text-brand-400" : "text-slate-200"}`}>
                  {item.title}
                </h3>
                <p className="text-sm text-slate-400 mt-1">{item.desc}</p>
              </div>
              <ChevronRight className={`w-5 h-5 ${activeTab === item.id ? "text-brand-400" : "text-slate-600"}`} />
            </button>
          ))}
        </div>

        {/* Dynamic Content Panel */}
        <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl p-8 overflow-y-auto custom-scrollbar relative min-h-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className={activeTab === "executives" ? "pb-8" : "h-full"}
          >
            {activeTab === "home" && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
                <h2 className="text-4xl font-bold mb-6">Welcome to College of Music</h2>
                <p className="text-xl text-slate-300 leading-relaxed">
                  Please select an option from the menu on the left to explore our latest news, find our executives, or navigate the campus.
                </p>
              </div>
            )}

            {activeTab === "executives" && (
              <div>
                <h2 className="text-3xl font-bold mb-8 text-brand-400">Executive Directory</h2>
                {loadingMembers ? (
                  <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                  </div>
                ) : membersList.length === 0 ? (
                  <div className="text-center py-20 text-slate-400">No personnel profiles published yet.</div>
                ) : (
                  <div className="space-y-12">
                    {(() => {
                      const CATEGORIES = [
                        "ผู้บริหาร",
                        "ผู้เชี่ยวชาญ",
                        "ภาควิชาดนตรีศึกษา",
                        "ภาควิชาดุริยางคศาสตร์",
                        "สำนักงานเลขานุการ",
                        "อื่นๆ"
                      ];
                      
                      const groupedMembers = CATEGORIES.map(cat => ({
                        category: cat,
                        members: membersList.filter(m => {
                          const depts = m.departments?.length ? m.departments : (m.department ? [m.department] : ["อื่นๆ"]);
                          return depts.includes(cat) || (cat === "อื่นๆ" && !depts.some(d => CATEGORIES.slice(0, -1).includes(d)));
                        }).sort((a, b) => (a.order || 0) - (b.order || 0))
                      })).filter(g => g.members.length > 0);

                      return groupedMembers.map(group => (
                        <div key={group.category}>
                          <h3 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
                            <span className="w-1.5 h-8 bg-brand-500 rounded-full inline-block"></span>
                            {group.category}
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {group.members.map((member) => (
                              <div 
                                key={member.id} 
                                className="group relative bg-gradient-to-b from-slate-800/80 to-slate-900/90 rounded-[2rem] p-8 border border-white/10 flex flex-col items-center text-center hover:-translate-y-2 hover:border-brand-500/50 hover:shadow-[0_20px_40px_rgba(0,0,0,0.5),_inset_0_0_20px_rgba(16,185,129,0.1)] transition-all duration-500 overflow-hidden backdrop-blur-xl"
                              >
                                {/* Abstract Background Glow */}
                                <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-500/20 rounded-full blur-[50px] group-hover:bg-brand-500/30 transition-colors duration-500" />
                                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-[50px] group-hover:bg-cyan-500/20 transition-colors duration-500" />
                                
                                <div className="relative w-36 h-36 rounded-full mb-6 p-1 bg-gradient-to-br from-brand-400 to-cyan-600 group-hover:scale-105 transition-transform duration-500 shadow-xl">
                                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 border-4 border-slate-900 relative">
                                    {member.imageUrl ? (
                                      <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" draggable={false} />
                                    ) : (
                                      <Users className="w-16 h-16 text-slate-500 mx-auto mt-9 opacity-50" />
                                    )}
                                  </div>
                                </div>
                                <div className="flex-1 flex flex-col justify-center w-full">
                                  <h4 className="font-bold text-xl text-white relative z-10">{member.name}</h4>
                                  {member.nameEn && <h5 className="text-sm font-medium text-slate-300 relative z-10 mb-2">{member.nameEn}</h5>}
                                  
                                  <div className="mt-2 mb-4">
                                    <p className="text-brand-400 font-medium text-sm tracking-wide bg-brand-500/10 px-4 py-1.5 rounded-full inline-block relative z-10">{member.position}</p>
                                    {member.positionEn && <p className="text-xs text-brand-400/80 mt-1 relative z-10">{member.positionEn}</p>}
                                  </div>
                                </div>
                                
                                {member.cvUrl && (
                                  <button 
                                    onClick={() => {
                                      setSelectedCvUrl(member.cvUrl!);
                                      logAnalyticsEvent(DEMO_TENANT_ID, screenId, "CV_VIEW", member.name);
                                    }}
                                    className="relative z-10 mt-auto flex items-center justify-center gap-2 w-full py-3 px-4 bg-white/5 hover:bg-brand-500/20 border border-white/10 hover:border-brand-500/50 rounded-xl transition-all duration-300 text-slate-300 hover:text-white group/btn"
                                  >
                                    <FileText className="w-5 h-5 text-brand-500 group-hover/btn:scale-110 transition-transform" />
                                    <span className="font-medium text-sm">View Profile / CV</span>
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                )}
              </div>
            )}

            {activeTab === "news" && (
              <div className="h-full relative">
                {!selectedNews ? (
                  <div className="flex flex-col h-full">
                    <h2 className="text-3xl font-bold mb-8 text-brand-400">Latest News</h2>
                    {loadingNews ? (
                      <div className="flex justify-center items-center py-20">
                        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                      </div>
                    ) : newsList.length === 0 ? (
                      <div className="text-center py-20 text-slate-400">No news articles published yet.</div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {newsList.map((news) => (
                          <div 
                            key={news.id} 
                            onClick={() => {
                              setSelectedNews(news);
                              logAnalyticsEvent(DEMO_TENANT_ID, screenId, "NEWS_VIEW", news.title);
                            }}
                            className="bg-slate-900/50 rounded-2xl overflow-hidden border border-white/5 hover:border-brand-500/30 transition-colors group cursor-pointer flex flex-col h-full"
                          >
                            <div className="h-48 bg-slate-800 relative overflow-hidden flex-shrink-0">
                              <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700" style={{ backgroundImage: `url(${news.url})` }} />
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                              <div className="flex justify-between items-center mb-2">
                                <div className="text-xs font-semibold text-brand-500 tracking-wider uppercase">
                                  {news.tags && news.tags.length > 0 ? news.tags[0] : news.type}
                                </div>
                                <div className="text-xs text-slate-500">{new Date(news.createdAt).toLocaleDateString()}</div>
                              </div>
                              <h3 className="font-semibold text-xl mb-3 group-hover:text-brand-400 transition-colors line-clamp-2">{news.title}</h3>
                              <p className="text-slate-400 text-sm whitespace-pre-wrap flex-1 line-clamp-3">{news.textBody}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col h-full"
                  >
                    <button 
                      onClick={() => setSelectedNews(null)}
                      className="flex items-center gap-2 text-brand-400 hover:text-brand-300 mb-6 w-fit transition-colors"
                    >
                      <ChevronRight className="w-5 h-5 rotate-180" />
                      <span className="font-medium">Back to News</span>
                    </button>
                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-4">
                      <div className="w-full h-80 rounded-2xl overflow-hidden mb-8 relative">
                        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${selectedNews.url})` }} />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-8">
                          <div className="text-sm font-semibold text-brand-400 tracking-wider uppercase mb-2">
                            {selectedNews.tags && selectedNews.tags.length > 0 ? selectedNews.tags[0] : selectedNews.type}
                          </div>
                          <h2 className="text-4xl font-bold text-white mb-2">{selectedNews.title}</h2>
                          <div className="text-sm text-slate-300">{new Date(selectedNews.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>
                      <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap text-lg leading-relaxed">
                        {selectedNews.textBody}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}

            {activeTab === "schedule" && (
              <div className="h-full relative">
                <h2 className="text-3xl font-bold mb-8 text-brand-400">Daily Schedule</h2>
                {(() => {
                  const today = new Date().toISOString().split("T")[0];
                  
                  // Map contents with eventDate into pseudo schedule events
                  const contentEvents: (ScheduleEvent & { imageUrl?: string })[] = contentsList
                    .filter(c => c.eventDate && c.eventDate >= today)
                    .map(c => ({
                      id: c.id,
                      title: c.title,
                      description: c.textBody || "See News/Poster for more details.",
                      location: "See Announcement",
                      date: c.eventDate!,
                      startTime: "All Day",
                      endTime: "",
                      createdAt: c.createdAt,
                      imageUrl: c.url
                    }));
                  
                  // Combine and sort
                  const combinedSchedule: (ScheduleEvent & { imageUrl?: string })[] = [...scheduleList, ...contentEvents].sort((a, b) => {
                    if (a.date !== b.date) return a.date.localeCompare(b.date);
                    if (a.startTime === "All Day") return -1; // All Day events go first
                    if (b.startTime === "All Day") return 1;
                    return a.startTime.localeCompare(b.startTime);
                  });

                  if (loadingSchedule && loadingNews) {
                    return (
                      <div className="flex justify-center items-center py-20">
                        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
                      </div>
                    );
                  }

                  if (combinedSchedule.length === 0) {
                    return (
                      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <CalendarDays className="w-16 h-16 text-slate-700 mb-4" />
                        <p className="text-xl">No upcoming events scheduled.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="relative border-l-2 border-brand-500/30 ml-4 md:ml-8 space-y-12 pb-12">
                      {combinedSchedule.map((event, idx) => {
                        const eventDate = new Date(event.date);
                        const isToday = event.date === today;
                        const isContent = event.location === "See Announcement";
                      
                      return (
                        <motion.div 
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          key={event.id} 
                          className="relative pl-8 md:pl-12 group"
                        >
                          {/* Timeline Dot */}
                          <div className={`absolute -left-[11px] top-1.5 w-5 h-5 rounded-full border-4 border-[#0f172a] shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-colors duration-300 ${isToday ? "bg-brand-400 group-hover:bg-brand-300" : "bg-slate-600 group-hover:bg-slate-400"}`} />
                          
                          {/* Event Card */}
                          <div 
                            onClick={() => {
                              if (event.imageUrl) setSelectedScheduleImage(event.imageUrl);
                            }}
                            className={`bg-slate-900/50 backdrop-blur-md rounded-2xl p-6 border transition-all duration-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.5)] group-hover:-translate-y-1 ${event.imageUrl ? 'cursor-pointer border-white/5 hover:border-brand-500/50' : 'border-white/5'}`}
                          >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                              <h3 className="text-2xl font-bold text-white group-hover:text-brand-400 transition-colors">{event.title}</h3>
                              <div className="flex flex-col md:items-end gap-1 shrink-0">
                                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${isToday ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' : 'bg-slate-800 text-slate-300'}`}>
                                  {isToday ? "TODAY" : eventDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                </span>
                                <span className="text-lg font-mono text-cyan-400 font-bold">{event.startTime} - {event.endTime}</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 text-slate-300 mb-3 bg-white/5 w-fit px-4 py-2 rounded-lg border border-white/5">
                              {isContent ? <Newspaper className="w-5 h-5 text-blue-400" /> : <MapPin className="w-5 h-5 text-amber-400" />}
                              <span className="font-medium">{event.location}</span>
                            </div>
                            
                            {event.description && (
                              <p className="text-slate-400 mt-4 leading-relaxed line-clamp-3">{event.description}</p>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                );
                })()}
              </div>
            )}

            {activeTab === "map" && (
              <CampusMapViewer tenantId={DEMO_TENANT_ID} />
            )}
            
            {activeTab === "info" && (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
                <Info className="w-16 h-16 text-brand-400 mx-auto mb-6" />
                <h2 className="text-4xl font-bold mb-6">About Us</h2>
                <p className="text-xl text-slate-300 leading-relaxed">
                  Mahasarakham University College of Music is a premier institution dedicated to excellence in musical education, performance, and research.
                </p>
              </div>
            )}

          </motion.div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: var(--theme-primary-500, rgba(16,185,129,0.5)); }
      `}} />

      {/* CV Modal Popup */}
      <AnimatePresence>
        {selectedCvUrl && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-slate-950/80 backdrop-blur-xl">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl w-full max-w-5xl h-full max-h-[90vh] flex flex-col overflow-hidden relative"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-500/20 rounded-lg">
                    <FileText className="w-6 h-6 text-brand-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Profile / CV Details</h2>
                </div>
                <button 
                  onClick={() => setSelectedCvUrl(null)} 
                  className="p-3 bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-xl transition-colors backdrop-blur-sm"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-1 bg-white">
                <iframe 
                  src={selectedCvUrl} 
                  className="w-full h-full border-0"
                  title="CV Document"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Schedule Poster Modal Popup */}
      <AnimatePresence>
        {selectedScheduleImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-slate-950/90 backdrop-blur-xl" onClick={() => setSelectedScheduleImage(null)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-transparent w-full max-w-4xl h-full max-h-[90vh] flex flex-col items-center justify-center relative pointer-events-none"
            >
              <button 
                onClick={() => setSelectedScheduleImage(null)} 
                className="absolute -top-4 -right-4 p-3 bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-full transition-colors border border-white/10 shadow-xl pointer-events-auto z-10"
              >
                <X className="w-6 h-6" />
              </button>
              <img 
                src={selectedScheduleImage} 
                alt="Event Poster" 
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl pointer-events-auto"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
