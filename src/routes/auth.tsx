import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sendWelcomeEmail } from "@/lib/notifications.functions";
import { markAccountVerified, submitAccountRequest } from "@/lib/accounts.functions";


export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Agency Login — Brew Model Management" },
      {
        name: "description",
        content: "Secure sign-in for Brew Model Management models, staff and administrators.",
      },
      { property: "og:title", content: "Agency Login — Brew Model Management" },
      { property: "og:description", content: "Access the Brew management dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const register = useServerFn(submitAccountRequest);
  const markVerified = useServerFn(markAccountVerified);

  const routeByRole = async () => {
    const { data: auth } = await supabase.auth.getUser();
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user?.id ?? "");
    const isAdmin = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    navigate({ to: isAdmin ? "/admin" : "/dashboard" });
  };

  // Arriving from a verification link: the session is set from the URL.
  useEffect(() => {
    let cancelled = false;
    const url = `${window.location.hash}${window.location.search}`;
    if (/type=recovery/.test(url)) {
      navigate({ to: "/reset-password" });
      return;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled || !data.session) return;
      await markVerified({}).catch(() => undefined);
      await sendWelcomeEmail().catch(() => undefined);
      toast.success("Email verified — your account is active.");
      await routeByRole();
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
        .resetPasswordForEmail(d["email"]!, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        .catch(() => undefined);
      setBusy(false);
      toast.success("If that email is registered, a reset link is on its way.");
      setMode("signin");
      return;
    }

    if (mode === "signup") {
      try {
        const result = await register({
          data: {
            full_name: d["full_name"] ?? "",
            email: d["email"]!,
            password: d["password"]!,
          },
        });
        setBusy(false);
        if (!result.ok) {
          toast.error(result.message);
          return;
        }
        toast.success(result.message);
        setMode("signin");
      } catch {
        setBusy(false);
        toast.error("Registration failed. Please try again.");
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: d["email"]!,
      password: d["password"]!,
    });
    setBusy(false);
    if (error) {
      toast.error(
        /confirm/i.test(error.message)
          ? "Your account is not active yet. We email a verification link once the agency approves your registration."
          : error.message,
      );
      return;
    }
    toast.success("Signed in.");
    void markVerified({}).catch(() => undefined);
    void sendWelcomeEmail().catch(() => undefined);
    await routeByRole();
  };

  const field =
    "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <h1 className="brew-display text-3xl">
          {mode === "signin"
            ? "Agency Login"
            : mode === "signup"
              ? "Create Account"
              : "Forgot Password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signin"
            ? "Models, staff and administrators."
            : mode === "signup"
              ? "For models joining the Brew roster. Registrations are reviewed by the agency — once approved, we email you a verification link to activate your account."
              : "Enter the email on your account and we will send you a link to set a new password."}
        </p>
        <p className="mt-4 border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          This portal is reserved exclusively for signed models, staff and
          administrators of Brew Model Management. It is not open to the public.
          Authorised access only — unauthorised attempts to sign in are logged.
        </p>


        {mode === "signup" && (
          <input
            name="full_name"
            required
            placeholder="Full name"
            aria-label="Full name"
            className={`mt-8 ${field}`}
          />
        )}
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          aria-label="Email"
          className={mode === "signup" ? `mt-3 ${field}` : `mt-8 ${field}`}
        />
        {mode !== "forgot" && (
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Password"
            aria-label="Password"
            className={`mt-3 ${field}`}
          />
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
        >
          {busy
            ? "Please wait…"
            : mode === "signin"
              ? "Sign in"
              : mode === "signup"
                ? "Create account"
                : "Send reset link"}
        </button>

        {mode === "signin" && (
          <button
            type="button"
            onClick={() => setMode("forgot")}
            className="mt-6 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            Forgot password?
          </button>
        )}

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-4 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
        >
          {mode === "signin" ? "New model? Create an account" : "Back to sign in"}
        </button>
      </form>
    </main>
  );
}
