"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Room, INITIAL_ROOMS } from "@/features/map/schema";
import { getRooms, updateRoom, initializeRooms, uploadRoomImage, subscribeToRooms } from "@/lib/api/rooms";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, UploadCloud, Map, X, Info, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function MapManagerPage() {
  const { tenantId } = useAuth();
  const [activeFloor, setActiveFloor] = useState<number>(1);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadData = async () => {
      const targetTenant = tenantId || "t-msu-music";
      await initializeRooms(targetTenant);
      const unsubscribe = subscribeToRooms(targetTenant, (data) => {
        setRooms(data);
        setLoading(false);
      });
      return () => unsubscribe();
    };
    loadData();
  }, [tenantId]);

  const roomsOnFloor = rooms.filter(r => r.floor === activeFloor);

  const handleEditRoom = (room: Room) => {
    setEditingRoom(room);
    setDescription(room.description || "");
  };

  const handleCloseEdit = () => {
    setEditingRoom(null);
    setDescription("");
  };

  const handleSaveDescription = async () => {
    if (!editingRoom) return;
    setIsSubmitting(true);
    try {
      const targetTenant = tenantId || "t-msu-music";
      await updateRoom(targetTenant, editingRoom.id, { description });
      // update local state optimistic
      setEditingRoom({ ...editingRoom, description });
    } catch (error) {
      console.error(error);
      alert("Failed to save description");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingRoom) return;

    setUploadingImage(true);
    try {
      const targetTenant = tenantId || "t-msu-music";
      const imageUrl = await uploadRoomImage(targetTenant, editingRoom.id, file);
      
      const newImageUrls = [...(editingRoom.imageUrls || []), imageUrl];
      await updateRoom(targetTenant, editingRoom.id, { imageUrls: newImageUrls });
      setEditingRoom({ ...editingRoom, imageUrls: newImageUrls });
    } catch (error) {
      console.error(error);
      alert("Failed to upload image");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = async (urlToRemove: string) => {
    if (!editingRoom) return;
    const newImageUrls = editingRoom.imageUrls.filter(url => url !== urlToRemove);
    try {
      const targetTenant = tenantId || "t-msu-music";
      await updateRoom(targetTenant, editingRoom.id, { imageUrls: newImageUrls });
      setEditingRoom({ ...editingRoom, imageUrls: newImageUrls });
    } catch (error) {
      console.error(error);
      alert("Failed to remove image");
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Campus Map & Rooms</h1>
          <p className="text-sm text-slate-400">Manage interactive map rooms, descriptions, and photos.</p>
        </div>
      </div>

      {/* Floor Tabs */}
      <div className="flex bg-slate-900 border border-slate-800 rounded-lg p-1 w-max">
        {[1, 2, 3, 4].map(floor => (
          <button
            key={floor}
            onClick={() => setActiveFloor(floor)}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
              activeFloor === floor 
                ? "bg-brand-500 text-white shadow" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            ชั้นที่ {floor}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {roomsOnFloor.map((room) => (
            <div 
              key={room.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-brand-500/50 transition-colors cursor-pointer group"
              onClick={() => handleEditRoom(room)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 bg-brand-500/10 text-brand-400 rounded-lg group-hover:bg-brand-500 group-hover:text-white transition-colors">
                  <Map className="w-5 h-5" />
                </div>
                {room.imageUrls && room.imageUrls.length > 0 && (
                  <span className="text-xs font-medium bg-slate-800 text-slate-300 px-2 py-1 rounded-full flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> {room.imageUrls.length}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-semibold text-white mb-1">{room.name}</h3>
              <p className="text-sm text-slate-400 line-clamp-2">
                {room.description || "No description provided."}
              </p>
            </div>
          ))}
          {roomsOnFloor.length === 0 && (
            <div className="col-span-full p-12 text-center border border-dashed border-slate-700 rounded-xl">
              <p className="text-slate-400">No rooms configured for this floor.</p>
            </div>
          )}
        </div>
      )}

      {/* Edit Room Modal */}
      <AnimatePresence>
        {editingRoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900 flex-shrink-0">
                <div>
                  <h2 className="text-xl font-bold text-white">{editingRoom.name}</h2>
                  <p className="text-sm text-brand-400">Floor {editingRoom.floor} • ID: {editingRoom.id}</p>
                </div>
                <button onClick={handleCloseEdit} className="text-slate-400 hover:text-white p-2">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar flex-1">
                {/* Description */}
                <div className="space-y-3">
                  <Label className="text-slate-200 font-semibold flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    Room Description
                  </Label>
                  <div className="flex gap-3">
                    <Input 
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Add information about this room..."
                      className="bg-slate-950 border-slate-800 text-white"
                    />
                    <Button 
                      onClick={handleSaveDescription} 
                      disabled={isSubmitting || description === (editingRoom.description || "")}
                      className="bg-brand-500 hover:bg-brand-600 text-white"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
                    </Button>
                  </div>
                </div>

                {/* Images */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-slate-200 font-semibold flex items-center gap-2">
                      <ImageIcon className="w-4 h-4" />
                      Room Photos
                    </Label>
                    <div>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                      />
                      <Button 
                        size="sm"
                        variant="outline"
                        className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                      >
                        {uploadingImage ? (
                          <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading...</>
                        ) : (
                          <><UploadCloud className="w-4 h-4 mr-2" /> Upload Photo</>
                        )}
                      </Button>
                    </div>
                  </div>
                  
                  {editingRoom.imageUrls && editingRoom.imageUrls.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                      {editingRoom.imageUrls.map((url, idx) => (
                        <div key={idx} className="relative group rounded-lg overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
                          <img src={url} alt={`Room photo ${idx}`} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={() => handleRemoveImage(url)}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 border border-dashed border-slate-800 rounded-lg text-center bg-slate-950/50">
                      <ImageIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-400">No photos uploaded for this room yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
