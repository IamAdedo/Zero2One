import { type ProfileState } from "@/lib/progress";
import { tracks, getModules, getLessons } from "@/data/curriculum";
import {
  type LeaderboardEntry,
  type LeaderboardFilterOptions,
  type LeaderboardTier,
} from "./types";

function getTierForXp(xp: number): LeaderboardTier {
  if (xp >= 5000) return "Quantum";
  if (xp >= 3500) return "Diamond";
  if (xp >= 2000) return "Platinum";
  if (xp >= 1000) return "Gold";
  if (xp >= 500) return "Silver";
  return "Bronze";
}

// Seed pool of active community learners across different tracks
const COMMUNITY_LEARNERS: Array<Omit<LeaderboardEntry, "rank" | "isCurrentUser" | "tier">> = [
  {
    id: "user-alex-sys",
    username: "alex_systems",
    displayName: "Alex Rivera",
    avatarInitials: "AR",
    xp: 6850,
    xpThisMonth: 1450,
    xpThisWeek: 420,
    completedModulesCount: 22,
    completedLessonsCount: 68,
    currentStreak: 45,
    maxStreak: 52,
    badgesCount: 14,
    activeTrackId: "t1",
    activeTrackTitle: "Full-Stack Go & React Architecture",
  },
  {
    id: "user-elena-py",
    username: "elena_data",
    displayName: "Elena Rostova",
    avatarInitials: "ER",
    xp: 6120,
    xpThisMonth: 1280,
    xpThisWeek: 350,
    completedModulesCount: 19,
    completedLessonsCount: 59,
    currentStreak: 32,
    maxStreak: 40,
    badgesCount: 12,
    activeTrackId: "pt",
    activeTrackTitle: "Python Backend & Data Systems",
  },
  {
    id: "user-marcus-node",
    username: "marcus_ts",
    displayName: "Marcus Thorne",
    avatarInitials: "MT",
    xp: 5400,
    xpThisMonth: 950,
    xpThisWeek: 280,
    completedModulesCount: 17,
    completedLessonsCount: 52,
    currentStreak: 28,
    maxStreak: 30,
    badgesCount: 11,
    activeTrackId: "t3",
    activeTrackTitle: "Node.js Full-Stack TypeScript",
  },
  {
    id: "user-sophia-vibe",
    username: "sophia_vibe",
    displayName: "Sophia Chen",
    avatarInitials: "SC",
    xp: 4950,
    xpThisMonth: 1100,
    xpThisWeek: 390,
    completedModulesCount: 16,
    completedLessonsCount: 48,
    currentStreak: 19,
    maxStreak: 25,
    badgesCount: 10,
    activeTrackId: "t7",
    activeTrackTitle: "Vibe Coding & AI Product Engineering",
  },
  {
    id: "user-kai-front",
    username: "kai_ui",
    displayName: "Kai Takahashi",
    avatarInitials: "KT",
    xp: 4320,
    xpThisMonth: 820,
    xpThisWeek: 240,
    completedModulesCount: 15,
    completedLessonsCount: 44,
    currentStreak: 21,
    maxStreak: 28,
    badgesCount: 9,
    activeTrackId: "t4",
    activeTrackTitle: "Modern Frontend Engineering",
  },
  {
    id: "user-sarah-ops",
    username: "sarah_cloud",
    displayName: "Sarah Jenkins",
    avatarInitials: "SJ",
    xp: 3890,
    xpThisMonth: 760,
    xpThisWeek: 210,
    completedModulesCount: 14,
    completedLessonsCount: 40,
    currentStreak: 16,
    maxStreak: 22,
    badgesCount: 8,
    activeTrackId: "t5",
    activeTrackTitle: "DevOps & Systems Infrastructure",
  },
  {
    id: "user-amara-ai",
    username: "amara_ml",
    displayName: "Amara Patel",
    avatarInitials: "AP",
    xp: 3450,
    xpThisMonth: 980,
    xpThisWeek: 310,
    completedModulesCount: 13,
    completedLessonsCount: 37,
    currentStreak: 14,
    maxStreak: 18,
    badgesCount: 7,
    activeTrackId: "t6",
    activeTrackTitle: "AI & Applied Machine Learning",
  },
  {
    id: "user-dev-liam",
    username: "liam_builder",
    displayName: "Liam O'Connor",
    avatarInitials: "LO",
    xp: 2980,
    xpThisMonth: 640,
    xpThisWeek: 190,
    completedModulesCount: 11,
    completedLessonsCount: 31,
    currentStreak: 12,
    maxStreak: 15,
    badgesCount: 6,
    activeTrackId: "t1",
    activeTrackTitle: "Full-Stack Go & React Architecture",
  },
  {
    id: "user-maya-web",
    username: "maya_html",
    displayName: "Maya Brooks",
    avatarInitials: "MB",
    xp: 2450,
    xpThisMonth: 880,
    xpThisWeek: 330,
    completedModulesCount: 10,
    completedLessonsCount: 28,
    currentStreak: 11,
    maxStreak: 14,
    badgesCount: 6,
    activeTrackId: "t8",
    activeTrackTitle: "HTML & CSS Foundations",
  },
  {
    id: "user-david-py",
    username: "david_async",
    displayName: "David Miller",
    avatarInitials: "DM",
    xp: 2100,
    xpThisMonth: 590,
    xpThisWeek: 170,
    completedModulesCount: 9,
    completedLessonsCount: 25,
    currentStreak: 9,
    maxStreak: 12,
    badgesCount: 5,
    activeTrackId: "pt",
    activeTrackTitle: "Python Backend & Data Systems",
  },
  {
    id: "user-nina-react",
    username: "nina_hooks",
    displayName: "Nina Lindqvist",
    avatarInitials: "NL",
    xp: 1750,
    xpThisMonth: 510,
    xpThisWeek: 150,
    completedModulesCount: 8,
    completedLessonsCount: 21,
    currentStreak: 7,
    maxStreak: 10,
    badgesCount: 4,
    activeTrackId: "t4",
    activeTrackTitle: "Modern Frontend Engineering",
  },
  {
    id: "user-hassan-kube",
    username: "hassan_k8s",
    displayName: "Hassan Al-Mansoor",
    avatarInitials: "HA",
    xp: 1420,
    xpThisMonth: 430,
    xpThisWeek: 130,
    completedModulesCount: 7,
    completedLessonsCount: 18,
    currentStreak: 8,
    maxStreak: 11,
    badgesCount: 4,
    activeTrackId: "t5",
    activeTrackTitle: "DevOps & Systems Infrastructure",
  },
  {
    id: "user-chloe-vibe",
    username: "chloe_prompts",
    displayName: "Chloe Dubois",
    avatarInitials: "CD",
    xp: 1150,
    xpThisMonth: 490,
    xpThisWeek: 210,
    completedModulesCount: 6,
    completedLessonsCount: 16,
    currentStreak: 6,
    maxStreak: 9,
    badgesCount: 3,
    activeTrackId: "t7",
    activeTrackTitle: "Vibe Coding & AI Product Engineering",
  },
  {
    id: "user-diego-go",
    username: "diego_concur",
    displayName: "Diego Santos",
    avatarInitials: "DS",
    xp: 920,
    xpThisMonth: 380,
    xpThisWeek: 110,
    completedModulesCount: 5,
    completedLessonsCount: 13,
    currentStreak: 5,
    maxStreak: 8,
    badgesCount: 3,
    activeTrackId: "t1",
    activeTrackTitle: "Full-Stack Go & React Architecture",
  },
  {
    id: "user-zane-code",
    username: "zane_zero",
    displayName: "Zane Vance",
    avatarInitials: "ZV",
    xp: 680,
    xpThisMonth: 310,
    xpThisWeek: 90,
    completedModulesCount: 4,
    completedLessonsCount: 10,
    currentStreak: 4,
    maxStreak: 6,
    badgesCount: 2,
    activeTrackId: "t3",
    activeTrackTitle: "Node.js Full-Stack TypeScript",
  },
  {
    id: "user-ananya-html",
    username: "ananya_css",
    displayName: "Ananya Sharma",
    avatarInitials: "AS",
    xp: 450,
    xpThisMonth: 270,
    xpThisWeek: 120,
    completedModulesCount: 3,
    completedLessonsCount: 8,
    currentStreak: 3,
    maxStreak: 5,
    badgesCount: 2,
    activeTrackId: "t8",
    activeTrackTitle: "HTML & CSS Foundations",
  },
];

