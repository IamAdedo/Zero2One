import {
  tracks,
  modules,
  getModules,
  getLessons,
  type Track,
  type Module,
} from "@/data/curriculum";
import type { MilestoneBadge, MilestoneTier, MilestoneBadgeStyle } from "./types";

export const BADGE_TIER_STYLES: Record<MilestoneTier, MilestoneBadgeStyle> = {
  bronze: {
    borderClass: "border-amber-700/60",
    bgGradient: "from-amber-950/30 via-amber-900/10 to-card",
    glowColor: "rgba(217, 119, 6, 0.25)",
    accentColor: "text-amber-400",
    textColor: "text-amber-200",
    badgePillBg: "bg-amber-950/80 text-amber-300 border-amber-700/50",
    iconColor: "text-amber-400",
  },
  silver: {
    borderClass: "border-slate-400/60",
    bgGradient: "from-slate-800/40 via-slate-900/20 to-card",
    glowColor: "rgba(148, 163, 184, 0.3)",
    accentColor: "text-slate-300",
    textColor: "text-slate-100",
    badgePillBg: "bg-slate-800/90 text-slate-200 border-slate-500/50",
    iconColor: "text-slate-300",
  },
  gold: {
    borderClass: "border-yellow-500/70",
    bgGradient: "from-yellow-950/40 via-amber-900/20 to-card",
    glowColor: "rgba(234, 179, 8, 0.4)",
    accentColor: "text-yellow-400",
    textColor: "text-yellow-200",
    badgePillBg: "bg-yellow-950/80 text-yellow-300 border-yellow-500/50",
    iconColor: "text-yellow-400",
  },
  diamond: {
    borderClass: "border-cyan-400/70",
    bgGradient: "from-cyan-950/40 via-sky-950/20 to-card",
    glowColor: "rgba(6, 182, 212, 0.45)",
    accentColor: "text-cyan-300",
    textColor: "text-cyan-100",
    badgePillBg: "bg-cyan-950/80 text-cyan-200 border-cyan-400/50",
    iconColor: "text-cyan-300",
  },
  quantum: {
    borderClass: "border-violet-400/80",
    bgGradient: "from-violet-950/50 via-purple-950/20 to-card",
    glowColor: "rgba(139, 92, 246, 0.5)",
    accentColor: "text-violet-300",
    textColor: "text-violet-100",
    badgePillBg: "bg-violet-950/80 text-violet-200 border-violet-400/60",
    iconColor: "text-violet-300",
  },
};

/**
 * Track-specific mastery metadata
 */
const TRACK_MASTERY_META: Record<
  string,
  { title: string; description: string; iconName: string; tier: MilestoneTier; xpReward: number }
> = {
  t1: {
    title: "Full-Stack Go & React Laureate",
    description:
      "Mastered 100% of Full-Stack Go & React Architecture, net/http, memory, and containerized deployment.",
    iconName: "Layers",
    tier: "diamond",
    xpReward: 500,
  },
  t2: {
    title: "Python & Data Systems Architect",
    description:
      "Mastered 100% of Python Backend & Data Systems, FastAPI, Asyncio, SQLAlchemy, and Celery pipelines.",
    iconName: "Server",
    tier: "diamond",
    xpReward: 500,
  },
  t3: {
    title: "Node.js & TypeScript Runtime Master",
    description:
      "Mastered 100% of Node.js Full-Stack TypeScript, event loops, generics, Fastify, and WebSocket servers.",
    iconName: "Cpu",
    tier: "diamond",
    xpReward: 500,
  },
  t4: {
    title: "Modern Frontend Virtuoso",
    description:
      "Mastered 100% of Modern Frontend Engineering, React 19 architecture, Zustand, and Core Web Vitals.",
    iconName: "Layout",
    tier: "diamond",
    xpReward: 500,
  },
  t5: {
    title: "DevOps & Cloud Infrastructure Commander",
    description:
      "Mastered 100% of DevOps, Cloud & Systems, multi-stage Docker, Kubernetes, Terraform, and Prometheus.",
    iconName: "Terminal",
    tier: "diamond",
    xpReward: 500,
  },
  t6: {
    title: "Applied AI & RAG Engineer",
    description:
      "Mastered 100% of Applied Machine Learning, LLM APIs, LangChain orchestration, and pgvector RAG systems.",
    iconName: "Sparkles",
    tier: "diamond",
    xpReward: 500,
  },
  t7: {
    title: "Vibe Coding & AI Product Pioneer",
    description:
      "Mastered 100% of Vibe Coding, context windows, .cursorrules, MCP tool protocols, and rapid product orchestration.",
    iconName: "Zap",
    tier: "diamond",
    xpReward: 500,
  },
  t8: {
    title: "HTML & CSS Web Foundations Architect",
    description:
      "Mastered 100% of HTML & CSS Foundations, semantic accessibility, flexbox/grid layout, and responsive web design.",
    iconName: "Code2",
    tier: "gold",
    xpReward: 400,
  },
  pt: {
    title: "Python Engineering Luminary",
    description:
      "Mastered 100% of Python Engineering Mastery across core foundations, systems concurrency, and production architecture.",
    iconName: "Award",
    tier: "diamond",
    xpReward: 500,
  },
};

