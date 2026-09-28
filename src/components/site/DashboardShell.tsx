import { Link, useNavigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import brewLogo from "@/assets/brew-logo.png.asset.json";


export function DashboardShell({
  title,
  subtitle,
  nav,
  children,
}: {
  title: string;
  subtitle?: string;
  nav?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:px-10">
          <Link to="/" className="flex items-center">
            <img src={brewLogo.url} alt="Brew Model Management" className="h-8 w-auto invert" />
          </Link>
          <div className="flex items-center gap-3 md:gap-6">
            <div className="hidden md:flex md:items-center md:gap-6">{nav}</div>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-2 border border-foreground bg-foreground px-3 text-[11px] uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-85 md:px-5"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>

        </div>
      </header>

      {nav ? (
        <div className="flex items-center gap-4 border-b border-border px-5 py-3 md:hidden">{nav}</div>
      ) : null}



      <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-10 md:py-14">
        <h1 className="brew-display text-3xl md:text-5xl">{title}</h1>
        {subtitle ? <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p> : null}
        <div className="mt-10">{children}</div>
      </main>
    </div>
  );
}

export function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-border p-6">
      <p className="brew-eyebrow opacity-60">{label}</p>
      <p className="brew-display mt-3 text-3xl md:text-4xl">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export const fieldClass =
  "h-11 w-full border border-border bg-background px-3 text-sm outline-none focus:border-foreground";

export const btnClass =
  "h-11 border border-foreground bg-foreground px-6 text-xs uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-80 disabled:opacity-50";

export function Section({
  title,
  show = true,
  children,
}: {
  title: string;
  show?: boolean;
  children: React.ReactNode;
}) {
  if (!show) return null;
  return (
    <section className="mt-14 first:mt-0">
      <h2 className="brew-eyebrow opacity-60">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}


export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-border p-6 text-sm text-muted-foreground">{children}</p>;
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-border">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 text-[10px] uppercase tracking-[0.2em] opacity-60">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-top ${className ?? ""}`}>{children}</td>;
}
