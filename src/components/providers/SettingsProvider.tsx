"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { getSettings, SystemSettings } from "@/lib/api/settings";

const SettingsContext = createContext<{ 
  settings: SystemSettings | null;
  refreshSettings: () => Promise<void>;
}>({ 
  settings: null,
  refreshSettings: async () => {}
});

export const useSettings = () => useContext(SettingsContext);

// Simple helper to calculate darker/lighter shades (very basic implementation for tailwind shades)
function adjustColor(color: string, amount: number) {
  return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SystemSettings | null>(null);

  const loadSettings = async () => {
    // In a real multi-tenant app, this ID comes from the domain or authenticated user
    const tenantId = "t-msu-music"; 
    const data = await getSettings(tenantId);
    setSettings(data);

    if (data.primaryColor) {
      const root = document.documentElement;
      const hex = data.primaryColor;
      
      // Generate approximate shades based on the primary hex
      // In a perfect system, we would convert to HSL or use a library, but this creates a workable scale
      root.style.setProperty("--theme-primary-50", adjustColor(hex, 100));
      root.style.setProperty("--theme-primary-100", adjustColor(hex, 80));
      root.style.setProperty("--theme-primary-200", adjustColor(hex, 60));
      root.style.setProperty("--theme-primary-300", adjustColor(hex, 40));
      root.style.setProperty("--theme-primary-400", adjustColor(hex, 20));
      root.style.setProperty("--theme-primary-500", hex); // Base color
      root.style.setProperty("--theme-primary-600", adjustColor(hex, -20));
      root.style.setProperty("--theme-primary-700", adjustColor(hex, -40));
      root.style.setProperty("--theme-primary-800", adjustColor(hex, -60));
      root.style.setProperty("--theme-primary-900", adjustColor(hex, -80));
      root.style.setProperty("--theme-primary-950", adjustColor(hex, -100));
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
