import { db, storage } from "@/lib/firebase/client";
import { collection, addDoc, getDocs, query, where, Timestamp, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { DirectoryMember } from "@/features/directory/schema";

export async function getDirectory(tenantId: string): Promise<DirectoryMember[]> {
  const q = query(
    collection(db, "directory"), 
    where("tenantId", "==", tenantId)
  );
  
  const snapshot = await getDocs(q);
  const members = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as DirectoryMember));
  
  return members.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export async function uploadDirectoryImage(tenantId: string, file: File): Promise<string> {
  const fileRef = ref(storage, `tenants/${tenantId}/directory/${Date.now()}_${file.name}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}

export async function addDirectoryMember(tenantId: string, data: Omit<DirectoryMember, "id" | "tenantId" | "createdAt" | "updatedAt">): Promise<string> {
  const docRef = await addDoc(collection(db, "directory"), {
    ...data,
    tenantId,
    createdAt: Timestamp.now().toDate().toISOString(),
    updatedAt: Timestamp.now().toDate().toISOString(),
  });
  return docRef.id;
}

export async function updateDirectoryMember(id: string, data: Partial<DirectoryMember>): Promise<void> {
  const docRef = doc(db, "directory", id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now().toDate().toISOString(),
  });
}

export async function deleteDirectoryMember(id: string): Promise<void> {
  const docRef = doc(db, "directory", id);
  await deleteDoc(docRef);
}
