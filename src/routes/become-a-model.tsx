import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { LOCATIONS } from "@/lib/brew";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadApplicationImage,
  validateFile,
} from "@/lib/image-upload";
import { notifyModelApplication } from "@/lib/notifications.functions";

export const Route = createFileRoute("/become-a-model")({
  head: () => ({
    meta: [
      { title: "Become a Model — Apply to Brew Model Management" },
      {
        name: "description",
        content:
          "Apply to be scouted by Brew Model Management. Submit your details and digitals for consideration in Accra, Cape Town and internationally.",
      },
      { property: "og:title", content: "Become a Model — Apply to Brew" },
      {
        property: "og:description",
        content: "Submit your application and digitals to Brew Model Management.",
      },
    ],
  }),
  component: ApplyPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function ApplyPage() {
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("applications").insert({
      full_name: d["full_name"] ?? "",
      email: d["email"] ?? "",
      phone: d["phone"] || null,
      city: d["location"] ?? "",
      height: d["height"] || null,
      bust: d["bust"] || null,
      waist: d["waist"] || null,
      hips: d["hips"] || null,
      shoe: d["shoe"] || null,
      instagram: d["instagram"] || null,
      experience: d["experience"] || null,
    });
    if (error) {
      setBusy(false);
      toast.error("Application could not be sent. Please try again.");
      return;
    }
    try {
      await notifyModelApplication({
        data: {
          full_name: d["full_name"] ?? "",
          email: d["email"] ?? "",
          phone: d["phone"] || undefined,
          city: d["location"] || undefined,
          height: d["height"] || undefined,
          bust: d["bust"] || undefined,
          waist: d["waist"] || undefined,
          hips: d["hips"] || undefined,
          shoe: d["shoe"] || undefined,
          instagram: d["instagram"] || undefined,
          experience: d["experience"] || undefined,
        },
      });
    } catch {
      // stored in the database even if the notification email fails
    }
    setBusy(false);
    form.reset();
    toast.success("Application received — our scouting team reviews every submission.");
  };

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">Become a Model</h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        No experience necessary. Send clear, natural photos — no makeup, no filters.
      </p>

      <form onSubmit={onSubmit} className="mt-12 grid max-w-3xl gap-4 md:grid-cols-2">
        <input name="full_name" required placeholder="Full name" aria-label="Full name" className={field} />
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
        <input name="phone" placeholder="Phone" aria-label="Phone" className={field} />
        <select name="location" required aria-label="Location" className={field}>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <input name="height" placeholder="Height" aria-label="Height" className={field} />
        <input name="bust" placeholder="Bust / chest" aria-label="Bust or chest" className={field} />
        <input name="waist" placeholder="Waist" aria-label="Waist" className={field} />
        <input name="hips" placeholder="Hips" aria-label="Hips" className={field} />
        <input name="shoe" placeholder="Shoe size" aria-label="Shoe size" className={field} />
        <input
          name="instagram"
          placeholder="Instagram handle"
          aria-label="Instagram handle"
          className={`${field} md:col-span-2`}
        />
        <textarea
          name="experience"
          rows={5}
          placeholder="Any previous experience (optional)"
          aria-label="Previous experience"
          className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground md:col-span-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50 md:col-span-2"
        >
          {busy ? "Sending…" : "Submit application"}
        </button>
      </form>
    </main>
  );
}
