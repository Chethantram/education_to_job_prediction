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


export  const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(100, "Password is too long."),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must differ from current password.",
    path: ["newPassword"],
  });