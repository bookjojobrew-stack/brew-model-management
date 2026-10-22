import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { applicationFormSchema } from "@/lib/submission-schemas";
import { isMinor } from "@/lib/security-utils";
import { LOCATIONS } from "@/lib/brew";
import {
  ACCEPTED_IMAGE_TYPES,
  uploadApplicationImages,
  validateFile,
} from "@/lib/image-upload";
import applyHero from "@/assets/become-a-model-hero.jpg.asset.json";

import { submitModelApplication } from "@/lib/submissions.functions";

export const Route = createFileRoute("/become-a-model")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.application),
      { property: "og:url", content: "https://www.brewmodels.com/become-a-model" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
    links: [{ rel: "canonical", href: "https://www.brewmodels.com/become-a-model" }],
  }),
  component: ApplyPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function ApplyPage() {
  const submitApplication = useServerFn(submitModelApplication);
  const [age, setAge] = useState("");
  const [birth, setBirth] = useState("");
  const minor = isMinor(age || undefined, birth || undefined);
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

    const parsed = applicationFormSchema.safeParse({ ...d, city, guardian_consent: d["guardian_consent"] === "on" });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Please check your application."); return; }
    setBusy(true);
    try {
      const uploads = await uploadApplicationImages({ headshot, fullbody });
      if (uploads.headshot.lowResolution || uploads.fullbody.lowResolution) toast.warning("Photos below 1200 × 1800px were accepted, but higher resolution is preferred.");
      const result = await submitApplication({ data: { ...parsed.data, upload_batch_id: uploads.upload_batch_id, upload_token: uploads.upload_token, headshot_url: uploads.headshot.webPath, fullbody_url: uploads.fullbody.webPath, headshot_original_url: uploads.headshot.originalPath, fullbody_original_url: uploads.fullbody.originalPath } });
      if (!result.ok) { setBusy(false); toast.error(result.message); return; }
      toast.success(result.message);
    } catch (error) { setBusy(false); toast.error(error instanceof Error ? error.message : "Application could not be sent. Please try again."); return; }
    setBusy(false);
    form.reset();
    setHeadshot(null);
    setFullbody(null);
    setAge("");
    setBirth("");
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
          value={age}
          onChange={(e) => setAge(e.target.value)}
          min={14}
          max={80}
          required
          placeholder="Age"
          aria-label="Age"
          className={field}
        />
        <input
          name="date_of_birth"
          value={birth}
          onChange={(e) => setBirth(e.target.value)}
          type="date"
          aria-label="Date of birth"
          className={field}
        />
        {minor && <fieldset className="grid gap-4 border border-border p-5 md:col-span-2">
          <legend className="brew-eyebrow">Parent or legal guardian</legend>
          <input name="guardian_full_name" required minLength={2} maxLength={200} placeholder="Guardian full name" aria-label="Guardian full name" className={field} />
          <input name="guardian_email" type="email" required maxLength={200} placeholder="Guardian email" aria-label="Guardian email" className={field} />
          <input name="guardian_phone" type="tel" required minLength={5} maxLength={60} placeholder="Guardian phone" aria-label="Guardian phone" className={field} />
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="guardian_consent" required className="mt-1" />I am the parent or legal guardian and consent to Brew Model Management processing this application and photos</label>
        </fieldset>}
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
          type="text"
          maxLength={300}
          placeholder="Instagram handle or link"
          aria-label="Instagram link"
          className={field}
        />
        <input
          name="tiktok"
          type="text"
          maxLength={300}
          placeholder="TikTok handle or link"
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
          JPG, JPEG, PNG, WebP, HEIC or HEIF · max 50MB per image · minimum 1200 × 1800px, higher preferred. Uploads are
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

        <Button variant="editorialSolid"
          type="submit"
          disabled={busy}
          className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50 md:col-span-2"
        >
          {busy ? "Sending…" : "Submit application"}
        </Button>
      </form>
    </main>
    </div>
  );
}

