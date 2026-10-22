import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Login | Brew Model Management" },
      {
        name: "description",
        content: "Restricted sign-in for Brew Model Management administrators and staff.",
      },
      { property: "og:title", content: "Admin Login | Brew Model Management" },
      { property: "og:description", content: "Restricted agency administration access." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "forgot">("signin");

  useEffect(() => {
    let cancelled = false;
    const url = `${window.location.hash}${window.location.search}`;
    if (/type=recovery/.test(url)) {
      navigate({ to: "/reset-password" });
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      if (cancelled || !data.session) return;
      navigate({ to: "/admin", search: { view: "hub" } });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);

    if (mode === "forgot") {
      await supabase.auth
        .resetPasswordForEmail(d["email"] ?? "", {
          redirectTo: "https://www.brewmodels.com/reset-password",
        })
        .catch(() => undefined);
      setBusy(false);
      toast.success("If that email is registered, a reset link is on its way.");
      setMode("signin");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: d["email"] ?? "",
      password: d["password"] ?? "",
    });
    if (error) {
      setBusy(false);
      toast.error(
        /confirm/i.test(error.message)
          ? "This account is not active yet. Confirm the email address first."
          : error.message,
      );
      return;
    }

    const { data: auth } = await supabase.auth.getUser();
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user?.id ?? "");
    const isAdmin = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    setBusy(false);
    if (!isAdmin) {
      await supabase.auth.signOut();
      toast.error("This portal is restricted to agency administrators and staff.");
      return;
    }
    toast.success("Signed in.");
    navigate({ to: "/admin", search: { view: "hub" } });
  };

  const field =
    "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

  return (
    <main className="flex min-h-screen items-center justify-center bg-foreground px-5 text-background">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <p className="brew-eyebrow text-background/60">Brew Model Management</p>
        <h1 className="brew-display mt-2 text-3xl">
          {mode === "signin" ? "Admin Login" : "Forgot Password"}
        </h1>
        <p className="mt-2 text-sm text-background/60">
          {mode === "signin"
            ? "Restricted access for agency administrators and staff."
            : "Enter the email on your admin account and we will send you a link to set a new password."}
        </p>
        <p className="mt-4 border border-background/20 bg-background/5 px-4 py-3 text-xs leading-relaxed text-background/60">
          This portal is not open to the public. Accounts are created by the
          agency only. Unauthorised attempts to sign in are logged.
        </p>

        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          aria-label="Email"
          className={`mt-8 ${field} border-background/30 bg-transparent text-background placeholder:text-background/40 focus:border-background`}
        />
        {mode !== "forgot" && (
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password"
            aria-label="Password"
            className={`mt-3 ${field} border-background/30 bg-transparent text-background placeholder:text-background/40 focus:border-background`}
          />
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center bg-background brew-eyebrow text-foreground disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Send reset link"}
        </button>

        {mode === "signin" ? (
          <button
            type="button"
            onClick={() => setMode("forgot")}
            className="mt-6 w-full text-center text-xs uppercase tracking-[0.2em] text-background/60 underline underline-offset-4"
          >
            Forgot password?
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMode("signin")}
            className="mt-6 w-full text-center text-xs uppercase tracking-[0.2em] text-background/60 underline underline-offset-4"
          >
            Back to sign in
          </button>
        )}
      </form>
    </main>
  );
}
