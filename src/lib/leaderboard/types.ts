export type LeaderboardMetric = "xp" | "modules";
export type LeaderboardTimeframe = "all_time" | "month" | "week";

export type LeaderboardTier = "Quantum" | "Diamond" | "Platinum" | "Gold" | "Silver" | "Bronze";

export type LeaderboardEntry = {
  id: string;
  rank: number;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  avatarInitials: string;
  xp: number;
  xpThisMonth: number;
  xpThisWeek: number;
  completedModulesCount: number;
  completedLessonsCount: number;
  currentStreak: number;
  maxStreak: number;
  badgesCount: number;
  activeTrackId: string;
  activeTrackTitle: string;
  tier: LeaderboardTier;
  isCurrentUser: boolean;
};

export type LeaderboardFilterOptions = {
  metric: LeaderboardMetric;
  timeframe: LeaderboardTimeframe;
  trackId?: string; // 'all' or specific track id
  searchQuery?: string;
};
