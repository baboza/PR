"use client";

import { motion } from "framer-motion";
import { Settings, Monitor, Clock, Palette, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";
import { uploadContentFile } from "@/lib/api/contents";
import { getSettings, saveSettings } from "@/lib/api/settings";
import { useSettings } from "@/components/providers/SettingsProvider";

export default function SettingsPage() {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [fallbackMediaUrl, setFallbackMediaUrl] = useState<string | null>(null);
  const [mapImageUrl, setMapImageUrl] = useState<string | null>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fallbackInputRef = useRef<HTMLInputElement>(null);
  const mapInputRef = useRef<HTMLInputElement>(null);
  
  const { refreshSettings } = useSettings();

  const [primaryColor, setPrimaryColor] = useState("#10b981");
  const [idleTimeout, setIdleTimeout] = useState("60");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const tenantId = "t-msu-music"; // Hardcoded for demo

  useEffect(() => {
    async function loadData() {
      const data = await getSettings(tenantId);
      setPrimaryColor(data.primaryColor);
      setIdleTimeout(data.idleTimeout.toString());
      setLogoUrl(data.logoUrl);
      setFallbackMediaUrl(data.fallbackMediaUrl);
      setMapImageUrl(data.mapImageUrl);
      setIsLoading(false);
    }
    loadData();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings(tenantId, {
        primaryColor,
        idleTimeout: parseInt(idleTimeout) || 60,
        logoUrl,
        fallbackMediaUrl,
        mapImageUrl
      });
      await refreshSettings();
      alert("Settings saved successfully!");
    } catch (error) {
      console.error(error);
      alert("Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadContentFile(tenantId, file);
      setLogoUrl(url);
    } catch (error) {
      console.error("Failed to upload logo:", error);
      alert("Failed to upload logo");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFallbackUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadContentFile(tenantId, file);
      setFallbackMediaUrl(url);
    } catch (error) {
      console.error("Failed to upload fallback media:", error);
      alert("Failed to upload fallback media");
    } finally {
      setIsUploading(false);
      if (fallbackInputRef.current) fallbackInputRef.current.value = "";
    }
  };

  const handleMapUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const url = await uploadContentFile(tenantId, file);
      setMapImageUrl(url);
    } catch (error) {
      console.error("Failed to upload map image:", error);
      alert("Failed to upload map image");
    } finally {
      setIsUploading(false);
      if (mapInputRef.current) mapInputRef.current.value = "";
    }
  };

  if (isLoading) {
    return <div className="flex h-full items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-brand-500" /></div>;
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">System Settings</h1>
          <p className="text-sm text-slate-400">Configure global parameters for your kiosks.</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="bg-brand-500 hover:bg-brand-600 text-white">
          {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="max-w-3xl space-y-6 mt-6">
        {/* Kiosk Behavior */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="border-b border-slate-800 p-4 bg-slate-900/80 flex items-center gap-3">
            <Clock className="w-5 h-5 text-brand-400" />
            <h2 className="font-semibold text-white">Interactive Menu Behavior</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Idle Timeout (Seconds)</label>
              <input 
                type="number" 
                value={idleTimeout}
                onChange={e => setIdleTimeout(e.target.value)}
                className="flex h-10 w-full max-w-xs rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <p className="text-xs text-slate-500 mt-2">Time before the interactive menu automatically closes and returns to the slideshow.</p>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="border-b border-slate-800 p-4 bg-slate-900/80 flex items-center gap-3">
            <Palette className="w-5 h-5 text-blue-400" />
            <h2 className="font-semibold text-white">Branding & Appearance</h2>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Primary Color Hex</label>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded border border-slate-700 shadow-inner" style={{ backgroundColor: primaryColor }}></div>
                <input 
                  type="text" 
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="flex h-10 w-full max-w-[150px] rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
                />
              </div>
            </div>
            
            <div className="pt-4">
              <label className="block text-sm font-medium text-slate-300 mb-2">Organization Logo</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-contain p-2" />
                  ) : (
                    <span className="text-xs text-slate-500">No Logo</span>
                  )}
                </div>
                <div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleLogoUpload}
                  />
                  <Button 
                    variant="outline" 
                    className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    {isUploading ? "Uploading..." : "Upload Logo"}
                  </Button>
                  <p className="text-xs text-slate-500 mt-2">Recommended: PNG with transparent background.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Campus Map Integration */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="border-b border-slate-800 p-4 bg-slate-900/80 flex items-center gap-3">
            <Monitor className="w-5 h-5 text-orange-400" />
            <h2 className="font-semibold text-white">Campus Map (Interactive Menu)</h2>
          </div>
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-400 mb-4">
              Upload a high-resolution image of your campus map to display in the interactive menu.
            </p>
            <div className="flex items-center gap-4">
              <div className="w-32 h-20 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                {mapImageUrl ? (
                  <img src={mapImageUrl} alt="Campus Map" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xs text-slate-500">No Map</span>
                )}
              </div>
              <div>
                <input 
                  type="file" 
                  ref={mapInputRef} 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleMapUpload}
                />
                <Button 
                  variant="outline" 
                  className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
                  onClick={() => mapInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? "Uploading..." : "Upload Map"}
                </Button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Device Management */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
          <div className="border-b border-slate-800 p-4 bg-slate-900/80 flex items-center gap-3">
            <Monitor className="w-5 h-5 text-purple-400" />
            <h2 className="font-semibold text-white">Default Fallback Media</h2>
          </div>
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-400 mb-4">
              This media will be played if there are no active contents in the playlist or if the network drops.
            </p>
            {fallbackMediaUrl ? (
              <div className="relative h-48 rounded-lg overflow-hidden border border-slate-700">
                {fallbackMediaUrl.includes('.mp4') ? (
                  <video src={fallbackMediaUrl} className="w-full h-full object-cover" controls />
                ) : (
                  <img src={fallbackMediaUrl} alt="Fallback" className="w-full h-full object-cover" />
                )}
                <div className="absolute top-2 right-2 flex gap-2">
                  <Button variant="destructive" size="sm" onClick={() => setFallbackMediaUrl(null)}>Remove</Button>
                </div>
              </div>
            ) : (
              <div onClick={() => fallbackInputRef.current?.click()} className="h-32 rounded-lg border-2 border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors cursor-pointer">
                <Monitor className="w-8 h-8 mb-2 opacity-50" />
                <span className="text-sm font-medium">Click to upload fallback video/image</span>
              </div>
            )}
            <input 
              type="file" 
              ref={fallbackInputRef} 
              className="hidden" 
              accept="image/*,video/*"
              onChange={handleFallbackUpload}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
