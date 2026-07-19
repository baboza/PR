import { db, storage } from "@/lib/firebase/client";
import { collection, addDoc, getDocs, query, where, Timestamp, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Content } from "@/features/content/schema";

export async function uploadContentFile(tenantId: string, file: File): Promise<string> {
  // Upload to tenant-specific folder
  const storageRef = ref(storage, `tenants/${tenantId}/contents/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}

export async function addContent(tenantId: string, role: string, data: Omit<Content, "id" | "createdAt" | "tenantId">) {
  try {
    const contentsRef = collection(db, "contents");
    const approvalStatus = role === "Editor" ? "pending" : "approved";
    const docRef = await addDoc(contentsRef, {
      ...data,
      tenantId,
      approvalStatus,
      createdAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding content: ", error);
    throw error;
  }
}

export async function getContents(tenantId: string): Promise<Content[]> {
  try {
    const contentsRef = collection(db, "contents");
    const q = query(contentsRef, where("tenantId", "==", tenantId));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      let createdAtStr = new Date().toISOString();
      if (data.createdAt) {
        if (typeof data.createdAt.toDate === 'function') {
          createdAtStr = data.createdAt.toDate().toISOString();
        } else {
          createdAtStr = new Date(data.createdAt).toISOString();
        }
      }
      return {
        id: doc.id,
        title: data.title,
        type: data.type,
        url: data.url,
        duration: data.duration,
        showOnSlide: data.showOnSlide !== undefined ? data.showOnSlide : true,
        eventDate: data.eventDate,
        tags: data.tags || [],
        order: data.order,
        textBody: data.textBody,
        approvalStatus: data.approvalStatus || "approved", // default legacy to approved
        createdBy: data.createdBy,
        createdAt: createdAtStr,
      } as Content;
    });
  } catch (error) {
    console.error("Error getting contents: ", error);
    return [];
  }
}

export function subscribeToContents(tenantId: string, callback: (contents: Content[]) => void) {
  const contentsRef = collection(db, "contents");
  const q = query(contentsRef, where("tenantId", "==", tenantId));
  
  return onSnapshot(q, (snapshot) => {
    try {
      const contents = snapshot.docs.map(doc => {
        const data = doc.data();
        let createdAtStr = new Date().toISOString();
        if (data.createdAt) {
          if (typeof data.createdAt.toDate === 'function') {
            createdAtStr = data.createdAt.toDate().toISOString();
          } else {
            createdAtStr = new Date(data.createdAt).toISOString();
          }
        }
      return {
        id: doc.id,
        title: data.title,
        type: data.type,
        url: data.url,
        duration: data.duration,
        showOnSlide: data.showOnSlide !== undefined ? data.showOnSlide : true,
        eventDate: data.eventDate,
        tags: data.tags || [],
        order: data.order,
        textBody: data.textBody,
        approvalStatus: data.approvalStatus || "approved",
        createdBy: data.createdBy,
        createdAt: createdAtStr,
      } as Content;
      });
      callback(contents);
    } catch (e) {
      console.error("Mapping error in onSnapshot", e);
    }
  }, (error) => {
    console.error("Error subscribing to contents: ", error);
  });
}

import { doc, updateDoc, deleteDoc } from "firebase/firestore";

export async function updateContent(id: string, data: Partial<Content>) {
  try {
    const docRef = doc(db, "contents", id);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error("Error updating content: ", error);
    throw error;
  }
}

export async function deleteContent(id: string) {
  try {
    const docRef = doc(db, "contents", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting content: ", error);
    throw error;
  }
}

import { getDoc } from "firebase/firestore";

export async function getContentById(id: string): Promise<Content | null> {
  try {
    const docRef = doc(db, "contents", id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    const data = docSnap.data();
    return {
      id: docSnap.id,
      title: data.title,
      type: data.type,
      url: data.url,
      duration: data.duration,
      showOnSlide: data.showOnSlide !== undefined ? data.showOnSlide : true,
      eventDate: data.eventDate,
      tags: data.tags || [],
      order: data.order,
      textBody: data.textBody,
      approvalStatus: data.approvalStatus || "approved",
      createdBy: data.createdBy,
      createdAt: data.createdAt ? new Date(data.createdAt.seconds ? data.createdAt.seconds * 1000 : data.createdAt).toISOString() : new Date().toISOString(),
    } as Content;
  } catch (error) {
    console.error("Error getting content by id: ", error);
    return null;
  }
}
