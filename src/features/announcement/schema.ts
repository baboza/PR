import { z } from "zod";

export const announcementSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  text: z.string().min(1, "Text is required"),
  priority: z.enum(["normal", "emergency"]),
  status: z.enum(["queued", "played", "cancelled"]),
  targetScreenId: z.string().optional(), // If empty, broadcasts to all screens
  createdAt: z.string(),
});

export type Announcement = z.infer<typeof announcementSchema>;
