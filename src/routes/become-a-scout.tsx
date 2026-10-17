import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/become-a-scout")({
  head: () => ({
    meta: [
      { title: "Become a Model Scout | Brew Model Management" },
      {
        name: "description",
        content:
          "Apply to scout new faces for Brew Model Management in Accra, Cape Town and Johannesburg.",
      },
      { property: "og:title", content: "Become a Model Scout | Brew Model Management" },
      {
        property: "og:description",
        content: "Join our scouting network and help discover the next faces in Ghana and South Africa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ScoutPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function ScoutPage() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("scout_applications").insert({
      full_name: d["full_name"] ?? "",
      email: d["email"] ?? "",
      phone: d["phone"] || null,
      city: d["city"] || null,
      country: d["country"] || null,
      instagram: d["instagram"] || null,
      experience: d["experience"] || null,
      about: d["about"] || null,
    });
    setBusy(false);
    if (error) {
      toast.error("Application could not be sent. Please try again.");
      return;
    }
    setDone(true);
  };

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <p className="brew-eyebrow text-muted-foreground">Scouting network</p>
      <h1 className="brew-display mt-3 text-4xl md:text-7xl">Become a Scout</h1>
      <p className="mt-6 max-w-2xl text-sm text-muted-foreground">
        Have an eye for new faces? Scout for Brew Model Management in Accra, Cape Town,
        Johannesburg and beyond. Tell us about yourself and our team will be in touch.
      </p>

      {done ? (
        <p className="mt-12 max-w-xl border border-border p-6 text-sm">
          Thank you. Your scout application has been received and our team will review it shortly.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-12 flex max-w-xl flex-col gap-4">
          <input name="full_name" required placeholder="Full name" aria-label="Full name" className={field} />
          <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
          <input name="phone" type="tel" placeholder="Phone / WhatsApp" aria-label="Phone" className={field} />
          <div className="grid gap-4 sm:grid-cols-2">
            <input name="city" placeholder="City" aria-label="City" className={field} />
            <select name="country" aria-label="Country" className={field} defaultValue="">
              <option value="" disabled>Country</option>
              <option>Ghana</option>
              <option>South Africa</option>
              <option>Other</option>
            </select>
          </div>
          <input name="instagram" type="url" placeholder="https://instagram.com/yourname" aria-label="Instagram link" className={field} />
          <textarea
            name="experience"
            rows={3}
            placeholder="Any scouting, fashion or talent experience?"
            aria-label="Experience"
            className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
          <textarea
            name="about"
            required
            rows={5}
            placeholder="Tell us briefly about yourself and where you would scout"
            aria-label="About you"
            className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50"
          >
            {busy ? "Sending…" : "Apply as a scout"}
          </button>
        </form>
      )}
    </main>
  );
}
