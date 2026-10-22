import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Reset Password | Brew Model Management" },
      {
        name: "description",
        content: "Set a new password for your Brew Model Management account.",
      },
      { property: "og:title", content: "Reset Password | Brew Model Management" },
      { property: "og:description", content: "Set a new password for your Brew account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    let settled = false;

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (session && !settled)) {
        settled = true;
        setStatus("ready");
      }
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        settled = true;
        setStatus("ready");
        return;
      }
      // Give supabase-js a moment to parse the recovery token from the URL.
      window.setTimeout(() => {
        if (!settled) setStatus("invalid");
      }, 2500);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const routeByRole = async () => {
    const { data: auth } = await supabase.auth.getUser();
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user?.id ?? "");
    const isAdmin = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    navigate({ to: isAdmin ? "/admin" : "/dashboard" });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if ((d["password"] ?? "").length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }
    if (d["password"] !== d["confirm"]) {
      toast.error("Passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: d["password"] ?? "" });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated.");
    await routeByRole();
  };

  const onResend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setResending(true);
    await supabase.auth
      .resetPasswordForEmail(d["email"] ?? "", {
        redirectTo: "https://www.brewmodels.com/reset-password",
      })
      .catch(() => undefined);
    setResending(false);
    toast.success("If that email is registered, a reset link is on its way.");
  };

  const field =
    "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="w-full max-w-sm">
        <h1 className="brew-display text-3xl">Reset Password</h1>

        {status === "checking" && (
          <p className="mt-4 text-sm text-muted-foreground">Verifying your reset link…</p>
        )}

        {status === "invalid" && (
          <form onSubmit={onResend}>
            <p className="mt-4 border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              This reset link is invalid or has expired. Enter your email below and we will send a
              new one.
            </p>
            <input
              name="email"
              type="email"
              required
              placeholder="Email"
              aria-label="Email"
              className={`mt-6 ${field}`}
            />
            <button
              type="submit"
              disabled={resending}
              className="mt-4 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
            >
              {resending ? "Please wait…" : "Send new link"}
            </button>
          </form>
        )}

        {status === "ready" && (
          <form onSubmit={onSubmit}>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose a new password for your account. Minimum 8 characters.
            </p>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="New password"
              aria-label="New password"
              className={`mt-8 ${field}`}
            />
            <input
              name="confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Confirm new password"
              aria-label="Confirm new password"
              className={`mt-3 ${field}`}
            />
            <button
              type="submit"
              disabled={busy}
              className="mt-6 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
            >
              {busy ? "Please wait…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
