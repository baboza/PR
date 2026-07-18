import { z } from "zod";

export const announcementSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  message: z.string().min(1, "Message is required"),
  isActive: z.boolean().default(true),
  priority: z.enum(["low", "normal", "high"]).default("normal"),
  createdAt: z.string(),
});

export type Announcement = z.infer<typeof announcementSchema>;
