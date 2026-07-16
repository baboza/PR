import { z } from "zod";

export const screenSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Screen name is required"),
  tenantId: z.string(),
  campus: z.string(),
  faculty: z.string(),
  building: z.string(),
  floor: z.string(),
  status: z.enum(["online", "offline"]),
  currentPlaylist: z.string().optional(),
  lastSeen: z.string(),
});

export type Screen = z.infer<typeof screenSchema>;

// Mock data for UI development
export const mockScreens: Screen[] = [
  {
    id: "scr-001",
    name: "Main Hall Lobby TV",
    tenantId: "t-msu-music",
    campus: "Khamriang",
    faculty: "College of Music",
    building: "Building A",
    floor: "1",
    status: "online",
    currentPlaylist: "Welcome Freshmen 2026",
    lastSeen: new Date().toISOString(),
  },
  {
    id: "scr-002",
    name: "Cafeteria Display",
    tenantId: "t-msu-music",
    campus: "Khamriang",
    faculty: "College of Music",
    building: "Building B",
    floor: "1",
    status: "online",
    currentPlaylist: "Daily News & Menu",
    lastSeen: new Date().toISOString(),
  },
  {
    id: "scr-003",
    name: "Dean's Office Corridor",
    tenantId: "t-msu-music",
    campus: "Khamriang",
    faculty: "College of Music",
    building: "Building A",
    floor: "3",
    status: "offline",
    currentPlaylist: "Corporate PR",
    lastSeen: new Date(Date.now() - 86400000).toISOString(),
  },
];
