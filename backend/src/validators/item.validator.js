import { z } from "zod"

const itemBody = z
  .object({
    type: z.enum(["favourite", "bookmark"]),
    surah: z.number().int().min(1).max(114),
    ayah: z.number().int().min(0).default(0),
    note: z.string().trim().max(500).optional().default(""),
  })
  .strict()

export const createItemSchema = z.object({
  body: itemBody,
  params: z.object({}),
  query: z.object({}),
})

export const updateItemSchema = z.object({
  body: z
    .object({
      note: z.string().trim().max(500),
    })
    .strict(),
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid item ID."),
  }),
  query: z.object({}),
})

export const itemIdSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid item ID."),
  }),
  query: z.object({}),
})
