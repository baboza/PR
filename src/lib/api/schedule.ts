import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query,
  onSnapshot,
  getDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { ScheduleEvent, scheduleEventSchema } from "@/features/schedule/schema";

export async function getScheduleEvents(tenantId: string): Promise<ScheduleEvent[]> {
  const q = query(collection(db, "tenants", tenantId, "schedules"));
  const querySnapshot = await getDocs(q);
  
  const events: ScheduleEvent[] = [];
  querySnapshot.forEach((doc) => {
    events.push(doc.data() as ScheduleEvent);
  });
  
  return events;
}

export function subscribeToScheduleEvents(tenantId: string, callback: (events: ScheduleEvent[]) => void) {
  const q = query(collection(db, "tenants", tenantId, "schedules"));
  return onSnapshot(q, (querySnapshot) => {
    const events: ScheduleEvent[] = [];
    querySnapshot.forEach((doc) => {
      events.push(doc.data() as ScheduleEvent);
    });
    callback(events);
  });
}

export async function createScheduleEvent(tenantId: string, eventData: Omit<ScheduleEvent, "id" | "createdAt">): Promise<void> {
  const id = `evt-${Date.now()}`;
  const newEvent: ScheduleEvent = {
    ...eventData,
    id,
    createdAt: new Date().toISOString(),
  };
  
  scheduleEventSchema.parse(newEvent);
  
  const docRef = doc(db, "tenants", tenantId, "schedules", id);
  await setDoc(docRef, newEvent);
}

export async function deleteScheduleEvent(tenantId: string, id: string): Promise<void> {
  await deleteDoc(doc(db, "tenants", tenantId, "schedules", id));
}

export async function getScheduleEventById(tenantId: string, id: string): Promise<ScheduleEvent | null> {
  try {
    const docRef = doc(db, "tenants", tenantId, "schedules", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return docSnap.data() as ScheduleEvent;
  } catch (error) {
    console.error("Error getting schedule event: ", error);
    return null;
  }
}
