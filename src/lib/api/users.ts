import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  setDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { UserProfile, userSchema } from "@/features/user/schema";

const COLLECTION_NAME = "users";

export async function getUsers(): Promise<UserProfile[]> {
  const q = query(collection(db, COLLECTION_NAME));
  const snapshot = await getDocs(q);
  
  return snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      email: data.email,
      displayName: data.displayName,
      role: data.role,
      tenantId: data.tenantId,
      status: data.status,
      photoURL: data.photoURL,
      createdAt: data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt || new Date().toISOString(),
    } as UserProfile;
  });
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
    } as UserProfile;
  }
  return null;
}

export async function getUserByEmail(email: string): Promise<UserProfile | null> {
  const q = query(collection(db, COLLECTION_NAME), where("email", "==", email));
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const docSnap = snapshot.docs[0];
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
    } as UserProfile;
  }
  return null;
}

export async function addUser(user: Omit<UserProfile, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const now = new Date().toISOString();
  // Using addDoc because Firestore auth uid isn't explicitly required to be the doc id 
  // if we just manage a list of emails. Or we can set the doc ID to the user's email or a custom string.
  const docRef = await addDoc(collection(db, COLLECTION_NAME), {
    ...user,
    createdAt: now,
    updatedAt: now,
  });
  return docRef.id;
}

export async function updateUser(id: string, updates: Partial<UserProfile>): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  
  const safeUpdates = { ...updates };
  delete safeUpdates.id; // Prevent updating ID
  
  await updateDoc(docRef, {
    ...safeUpdates,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteUser(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
}
