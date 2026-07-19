import { z } from "zod";

export const announcementSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  type: z.enum(["voice", "ticker"]).default("voice"),
  text: z.string().min(1, "Text is required"),
  priority: z.enum(["normal", "emergency"]),
  status: z.enum(["queued", "played", "cancelled", "active", "inactive"]),
  targetScreenId: z.string().optional(), // If empty, broadcasts to all screens
  playbackRate: z.number().optional(), // Audio speed multiplier (e.g. 1.0, 1.25, 1.5)
  createdAt: z.string(),
});

export type Announcement = z.infer<typeof announcementSchema>;
