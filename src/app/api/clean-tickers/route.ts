import { NextResponse } from "next/server";
import { db } from "@/lib/firebase/client";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ref = collection(db, "contents");
    const snapshot = await getDocs(ref);
    
    let updatedCount = 0;
    for (const d of snapshot.docs) {
      const data = d.data();
      if (data.type === "template") {
        await updateDoc(doc(db, "contents", d.id), { type: "poster" });
        updatedCount++;
      }
    }
    
    return NextResponse.json({ success: true, updatedCount, cacheBuster: Date.now() });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
