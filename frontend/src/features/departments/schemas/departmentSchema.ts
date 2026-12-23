import { z } from "zod";

export const departmentSchema = z.object({
  departmentName: z.string().trim().min(2, "Enter a department name"),
  description: z.string().trim(),
  location: z.string().trim(),
});

export type DepartmentFormValues = z.infer<typeof departmentSchema>;
