import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters"),
  departmentId: z.number().int().positive("Select a department"),
});

export type RegisterFormValues = z.infer<typeof registerSchema>;
