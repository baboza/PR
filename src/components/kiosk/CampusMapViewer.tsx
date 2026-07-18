"use client";

import { useState, useEffect } from "react";
import { Room } from "@/features/map/schema";
import { subscribeToRooms } from "@/lib/api/rooms";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft, Loader2, Image as ImageIcon, DoorOpen } from "lucide-react";

type RoomBlock = {
  id: string;
  label: string;
  col: number;
  row: number;
  colSpan?: number;
  rowSpan?: number;
  type?: 'room' | 'gate' | 'corridor' | 'stairs' | 'shell' | 'outdoor_room';
};

const FLOOR_LAYOUTS: Record<number, RoomBlock[]> = {
  1: [
    { id: "shell_f1", label: "", col: 1, colSpan: 5, row: 1, rowSpan: 3, type: 'shell' },
    { id: "MU105", label: "MU105\nCom Lab", col: 1, row: 1 },
    { id: "MU106", label: "MU106\nAV/IT", col: 2, row: 1 },
    { id: "MU108", label: "MU108\nRecording Studio", col: 3, row: 1 },
    { id: "MU107", label: "MU107\nElectric Piano", col: 4, colSpan: 2, row: 1 },
    { id: "GATE_CODE", label: "Gate\n(Code)", col: 1, row: 2, type: 'gate' },
    { id: "MU100", label: "MU100\nMain Hall", col: 2, colSpan: 3, row: 2 },
    { id: "GATE_GANESH", label: "Gate\n(Ganesh)", col: 5, row: 2, type: 'gate' },
    { id: "MU121", label: "MU121\nGuitar Lab", col: 1, colSpan: 2, row: 3 },
    { id: "MU125", label: "MU125\nDrum Lab", col: 3, row: 3 },
    { id: "MU127", label: "MU127\nStudent Union", col: 4, colSpan: 2, row: 3 },
  ],
  2: [
    { id: "shell_f2", label: "", col: 1, colSpan: 5, row: 1, rowSpan: 2, type: 'shell' },
    { id: "MU300_F2", label: "MU300\nGrand Theater (Levels 2-4)", col: 1, colSpan: 5, row: 1 },
    { id: "MU210", label: "MU210\nSecretary", col: 1, colSpan: 2, row: 2 },
    { id: "MU211", label: "MU211\nBoonchom Room", col: 3, row: 2 },
    { id: "MU221", label: "MU221\nGrad School", col: 4, colSpan: 2, row: 2 },
    { id: "PL01_16", label: "PL01-16\nPractice (Outdoor)", col: 1, colSpan: 2, row: 3, type: 'outdoor_room' },
    { id: "GATE_MAIN", label: "Main Entrance", col: 3, row: 3, type: 'gate' },
    { id: "PR01_16", label: "PR01-16\nPractice (Outdoor)", col: 4, colSpan: 2, row: 3, type: 'outdoor_room' },
    { id: "PL111", label: "PL111\nDrum Lab", col: 1, colSpan: 2, row: 4, type: 'outdoor_room' },
    { id: "PR111", label: "PR111\nFolk Lab", col: 4, colSpan: 2, row: 4, type: 'outdoor_room' },
  ],
  3: [
    { id: "shell_f3", label: "", col: 1, colSpan: 5, row: 1, rowSpan: 4, type: 'shell' },
    { id: "MU304", label: "MU304\nClassroom", col: 1, row: 1 },
    { id: "MU300_F3", label: "MU300\nGrand Theater (Levels 2-4)", col: 2, colSpan: 3, row: 1 },
    { id: "MU303", label: "MU303\nClassroom", col: 5, row: 1 },
    
    // Row 2: 308 in front of 301, 309 in front of 302
    { id: "MU301", label: "MU301", col: 1, row: 2 },
    { id: "MU308", label: "MU308", col: 2, row: 2 },
    { id: "c_f3_1", label: "Corridor", col: 3, row: 2, type: 'corridor' },
    { id: "MU309", label: "MU309", col: 4, row: 2 },
    { id: "MU302", label: "MU302", col: 5, row: 2 },
    
    // Row 3: Alley behind 301 -> reaches 306
    { id: "MU306", label: "MU306\nMeeting 2", col: 1, row: 3 },
    { id: "c_f3_2", label: "", col: 2, row: 3, type: 'corridor' },
    { id: "c_f3_3", label: "Corridor", col: 3, row: 3, type: 'corridor' },
    
    // Row 4: End of alley -> 305
    { id: "MU305", label: "MU305\nMeeting 1", col: 1, row: 4 },
    { id: "c_f3_4", label: "", col: 2, row: 4, type: 'corridor' },
    { id: "c_f3_5", label: "Corridor", col: 3, row: 4, type: 'corridor' },
  ],
  4: [
    { id: "shell_f4", label: "", col: 1, colSpan: 5, row: 1, rowSpan: 3, type: 'shell' },
    { id: "MU300_F4", label: "MU300\nGrand Theater (Levels 2-4)", col: 1, colSpan: 5, row: 1 },
    { id: "MU401", label: "MU401\nFolk Lab", col: 1, colSpan: 2, row: 2 },
    { id: "MU405", label: "MU405\nTeachers", col: 3, row: 2 },
    { id: "MU402", label: "MU402\nThai Music Lab", col: 4, colSpan: 2, row: 2 },
    { id: "MU409", label: "MU409\nDean's Office", col: 3, row: 3 },
  ]
};

