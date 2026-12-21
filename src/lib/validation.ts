import { z } from "zod";

// All server-side writes validate input with these schemas before touching the
// database (security baseline, feature #24).

export const onboardingSchema = z.object({
  full_name: z.string().trim().min(1).max(120),
  location: z.string().trim().max(120).optional().default(""),
  experience_level: z.enum(["student", "entry", "mid", "senior"]),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  goals: z.string().trim().max(600).optional().default(""),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;

export const mentorMessageSchema = z.object({
  conversationId: z.string().uuid().optional(),
  content: z.string().trim().min(1).max(4000),
});

export const discoveryAnswersSchema = z.object({
  answers: z.record(z.string().min(1), z.string().min(1).max(400)),
});

export const applicationStatusSchema = z.enum([
  "saved",
  "applied",
  "interviewing",
  "offer",
  "rejected",
]);

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1).max(120),
  headline: z.string().trim().max(160).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  interests: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  experience_level: z.enum(["student", "entry", "mid", "senior"]),
});