/**
 * Generate 100% Career Track Mastery Badges
 */
export function getTrackMasteryBadges(): MilestoneBadge[] {
  return tracks.map((track) => {
    const meta = TRACK_MASTERY_META[track.id] ?? {
      title: `${track.title} Master`,
      description: `Completed 100% of all lessons and capstones in ${track.title}.`,
      iconName: "Trophy",
      tier: "diamond" as MilestoneTier,
      xpReward: 500,
    };

    return {
      id: `track_100_${track.id}`,
      code: `track_100_${track.id}`,
      title: meta.title,
      description: meta.description,
      criteria: `Complete 100% of all lessons in ${track.title}`,
      type: "track_mastery",
      tier: meta.tier,
      iconName: meta.iconName,
      xpReward: meta.xpReward,
      trackId: track.id,
    };
  });
}

/**
 * Track-level volume milestone badges
 */
export const TRACK_VOLUME_MILESTONES: MilestoneBadge[] = [
  {
    id: "track_first_100",
    code: "track_first_100",
    title: "Career Path Conquered",
    description: "Completed 100% of your very first full career track.",
    criteria: "Achieve 100% completion in any career track",
    type: "track_mastery",
    tier: "gold",
    iconName: "Trophy",
    xpReward: 300,
  },
  {
    id: "track_triple_100",
    code: "track_triple_100",
    title: "Tri-Role Polymath",
    description: "Achieved 100% mastery across three separate career tracks.",
    criteria: "Achieve 100% completion in 3 distinct career tracks",
    type: "track_mastery",
    tier: "quantum",
    iconName: "Crown",
    xpReward: 1000,
  },
];

/**
 * Module volume milestone badges
 */
export const MODULE_VOLUME_MILESTONES: MilestoneBadge[] = [
  {
    id: "module_first",
    code: "module_first",
    title: "First Module Breakthrough",
    description: "Completed every lesson and drill in your very first module.",
    criteria: "Finish 100% of lessons in 1 module",
    type: "module_threshold",
    tier: "bronze",
    iconName: "CheckCircle2",
    xpReward: 100,
  },
  {
    id: "module_three",
    code: "module_three",
    title: "Module Velocity III",
    description: "Conquered all lessons across 3 complete modules.",
    criteria: "Finish 100% of lessons in 3 modules",
    type: "module_threshold",
    tier: "silver",
    iconName: "Flame",
    xpReward: 150,
  },
  {
    id: "module_five",
    code: "module_five",
    title: "Curriculum Milestone V",
    description: "Conquered all lessons across 5 complete modules.",
    criteria: "Finish 100% of lessons in 5 modules",
    type: "module_threshold",
    tier: "silver",
    iconName: "ShieldCheck",
    xpReward: 200,
  },
  {
    id: "module_ten",
    code: "module_ten",
    title: "Ten-Module Titan",
    description: "Conquered 10 complete modules across the Zero2One curriculum.",
    criteria: "Finish 100% of lessons in 10 modules",
    type: "module_threshold",
    tier: "gold",
    iconName: "Medal",
    xpReward: 350,
  },
  {
    id: "capstone_1",
    code: "capstone_1",
    title: "Capstone Victor",
    description: "Built and verified a complete production Capstone project.",
    criteria: "Finish 100% of lessons in any Capstone module",
    type: "module_threshold",
    tier: "gold",
    iconName: "Trophy",
    xpReward: 250,
  },
];

