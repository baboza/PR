import { db, storage } from "@/lib/firebase/client";
import { collection, doc, setDoc, getDocs, query, where, updateDoc, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Room, INITIAL_ROOMS } from "@/features/map/schema";

export async function uploadRoomImage(tenantId: string, roomId: string, file: File): Promise<string> {
  const storageRef = ref(storage, `tenants/${tenantId}/rooms/${roomId}/${Date.now()}_${file.name}`);
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
}

export async function initializeRooms(tenantId: string) {
  try {
    const roomsRef = collection(db, "rooms");
    const q = query(roomsRef, where("tenantId", "==", tenantId));
    const snapshot = await getDocs(q);
    
    const existingIds = new Set(snapshot.docs.map(doc => doc.data().id));
    const missingRooms = INITIAL_ROOMS.filter(r => !existingIds.has(r.id));
    
    if (missingRooms.length > 0) {
      const batch = missingRooms.map(room => {
        const docRef = doc(db, "rooms", `${tenantId}_${room.id}`);
        return setDoc(docRef, { ...room, tenantId });
      });
      await Promise.all(batch);
      console.log(`Added ${missingRooms.length} missing predefined rooms.`);
    }
  } catch (error) {
    console.error("Failed to initialize rooms", error);
  }
}

export async function getRooms(tenantId: string): Promise<Room[]> {
  try {
    const roomsRef = collection(db, "rooms");
    const q = query(roomsRef, where("tenantId", "==", tenantId));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: data.id,
        name: data.name,
        description: data.description || "",
        floor: data.floor,
        imageUrls: data.imageUrls || [],
      } as Room;
    });
  } catch (error) {
    console.error("Error getting rooms: ", error);
    return [];
  }
}

export function subscribeToRooms(tenantId: string, callback: (rooms: Room[]) => void) {
  const roomsRef = collection(db, "rooms");
  const q = query(roomsRef, where("tenantId", "==", tenantId));
  
  return onSnapshot(q, (snapshot) => {
    const rooms = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: data.id,
        name: data.name,
        description: data.description || "",
        floor: data.floor,
        imageUrls: data.imageUrls || [],
      } as Room;
    });
    callback(rooms);
  }, (error) => {
    console.error("Error subscribing to rooms", error);
  });
}

export async function updateRoom(tenantId: string, roomId: string, data: Partial<Room>) {
  try {
    // The document ID is constructed as tenantId_roomId
    const docRef = doc(db, "rooms", `${tenantId}_${roomId}`);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error("Error updating room: ", error);
    throw error;
  }
}
