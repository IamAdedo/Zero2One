import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Zero2One" },
      { name: "description", content: "Redirecting to dashboard..." },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
