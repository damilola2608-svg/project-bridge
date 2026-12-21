// Shared application types. These mirror the database schema in
// supabase/schema.sql. Kept hand-written (rather than generated) so the repo
// has zero setup steps to read.

export type ExperienceLevel = "student" | "entry" | "mid" | "senior";

export interface Profile {
  id: string;
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  interests: string[];
  skills: string[];
  experience_level: ExperienceLevel | null;
  onboarding_complete: boolean;
  xp: number;
  level: number;
  streak_days: number;
  last_active_date: string | null;
  created_at: string;
}

export interface UserMemory {
  user_id: string;
  goals: string | null;
  recommended_careers: string[];
  strengths: string[];
  current_focus: string | null;
  digest: string | null;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface CareerRecommendation {
  title: string;
  why: string;
  starter_steps: string[];
  match: number; // 0-100
}

export interface DiscoveryResult {
  id: string;
  user_id: string;
  answers: Record<string, string>;
  recommendations: CareerRecommendation[];
  created_at: string;
}

export type OpportunityType =
  | "job"
  | "internship"
  | "scholarship"
  | "competition"
  | "training"
  | "freelance";

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  location: string | null;
  remote: boolean;
  description: string;
  tags: string[];
  url: string | null;
  deadline: string | null;
  verified: boolean;
  created_at: string;
}

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "interviewing"
  | "offer"
  | "rejected";

export interface Application {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  notes: string | null;
  updated_at: string;
  created_at: string;
  opportunity?: Opportunity;
}

export interface Badge {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
}
