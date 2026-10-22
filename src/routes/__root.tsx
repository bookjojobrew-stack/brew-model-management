import { AGENCY_LOGO, AGENCY_SOCIALS } from "@/lib/seo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="brew-display text-7xl">404</h1>
        <h2 className="mt-4 brew-eyebrow">Page not found</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow transition-colors hover:bg-foreground hover:text-background"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: import("@tanstack/react-router").ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="brew-display text-2xl">This page didn't load</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex h-12 items-center justify-center border border-foreground px-8 brew-eyebrow"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Brew Model Management | Ghana & South Africa" },
      {
        name: "description",
        content:
          "Brew Model Management is a contemporary model agency representing distinctive talent across Ghana, South Africa and international markets.",
      },
      { property: "og:title", content: "Brew Model Management | Ghana & South Africa" },
      { property: "og:description", content: "Brew Model Management is a contemporary model agency representing distinctive talent across Ghana, South Africa and international markets." },
      { name: "author", content: "Brew Model Management" },
      { property: "og:site_name", content: "Brew Model Management" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#000000" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Manrope:wght@300;400;500;600&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
    scripts: [
      {
        children: `(() => {
          const key = "brew-module-recovery";
          const recover = (event) => {
            const reason = event && (event.reason || event.error);
            const message = reason && reason.message ? reason.message : String(reason || "");
            const isModuleFailure =
              event?.type === "vite:preloadError" ||
              /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|ChunkLoadError/i.test(message);
            if (!isModuleFailure) return;
            event.preventDefault?.();
            const previous = Number(sessionStorage.getItem(key) || 0);
            if (Date.now() - previous < 30000) return;
            sessionStorage.setItem(key, String(Date.now()));
            window.location.reload();
          };
          window.addEventListener("vite:preloadError", recover);
          window.addEventListener("unhandledrejection", recover);
        })();`,
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Brew Model Management",
          alternateName: "Prime Model Management",
          url: "https://www.brewmodels.com",
          logo: AGENCY_LOGO,
          email: "info@brewmodels.com",
          telephone: "+233 53 557 7736",
          sameAs: AGENCY_SOCIALS,
          description:
            "Model management agency representing distinctive talent across Ghana, South Africa and international markets.",
          address: [
            { "@type": "PostalAddress", streetAddress: "Untamed Empire, Spintex Road", addressLocality: "Accra", addressCountry: "GH" },
            { "@type": "PostalAddress", addressLocality: "Cape Town", addressCountry: "ZA" },
            { "@type": "PostalAddress", addressLocality: "Johannesburg", addressCountry: "ZA" },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const chrome =
    !pathname.startsWith("/admin") &&
    !pathname.startsWith("/dashboard") &&
    !pathname.startsWith("/auth") &&
    !pathname.startsWith("/reset-password") &&
    !pathname.endsWith("/card");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {chrome && <SiteHeader />}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      {chrome && <SiteFooter />}
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  );
}
