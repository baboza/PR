import { z } from "zod";

export const directorySchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string().min(1, "Name is required"),
  position: z.string().min(1, "Position is required"),
  department: z.string().optional(),
  departments: z.array(z.string()).optional(),
  imageUrl: z.string().url().optional(),
  order: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type DirectoryMember = z.infer<typeof directorySchema>;
