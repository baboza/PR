"use client";

import { useState, useEffect } from "react";
import { ContentList } from "@/features/content/components/ContentList";
import { Content, mockContents } from "@/features/content/schema";
import { getContents, addContent, updateContent, deleteContent, uploadContentFile } from "@/lib/api/contents";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud, X, Loader2, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ContentsPage() {
  const { tenantId, role, user } = useAuth();
  const [contents, setContents] = useState<Content[]>(mockContents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [contentToDelete, setContentToDelete] = useState<string | null>(null);
  
  // Form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"image"|"video"|"news"|"poster"|"embed">("poster");
  const [duration, setDuration] = useState("10");
  const [textBody, setTextBody] = useState("");
  const [showOnSlide, setShowOnSlide] = useState(true);
  const [eventDate, setEventDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");

  const loadContents = async () => {
    const targetTenant = tenantId || "t-msu-music";
    const data = await getContents(targetTenant);
    if (data.length > 0) {
      setContents(data.sort((a, b) => (a.order || 0) - (b.order || 0)));
    }
  };

  useEffect(() => {
    loadContents();
  }, [tenantId]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle("");
    setType("poster");
    setDuration("10");
    setTextBody("");
    setShowOnSlide(true);
    setEventDate("");
    setFile(null);
    setExternalUrl("");
    setIsModalOpen(true);
  };

  const openEditModal = (content: Content) => {
    setEditingId(content.id);
    setTitle(content.title);
    setType(content.type as "image"|"video"|"news"|"poster"|"embed");
    setDuration(content.duration?.toString() || "10");
    setTextBody(content.textBody || "");
    setShowOnSlide(content.showOnSlide !== undefined ? content.showOnSlide : true);
    setEventDate(content.eventDate || "");
    setFile(null); // Keep original if no new file is selected
    setExternalUrl(content.type === "embed" ? content.url : "");
    setIsModalOpen(true);
  };

  const confirmDelete = (id: string) => {
    setContentToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!contentToDelete) return;
    setIsSubmitting(true);
    try {
      await deleteContent(contentToDelete);
      setContents(contents.filter(c => c.id !== contentToDelete));
      setIsDeleteDialogOpen(false);
      setContentToDelete(null);
    } catch (error) {
      console.error(error);
      alert("Failed to delete content.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReorder = async (newOrder: Content[]) => {
    setContents(newOrder); // Optimistic UI update
    
    // Save all updated orders
    const updates = newOrder.map((content, index) => {
      if (content.order !== index) {
        return updateContent(content.id, { order: index });
      }
      return null;
    }).filter(Boolean);
    
    try {
      if (updates.length > 0) {
        await Promise.all(updates);
      }
    } catch (error) {
      console.error("Failed to reorder contents", error);
    }
  };

  const handleStatusChange = async (id: string, status: "approved" | "rejected") => {
    try {
      await updateContent(id, { approvalStatus: status });
      setContents(contents.map(c => c.id === id ? { ...c, approvalStatus: status } : c));
    } catch (error) {
      console.error("Failed to change status", error);
      alert("Failed to update status.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music";
    
    // For add, file is required (unless embed). For edit, it's optional.
    if (!editingId && !file && type !== "embed") return;
    if (type === "embed" && !externalUrl) return;
    
    setIsSubmitting(true);
    try {
      let fileUrl = "";
      if (type === "embed") {
        fileUrl = externalUrl;
      } else if (file) {
        fileUrl = await uploadContentFile(targetTenant, file);
      }
      
      const contentData: Partial<Content> = {
        title,
        type,
        duration: parseInt(duration),
        showOnSlide,
        tags: type === "news" ? ["News"] : ["Uploaded"],
        createdBy: user?.displayName || user?.email || "Unknown User",
      };

      if (fileUrl) {
        contentData.url = fileUrl;
      }

      if (type === "news") {
        contentData.textBody = textBody;
      }
      
      if (eventDate) {
        contentData.eventDate = eventDate;
      } else {
        contentData.eventDate = ""; // clear if removed
      }

      if (editingId) {
        await updateContent(editingId, contentData);
      } else {
        contentData.order = contents.length;
        await addContent(targetTenant, role || "Viewer", contentData as Omit<Content, "id" | "createdAt" | "tenantId">);
      }
      
      setIsModalOpen(false);
      await loadContents(); // Refresh list
    } catch (error) {
      console.error(error);
      alert("Failed to save content.");
    } finally {
      setIsSubmitting(false);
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
          <h1 className="text-2xl font-bold tracking-tight text-white">Content Library</h1>
          <p className="text-sm text-slate-400">Manage media, posters, and news for your playlists.</p>
        </div>
        <Button onClick={openAddModal} className="bg-brand-500 hover:bg-brand-600 text-white">
          <UploadCloud className="w-4 h-4 mr-2" /> Upload Content
        </Button>
      </div>

      <ContentList 
        contents={contents} 
        onEdit={openEditModal}
        onDelete={confirmDelete}
        onReorder={handleReorder}
        onStatusChange={handleStatusChange}
        role={role}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-sm overflow-hidden p-6 text-center"
            >
              <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Delete Content</h2>
              <p className="text-slate-400 mb-6">Are you sure you want to delete this content? This action cannot be undone.</p>
              <div className="flex justify-center gap-3">
                <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} disabled={isSubmitting}>Cancel</Button>
                <Button onClick={handleDelete} disabled={isSubmitting} className="bg-red-500 hover:bg-red-600 text-white">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload/Edit Content Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800 flex-shrink-0">
                <h2 className="text-xl font-semibold text-white">{editingId ? "Edit Content" : "Upload Content"}</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" value={title} onChange={e => setTitle(e.target.value)} required className="bg-slate-950 border-slate-800 text-white" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Content Type</Label>
                    <select 
                      id="type" 
                      value={type} 
                      onChange={e => setType(e.target.value as "image"|"video"|"news"|"poster"|"embed")} 
                      className="flex h-10 w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      <option value="poster">Poster (Image)</option>
                      <option value="video">Video</option>
                      <option value="news">News Article</option>
                      <option value="embed">Public Link (YouTube/Canva)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (Seconds)</Label>
                    <Input id="duration" type="number" min="1" value={duration} onChange={e => setDuration(e.target.value)} required className="bg-slate-950 border-slate-800 text-white" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="eventDate">Event Date (Optional)</Label>
                  <Input id="eventDate" type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} className="bg-slate-950 border-slate-800 text-white [color-scheme:dark]" />
                  <p className="text-xs text-slate-500">If set, this content will be automatically removed from the slide after this date.</p>
                </div>

                <div className="flex items-center space-x-2 py-2 border-y border-slate-800/50">
                  <input 
                    type="checkbox" 
                    id="showOnSlide" 
                    checked={showOnSlide} 
                    onChange={e => setShowOnSlide(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-800 bg-slate-950 text-brand-500 focus:ring-brand-500 focus:ring-offset-slate-900" 
                  />
                  <Label htmlFor="showOnSlide" className="font-normal text-slate-300">
                    Play in Slideshow (Signage Mode)
                  </Label>
                </div>

                {type === "news" && (
                  <div className="space-y-2">
                    <Label htmlFor="textBody">Article Content</Label>
                    <textarea 
                      id="textBody" 
                      value={textBody} 
                      onChange={e => setTextBody(e.target.value)} 
                      required 
                      rows={4}
                      className="flex w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 resize-none"
                      placeholder="Write your news article here..."
                    />
                  </div>
                )}

                {type === "embed" ? (
                  <div className="space-y-2">
                    <Label htmlFor="externalUrl">Public Link URL</Label>
                    <Input id="externalUrl" type="url" placeholder="https://..." value={externalUrl} onChange={e => setExternalUrl(e.target.value)} required className="bg-slate-950 border-slate-800 text-white" />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="file">{type === "news" ? "Cover Image" : "Media File"}</Label>
                    <Input id="file" type="file" onChange={e => setFile(e.target.files?.[0] || null)} required={!editingId} className="bg-slate-950 border-slate-800 file:text-white" accept={type === "news" || type === "poster" || type === "image" ? "image/*" : "video/*"} />
                    {editingId && <p className="text-xs text-slate-500 mt-1">Leave empty to keep existing file.</p>}
                  </div>
                )}

                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting || (!editingId && !file && type !== "embed") || (type === "embed" && !externalUrl)} className="bg-brand-500 hover:bg-brand-600 text-white">
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {editingId ? "Save Changes" : "Upload & Save"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
