import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  BookOpenCheck,
  DollarSign,
  FilePenLine,
  GraduationCap,
  ShieldCheck,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { RoleGate } from "@/components/rbac/RoleGate";
import { ProtectedRoute } from "@/lib/supabase/protected-route";
import { useEffectiveRole } from "@/lib/rbac";
import { useProfile } from "@/lib/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { tracks, modules, lessons, getModules } from "@/data/curriculum";
import { pythonCourses } from "@/data/python-curriculum";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "System Administration — Zero2One" },
      {
        name: "description",
        content:
          "Zero2One platform administration portal: user management, global content control, and analytics.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <RoleGate allow={["super_admin", "admin"]}>
        <SuperAdminDashboard />
      </RoleGate>
    </ProtectedRoute>
  ),
});

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

function SuperAdminDashboard() {
  const role = useEffectiveRole();
  const { profile } = useProfile();

  const totalTracks = tracks.length;
  const totalModules = modules.length;
  const totalLessons = lessons.length;
  const totalPythonCourses = pythonCourses.length;

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
            System Director Console
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">Platform Administration</h1>
          <p className="mt-1 text-muted-foreground">
            Global analytics, user management, and content override authority.
          </p>
        </div>
        <Badge className="gap-1" variant="outline">
          <ShieldCheck className="size-3.5" />
          {role.replace("_", " ").toUpperCase()}
        </Badge>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Users className="size-4" />}
          label="Platform Users"
          value={profile.user ? "1" : "0"}
          hint="Registered learners + staff (seeded)"
        />
        <StatCard
          icon={<BookOpenCheck className="size-4" />}
          label="Active Tracks"
          value={String(totalTracks)}
          hint="Including Python Engineering Mastery"
        />
        <StatCard
          icon={<FilePenLine className="size-4" />}
          label="Total Lessons"
          value={String(totalLessons)}
          hint={`Across ${totalModules} modules`}
        />
        <StatCard
          icon={<DollarSign className="size-4" />}
          label="Revenue (stub)"
          value={"$0.00"}
          hint="Monetization hooks ready"
        />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="size-4" /> User Management
            </CardTitle>
            <CardDescription>
              RBAC tiers: Super Admin, Admin, Teacher, Learner. Suspend, promote, or hard-delete.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center justify-between rounded-md border p-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-bold text-primary">
                    {profile.user?.username?.slice(0, 2).toUpperCase() ?? "Z1"}
                  </span>
                  <div>
                    <p className="font-medium">{profile.user?.username ?? "you"}</p>
                    <p className="text-xs text-muted-foreground">{profile.user?.email}</p>
                  </div>
                </div>
                <Badge>{role}</Badge>
              </li>
              <li className="rounded-md border border-dashed p-3 text-center text-sm text-muted-foreground">
                <button
                  type="button"
                  onClick={() =>
                    window.alert(
                      "Role assignment UI stub — wire to user_roles. (admin: promote learners)",
                    )
                  }
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <UserRoundCheck className="size-4" /> Manage roles &amp; suspensions
                </button>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpenCheck className="size-4" /> Content Control
            </CardTitle>
            <CardDescription>
              Override publishing, reassign authorship, or delete content globally.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 text-sm">
              <Link
                to="/studio"
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted"
              >
                <GraduationCap className="size-4 text-primary" />
                <div>
                  <p className="font-medium">Authoring Studio</p>
                  <p className="text-xs text-muted-foreground">
                    Create / edit courses, modules, lessons &amp; drills
                  </p>
                </div>
              </Link>
              <Link
                to="/courses"
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted"
              >
                <BookOpenCheck className="size-4 text-primary" />
                <div>
                  <p className="font-medium">Course Catalog</p>
                  <p className="text-xs text-muted-foreground">
                    {String(totalPythonCourses)} Python courses registered
                  </p>
                </div>
              </Link>
              <Link
                to="/tracks"
                className="flex items-center gap-3 rounded-md border p-3 transition-colors hover:bg-muted"
              >
                <Activity className="size-4 text-primary" />
                <div>
                  <p className="font-medium">Track Explorer</p>
                  <p className="text-xs text-muted-foreground">Review career-path bundles</p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="size-4" /> Platform Health (stubs)
            </CardTitle>
            <CardDescription>
              Live metrics are wired through the analytics tables when Supabase is connected.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            {["Enrollments", "Certifications Issued", "Active Streaks"].map((label) => (
              <div key={label} className="rounded-md border border-dashed p-4 text-center">
                <p className="font-mono text-xl font-bold">—</p>
                <p className="mt-1 text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;
