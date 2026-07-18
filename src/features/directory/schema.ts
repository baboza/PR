import { z } from "zod";

export const directorySchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string().min(1, "Name is required"),
  nameEn: z.string().optional(),
  position: z.string().min(1, "Position is required"),
  positionEn: z.string().optional(),
  department: z.string().optional(),
  departments: z.array(z.string()).optional(),
  imageUrl: z.string().url().optional(),
  cvUrl: z.string().url().or(z.literal("")).optional(),
  order: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type DirectoryMember = z.infer<typeof directorySchema>;
