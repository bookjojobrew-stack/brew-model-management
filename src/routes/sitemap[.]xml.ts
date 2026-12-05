import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { BLOG_POSTS } from "@/lib/blog";

const BASE_URL = "https://www.brewmodels.com";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/models", changefreq: "weekly", priority: "0.9" },
          { path: "/work", changefreq: "weekly", priority: "0.8" },
          { path: "/about", changefreq: "monthly", priority: "0.6" },
          { path: "/book", changefreq: "monthly", priority: "0.8" },
          { path: "/become-a-model", changefreq: "monthly", priority: "0.8" },
          { path: "/become-a-scout", changefreq: "monthly", priority: "0.7" },
          { path: "/submit", changefreq: "monthly", priority: "0.8" },
          { path: "/contact", changefreq: "monthly", priority: "0.6" },
          { path: "/modeling-agency-ghana", changefreq: "monthly", priority: "0.8" },
          { path: "/modeling-agency-south-africa", changefreq: "monthly", priority: "0.8" },
          { path: "/modelling-agency-cape-town", changefreq: "monthly", priority: "0.8" },
          { path: "/modelling-agency-johannesburg", changefreq: "monthly", priority: "0.8" },
          { path: "/how-to-become-a-model", changefreq: "monthly", priority: "0.7" },
                    { path: "/become-a-model-uk", changefreq: "monthly", priority: "0.8" },
          { path: "/become-a-model-usa", changefreq: "monthly", priority: "0.8" },
          { path: "/devenir-mannequin", changefreq: "monthly", priority: "0.8" },
          { path: "/como-ser-modelo", changefreq: "monthly", priority: "0.8" },
          { path: "/diventare-modello", changefreq: "monthly", priority: "0.8" },
          { path: "/blog", changefreq: "weekly", priority: "0.7" },
          { path: "/casting-calendar", changefreq: "weekly", priority: "0.7" },
          ...BLOG_POSTS.map((p) => ({
            path: `/blog/${p.slug}`,
            lastmod: p.date,
            changefreq: "monthly" as const,
            priority: "0.6",
          })),
        ];

        const { createClient } = await import("@supabase/supabase-js");
        const key = process.env["SUPABASE_ANON_KEY"] ?? process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const supabase = createClient(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (key.startsWith("sb_") && headers.get("Authorization") === "Bearer " + key)
                headers.delete("Authorization");
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });

        const pageSize = 1000;
        for (let offset = 0; ; offset += pageSize) {
          const { data, error } = await supabase
            .from("models")
            .select("slug, updated_at")
            .eq("published", true)
            .eq("archived", false)
            .order("id")
            .range(offset, offset + pageSize - 1);
          if (error) break;
          entries.push(
            ...(data ?? []).map((model) => ({
              path: `/models/${encodeURIComponent(model.slug)}`,
              lastmod: model.updated_at as string,
              changefreq: "monthly" as const,
              priority: "0.7",
            })),
          );
          if (!data || data.length < pageSize) break;
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
