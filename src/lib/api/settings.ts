import { db } from "@/lib/firebase/client";
import { doc, getDoc, setDoc } from "firebase/firestore";

export interface SystemSettings {
  idleTimeout: number;
  primaryColor: string;
  logoUrl: string | null;
  fallbackMediaUrl: string | null;
  mapImageUrl: string | null;
  organizationName?: string;
}

const DEFAULT_SETTINGS: SystemSettings = {
  idleTimeout: 60,
  primaryColor: "#10b981",
  logoUrl: null,
  fallbackMediaUrl: null,
  mapImageUrl: null,
};

export async function getSettings(tenantId: string): Promise<SystemSettings> {
  try {
    const docRef = doc(db, "settings", tenantId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...DEFAULT_SETTINGS, ...docSnap.data() } as SystemSettings;
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error("Error getting settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(tenantId: string, settings: Partial<SystemSettings>) {
  try {
    const docRef = doc(db, "settings", tenantId);
    await setDoc(docRef, settings, { merge: true });
  } catch (error) {
    console.error("Error saving settings:", error);
    throw error;
  }
}
