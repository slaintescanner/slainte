import { createFileRoute, redirect } from "@tanstack/react-router";

// The About page was merged into Our Story (/family). Keep old links working.
export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/family", replace: true });
  },
});
