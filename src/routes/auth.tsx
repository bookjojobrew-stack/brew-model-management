import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sendWelcomeEmail } from "@/lib/notifications.functions";
import { markAccountVerified, submitAccountRequest } from "@/lib/accounts.functions";

import { isVerificationArrival } from "@/lib/security-utils";
import { z } from "zod";
import { Button } from "@/components/ui/button";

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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "forgot" | "signup">("signin");
  const requestAccount = useServerFn(submitAccountRequest);
  const [signedIn, setSignedIn] = useState(false);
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
    const verificationArrival = isVerificationArrival(window.location.hash, window.location.search);
    const url = `${window.location.hash}${window.location.search}`;
    if (/type=recovery/.test(url)) {
      navigate({ to: "/reset-password" });
      return;
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (cancelled || !data.session) return;
      setSignedIn(true);
      if (verificationArrival) {
        try {
          const verified = await markVerified({});
          await sendWelcomeEmail();
          if (verified.verified) toast.success("Email verified, your account is active.");
        } catch { toast.error("Signed in, but your welcome status could not be updated."); }
      }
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
    const parsed = z.object({ email: z.string().trim().email().max(200), password: mode === "forgot" ? z.string().optional() : z.string().min(8).max(200), full_name: mode === "signup" ? z.string().trim().min(2).max(200) : z.string().optional() }).safeParse(d);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    const email = parsed.data.email;
    const password = parsed.data.password ?? "";
    setBusy(true);

    if (mode === "forgot") {
      await supabase.auth
        .resetPasswordForEmail(email, {
          redirectTo: "https://www.brewmodels.com/reset-password",
        })
        .catch(() => undefined);
      setBusy(false);
      toast.success("If that email is registered, a reset link is on its way.");
      setMode("signin");
      return;
    }

    if (mode === "signup") {
      try {
        const result = await requestAccount({ data: { email, password, full_name: parsed.data.full_name ?? "" } });
        setBusy(false);
        if (!result.ok) { toast.error(result.message); return; }
        toast.success(result.message);
      } catch { setBusy(false); toast.error("Registration could not be saved. Please try again."); return; }
      setMode("signin");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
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
            ? "Use the email the agency has on file for you. The agency must approve your registration before we send a verification link."
            : "Enter the email on your account and we will send you a link to set a new password."}
        </p>
        {signedIn && <p className="mt-4 text-center text-xs uppercase tracking-[0.2em]">
          <Link to="/dashboard" className="underline underline-offset-4">Go to your model portal</Link>
        </p>}
        <p className="mt-4 border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
          This portal is reserved exclusively for signed models of Brew Model
          Management. Your login only opens a portal if your email matches a
          model profile on the Brew roster.
        </p>

        {mode === "signup" && <input name="full_name" required minLength={2} maxLength={200} placeholder="Full name" aria-label="Full name" className={`mt-8 ${field}`} />}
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
        <Button variant="editorialSolid" size="editorial"
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create login" : "Send reset link"}
        </Button>

        {mode === "signin" && (
          <Button variant="link"
            type="button"
            onClick={() => setMode("forgot")}
            className="mt-6 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            Forgot password?
          </Button>
        )}

        {mode === "signin" && (
          <Button variant="link"
            type="button"
            onClick={() => setMode("signup")}
            className="mt-4 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            First time? Create your login
          </Button>
        )}

        {mode !== "signin" && (
          <Button variant="link"
            type="button"
            onClick={() => setMode("signin")}
            className="mt-4 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
          >
            Back to sign in
          </Button>
        )}
      </form>
    </main>
  );
}
