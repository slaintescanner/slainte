import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Read the saved session on the device instead of asking the auth server
    // on every page: no round trip before protected pages render, and a weak
    // signal no longer bounces signed-in people to the sign-in page. Every
    // data request is still checked on the server, so this only gates the UI.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/auth" });
    return { user };
  },
  component: () => <Outlet />,
});
