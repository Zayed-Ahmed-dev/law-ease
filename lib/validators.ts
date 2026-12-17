
import { z } from "zod";

// Shared validation
const sessionIdSchema = z
  .string()
  .trim()
  .min(20, "Invalid session ID")
  .max(128, "Session ID is too long");

// Chat API
export const chatRequestSchema = z.object({
  sessionId: sessionIdSchema,
  message: z
    .string()
    .trim()
    .min(1, "Message cannot be empty")
    .max(5000, "Message is too long"),
  conversationId: z.string().trim().optional(),
});

// Case API
export const createCaseSchema = z.object({
  sessionId: sessionIdSchema,
  title: z.string().trim().min(3).max(120),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(5000),
  urgency: z.enum(["emergency", "urgent", "normal"]).default("normal"),
  actionPlan: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().trim().min(2).max(500),
        completed: z.boolean().default(false),
      })
    )
    .max(20)
    .default([]),
});

// Organization directory filters
export const organizationQuerySchema = z.object({
  state: z.string().trim().max(100).optional(),
  district: z.string().trim().max(100).optional(),
  type: z
    .enum(["legal_aid", "ngo", "government", "support"])
    .optional(),
  service: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// Legal resources search filters
export const legalResourceQuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  category: z.string().trim().max(100).optional(),
  jurisdiction: z.string().trim().max(100).default("India"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// Authentication
export const registerUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").max(254),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const loginUserSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(254),
  password: z.string().min(1, "Password is required").max(72),
});

export type LoginUserInput = z.infer<typeof loginUserSchema>;

export type RegisterUserInput = z.infer<typeof registerUserSchema>;

// Inferred TypeScript types
export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type CreateCaseInput = z.infer<typeof createCaseSchema>;
export type OrganizationQuery = z.infer<typeof organizationQuerySchema>;
export type LegalResourceQuery = z.infer<typeof legalResourceQuerySchema>;