export function buildLeaderboard(
  profile: ProfileState,
  options: LeaderboardFilterOptions,
): {
  entries: LeaderboardEntry[];
  currentUserEntry: LeaderboardEntry;
  totalCompetitors: number;
  userPercentile: number;
  aheadOfUser: LeaderboardEntry | null;
  pointsToNextRank: number;
} {
  const { metric, timeframe, trackId, searchQuery } = options;

  // Derive user stats
  const allModules = tracks.flatMap((t) => getModules(t.id));
  const completedModulesCount = allModules.filter((m) => {
    const lessons = getLessons(m.id);
    return lessons.length > 0 && lessons.every((l) => profile.completed[l.id]);
  }).length;

  const completedLessonsCount = Object.keys(profile.completed || {}).length;

  const userActiveTrack = tracks.find((t) => t.id === profile.activeTrackId) || tracks[0];

  const userDisplayName = profile.user?.username || "You";
  const userHandle = profile.user?.username ? `@${profile.user.username}` : "@you";
  const userInitials = (profile.user?.username || "YO").slice(0, 2).toUpperCase();

  // Scale user's period XP
  const userTotalXp = profile.xpTotal || 0;
  const userXpMonth = Math.min(userTotalXp, Math.max(120, Math.round(userTotalXp * 0.45)));
  const userXpWeek = Math.min(userXpMonth, Math.max(50, Math.round(userTotalXp * 0.18)));

  const currentUserEntry: LeaderboardEntry = {
    id: profile.user?.id || "current-user",
    rank: 1, // Will be computed
    username: userHandle.replace("@", ""),
    displayName: userDisplayName,
    avatarUrl: profile.user?.avatar_url,
    avatarInitials: userInitials,
    xp: userTotalXp,
    xpThisMonth: userXpMonth,
    xpThisWeek: userXpWeek,
    completedModulesCount,
    completedLessonsCount,
    currentStreak: profile.currentStreak || 0,
    maxStreak: profile.maxStreak || 0,
    badgesCount: profile.unlockedAchievements.length || 0,
    activeTrackId: userActiveTrack.id,
    activeTrackTitle: userActiveTrack.title,
    tier: getTierForXp(userTotalXp),
    isCurrentUser: true,
  };

  // Combine current user with community learners
  let list: LeaderboardEntry[] = [
    currentUserEntry,
    ...COMMUNITY_LEARNERS.map((cl) => ({
      ...cl,
      rank: 0,
      tier: getTierForXp(cl.xp),
      isCurrentUser: false,
    })),
  ];

  // Filter by track if requested
  if (trackId && trackId !== "all") {
    list = list.filter((e) => e.activeTrackId === trackId);
  }

  // Filter by search query if provided
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    list = list.filter(
      (e) =>
        e.username.toLowerCase().includes(q) ||
        e.displayName.toLowerCase().includes(q) ||
        e.activeTrackTitle.toLowerCase().includes(q),
    );
  }

  // Sort by selected metric and timeframe
  list.sort((a, b) => {
    if (metric === "modules") {
      if (b.completedModulesCount !== a.completedModulesCount) {
        return b.completedModulesCount - a.completedModulesCount;
      }
      return b.xp - a.xp;
    }

    // Metric is XP
    if (timeframe === "week") {
      return b.xpThisWeek - a.xpThisWeek;
    }
    if (timeframe === "month") {
      return b.xpThisMonth - a.xpThisMonth;
    }
    return b.xp - a.xp;
  });

  // Assign ranks
  list.forEach((item, index) => {
    item.rank = index + 1;
  });

  // Find user's computed rank in the sorted list
  const userRankIndex = list.findIndex((e) => e.isCurrentUser);
  const userRank = userRankIndex !== -1 ? userRankIndex + 1 : list.length;
  const totalCompetitors = list.length;
  const userPercentile = Math.max(1, Math.round((userRank / totalCompetitors) * 100));

  const aheadOfUser = userRankIndex > 0 ? list[userRankIndex - 1] : null;

  let pointsToNextRank = 0;
  if (aheadOfUser) {
    if (metric === "modules") {
      pointsToNextRank = aheadOfUser.completedModulesCount - currentUserEntry.completedModulesCount;
    } else {
      const targetXp =
        timeframe === "week"
          ? aheadOfUser.xpThisWeek
          : timeframe === "month"
            ? aheadOfUser.xpThisMonth
            : aheadOfUser.xp;
      const myXp =
        timeframe === "week"
          ? currentUserEntry.xpThisWeek
          : timeframe === "month"
            ? currentUserEntry.xpThisMonth
            : currentUserEntry.xp;
      pointsToNextRank = Math.max(1, targetXp - myXp);
    }
  }

  return {
    entries: list,
    currentUserEntry,
    totalCompetitors,
    userPercentile,
    aheadOfUser,
    pointsToNextRank,
  };
}
