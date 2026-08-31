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
        content: "Secure sign-in for Brew Model Management agency staff and administrators.",
      },
      { property: "og:title", content: "Agency Login — Brew Model Management" },
      { property: "og:description", content: "Staff access to the Brew management dashboard." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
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
    const { data: auth } = await supabase.auth.getUser();
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user?.id ?? "");
    const isAdmin = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    navigate({ to: isAdmin ? "/admin" : "/dashboard" });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5">
      <form onSubmit={onSubmit} className="w-full max-w-sm">
        <h1 className="brew-display text-3xl">Agency Login</h1>
        <p className="mt-2 text-sm text-muted-foreground">Staff access only.</p>
        <input
          name="email"
          type="email"
          required
          placeholder="Email"
          aria-label="Email"
          className="mt-8 h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
        />
        <input
          name="password"
          type="password"
          required
          placeholder="Password"
          aria-label="Password"
          className="mt-3 h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
        />
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center bg-foreground brew-eyebrow text-background disabled:opacity-50"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
