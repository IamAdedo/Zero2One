import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  ClipboardList,
  FileCode2,
  FolderTree,
  Layers,
  Plus,
  Send,
  Users,
} from "lucide-react";
import { RoleGate } from "@/components/rbac/RoleGate";
import { ProtectedRoute } from "@/lib/supabase/protected-route";
import { useEffectiveRole } from "@/lib/rbac";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { pythonCourses, pythonModules, pythonLessons } from "@/data/python-curriculum";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Authoring Studio — Zero2One" },
      {
        name: "description",
        content:
          "Zero2One course authoring studio for teachers and admins: build courses, modules, lessons and drills.",
      },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <RoleGate allow={["super_admin", "admin", "teacher"]}>
        <AuthoringStudio />
      </RoleGate>
    </ProtectedRoute>
  ),
});

type StudioTab = "courses" | "modules" | "lessons" | "submissions";

const TABS: Array<{ id: StudioTab; label: string; icon: React.ReactNode }> = [
  { id: "courses", label: "My Courses", icon: <BookOpen className="size-4" /> },
  { id: "modules", label: "Modules", icon: <Layers className="size-4" /> },
  { id: "lessons", label: "Lessons", icon: <FileCode2 className="size-4" /> },
  { id: "submissions", label: "Student Submissions", icon: <Send className="size-4" /> },
];

function AuthoringStudio() {
  const role = useEffectiveRole();
  const [tab, setTab] = useState<StudioTab>("courses");

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs tracking-[0.3em] text-accent uppercase">
            Authoring Studio
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold">Course Builder</h1>
          <p className="mt-1 text-muted-foreground">
            Draft, reorder, and publish courses you own. {role.replace("_", " ")} access granted.
          </p>
        </div>
        <Button>
          <Plus className="size-4" /> New Course
        </Button>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {tab === "courses" && <CoursesTab />}
        {tab === "modules" && <ModulesTab />}
        {tab === "lessons" && <LessonsTab />}
        {tab === "submissions" && <SubmissionsTab />}
      </div>
    </div>
  );
}

function CoursesTab() {
  const courses = pythonCourses;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {courses.map((course, i) => {
        const moduleCount = pythonModules.filter((m) => m.courseId === course.id).length;
        const lessonCount = pythonModules
          .filter((m) => m.courseId === course.id)
          .flatMap((m) => pythonLessons.filter((l) => l.moduleId === m.id)).length;
        return (
          <Card key={course.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="outline">Course {i + 1}</Badge>
                <Badge className="bg-amber-100 text-amber-800">Draft</Badge>
              </div>
              <CardTitle className="mt-3">{course.title}</CardTitle>
              <CardDescription>{course.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="size-4" /> {moduleCount} modules
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCode2 className="size-4" /> {lessonCount} lessons
              </span>
              <Link
                to="/courses/$courseSlug/$moduleSlug"
                params={{
                  courseSlug: course.slug,
                  moduleSlug: pythonModules.find((m) => m.courseId === course.id)?.id ?? "",
                }}
                className="text-primary hover:underline"
              >
                Open
              </Link>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function ModulesTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FolderTree className="size-4" /> Module structure
        </CardTitle>
        <CardDescription>
          Sequential topic groupings. Reorder with drag handles (wired to the modules table
          sequence_order).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {pythonModules.map((m, i) => (
            <li
              key={m.id}
              className="flex items-center justify-between rounded-md border p-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-muted-foreground">{i + 1}</span>
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-xs text-muted-foreground">{m.description}</p>
                </div>
              </div>
              <Badge variant="secondary">
                {pythonLessons.filter((l) => l.moduleId === m.id).length} lessons
              </Badge>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function LessonsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileCode2 className="size-4" /> Lesson &amp; drill content
        </CardTitle>
        <CardDescription>
          Atomic instructional units with markdown content and attached drill tests.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {pythonLessons.slice(0, 12).map((lesson) => (
            <div key={lesson.id} className="rounded-md border p-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline">{lesson.id}</Badge>
                <Badge className="gap-1 bg-primary/10 text-primary">
                  <ClipboardList className="size-3" /> {lesson.testSuiteJson?.tests?.length ?? 0}{" "}
                  tests
                </Badge>
              </div>
              <p className="mt-3 font-medium">{lesson.title}</p>
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {lesson.description}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function SubmissionsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="size-4" /> Cohort &amp; grading
        </CardTitle>
        <CardDescription>
          Review enrolled students, inspect drill submissions, and issue grades (submissions table +
          grading hooks).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center rounded-md border border-dashed p-10 text-center text-sm text-muted-foreground">
          No pending submissions. Submissions from enrolled learners will appear here for grading,
          feedback, and score assignment.
        </div>
      </CardContent>
    </Card>
  );
}

export default AuthoringStudio;
