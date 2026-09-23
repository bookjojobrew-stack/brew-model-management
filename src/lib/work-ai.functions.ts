import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { z } from "zod";

const schema = z.object({
  title: z.string().max(200),
  client: z.string().max(200).optional().nullable(),
  category: z.string().max(80).optional().nullable(),
  location: z.string().max(120).optional().nullable(),
  notes: z.string().max(2000).optional().nullable(),
  models: z.string().max(400).optional().nullable(),
});

/** Admin only: turn rough project notes into a polished editorial description. */
export const generateWorkDescription = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => schema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: roles } = await supabase.from("user_roles").select("role");
    const isStaff = (roles ?? []).some((r) => r.role === "admin" || r.role === "staff");
    if (!isStaff) return { ok: false as const, message: "Forbidden." };

    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { ok: false as const, message: "AI is not configured yet." };

    const runIdFetch = createRunIdFetch();
    const lovable = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: runIdFetch.fetch,
    });

    const details = [
      `Project title: ${data.title}`,
      data.client ? `Client: ${data.client}` : null,
      data.category ? `Category: ${data.category}` : null,
      data.location ? `Location: ${data.location}` : null,
      data.models ? `Models featured: ${data.models}` : null,
      data.notes ? `Notes from the agency: ${data.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = streamText({
        model: lovable.responses("openai/gpt-6-astra"),
        system:
          "You write for Brew Model Management, a premium fashion modelling agency in Accra, Cape Town and Johannesburg. Write one polished editorial project description in British English: 2 to 3 sentences, maximum 60 words, confident and understated, no hype, no emojis, no hashtags, no em dashes or en dashes. Return the description text only.",
        prompt: details,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            reasoningSummary: "auto",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });
      const text = (await result.text).trim().replace(/[\u2013\u2014]/g, ", ");
      if (!text) return { ok: false as const, message: "No description was generated. Try again." };
      return { ok: true as const, description: text };
    } catch (error) {
      const message = error instanceof Error ? error.message : "The description could not be generated.";
      if (/402|credit/i.test(message)) {
        return { ok: false as const, message: "AI credits are exhausted. Top up to keep using this." };
      }
      if (/429/.test(message)) {
        return { ok: false as const, message: "Too many requests right now. Try again shortly." };
      }
      return { ok: false as const, message };
    }
  });

function createRunIdFetch() {
  // Imported lazily so the server-only helper never reaches the client bundle.
  const { createLovableAiGatewayRunIdFetch } = require("@/lib/ai-gateway.server") as typeof import("@/lib/ai-gateway.server");
  return createLovableAiGatewayRunIdFetch();
}
