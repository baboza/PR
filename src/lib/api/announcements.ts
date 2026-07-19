import { db } from "@/lib/firebase/client";
import { collection, addDoc, getDocs, query, where, Timestamp, orderBy, updateDoc, doc, onSnapshot, deleteDoc } from "firebase/firestore";
import { Announcement } from "@/features/announcement/schema";

const COLLECTION_NAME = "announcements";

export async function addVoiceAnnouncement(tenantId: string, data: Omit<Announcement, "id" | "createdAt" | "tenantId" | "status" | "type">) {
  try {
    const ref = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(ref, {
      ...data,
      type: "voice",
      tenantId,
      status: "queued",
      playbackRate: data.playbackRate || 1.0,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding voice announcement: ", error);
    throw error;
  }
}

export async function addTickerAnnouncement(tenantId: string, data: Omit<Announcement, "id" | "createdAt" | "tenantId" | "status" | "type">) {
  console.log("addTickerAnnouncement called", tenantId, data);
  try {
    const ref = collection(db, COLLECTION_NAME);
    const docRef = await addDoc(ref, {
      ...data,
      type: "ticker",
      tenantId,
      status: "active",
      createdAt: new Date().toISOString(),
    });
    console.log("Successfully added ticker announcement:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error adding ticker announcement: ", error);
    throw error;
  }
}

export async function getVoiceAnnouncements(tenantId: string): Promise<Announcement[]> {
  try {
    const ref = collection(db, COLLECTION_NAME);
    const q = query(
      ref, 
      where("tenantId", "==", tenantId)
    );
    const querySnapshot = await getDocs(q);
    
    const allDocs = querySnapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        tenantId: data.tenantId,
        type: data.type || "voice",
        text: data.text,
        priority: data.priority,
        status: data.status,
        targetScreenId: data.targetScreenId,
        playbackRate: data.playbackRate || 1.0,
        createdAt: (typeof data.createdAt?.toDate === "function" ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
      } as Announcement;
    });

    return allDocs
      .filter(d => d.type === "voice")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error("Error getting voice announcements: ", error);
    return [];
  }
}

export async function getTickerAnnouncements(tenantId: string): Promise<Announcement[]> {
  console.log("getTickerAnnouncements called for tenant:", tenantId);
  try {
    const ref = collection(db, COLLECTION_NAME);
    const q = query(
      ref, 
      where("tenantId", "==", tenantId)
    );
    const querySnapshot = await getDocs(q);
    
    const allDocs = querySnapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        tenantId: data.tenantId,
        type: data.type || "voice",
        text: data.text,
        priority: data.priority,
        status: data.status,
        targetScreenId: data.targetScreenId,
        playbackRate: data.playbackRate || 1.0,
        createdAt: (typeof data.createdAt?.toDate === "function" ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
      } as Announcement;
    });

    const filteredDocs = allDocs
      .filter(d => d.type === "ticker")
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      
    return filteredDocs;
  } catch (error) {
    console.error("Error getting ticker announcements: ", error);
    return [{
      id: "error-doc",
      tenantId: tenantId,
      type: "ticker",
      text: "ERROR: " + (error as Error).message,
      priority: "emergency",
      status: "active",
      createdAt: new Date().toISOString()
    }];
  }
}

export async function markAnnouncementAsPlayed(id: string) {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, { status: "played" });
  } catch (error) {
    console.error("Error marking announcement as played: ", error);
  }
}

export async function toggleAnnouncementStatus(id: string, status: "active" | "inactive") {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await updateDoc(docRef, { status });
  } catch (error) {
    console.error("Error toggling announcement status: ", error);
  }
}

export async function deleteAnnouncement(id: string) {
  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting announcement: ", error);
  }
}

export function subscribeToActiveTickerAnnouncements(
  tenantId: string, 
  callback: (announcements: Announcement[]) => void
) {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("tenantId", "==", tenantId)
  );
  
  return onSnapshot(q, (snapshot) => {
    console.log("Ticker snapshot received, docs count:", snapshot.docs.length);
    const announcements = snapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        tenantId: data.tenantId,
        type: data.type || "voice",
        text: data.text,
        priority: data.priority,
        status: data.status,
        targetScreenId: data.targetScreenId,
        playbackRate: data.playbackRate || 1.0,
        createdAt: (typeof data.createdAt?.toDate === "function" ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
      } as Announcement;
    });
    
    const filteredAndSorted = announcements
      .filter(a => a.type === "ticker" && a.status === "active")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    console.log("Ticker active items:", filteredAndSorted.length);
    callback(filteredAndSorted);
  }, (error) => {
    console.error("Ticker Snapshot Error:", error);
    callback([{
      id: "error-doc",
      tenantId: tenantId,
      type: "ticker",
      text: "ERROR: " + (error as Error).message,
      priority: "emergency",
      status: "active",
      createdAt: new Date().toISOString()
    }]);
  });
}

export function subscribeToVoiceAnnouncements(
  tenantId: string, 
  callback: (announcements: Announcement[]) => void
) {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("tenantId", "==", tenantId),
    where("type", "==", "voice"),
    where("status", "==", "queued")
  );
  
  return onSnapshot(q, (snapshot) => {
    const announcements = snapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        tenantId: data.tenantId,
        type: data.type || "voice",
        text: data.text,
        priority: data.priority,
        status: data.status,
        targetScreenId: data.targetScreenId,
        playbackRate: data.playbackRate || 1.0,
        createdAt: (typeof data.createdAt?.toDate === "function" ? data.createdAt.toDate().toISOString() : data.createdAt) || new Date().toISOString(),
      } as Announcement;
    });
    
    // Sort by createdAt ascending (oldest first) so they play in order
    const sorted = announcements.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    
    callback(sorted);
  }, (error) => {
    console.error("Voice Snapshot Error:", error);
  });
}
