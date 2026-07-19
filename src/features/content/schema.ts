import { z } from "zod";

export const contentSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  type: z.enum(["image", "video", "news", "poster", "embed"]),
  url: z.string().url(),
  textBody: z.string().optional(),
  duration: z.number().min(1).optional(),
  showOnSlide: z.boolean().optional(),
  eventDate: z.string().optional(),
  tags: z.array(z.string()),
  order: z.number().optional(),
  approvalStatus: z.enum(["pending", "approved", "rejected"]).optional(),
  createdBy: z.string().optional(),
  createdAt: z.string(),
});

export type Content = z.infer<typeof contentSchema>;

export const mockContents: Content[] = [
  {
    id: "cnt-1",
    title: "Welcome Freshmen 2026 Poster",
    type: "image",
    url: "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=500&q=80",
    duration: 10,
    tags: ["PR", "Event"],
    approvalStatus: "approved",
    createdBy: "System Admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: "cnt-2",
    title: "Dean's Message Video",
    type: "video",
    url: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=500&q=80",
    duration: 120,
    tags: ["Executive", "Announcement"],
    approvalStatus: "approved",
    createdBy: "System Admin",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "cnt-3",
    title: "Campus Map Directory",
    type: "poster",
    url: "https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=500&q=80",
    duration: 15,
    tags: ["Information"],
    approvalStatus: "approved",
    createdBy: "System Admin",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  }
];
