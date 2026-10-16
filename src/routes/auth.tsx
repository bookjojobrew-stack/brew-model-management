import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sendWelcomeEmail } from "@/lib/notifications.functions";
import { markAccountVerified } from "@/lib/accounts.functions";


export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Model Login | Brew Model Management" },
      {
        name: "description",
        content: "Secure sign-in for signed models of Brew Model Management.",
      },
      { property: "og:title", content: "Model Login | Brew Model Management" },
      { property: "og:description", content: "Access the Brew model dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "forgot" | "signup">("signin");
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
      toast.success("Email verified, your account is active.");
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
      const { error: signUpError } = await supabase.auth.signUp({
        email: d["email"]!,
        password: d["password"]!,
        options: { emailRedirectTo: `${window.location.origin}/auth` },
      });
      setBusy(false);
      if (signUpError) {
        toast.error(signUpError.message);
        return;
      }
      toast.success("Check your email and click the link to confirm your account.");
      setMode("signin");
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
          {mode === "signin" ? "Model Login" : mode === "signup" ? "Create your login" : "Forgot Password"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signin"
            ? "For signed models on the Brew roster."
            : mode === "signup"
            ? "Use the email the agency has on file for you. Your portal opens once you confirm your email."
            : "Enter the email on your account and we will send you a link to set a new password."}
        </p>
        <p className="mt-4 text-center text-xs uppercase tracking-[0.2em]">
          <Link to="/dashboard" className="underline underline-offset-4">Go to your model portal</Link>
        </p>
        <p className="mt-4 border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          This portal is reserved exclusively for signed models of Brew Model
          Management. Your login only opens a portal if your email matches a
          model profile on the Brew roster.
        </p>

        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          aria-label="Email"
          className={`mt-8 ${field}`}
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
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create login" : "Send reset link"}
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

        {mode === "signin" && (
          <button
            type="button"
            onClick={() => setMode("signup")}
            className="mt-4 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            First time? Create your login
          </button>
        )}

        {mode !== "signin" && (
          <button
            type="button"
            onClick={() => setMode("signin")}
            className="mt-4 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            Back to sign in
          </button>
        )}
      </form>
    </main>
  );
}
