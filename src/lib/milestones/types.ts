// ============================================================
// Zero2One Milestone & Visual Badges Types
// ============================================================

export type MilestoneType =
  | "track_mastery" // 100% of a career track
  | "module_completion" // Completing a specific module
  | "module_threshold" // Hitting module counts (1st, 3rd, 5th, 10th, etc.)
  | "special"; // First test, streak, placement, etc.

export type MilestoneTier = "bronze" | "silver" | "gold" | "diamond" | "quantum";

export interface MilestoneBadgeStyle {
  borderClass: string;
  bgGradient: string;
  glowColor: string;
  accentColor: string;
  textColor: string;
  badgePillBg: string;
  iconColor: string;
}

export interface MilestoneBadge {
  id: string; // Unique identifier (e.g., 'track_100_t1', 'module_comp_t1-m1')
  code: string; // DB/Supabase code
  title: string;
  description: string;
  criteria: string; // Human-readable requirement
  type: MilestoneType;
  tier: MilestoneTier;
  iconName: string; // Lucide icon identifier
  xpReward: number;
  trackId?: string; // Optional reference to a specific track
  moduleId?: string; // Optional reference to a specific module
  isSecret?: boolean; // Whether criteria is hidden until unlocked
}

export interface MilestoneProgress {
  badge: MilestoneBadge;
  isUnlocked: boolean;
  unlockedAt?: string;
  current: number;
  total: number;
  percentage: number;
}
