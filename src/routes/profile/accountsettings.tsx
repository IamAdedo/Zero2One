import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Globe, Image, Save, User, Bell, Shield } from "lucide-react";
import { useProfile } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HeaderNav } from "@/components/layout/HeaderNav";
import { GlobalFooter } from "@/components/landing/GlobalFooter";
import { ProtectedRoute } from "@/lib/supabase/protected-route";

export const Route = createFileRoute("/profile/accountsettings")({
  head: () => ({
    meta: [
      { title: "Account Settings — Zero2One" },
      { name: "description", content: "Manage your Zero2One account settings and preferences." },
    ],
  }),
  component: () => (
    <ProtectedRoute>
      <AccountSettingsPage />
    </ProtectedRoute>
  ),
});

function AccountSettingsPage() {
  const { profile, update } = useProfile();
  const [saving, setSaving] = useState(false);
  const [username, setUsername] = useState(profile.user?.username ?? "");
  const [bio, setBio] = useState(profile.user?.bio ?? "");
  const [timezone, setTimezone] = useState(
    profile.user?.timezone_offset ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
  );

  async function handleSave() {
    setSaving(true);
    await update({
      user: {
        ...profile.user,
        username,
        bio,
        timezone_offset: timezone,
      },
    });
    setSaving(false);
  }

  return (
    <div className="min-h-screen bg-background">
      <HeaderNav />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <Button asChild variant="ghost" size="sm" className="mb-4">
            <Link to="/profile">
              <ArrowLeft className="size-4" /> Back to profile
            </Link>
          </Button>
          <h1 className="font-display text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your profile, avatar, and preferences.
          </p>
        </div>

        <div className="space-y-6">
          {/* PROFILE SECTION */}
          <section className="surface-panel rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <User className="size-5 text-primary" />
              <h2 className="font-display text-xl font-semibold">Profile</h2>
            </div>

            <div className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="your-username"
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="bio">Bio</Label>
                <textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell the world about your coding journey..."
                  className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            </div>
          </section>

          {/* AVATAR SECTION */}
          <section className="surface-panel rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <Image className="size-5 text-primary" />
              <h2 className="font-display text-xl font-semibold">Avatar</h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="grid size-16 place-items-center rounded-full bg-primary/10 font-mono text-xl font-bold text-primary">
                {profile.user?.avatar_url ? (
                  <img
                    src={profile.user.avatar_url}
                    alt="Avatar"
                    className="size-full rounded-full object-cover"
                  />
                ) : (
                  username.slice(0, 2).toUpperCase() || "Z1"
                )}
              </div>
              <div>
                <p className="font-medium">Profile Picture</p>
                <p className="text-xs text-muted-foreground">
                  Avatar upload coming soon. For now, your initials are shown.
                </p>
              </div>
            </div>
          </section>

          {/* TIMEZONE SECTION */}
          <section className="surface-panel rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="size-5 text-primary" />
              <h2 className="font-display text-xl font-semibold">Timezone</h2>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="timezone">Your timezone</Label>
              <select
                id="timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {Intl.supportedValuesOf("timeZone").map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                Used for streak calculations and daily reminders.
              </p>
            </div>
          </section>

          {/* NOTIFICATIONS SECTION */}
          <section className="surface-panel rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="size-5 text-primary" />
              <h2 className="font-display text-xl font-semibold">Notifications</h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">Daily streak reminders</p>
                  <p className="text-xs text-muted-foreground">
                    Get reminded to maintain your learning streak.
                  </p>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  Coming soon
                </Badge>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div>
                  <p className="font-medium">Weekly progress report</p>
                  <p className="text-xs text-muted-foreground">
                    Receive a weekly summary of your learning activity.
                  </p>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  Coming soon
                </Badge>
              </div>
            </div>
          </section>

          {/* SAVE BUTTON */}
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="size-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </main>
      <GlobalFooter />
    </div>
  );
}
