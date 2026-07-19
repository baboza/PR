import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  updateDoc,
  query,
  onSnapshot
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { EService, eServiceSchema } from "@/features/eservice/schema";

export async function getEServices(tenantId: string): Promise<EService[]> {
  const q = query(collection(db, "tenants", tenantId, "eservices"));
  const querySnapshot = await getDocs(q);
  
  const services: EService[] = [];
  querySnapshot.forEach((doc) => {
    services.push(doc.data() as EService);
  });
  
  return services.sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function subscribeToEServices(tenantId: string, callback: (services: EService[]) => void) {
  const q = query(collection(db, "tenants", tenantId, "eservices"));
  return onSnapshot(q, (querySnapshot) => {
    const services: EService[] = [];
    querySnapshot.forEach((doc) => {
      services.push(doc.data() as EService);
    });
    callback(services.sort((a, b) => (a.order || 0) - (b.order || 0)));
  });
}

export async function addEService(tenantId: string, data: Omit<EService, "id" | "createdAt" | "tenantId">): Promise<void> {
  const id = `esv-${Date.now()}`;
  const newService: EService = {
    ...data,
    id,
    tenantId,
    createdAt: new Date().toISOString(),
  };
  
  eServiceSchema.parse(newService);
  
  const docRef = doc(db, "tenants", tenantId, "eservices", id);
  await setDoc(docRef, newService);
}

export async function updateEService(tenantId: string, id: string, data: Partial<EService>): Promise<void> {
  const docRef = doc(db, "tenants", tenantId, "eservices", id);
  await updateDoc(docRef, data);
}

export async function deleteEService(tenantId: string, id: string): Promise<void> {
  await deleteDoc(doc(db, "tenants", tenantId, "eservices", id));
}
