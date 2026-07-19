import { z } from "zod";

export const eServiceSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  name: z.string().min(1, "Name is required"),
  url: z.string().url("Must be a valid URL"),
  order: z.number().default(0),
  createdAt: z.string(),
});

export type EService = z.infer<typeof eServiceSchema>;