export function CampusMapViewer({ tenantId }: { tenantId: string }) {
  const [activeFloor, setActiveFloor] = useState<number>(1);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    const unsubscribe = subscribeToRooms(tenantId, (data) => {
      setRooms(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [tenantId]);

  const selectedRoomData = rooms.find(r => r.id === selectedRoomId);
  const layout = FLOOR_LAYOUTS[activeFloor] || [];

  const handleRoomClick = (block: RoomBlock) => {
    if (block.type === 'corridor' || block.type === 'gate') return;
    setSelectedRoomId(block.id);
    setPhotoIndex(0);
  };

  const nextPhoto = () => {
    if (selectedRoomData?.imageUrls) {
      setPhotoIndex((prev) => (prev + 1) % selectedRoomData.imageUrls.length);
    }
  };

  const prevPhoto = () => {
    if (selectedRoomData?.imageUrls) {
      setPhotoIndex((prev) => (prev - 1 + selectedRoomData.imageUrls.length) % selectedRoomData.imageUrls.length);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-brand-500 animate-spin mb-4" />
        <p className="text-slate-400">Loading blueprint...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-slate-950 rounded-2xl border border-white/10 overflow-hidden relative font-sans">
      
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-white/10 bg-slate-900/80 backdrop-blur-md relative z-20">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide uppercase">Building Blueprint</h2>
          <p className="text-sm text-slate-400">Select a floor and tap on any room to view details.</p>
        </div>
        <div className="flex bg-slate-950/80 rounded-lg p-1 border border-white/5 shadow-inner">
          {[1, 2, 3, 4].map(floor => (
            <button
              key={floor}
              onClick={() => { setActiveFloor(floor); setSelectedRoomId(null); }}
              className={`px-6 py-2.5 rounded-md text-sm font-bold transition-all ${
                activeFloor === floor 
                  ? "bg-brand-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              ชั้นที่ {floor}
            </button>
          ))}
        </div>
      </div>

      {/* Blueprint Canvas */}
      <div className="flex-1 relative overflow-hidden bg-[#0a1128] flex items-center justify-center p-8">
        {/* Blueprint Grid Background */}
        <div className="absolute inset-0" style={{ 
          backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
          `, 
          backgroundSize: "40px 40px" 
        }} />
        
        {/* Building Container (The Shell) */}
        <div className="relative w-full max-w-4xl h-full max-h-[700px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFloor}
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(4px)" }}
              transition={{ duration: 0.4 }}
              className="w-full h-full grid gap-2 p-2 relative"
              style={{
                gridTemplateColumns: "repeat(5, 1fr)",
                gridTemplateRows: "repeat(4, 1fr)",
              }}
            >
              {layout.map((block) => {
                const isShell = block.type === 'shell';
                const isOutdoorRoom = block.type === 'outdoor_room';
                const isRoom = (!block.type || block.type === 'room') && !isShell;
                const isGate = block.type === 'gate';
                
                const dbRoom = rooms.find(r => r.id === block.id);
                const hasPhotos = dbRoom?.imageUrls && dbRoom.imageUrls.length > 0;
                const isSelected = selectedRoomId === block.id;

                if (isShell) {
                  return (
                    <div 
                      key={block.id}
                      className="bg-[#0f172a] border-[12px] border-[#1e293b] rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] -m-3 relative overflow-hidden"
                      style={{
                        gridColumn: `${block.col} / span ${block.colSpan || 1}`,
                        gridRow: `${block.row} / span ${block.rowSpan || 1}`,
                        zIndex: 0
                      }}
                    >
                      {/* Inner shadow to give depth to the building shell */}
                      <div className="absolute inset-0 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] pointer-events-none" />
                    </div>
                  );
                }

                // Determine room color based on label keywords
                let colorTheme = "bg-brand-500/10 border-brand-500/30 text-brand-300"; // default
                let hoverTheme = "hover:bg-brand-500/20 hover:border-brand-500/50 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]";
                let selectedTheme = "bg-brand-500/30 border-brand-400 shadow-[inset_0_0_30px_rgba(16,185,129,0.3),_0_0_20px_rgba(16,185,129,0.4)] text-white";
                
                const l = block.label.toLowerCase();
                if (l.includes('lab') || l.includes('studio') || l.includes('piano')) {
                  colorTheme = "bg-cyan-500/10 border-cyan-500/30 text-cyan-300";
                  hoverTheme = "hover:bg-cyan-500/20 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]";
                  selectedTheme = "bg-cyan-500/30 border-cyan-400 shadow-[inset_0_0_30px_rgba(6,182,212,0.3),_0_0_20px_rgba(6,182,212,0.4)] text-white";
                } else if (l.includes('meeting') || l.includes('secretary') || l.includes('office') || l.includes('teachers')) {
                  colorTheme = "bg-purple-500/10 border-purple-500/30 text-purple-300";
                  hoverTheme = "hover:bg-purple-500/20 hover:border-purple-500/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]";
                  selectedTheme = "bg-purple-500/30 border-purple-400 shadow-[inset_0_0_30px_rgba(168,85,247,0.3),_0_0_20px_rgba(168,85,247,0.4)] text-white";
                } else if (l.includes('theater') || l.includes('hall')) {
                  colorTheme = "bg-amber-500/10 border-amber-500/30 text-amber-300";
                  hoverTheme = "hover:bg-amber-500/20 hover:border-amber-500/50 hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]";
                  selectedTheme = "bg-amber-500/30 border-amber-400 shadow-[inset_0_0_30px_rgba(245,158,11,0.3),_0_0_20px_rgba(245,158,11,0.4)] text-white";
                } else if (l.includes('practice')) {
                  colorTheme = "bg-rose-500/10 border-rose-500/30 text-rose-300";
                  hoverTheme = "hover:bg-rose-500/20 hover:border-rose-500/50 hover:shadow-[0_0_20px_rgba(244,63,94,0.2)]";
                  selectedTheme = "bg-rose-500/30 border-rose-400 shadow-[inset_0_0_30px_rgba(244,63,94,0.3),_0_0_20px_rgba(244,63,94,0.4)] text-white";
                }

                if (isOutdoorRoom) {
                  colorTheme = "bg-[#0a1128]/80 border-dashed border-[#475569] text-slate-400";
                  hoverTheme = "hover:bg-[#1e293b] hover:border-slate-400 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]";
                  selectedTheme = "bg-slate-800/80 border-slate-300 shadow-[inset_0_0_30px_rgba(255,255,255,0.1),_0_0_20px_rgba(255,255,255,0.2)] text-white";
                }

                return (
                  <motion.div
                    key={block.id}
                    className={`relative rounded-xl flex flex-col items-center justify-center transition-all duration-300 border-[3px] overflow-hidden z-10 backdrop-blur-sm ${
                      isRoom || isOutdoorRoom 
                        ? isSelected 
                          ? selectedTheme
                          : `${colorTheme} ${hoverTheme} cursor-pointer`
                        : isGate
                          ? "bg-amber-500/5 border-amber-500/20 text-amber-500/50"
                          : "bg-transparent border-transparent" // corridor
                    }`}
                    style={{
                      gridColumn: `${block.col} / span ${block.colSpan || 1}`,
                      gridRow: `${block.row} / span ${block.rowSpan || 1}`,
                    }}
                    onClick={() => handleRoomClick(block)}
                    whileHover={(isRoom || isOutdoorRoom) ? { scale: 0.98, zIndex: 20 } : {}}
                    whileTap={(isRoom || isOutdoorRoom) ? { scale: 0.95 } : {}}
                  >
                    {/* Architectural Door Indicator */}
                    {(isRoom || isOutdoorRoom) && (
                      <div className={`absolute -bottom-[3px] right-6 w-8 h-[6px] rounded-t-full ${isSelected ? 'bg-white' : 'bg-slate-500/50'}`} />
                    )}

                    {(isRoom || isOutdoorRoom) && (
                      <>
                        <div className={`text-center font-bold whitespace-pre-wrap leading-tight p-3 ${isSelected ? "drop-shadow-md" : ""}`}>
                          {block.label.split('\n').map((line, i) => (
                            <span key={i} className={i === 0 ? "text-lg block tracking-wider" : "text-sm opacity-80 mt-1 block font-medium"}>
                              {line}
                            </span>
                          ))}
                        </div>
                        {hasPhotos && (
                          <div className={`absolute top-2 right-2 p-1.5 rounded-md border backdrop-blur-md ${
                            isSelected ? "bg-white/20 border-white/50 text-white" : "bg-black/30 border-white/10 text-white/70"
                          }`}>
                            <ImageIcon className="w-4 h-4" />
                          </div>
                        )}
                      </>
                    )}

                    {isGate && (
                      <div className="flex flex-col items-center justify-center opacity-70">
                        <DoorOpen className="w-6 h-6 mb-1" />
                        <span className="text-xs font-semibold uppercase tracking-widest">{block.label}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Room Detail Popup */}
      <AnimatePresence>
        {selectedRoomId && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="absolute bottom-8 left-8 right-8 z-30"
          >
            <div className="bg-slate-900 border border-brand-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] p-6 flex gap-8 backdrop-blur-xl">
              <div className="w-1/2 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-3xl font-bold text-white mb-2">{selectedRoomData?.name || layout.find(l => l.id === selectedRoomId)?.label.replace('\n', ' ')}</h3>
                    <p className="text-brand-400 font-medium tracking-wide">Floor {activeFloor} • Room {selectedRoomId}</p>
                  </div>
                  <button onClick={() => setSelectedRoomId(null)} className="p-2 bg-white/5 border border-white/10 rounded-full hover:bg-white/10 transition-colors">
                    <X className="w-6 h-6 text-white" />
                  </button>
                </div>
                <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap text-lg leading-relaxed mt-4 overflow-y-auto flex-1 custom-scrollbar pr-4">
                  {selectedRoomData?.description || "No detailed information provided for this room."}
                </div>
              </div>

              <div className="w-1/2">
                {selectedRoomData?.imageUrls && selectedRoomData.imageUrls.length > 0 ? (
                  <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden border border-white/10 group">
                    <img 
                      src={selectedRoomData.imageUrls[photoIndex]} 
                      alt="Room photo" 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Navigation Overlays */}
                    {selectedRoomData.imageUrls.length > 1 && (
                      <>
                        <div className="absolute inset-y-0 left-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-black/50 to-transparent">
                          <button onClick={(e) => { e.stopPropagation(); prevPhoto(); }} className="p-2 bg-black/50 rounded-full text-white hover:bg-brand-500 transition-colors backdrop-blur-md">
                            <ChevronLeft className="w-6 h-6" />
                          </button>
                        </div>
                        <div className="absolute inset-y-0 right-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l from-black/50 to-transparent">
                          <button onClick={(e) => { e.stopPropagation(); nextPhoto(); }} className="p-2 bg-black/50 rounded-full text-white hover:bg-brand-500 transition-colors backdrop-blur-md">
                            <ChevronRight className="w-6 h-6" />
                          </button>
                        </div>
                        
                        {/* Indicators */}
                        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                          {selectedRoomData.imageUrls.map((_, idx) => (
                            <div key={idx} className={`w-2 h-2 rounded-full transition-all ${idx === photoIndex ? "bg-brand-500 w-6" : "bg-white/50"}`} />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-full min-h-[250px] flex flex-col items-center justify-center bg-slate-900/50 rounded-xl border border-dashed border-white/20 text-slate-500">
                    <ImageIcon className="w-16 h-16 mb-4 opacity-30" />
                    <p className="text-lg">No photos available</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
