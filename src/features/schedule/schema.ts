import { z } from "zod";

export const scheduleEventSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  date: z.string().min(1, "Date is required"), // YYYY-MM-DD
  startTime: z.string().min(1, "Start time is required"), // HH:mm
  endTime: z.string().min(1, "End time is required"), // HH:mm
  createdAt: z.string(),
});

export type ScheduleEvent = z.infer<typeof scheduleEventSchema>;
