import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output } from "ai";
import { z } from "zod";

const input = z.object({
  data: z.string().min(20).max(40000),
  focus: z.string().max(500).optional().nullable(),
});

const opportunity = z.object({
  title: z.string(),
  type: z.enum(["quick_win", "content_gap", "ctr_fix", "ranking_push", "technical", "local_seo"]),
  priority: z.enum(["high", "medium", "low"]),
  queries: z.array(z.string()),
  page: z.string().nullable(),
  evidence: z.string(),
  action: z.string(),
});

const outputSchema = z.object({
  summary: z.string(),
  opportunities: z.array(opportunity),
});

export type SeoOpportunity = z.infer<typeof opportunity>;

/** Admin only: analyse pasted Search Console performance data for SEO opportunities. */
export const analyzeSeoOpportunities = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data, context }) => {
    const { data: roles } = await context.supabase.from("user_roles").select("role");
    const isStaff = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    if (!isStaff) return { ok: false as const, message: "Forbidden." };

    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { ok: false as const, message: "AI is not configured yet." };

    const { createLovableAiGatewayRunIdFetch } = await import("@/lib/ai-gateway.server");
    const runIdFetch = createLovableAiGatewayRunIdFetch();
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });

    try {
      const result = streamText({
        model: lovable.responses("openai/gpt-6-astra"),
        system:
          "You are an SEO strategist for Brew Model Management (brewmodels.com), a premium fashion modelling agency in Accra, Cape Town and Johannesburg. Analyse Google Search Console performance data (queries, pages, clicks, impressions, CTR, position). Identify concrete opportunities: quick wins (position 4 to 20 with high impressions), low CTR titles and meta descriptions, content gaps, local SEO for Ghana and South Africa, technical issues. Base every point on the data given and cite the numbers in evidence. Give 5 to 10 opportunities, ordered by priority, each action specific and practical. British English, no em dashes or en dashes. Use empty queries and null page when not applicable.",
        prompt: `${data.focus ? `Focus: ${data.focus}\n\n` : ""}Search Console data:\n${data.data}`,
        output: Output.object({ schema: outputSchema }),
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "medium",
            reasoningSummary: "auto",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });
      const out = await result.output;
      if (!out || !out.opportunities?.length) {
        return { ok: false as const, message: "No opportunities were found. Try adding more data." };
      }
      const clean = (s: string) => s.replace(/[\u2013\u2014]/g, ", ");
      return {
        ok: true as const,
        summary: clean(out.summary),
        opportunities: out.opportunities.slice(0, 12).map((o) => ({
          ...o,
          title: clean(o.title),
          evidence: clean(o.evidence),
          action: clean(o.action),
        })),
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "The analysis failed.";
      if (/402|credit/i.test(message)) return { ok: false as const, message: "AI credits are exhausted. Top up to keep using this." };
      if (/429/.test(message)) return { ok: false as const, message: "Too many requests right now. Try again shortly." };
      return { ok: false as const, message };
    }
  });
