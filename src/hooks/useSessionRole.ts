import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SessionRole = {
  loading: boolean;
  signedIn: boolean;
  isStaff: boolean;
};

export function useSessionRole(): SessionRole {
  const [state, setState] = useState<SessionRole>({ loading: true, signedIn: false, isStaff: false });

  useEffect(() => {
    let active = true;
    let revision = 0;

    const load = async (userId: string | null) => {
      const current = ++revision;
      if (!userId) {
        if (active) setState({ loading: false, signedIn: false, isStaff: false });
        return;
      }
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
      const isStaff = (data ?? []).some((r) => r.role === "admin" || r.role === "staff");
      if (active && current === revision) setState({ loading: false, signedIn: true, isStaff });
    };

    const initialRevision = revision;
    supabase.auth.getSession().then(({ data }) => { if (active && revision === initialRevision) void load(data.session?.user.id ?? null); });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const eventRevision = ++revision;
      setTimeout(() => { if (active && revision === eventRevision) void load(session?.user.id ?? null); }, 0);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