/**
 * Engineering practice milestones
 */
export const PRACTICE_MILESTONES: MilestoneBadge[] = [
  {
    id: "first_test",
    code: "first_test",
    title: "First Test Green",
    description: "Passed your first automated lesson test suite in the IDE.",
    criteria: "Pass 1 lesson test suite",
    type: "special",
    tier: "bronze",
    iconName: "FlaskConical",
    xpReward: 50,
  },
  {
    id: "clean_code_5",
    code: "clean_code_5",
    title: "First-Try Virtuoso",
    description: "Passed 5 different lessons on your very first execution attempt.",
    criteria: "Pass 5 lessons on attempt #1",
    type: "special",
    tier: "silver",
    iconName: "Sparkles",
    xpReward: 150,
  },
  {
    id: "test_out",
    code: "test_out",
    title: "Placement Test-Out Elite",
    description: "Tested out of curriculum modules using diagnostic trials.",
    criteria: "Clear lessons via placement diagnostic test-out",
    type: "special",
    tier: "silver",
    iconName: "Zap",
    xpReward: 150,
  },
  {
    id: "streak_7",
    code: "streak_7",
    title: "7-Day Streak Warrior",
    description: "Maintained a continuous 7-day coding habit.",
    criteria: "Reach a 7-day streak",
    type: "special",
    tier: "silver",
    iconName: "Flame",
    xpReward: 150,
  },
  {
    id: "streak_30",
    code: "streak_30",
    title: "30-Day Streak Titan",
    description: "Maintained a continuous 30-day coding habit.",
    criteria: "Reach a 30-day streak",
    type: "special",
    tier: "gold",
    iconName: "Flame",
    xpReward: 300,
  },
];

/**
 * Generate a specific module milestone badge for any module
 */
export function createModuleMilestoneBadge(m: Module): MilestoneBadge {
  const track = tracks.find((t) => t.id === m.trackId);
  const trackName = track ? track.title : "Curriculum";

  let tier: MilestoneTier = "bronze";
  let iconName = "BookOpen";
  let xpReward = 75;

  if (m.isCapstone) {
    tier = "gold";
    iconName = "Trophy";
    xpReward = 250;
  } else if (m.isDrill) {
    tier = "silver";
    iconName = "Zap";
    xpReward = 120;
  } else if (m.order % 5 === 0) {
    tier = "silver";
    iconName = "Award";
    xpReward = 100;
  }

  return {
    id: `module_${m.id}`,
    code: `module_${m.id}`,
    title: `Module Master: ${m.title}`,
    description: `Mastered all lessons and specifications in ${m.title} (${trackName}).`,
    criteria: `Complete 100% of lessons in "${m.title}"`,
    type: "module_completion",
    tier,
    iconName,
    xpReward,
    trackId: m.trackId,
    moduleId: m.id,
  };
}

/**
 * Get all available module badges
 */
export function getAllModuleMilestoneBadges(): MilestoneBadge[] {
  return modules.map(createModuleMilestoneBadge);
}

/**
 * Master catalog containing all milestones
 */
export function getAllMilestones(): MilestoneBadge[] {
  return [
    ...getTrackMasteryBadges(),
    ...TRACK_VOLUME_MILESTONES,
    ...MODULE_VOLUME_MILESTONES,
    ...PRACTICE_MILESTONES,
    ...getAllModuleMilestoneBadges(),
  ];
}

/**
 * Find milestone by id or code
 */
export function getMilestoneById(idOrCode: string): MilestoneBadge | undefined {
  // Check predefined lists first for performance
  const direct = [
    ...getTrackMasteryBadges(),
    ...TRACK_VOLUME_MILESTONES,
    ...MODULE_VOLUME_MILESTONES,
    ...PRACTICE_MILESTONES,
  ].find((b) => b.id === idOrCode || b.code === idOrCode);

  if (direct) return direct;

  // If starts with module_
  if (idOrCode.startsWith("module_")) {
    const moduleId = idOrCode.replace("module_", "");
    const mod = modules.find((m) => m.id === moduleId);
    if (mod) return createModuleMilestoneBadge(mod);
  }

  return undefined;
}
