import { z } from "zod";

export const userSchema = z.object({
  id: z.string(), // This should match the document ID in Firestore
  email: z.string().email(),
  displayName: z.string().optional(),
  role: z.enum(["System_Admin", "Tenant_Admin", "Editor", "Viewer"]),
  tenantId: z.string().optional(), // Can be optional or null for System_Admin
  status: z.enum(["active", "inactive"]).default("active"),
  photoURL: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type UserProfile = z.infer<typeof userSchema>;
