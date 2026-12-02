import { z } from "zod"

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254)
  .transform((value) => value.toLowerCase())

export const registerSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(80),
      username: z
        .string()
        .trim()
        .min(3)
        .max(30)
        .regex(
          /^[a-zA-Z0-9_]+$/,
          "Username can contain letters, numbers and underscores.",
        )
        .transform((value) => value.toLowerCase()),
      email: emailSchema,
      password: z
        .string()
        .min(8, "Password must contain at least 8 characters.")
        .max(128),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})

export const loginSchema = z.object({
  body: z
    .object({
      email: emailSchema,
      password: z.string().min(1).max(128),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})

export const forgotPasswordSchema = z.object({
  body: z
    .object({
      email: emailSchema,
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().min(20).max(200),
      password: z.string().min(8).max(128),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})

export const verifyEmailSchema = z.object({
  body: z
    .object({
      token: z.string().min(20).max(200),
    })
    .strict(),
  params: z.object({}),
  query: z.object({}),
})
