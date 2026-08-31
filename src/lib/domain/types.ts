// ============================================================
// Zero2One Domain Types — 4-Tier Educational Hierarchy + RBAC
// ============================================================

// --- Enums ---
export type UserRole = "super_admin" | "admin" | "teacher" | "learner";

export type TrackType =
  "language" | "role_frontend" | "role_backend" | "role_fullstack" | "vibe_coding";

export type DrillType = "multiple_choice" | "code_execution" | "text_submission" | "manual_review";

export type SubmissionStatus = "pending" | "graded" | "passed" | "failed" | "revision_requested";

export type EnrollmentStatus = "active" | "completed" | "paused" | "dropped";
export type CertificationStatus = "issued" | "revoked" | "expired";

// --- Core Entities ---
export type User = {
  id: string;
  email: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
  xpTotal: number;
  currentStreak: number;
  maxStreak: number;
  freezeTokens: number;
  lastActiveDay: string | null;
  timezoneOffset: string;
  isSuspended: boolean;
  suspendedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Role = {
  id: string;
  name: UserRole;
  description: string | null;
};

export type UserRoleAssignment = {
  userId: string;
  roleId: string;
  assignedAt: string;
  assignedBy: string | null;
};

export type Track = {
  id: string;
  title: string;
  slug: string;
  type: TrackType;
  primaryLanguage: string;
  description: string;
  estimatedHours: number;
  stack: string[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  technology: string;
  category: string;
  description: string;
  longDescription: string | null;
  estimatedMinutes: number;
  priceCents: number;
  isPublished: boolean;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CourseAuthor = {
  userId: string;
  courseId: string;
  isPrimary: boolean;
  assignedAt: string;
};

export type Module = {
  id: string;
  courseId: string;
  sequenceOrder: number;
  title: string;
  description: string;
  isCapstone: boolean;
  isDrill: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Lesson = {
  id: string;
  moduleId: string;
  sequenceOrder: number;
  title: string;
  description?: string | null;
  contentMd: string;
  videoUrl?: string | null;
  starterCode?: string | null;
  language?: string | null;
  testRunnerType?: string | null;
  testSuiteJson?: { tests: TestCase[] } | null;
  xpReward: number;
  estimatedMinutes: number;
  isPreview: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TestCase = {
  name: string;
  assert: string;
  hidden?: boolean;
};

export type Drill = {
  id: string;
  lessonId: string | null;
  moduleId: string | null;
  title: string;
  description: string | null;
  drillType: DrillType;
  questionsJson: Record<string, unknown>;
  passingScore: number;
  maxAttempts: number;
  timeLimitSeconds: number | null;
  xpReward: number;
};

export type Enrollment = {
  id: string;
  userId: string;
  courseId: string;
  status: EnrollmentStatus;
  enrolledAt: string;
  completedAt: string | null;
  progressPercent: number;
};

export type UserProgress = {
  id: string;
  userId: string;
  lessonId: string;
  isCompleted: boolean;
  completedAt: string | null;
  passedByPlacement: boolean;
  score: number | null;
  attempts: number;
  lastCode: string | null;
};

export type DrillSubmission = {
  id: string;
  userId: string;
  drillId: string;
  submissionData: Record<string, unknown>;
  score: number | null;
  status: SubmissionStatus;
  feedback: string | null;
  gradedBy: string | null;
  gradedAt: string | null;
  submittedAt: string;
  attemptNumber: number;
};

export type CourseReview = {
  id: string;
  userId: string;
  courseId: string;
  rating: number;
  title: string | null;
  body: string | null;
  isModerated: boolean;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Certification = {
  id: string;
  userId: string;
  courseId: string | null;
  trackId: string | null;
  title: string;
  description: string | null;
  status: CertificationStatus;
  certificateUrl: string | null;
  issuedAt: string;
  expiresAt: string | null;
  revokedAt: string | null;
  revokedReason: string | null;
};

export type Achievement = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  iconName: string;
  xpReward: number;
};

// --- RBAC Permission Matrix ---
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  super_admin: [
    "users:read",
    "users:write",
    "users:delete",
    "users:suspend",
    "roles:assign",
    "tracks:read",
    "tracks:write",
    "tracks:delete",
    "courses:read",
    "courses:write",
    "courses:delete",
    "courses:publish",
    "courses:moderate",
    "modules:read",
    "modules:write",
    "modules:delete",
    "lessons:read",
    "lessons:write",
    "lessons:delete",
    "drills:read",
    "drills:write",
    "drills:delete",
    "drills:grade",
    "enrollments:read",
    "enrollments:manage",
    "progress:read",
    "reviews:moderate",
    "certifications:issue",
    "certifications:revoke",
    "analytics:read",
    "analytics:global",
  ],
  admin: [
    "users:read",
    "users:write",
    "roles:promote",
    "tracks:read",
    "courses:read",
    "courses:moderate",
    "enrollments:read",
    "enrollments:manage",
    "progress:read",
    "certifications:issue",
    "analytics:read",
  ],
  teacher: [
    "courses:read",
    "courses:write:own",
    "modules:read",
    "modules:write:own",
    "lessons:read",
    "lessons:write:own",
    "drills:read",
    "drills:write:own",
    "drills:grade:own",
    "enrollments:read:own",
    "reviews:read:own",
  ],
  learner: [
    "courses:read",
    "lessons:read",
    "drills:read",
    "drills:submit",
    "enrollments:read:own",
    "enrollments:create",
    "progress:read:own",
    "progress:write:own",
    "reviews:create:own",
    "certifications:read:own",
    "bookmarks:manage:own",
  ],
};

/**
 * Check if a role has a specific permission.
 * For ownership-scoped permissions (e.g., "courses:write:own"),
 * the caller must separately verify entity ownership.
 */
export function hasPermission(role: UserRole, permission: string): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Check if a role can perform an action on a specific resource.
 * Handles both direct permissions and ownership-scoped variants.
 */
export function canPerform(role: UserRole, action: string, isOwner: boolean = false): boolean {
  const perms = ROLE_PERMISSIONS[role] ?? [];
  if (perms.includes(action)) return true;
  if (isOwner && perms.includes(`${action}:own`)) return true;
  return false;
}
