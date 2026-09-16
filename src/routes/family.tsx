import { createFileRoute, redirect } from "@tanstack/react-router";

// Our Story moved to /story. Keep old links working.
export const Route = createFileRoute("/family")({
  beforeLoad: () => {
    throw redirect({ to: "/story", replace: true });
  },
});
