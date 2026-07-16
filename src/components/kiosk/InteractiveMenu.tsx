"use client";

import { motion } from "framer-motion";
import { X, Users, Map, Newspaper, Info, ChevronRight, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { getContents, subscribeToContents } from "@/lib/api/contents";
import { Content } from "@/features/content/schema";
import { getDirectory } from "@/lib/api/directory";
import { DirectoryMember } from "@/features/directory/schema";

export function InteractiveMenu({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"home" | "news" | "executives" | "map">("home");
  const [newsList, setNewsList] = useState<Content[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [selectedNews, setSelectedNews] = useState<Content | null>(null);
  
  const [membersList, setMembersList] = useState<DirectoryMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const DEMO_TENANT_ID = "t-msu-music";

  useEffect(() => {
    // Subscribe to news contents
    const unsubscribeNews = subscribeToContents(DEMO_TENANT_ID, (allContents) => {
      const newsItems = allContents
        .filter(c => c.type === "news")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setNewsList(newsItems);
      setLoadingNews(false);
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
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-cyan-400">
            MSU Smart PR
          </h1>
          <p className="text-slate-400 mt-1">College of Music Interactive Directory</p>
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
      <div className="relative z-10 flex-1 flex p-8 gap-8">
        
        {/* Sidebar Navigation */}
        <div className="w-80 flex flex-col gap-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setSelectedNews(null);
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
        <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl p-8 overflow-y-auto custom-scrollbar">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full"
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
                          <h3 className="text-2xl font-semibold text-white mb-6 border-b border-white/10 pb-3">{group.category}</h3>
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                            {group.members.map((member) => (
                              <div key={member.id} className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 flex flex-col items-center text-center hover:bg-slate-800 transition-colors">
                                <div className="w-24 h-24 rounded-full bg-slate-700 mb-4 overflow-hidden border-2 border-brand-500/50">
                                  {member.imageUrl ? (
                                    <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover" draggable={false} />
                                  ) : (
                                    <Users className="w-12 h-12 text-slate-400 mx-auto mt-6" />
                                  )}
                                </div>
                                <h4 className="font-semibold text-lg">{member.name}</h4>
                                <p className="text-brand-400 text-sm mt-1">{member.position}</p>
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
                            onClick={() => setSelectedNews(news)}
                            className="bg-slate-900/50 rounded-2xl overflow-hidden border border-white/5 hover:border-brand-500/30 transition-colors group cursor-pointer flex flex-col h-full"
                          >
                            <div className="h-48 bg-slate-800 relative overflow-hidden flex-shrink-0">
                              <div className="absolute inset-0 bg-cover bg-center group-hover:scale-105 transition-transform duration-700" style={{ backgroundImage: `url(${news.url})` }} />
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                              <div className="flex justify-between items-center mb-2">
                                <div className="text-xs font-semibold text-brand-500 tracking-wider uppercase">Announcement</div>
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
                          <div className="text-sm font-semibold text-brand-400 tracking-wider uppercase mb-2">Announcement</div>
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

            {activeTab === "map" && (
              <div className="h-full flex flex-col">
                <h2 className="text-3xl font-bold mb-6 text-brand-400">Campus Map</h2>
                <div className="flex-1 bg-slate-900/80 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden relative">
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2074')] bg-cover bg-center opacity-40" />
                  <div className="relative z-10 text-center p-8 backdrop-blur-md bg-black/40 rounded-2xl border border-white/20">
                    <Map className="w-16 h-16 text-brand-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">Interactive Map System</h3>
                    <p className="text-slate-300">Map integration modules will be loaded here.</p>
                  </div>
                </div>
              </div>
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
    </div>
  );
}
