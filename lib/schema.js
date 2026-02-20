import { z } from "zod";
export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});


export const educationalSchema = z.object({
  degree: z.string().min(1, "Degree is required"),
  specialization: z.string().min(2, "Specialization is required"),
  university: z.string().min(2, "University name is required"),
  cgpa: z.string().min(1, "CGPA/Percentage is required"),
  yearOfCompletion: z.string().min(1, "Year of completion is required"), // ✅ match form
  certifications: z.string().optional(),
});
