import { z } from "zod";

const bangladeshiPhone = /^01[3-9]\d{8}$/;

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters").max(100).optional(),
    email: z
      .union([z.string().trim().email("Enter a valid email address").max(255), z.literal("")])
      .nullable()
      .optional(),
    phone: z.string().regex(bangladeshiPhone, "Enter a valid 11-digit Bangladeshi mobile number").optional(),
    avatarUrl: z
      .union([z.string().trim().url("Enter a valid image URL").max(2048), z.literal("")])
      .nullable()
      .optional(),
  })
  .strict()
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "Provide at least one profile field to update",
  });

export const updatePreferencesSchema = z
  .object({
    emailOrderUpdates: z.boolean().optional(),
    smsOrderUpdates: z.boolean().optional(),
    marketingEmails: z.boolean().optional(),
  })
  .strict()
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "Provide at least one preference to update",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "New password must contain at least 8 characters").max(128),
  })
  .strict()
  .refine((value) => value.currentPassword !== value.newPassword, {
    message: "Your new password must be different from your current password",
    path: ["newPassword"],
  });

export const createAddressSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    phoneNumber: z.string().regex(bangladeshiPhone, "Enter a valid 11-digit Bangladeshi mobile number"),
    district: z.string().trim().min(2).max(80),
    thana: z.string().trim().min(2).max(100),
    streetAddress: z.string().trim().min(5).max(500),
    isDefault: z.boolean().optional(),
  })
  .strict();

export const updateAddressSchema = createAddressSchema
  .partial()
  .strict()
  .refine((value) => Object.values(value).some((entry) => entry !== undefined), {
    message: "Provide at least one address field to update",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
