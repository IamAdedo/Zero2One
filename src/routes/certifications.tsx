import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/certifications")({
  head: () => ({
    meta: [
      { title: "Certifications — Zero2One" },
      { name: "description", content: "Redirecting to dashboard certifications..." },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard/certifications" });
  },
});
