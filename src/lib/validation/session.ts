import { z } from "zod";

export const sessionTypeSchema = z.enum(["STA", "DNF", "DYNB", "RUN", "GYM"]);

export const createSessionSchema = z.object({
  date: z
    .string()
    .min(1, "Date is required")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Date must be valid"),
  type: sessionTypeSchema,
  performanceValue: z.coerce.number().finite().positive("Performance value must be greater than 0"),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be at most 500 characters")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
});

export const createSessionServerSchema = createSessionSchema.transform((data) => ({
  ...data,
  date: new Date(`${data.date}T12:00:00.000Z`)
}));

export type CreateSessionInput = z.input<typeof createSessionSchema>;
export type CreateSessionPayload = z.output<typeof createSessionSchema>;
export type CreateSessionServerPayload = z.output<typeof createSessionServerSchema>;
