export interface UserStats {
  userId: string;
  xpTotal: number;
  currentStreak: number;
  maxStreak: number;
  freezeTokens: number;
  lastActivityAt: string | null;
  userTimezone: string;
}

export interface CompletionReward {
  xpEarned: number;
  streakIncremented: boolean;
  freezeTokenUsed: boolean;
  newStreakCount: number;
  unlockedAchievements: string[];
}
