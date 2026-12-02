import { z } from "zod"

const settingsSchema = z
  .object({
    theme: z.enum(["light", "dark"]).optional(),
    arabicSize: z.number().int().min(20).max(72).optional(),
    transSize: z.number().int().min(12).max(32).optional(),
    translationId: z.number().int().positive().optional(),
    tajweed: z.boolean().optional(),
    reciterId: z.number().int().positive().optional(),
    chapterReciterId: z.number().int().positive().optional(),
    repeatAyah: z.number().int().min(1).max(20).optional(),
    autoplayNext: z.boolean().optional(),
    reminderEnabled: z.boolean().optional(),
    reminderTime: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .optional(),
    reduceMotion: z.boolean().optional(),
  })
  .strict()

export const updateUserSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      username: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .regex(/^[a-zA-Z0-9_]+$/)
        .transform((value) => value.toLowerCase())
        .optional(),
      bio: z.string().trim().max(300).optional(),
      country: z.string().trim().max(80).optional(),
      avatar: z.string().trim().max(2048).optional(),
      goal: z
        .object({
          dailyVerses: z.number().int().min(1).max(1000),
        })
        .strict()
        .optional(),
      settings: settingsSchema.optional(),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})
