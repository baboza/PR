"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { getEServices, addEService, updateEService, deleteEService } from "@/lib/api/eservices";
import { EService } from "@/features/eservice/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link as LinkIcon, X, Loader2, Plus, Edit2, Trash2, GripHorizontal, ExternalLink } from "lucide-react";
import { motion, AnimatePresence, Reorder } from "framer-motion";

export default function EServicesPage() {
  const { tenantId } = useAuth();
  const [services, setServices] = useState<EService[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const loadServices = async () => {
    const targetTenant = tenantId || "t-msu-music";
    setIsLoading(true);
    try {
      const data = await getEServices(targetTenant);
      setServices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [tenantId]);

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setUrl("");
    setIsModalOpen(true);
  };

  const openEditModal = (service: EService) => {
    setEditingId(service.id);
    setName(service.name);
    setUrl(service.url);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this E-Service?")) return;
    const targetTenant = tenantId || "t-msu-music";
    try {
      await deleteEService(targetTenant, id);
      await loadServices();
    } catch (error) {
      console.error(error);
      alert("Failed to delete service");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetTenant = tenantId || "t-msu-music";
    
    setIsSubmitting(true);
    try {
      if (editingId) {
        await updateEService(targetTenant, editingId, { name, url });
      } else {
        await addEService(targetTenant, {
          name,
          url,
          order: services.length + 1
        });
      }
      
      setIsModalOpen(false);
      await loadServices();
    } catch (error) {
      console.error(error);
      alert("Failed to save service.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReorder = async (newOrder: EService[]) => {
    const targetTenant = tenantId || "t-msu-music";
    setServices(newOrder);
    
    const updates = newOrder.map((service, index) => ({
      id: service.id,
      order: index + 1
    }));

    try {
      await Promise.all(updates.map(u => updateEService(targetTenant, u.id, { order: u.order })));
    } catch (e) {
      console.error("Failed to save reorder", e);
      loadServices();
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
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <LinkIcon className="w-6 h-6 text-brand-500" />
            E-Services
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage online service links and portals for students.</p>
        </div>
        <Button onClick={openAddModal} className="bg-brand-500 hover:bg-brand-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Service
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
        </div>
      ) : services.length === 0 ? (
        <div className="py-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-xl bg-slate-900/50">
          <LinkIcon className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p>No E-Services added yet. Click "Add Service" to create one.</p>
        </div>
      ) : (
        <Reorder.Group 
          as="div" 
          axis="y" 
          values={services} 
          onReorder={handleReorder}
          className="space-y-4"
        >
          {services.map((service) => (
            <Reorder.Item 
              key={service.id} 
              value={service} 
              as="div"
              className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between hover:border-brand-500/30 transition-colors group cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-center gap-4">
                <GripHorizontal className="w-5 h-5 text-slate-500" />
                <div className="p-3 bg-slate-800 rounded-lg">
                  <LinkIcon className="w-6 h-6 text-brand-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-lg">{service.name}</h3>
                  <a href={service.url} target="_blank" rel="noreferrer" className="text-sm text-slate-400 hover:text-brand-400 flex items-center gap-1 mt-1 pointer-events-auto">
                    {service.url} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
              
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
                <Button variant="ghost" size="icon" onClick={() => openEditModal(service)} className="text-slate-400 hover:text-white hover:bg-slate-800">
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(service.id)} className="text-slate-400 hover:text-rose-500 hover:bg-rose-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="flex justify-between items-center p-6 border-b border-slate-800 bg-slate-900 z-10">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-brand-400" />
                  {editingId ? "Edit Service" : "Add E-Service"}
                </h2>
                <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-200">System Name <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="name" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      required 
                      className="bg-slate-950 border-slate-800 text-white focus:border-brand-500" 
                      placeholder="e.g. ระบบลงทะเบียนเรียน (REG)" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="url" className="text-slate-200">URL / Link <span className="text-rose-500">*</span></Label>
                    <Input 
                      id="url" 
                      type="url"
                      value={url} 
                      onChange={e => setUrl(e.target.value)} 
                      required 
                      className="bg-slate-950 border-slate-800 text-white focus:border-brand-500" 
                      placeholder="e.g. https://reg.msu.ac.th" 
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-white">Cancel</Button>
                  <Button type="submit" disabled={isSubmitting} className="bg-brand-500 hover:bg-brand-600 text-white min-w-[120px]">
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (editingId ? "Save Changes" : "Save Service")}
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
