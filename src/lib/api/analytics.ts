import { collection, addDoc, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

const COLLECTION_NAME = "analytics_events";

export type EventType = "MENU_CLICK" | "NEWS_VIEW" | "CV_VIEW" | "SIGNAGE_IMPRESSION" | "INTERACTION";

export interface AnalyticsEvent {
  id?: string;
  tenantId: string;
  screenId: string;
  eventType: EventType;
  details?: string;
  createdAt: string;
}

// Log a single event from Kiosk
export async function logAnalyticsEvent(
  tenantId: string,
  screenId: string,
  eventType: EventType,
  details?: string
): Promise<void> {
  if (!tenantId || !screenId) return; // Silent fail if missing core context
  
  try {
    await addDoc(collection(db, COLLECTION_NAME), {
      tenantId,
      screenId,
      eventType,
      details: details || "",
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Failed to log analytics event:", error);
  }
}

// Get analytics for a specific tenant within the last N days
export async function getAnalyticsSummary(tenantId: string, days: number = 7) {
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  
  const q = query(
    collection(db, COLLECTION_NAME),
    where("tenantId", "==", tenantId)
  );
  
  const querySnapshot = await getDocs(q);
  const events = querySnapshot.docs
    .map(d => d.data() as AnalyticsEvent)
    .filter(d => d.createdAt >= fromDate.toISOString())
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  
  // Aggregate data
  let totalInteractions = 0;
  let totalSignageViews = 0;
  let uniqueVisitors = 0;
  
  // Daily breakdown for chart
  const dailyData: Record<string, number> = {};
  
  // Initialize the last N days with 0
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    dailyData[dateStr] = 0;
  }

  // To approximate sessions/visitors, we'll group interactions that happen close together (e.g. 5 min window per screen)
  // But for a simple metric, we can just assume each menu click burst is a user.
  // We will simply count MENU_CLICK as active interactions, and every 5 clicks approx = 1 user. (Rough estimate)
  // For a better estimate, we count unique screenIds per hour. Let's do simple:
  const activeSessions = new Set();
  
  events.forEach(ev => {
    const dateStr = ev.createdAt.split("T")[0];
    
    if (ev.eventType === "SIGNAGE_IMPRESSION") {
      totalSignageViews++;
    } else {
      totalInteractions++;
      if (dailyData[dateStr] !== undefined) {
        dailyData[dateStr]++;
      }
      
      // Group by hour for unique visitor approximation
      const hourStr = ev.createdAt.substring(0, 13); // e.g. 2024-05-10T14
      activeSessions.add(`${ev.screenId}_${hourStr}`);
    }
  });

  uniqueVisitors = activeSessions.size;

  return {
    totalInteractions,
    totalSignageViews,
    uniqueVisitors,
    chartData: Object.entries(dailyData).map(([date, count]) => ({
      date: new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count
    }))
  };
}
