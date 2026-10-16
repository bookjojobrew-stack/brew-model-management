import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { LOCATIONS } from "@/lib/brew";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadApplicationImages,
  validateFile,
} from "@/lib/image-upload";
import applyHero from "@/assets/become-a-model-hero.jpg.asset.json";

import { notifyModelApplication } from "@/lib/notifications.functions";

export const Route = createFileRoute("/become-a-model")({
  head: () => ({
    meta: [
      { title: "Become a Model, Apply to Brew Model Management" },
      {
        name: "description",
        content:
          "Apply to be scouted by Brew Model Management. Submit your details and digitals for consideration in Accra, Cape Town, Johannesburg and internationally.",
      },
      { property: "og:title", content: "Become a Model, Apply to Brew" },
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
  const [headshot, setHeadshot] = useState<File | null>(null);
  const [fullbody, setFullbody] = useState<File | null>(null);
  const [location, setLocation] = useState<string>(LOCATIONS[0]);

  const pick = (setter: (f: File | null) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return setter(null);
    const problem = validateFile(file);
    if (problem) {
      e.target.value = "";
      setter(null);
      toast.error(problem);
      return;
    }
    setter(file);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as unknown as Record<string, string>;
    const city =
      d["location"] === "Other" ? (d["other_city"] ?? "").trim() : (d["location"] ?? "");
    if (!city) {
      toast.error("Please enter your city.");
      return;
    }

    if (!headshot || !fullbody) {
      toast.error("Both a headshot and a full-length photo are required.");
      return;
    }

    setBusy(true);

    let uploads;
    try {
      const { headshot: head, fullbody: full } = await uploadApplicationImages({
        headshot,
        fullbody,
      });
      uploads = { head, full };
      if (head.lowResolution || full.lowResolution) {
        toast.warning("Photos below 1200 × 1800px were accepted, but higher resolution is preferred.");
      }
    } catch {
      setBusy(false);
      toast.error("Photo upload failed. Please try again.");
      return;
    }


    const { data: authData } = await supabase.auth.getUser();
    const { error } = await supabase.from("applications").insert({
      user_id: authData.user?.id ?? null,
      full_name: d["full_name"] ?? "",
      email: d["email"] ?? "",
      phone: d["phone"] || null,
      city,
      country: d["country"] || null,
      gender: d["gender"] || null,
      date_of_birth: d["date_of_birth"] || null,
      age: d["age"] || null,
      height: d["height"] || null,
      bust: d["bust"] || null,
      waist: d["waist"] || null,
      hips: d["hips"] || null,
      shoe: d["shoe"] || null,
      hair: d["hair"] || null,
      eyes: d["eyes"] || null,
      instagram: d["instagram"] || null,
      tiktok: d["tiktok"] || null,
      profile_url: d["profile_url"] || null,
      languages: d["languages"] || null,
      prior_agency: d["prior_agency"] || null,
      availability: d["availability"] || null,
      motivation: d["motivation"] || null,
      experience: d["experience"] || null,
      headshot_url: uploads.head.webPath,
      fullbody_url: uploads.full.webPath,
      headshot_original_url: uploads.head.originalPath,
      fullbody_original_url: uploads.full.originalPath,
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
          age: d["age"] || undefined,
          city: city || undefined,
          height: d["height"] || undefined,
          bust: d["bust"] || undefined,
          waist: d["waist"] || undefined,
          hips: d["hips"] || undefined,
          shoe: d["shoe"] || undefined,
          instagram: d["instagram"] || undefined,
          tiktok: d["tiktok"] || undefined,
          about: d["motivation"] || undefined,
          experience: d["experience"] || undefined,
          headshot_path: uploads.head.webPath,
          fullbody_path: uploads.full.webPath,
          headshot_original_path: uploads.head.originalPath,
          fullbody_original_path: uploads.full.originalPath,
        },
      });
    } catch {
      // stored in the database even if the notification email fails
    }
    setBusy(false);
    form.reset();
    setHeadshot(null);
    setFullbody(null);
    toast.success("Application received, our scouting team reviews every submission.");
  };

  return (
    <div className="relative min-h-screen">
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${applyHero.url})` }}
        aria-hidden="true"
      />
      <div className="fixed inset-0 -z-10 bg-background/85" aria-hidden="true" />
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">Become a Model</h1>
      <p className="mt-4 max-w-md text-sm text-muted-foreground">
        No experience necessary. Send clear, natural photos, no makeup, no filters.
      </p>

      <form onSubmit={onSubmit} className="mt-12 grid max-w-3xl gap-4 md:grid-cols-2">
        <input name="full_name" required placeholder="Full name" aria-label="Full name" className={field} />
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={field} />
        <div>
          <input name="phone" placeholder="Phone" aria-label="Phone" className={field} />
          <p className="mt-2 text-xs text-muted-foreground">
            Brew Models does not charge any fees to models applying from outside Ghana. Fees only
            apply to models applying in Ghana or working in Ghana. We never send premium SMS or bill
            your mobile account; your number is only used to contact you about your application.
          </p>
        </div>
        <input
          name="age"
          type="number"
          min={14}
          max={80}
          required
          placeholder="Age"
          aria-label="Age"
          className={field}
        />
        <input
          name="date_of_birth"
          type="date"
          aria-label="Date of birth"
          className={field}
        />
        <select name="gender" aria-label="Gender" defaultValue="" className={field}>
          <option value="">Gender</option>
          <option>Female</option>
          <option>Male</option>
          <option>Non-binary</option>
          <option>Prefer not to say</option>
        </select>
        <select
          name="location"
          required
          aria-label="Location"
          className={field}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        {location === "Other" ? (
          <input
            name="other_city"
            required
            maxLength={120}
            placeholder="Enter your city"
            aria-label="Your city"
            className={field}
          />
        ) : null}
        <input name="country" placeholder="Country" aria-label="Country" className={field} />
        <input name="height" placeholder="Height" aria-label="Height" className={field} />
        <input name="bust" placeholder="Bust / chest" aria-label="Bust or chest" className={field} />
        <input name="waist" placeholder="Waist" aria-label="Waist" className={field} />
        <input name="hips" placeholder="Hips" aria-label="Hips" className={field} />
        <input name="shoe" placeholder="Shoe size" aria-label="Shoe size" className={field} />
        <input name="hair" placeholder="Hair colour" aria-label="Hair colour" className={field} />
        <input name="eyes" placeholder="Eye colour" aria-label="Eye colour" className={field} />
        <input name="languages" placeholder="Languages spoken" aria-label="Languages spoken" className={field} />
        <input name="prior_agency" placeholder="Current or previous agency (optional)" aria-label="Current or previous agency" className={field} />
        <input name="availability" placeholder="Availability, e.g. weekends, full-time" aria-label="Availability" className={field} />
        <input
          name="instagram"
          type="url"
          maxLength={300}
          placeholder="Instagram link, e.g. https://instagram.com/yourname"
          aria-label="Instagram link"
          className={field}
        />
        <input
          name="tiktok"
          type="url"
          maxLength={300}
          placeholder="TikTok link, e.g. https://tiktok.com/@yourname"
          aria-label="TikTok link"
          className={field}
        />
        <input
          name="profile_url"
          placeholder="Portfolio or profile link (optional)"
          aria-label="Portfolio or profile link"
          className={`${field} md:col-span-2`}
        />


        <div className="border border-border p-5 md:col-span-2">
          <p className="brew-eyebrow">Upload a headshot, required</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Recent photo, hair pulled back, no makeup or minimal natural makeup, no filters, looking
            directly at the camera, high resolution.
          </p>
          <input
            type="file"
            required
            accept={ACCEPTED_IMAGE_TYPES}
            aria-label="Upload a headshot"
            onChange={pick(setHeadshot)}
            className="mt-4 block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-widest"
          />
          {headshot ? (
            <p className="mt-2 text-xs text-muted-foreground">{headshot.name}</p>
          ) : null}
        </div>

        <div className="border border-border p-5 md:col-span-2">
          <p className="brew-eyebrow">Upload a full-length photo, required</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Full body visible, fitted clothing with no oversized layers, standing naturally facing the
            camera, plain background and good lighting.
          </p>
          <input
            type="file"
            required
            accept={ACCEPTED_IMAGE_TYPES}
            aria-label="Upload a full-length photo"
            onChange={pick(setFullbody)}
            className="mt-4 block w-full text-sm file:mr-4 file:border file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:uppercase file:tracking-widest"
          />
          {fullbody ? (
            <p className="mt-2 text-xs text-muted-foreground">{fullbody.name}</p>
          ) : null}
        </div>

        <p className="text-xs text-muted-foreground md:col-span-2">
          JPG, JPEG or HEIC · max 50MB per image · minimum 1200 × 1800px, higher preferred. Uploads are
          compressed for fast loading while your originals are kept for review.
        </p>

        <textarea
          name="experience"
          rows={5}
          placeholder="Any previous experience (optional)"
          aria-label="Previous experience"
          className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground md:col-span-2"
        />
        <textarea
          name="motivation"
          rows={5}
          maxLength={2000}
          placeholder="Tell us briefly about yourself (optional)"
          aria-label="Brief about yourself"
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
    </div>
  );
}

