import { z } from "zod";

export const roomSchema = z.object({
  id: z.string(), // e.g. "MU105"
  name: z.string().min(1, "Name is required"), // e.g. "ห้องคอมพิวเตอร์"
  description: z.string().optional(),
  floor: z.number(), // 1, 2, 3, or 4
  imageUrls: z.array(z.string()).default([]),
});

export type Room = z.infer<typeof roomSchema>;

// Predefined list of rooms based on user diagrams
export const INITIAL_ROOMS: Room[] = [
  // Floor 1
  { id: "MU100", name: "MU100", floor: 1, imageUrls: [] },
  { id: "MU105", name: "ห้องคอมพิวเตอร์", floor: 1, imageUrls: [] },
  { id: "MU106", name: "ห้องโสตและเทคโนโลยีสารสนเทศ", floor: 1, imageUrls: [] },
  { id: "MU108", name: "ห้องบันทึกเสียง", floor: 1, imageUrls: [] },
  { id: "MU107", name: "ห้องเปียโนไฟฟ้า", floor: 1, imageUrls: [] },
  { id: "GATE_CODE", name: "ประตูฝั่งตู้โค้ด", floor: 1, imageUrls: [] },
  { id: "GATE_GANESH", name: "ประตูฝั่งพระพิฆเนศ", floor: 1, imageUrls: [] },
  { id: "MU121", name: "ห้องปฏิบัติการกีต้าร์", floor: 1, imageUrls: [] },
  { id: "MU125", name: "ห้องปฏิบัติการกลอง", floor: 1, imageUrls: [] },
  { id: "MU127", name: "ห้องสโมสรนิสิต", floor: 1, imageUrls: [] },
  
  // Floor 2
  { id: "MU300_F2", name: "ห้องประชุมใหญ่", floor: 2, imageUrls: [] }, // Note: MU300 appears on F2, F3, F4
  { id: "MU211", name: "ห้องประชุมบุญชม", floor: 2, imageUrls: [] },
  { id: "MU210", name: "สำนักงานเลขานุการ", floor: 2, imageUrls: [] },
  { id: "MU221", name: "ห้องบัณฑิตศึกษา", floor: 2, imageUrls: [] },
  { id: "GATE_MAIN", name: "ประตูเข้าตึก", floor: 2, imageUrls: [] },
  { id: "PL01_16", name: "ห้องซ้อม Pl01-16", floor: 2, imageUrls: [] },
  { id: "PL111", name: "ห้องปฏิบัติการกลอง Pl111", floor: 2, imageUrls: [] },
  { id: "PR01_16", name: "ห้องซ้อม PR01-16", floor: 2, imageUrls: [] },
  { id: "PR111", name: "ห้องปฏิบัติการพื้นบ้าน PR111", floor: 2, imageUrls: [] },
  
  // Floor 3
  { id: "MU300_F3", name: "ห้องประชุมใหญ่", floor: 3, imageUrls: [] },
  { id: "MU308", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  { id: "MU309", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  { id: "MU301", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  { id: "MU304", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  { id: "MU303", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  { id: "MU305", name: "ห้องประชุม 1", floor: 3, imageUrls: [] },
  { id: "MU306", name: "ห้องประชุม 2", floor: 3, imageUrls: [] },
  { id: "MU302", name: "ห้องเรียน", floor: 3, imageUrls: [] },
  
  // Floor 4
  { id: "MU300_F4", name: "ห้องประชุมใหญ่", floor: 4, imageUrls: [] },
  { id: "MU405", name: "ห้องครู", floor: 4, imageUrls: [] },
  { id: "MU401", name: "ห้องปฏิบัติการพื้นบ้าน", floor: 4, imageUrls: [] },
  { id: "MU402", name: "ห้องปฏิบัติการดนตรีไทย", floor: 4, imageUrls: [] },
  { id: "MU409", name: "ห้องคณบดี", floor: 4, imageUrls: [] },
];
