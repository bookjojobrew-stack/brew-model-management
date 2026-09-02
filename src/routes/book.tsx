import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CURRENCIES, budgetRangesFor, type CurrencyCode, PROJECT_TYPES } from "@/lib/brew";
import { cn } from "@/lib/utils";
import { notifyBookingEnquiry } from "@/lib/notifications.functions";
import bookHero from "@/assets/book-hero.jpg.asset.json";


export const Route = createFileRoute("/book")({
  validateSearch: (search: Record<string, unknown>): { model?: string } =>
    typeof search["model"] === "string" ? { model: search["model"] } : {},
  head: () => ({
    meta: [
      { title: "Book a Model — Brew Model Management" },
      {
        name: "description",
        content:
          "Submit a booking enquiry to Brew Model Management for campaigns, editorial, commercial, runway and film productions in Ghana and South Africa.",
      },
      { property: "og:title", content: "Book a Model — Brew Model Management" },
      {
        property: "og:description",
        content: "Tell us about your production and we'll propose the right talent.",
      },
    ],
  }),
  component: BookPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function BookPage() {
  const { model } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>("USD");


  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("bookings").insert({
      contact_person: d["client_name"] ?? "",
      company: d["company"] ?? "",
      email: d["email"] ?? "",
      phone: d["phone"] || null,
      project_type: d["project_type"] ?? "",
      budget_range: d["budget_range"] ?? "",
      shoot_date: d["shoot_date"] || null,
      shoot_location: d["location"] || null,
      preferred_model: d["model_slug"] || null,
      description: d["details"] ?? "",
      consent: d["consent"] === "on",
    });
    if (error) {
      setBusy(false);
      toast.error("Enquiry could not be sent. Please try again.");
      return;
    }
    try {
      await notifyBookingEnquiry({
        data: {
          contact_person: d["client_name"] ?? "",
          company: d["company"] || undefined,
          email: d["email"] ?? "",
          phone: d["phone"] || undefined,
          project_type: d["project_type"] || undefined,
          budget_range: d["budget_range"] || undefined,
          shoot_date: d["shoot_date"] || undefined,
          shoot_location: d["location"] || undefined,
          preferred_model: d["model_slug"] || undefined,
          description: d["details"] || undefined,
        },
      });
    } catch {
      // enquiry is stored even if the notification email fails
    }
    setBusy(false);
    form.reset();
    toast.success("Enquiry received — our bookings team will respond shortly.");
  };

  return (
    <div className="relative min-h-screen">
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${bookHero.url})` }}
        aria-hidden="true"
      />
      <div className="fixed inset-0 -z-10 bg-background/85" aria-hidden="true" />
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">Book a Model</h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        Tell us about the production and we'll come back with availability and rates.
      </p>

      <form onSubmit={onSubmit} className="mt-12 grid max-w-3xl gap-4 md:grid-cols-2">
        <input name="client_name" required placeholder="Your name" aria-label="Your name" className={field} />
        <input name="company" placeholder="Company (optional)" aria-label="Company" className={field} />
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
        <div>
          <input name="phone" placeholder="Phone (optional)" aria-label="Phone" className={field} />
          <p className="mt-2 text-xs text-muted-foreground">
            Submitting this enquiry is free. We will never charge your phone, send premium SMS, or
            bill your mobile account — we only use your number to contact you about this enquiry.
          </p>
        </div>
        <select name="project_type" required aria-label="Project type" className={field}>
          {PROJECT_TYPES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2" role="group" aria-label="Budget currency">
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setCurrency(c.code)}
                aria-pressed={currency === c.code}
                className={cn(
                  "h-9 border px-4 brew-eyebrow transition-colors",
                  currency === c.code
                    ? "border-foreground bg-foreground text-background"
                    : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
                )}
              >
                {c.label}
              </button>
            ))}
          </div>
          <select name="budget_range" required aria-label="Budget range" className={field}>
            {budgetRangesFor(currency).map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <input name="shoot_date" type="date" aria-label="Shoot date" className={field} />
        <input name="location" placeholder="Shoot location" aria-label="Shoot location" className={field} />
        <input
          name="model_slug"
          defaultValue={model ?? ""}
          placeholder="Model of interest (optional)"
          aria-label="Model of interest"
          className={`${field} md:col-span-2`}
        />
        <textarea
          name="details"
          required
          rows={6}
          placeholder="Project details"
          aria-label="Project details"
          className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground md:col-span-2"
        />
        <label className="flex items-start gap-3 text-xs text-muted-foreground md:col-span-2">
          <input type="checkbox" name="consent" required className="mt-0.5" />
          I consent to Brew Model Management storing and processing this enquiry so the bookings team can respond.
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50 md:col-span-2"
        >
          {busy ? "Sending…" : "Submit enquiry"}
        </button>
      </form>
    </main>
    </div>
  );
}
