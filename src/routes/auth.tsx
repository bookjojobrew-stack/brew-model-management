import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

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
  const [mode, setMode] = useState<"signin" | "signup">("signin");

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
    setBusy(true);

    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({
        email: d["email"]!,
        password: d["password"]!,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: d["full_name"] ?? "" },
        },
      });
      if (error) {
        setBusy(false);
        toast.error(error.message);
        return;
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: d["email"]!,
        password: d["password"]!,
      });
      setBusy(false);
      if (signInError) {
        toast.success("Account created. Please sign in.");
        setMode("signin");
        return;
      }
      toast.success("Account created.");
      await routeByRole();
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: d["email"]!,
      password: d["password"]!,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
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
          {mode === "signin" ? "Agency Login" : "Create Account"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "signin"
            ? "Models, staff and administrators."
            : "For models joining the Brew roster. An administrator links your profile after you register."}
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
        <input
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Password"
          aria-label="Password"
          className={`mt-3 ${field}`}
        />
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
        >
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
          className="mt-6 w-full text-center text-xs uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4"
        >
          {mode === "signin" ? "New model? Create an account" : "Already registered? Sign in"}
        </button>
      </form>
    </main>
  );
}
