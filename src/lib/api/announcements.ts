import { db } from "@/lib/firebase/client";
import { collection, addDoc, getDocs, query, where, Timestamp, orderBy, updateDoc, doc } from "firebase/firestore";
import { Announcement } from "@/features/announcement/schema";

export async function addAnnouncement(tenantId: string, data: Omit<Announcement, "id" | "createdAt" | "tenantId" | "status">) {
  try {
    const ref = collection(db, "announcements");
    const docRef = await addDoc(ref, {
      ...data,
      tenantId,
      status: "queued",
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding announcement: ", error);
    throw error;
  }
}

export async function getAnnouncements(tenantId: string): Promise<Announcement[]> {
  try {
    const ref = collection(db, "announcements");
    const q = query(ref, where("tenantId", "==", tenantId), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        tenantId: data.tenantId,
        text: data.text,
        priority: data.priority,
        status: data.status,
        targetScreenId: data.targetScreenId,
        createdAt: data.createdAt?.toDate().toISOString() || new Date().toISOString(),
      } as Announcement;
    });
  } catch (error) {
    console.error("Error getting announcements: ", error);
    return [];
  }
}

export async function markAnnouncementAsPlayed(id: string) {
  try {
    const docRef = doc(db, "announcements", id);
    await updateDoc(docRef, { status: "played" });
  } catch (error) {
    console.error("Error marking announcement as played: ", error);
  }
}
