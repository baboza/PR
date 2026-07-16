import { db } from "@/lib/firebase/client";
import { collection, addDoc, getDocs, query, where, Timestamp, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Screen } from "@/features/screen/schema";

export async function updateScreenHeartbeat(screenId: string) {
  try {
    const screenRef = doc(db, "screens", screenId);
    await updateDoc(screenRef, {
      lastSeen: Timestamp.now(),
    });
  } catch (error) {
    console.error("Failed to update heartbeat:", error);
  }
}

export async function addScreen(tenantId: string, data: Omit<Screen, "id" | "lastSeen" | "tenantId">) {
  try {
    const screensRef = collection(db, "screens");
    const docRef = await addDoc(screensRef, {
      ...data,
      tenantId,
      lastSeen: Timestamp.now(),
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding screen: ", error);
    throw error;
  }
}

export async function getScreens(tenantId: string): Promise<Screen[]> {
  try {
    const screensRef = collection(db, "screens");
    const q = query(screensRef, where("tenantId", "==", tenantId));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        tenantId: data.tenantId,
        campus: data.campus,
        faculty: data.faculty,
        building: data.building,
        floor: data.floor,
        status: data.status,
        currentPlaylist: data.currentPlaylist,
        lastSeen: data.lastSeen?.toDate().toISOString() || new Date().toISOString(),
      } as Screen;
    });
  } catch (error) {
    console.error("Error getting screens: ", error);
    return [];
  }
}

export async function updateScreen(screenId: string, data: Partial<Screen>) {
  try {
    const screenRef = doc(db, "screens", screenId);
    await updateDoc(screenRef, {
      ...data,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error("Error updating screen:", error);
    throw error;
  }
}

export async function deleteScreen(screenId: string) {
  try {
    const screenRef = doc(db, "screens", screenId);
    await deleteDoc(screenRef);
  } catch (error) {
    console.error("Error deleting screen:", error);
    throw error;
  }
}
