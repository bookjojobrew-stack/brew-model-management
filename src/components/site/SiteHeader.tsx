import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSessionRole } from "@/hooks/useSessionRole";
import brewLogo from "@/assets/brew-logo.png.asset.json";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/models", label: "Models" },
  { to: "/work", label: "Our Work" },
  { to: "/become-a-model", label: "Become a Model" },
  { to: "/book", label: "Book a Model" },
  { to: "/blog", label: "Journal" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const overlay = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { loading: authLoading, signedIn, isStaff } = useSessionRole();
  const dashboardTo = isStaff ? "/admin" : "/dashboard";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const light = overlay && !scrolled;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-500",
          light ? "text-paper" : "border-b border-border bg-background text-foreground",
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 md:h-20 md:px-10">
          <Link to="/" aria-label="Brew Model Management home" className="flex items-center">
            <img
              src={brewLogo.url}
              alt="Brew Model Management"
              className={cn("h-8 w-auto md:h-10", light ? "" : "invert")}
            />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {NAV.slice(1).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="brew-eyebrow opacity-70 transition-opacity hover:opacity-100"
                activeProps={{ className: "brew-eyebrow opacity-100 underline underline-offset-8" }}
              >
                {item.label}
              </Link>
            ))}
            {!authLoading && (
              signedIn ? (
                <Link
                  to={dashboardTo}
                  className="brew-eyebrow opacity-70 transition-opacity hover:opacity-100"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/auth"
                  className="brew-eyebrow opacity-70 transition-opacity hover:opacity-100"
                >
                  Login
                </Link>
              )
            )}
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            className="-mr-2 flex h-11 w-11 items-center justify-center lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] bg-ink text-paper brew-fade lg:hidden">
          <div className="flex h-16 items-center justify-between px-5">
            <img src={brewLogo.url} alt="Brew Model Management" className="h-8 w-auto" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="-mr-2 flex h-11 w-11 items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-6 px-5 pt-10">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="brew-display text-4xl"
              >
                {item.label}
              </Link>
            ))}
            {!authLoading && (
              <Link
                to={signedIn ? dashboardTo : "/auth"}
                onClick={() => setOpen(false)}
                className="brew-display text-4xl"
              >
                {signedIn ? "Dashboard" : "Login"}
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
