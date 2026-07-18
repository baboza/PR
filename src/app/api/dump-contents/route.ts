import { NextResponse } from "next/server";
import { db } from "@/lib/firebase/client";
import { collection, getDocs } from "firebase/firestore";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const ref = collection(db, "contents");
    const snapshot = await getDocs(ref);
    
    const docs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    
    return NextResponse.json({ success: true, docs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
