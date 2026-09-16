import { createFileRoute, redirect } from "@tanstack/react-router";

// Media moved to /media. Keep old links working.
export const Route = createFileRoute("/together")({
  beforeLoad: () => {
    throw redirect({ to: "/media", replace: true });
  },
});
