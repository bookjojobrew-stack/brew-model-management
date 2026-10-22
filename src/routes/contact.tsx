import { shareImageMeta, SHARE_IMAGES } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { contactSubmissionSchema } from "@/lib/submission-schemas";
import { CONTACT_CATEGORIES } from "@/lib/brew";
import { submitContactMessage } from "@/lib/submissions.functions";
import { getSiteSettings } from "@/lib/public.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      ...shareImageMeta(SHARE_IMAGES.editorial),
      { property: "og:url", content: "https://www.brewmodels.com/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact | Brew Model Management" },
      {
        name: "description",
        content:
          "Contact Brew Model Management in Accra, Cape Town and Johannesburg for bookings, applications, partnerships and media enquiries.",
      },
      { property: "og:title", content: "Contact | Brew Model Management" },
      {
        property: "og:description",
        content: "Get in touch with the Brew Model Management team in Accra, Cape Town and Johannesburg.",
      },
    ],
    links: [{ rel: "canonical", href: "https://www.brewmodels.com/contact" }],
  }),
  loader: () => getSiteSettings(),
  component: ContactPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function Office({
  label,
  line,
  phone,
}: {
  label: string;
  line: string;
  phone?: string | undefined;
}) {
  return (
    <div>
      <p className="brew-eyebrow text-muted-foreground">{label}</p>
      <p className="mt-2 text-sm">{line}</p>
      {phone && (
        <a
          href={`tel:${phone.replace(/[^+\d]/g, "")}`}
          className="mt-1 block text-sm hover:underline"
        >
          {phone}
        </a>
      )}
    </div>
  );
}

function ContactPage() {
  const submitContact = useServerFn(submitContactMessage);
  const settings = Route.useLoaderData();
  const contact = settings["contact"] ?? {};
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const payload = {
      name: data["name"] ?? "",
      email: data["email"] ?? "",
      category: data["category"] ?? "",
      message: data["message"] ?? "",
    };
    const parsed = contactSubmissionSchema.safeParse(payload);
    if (!parsed.success) { setBusy(false); toast.error(parsed.error.issues[0]?.message ?? "Please check your message."); return; }
    try { const result = await submitContact({ data: parsed.data }); if (!result.ok) { setBusy(false); toast.error(result.message); return; } toast.success(result.message); }
    catch { setBusy(false); toast.error("Message could not be sent. Please try again."); return; }
    setBusy(false);
    form.reset();

  };

  return (
    <main className="mx-auto max-w-[1600px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="brew-display text-4xl md:text-7xl">Contact</h1>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-4">
          <input name="name" required placeholder="Full name" aria-label="Full name" className={field} />
          <input
            name="email"
            type="email"
            required
            placeholder="Email"
            aria-label="Email"
            className={field}
          />
          <select name="category" required aria-label="Enquiry type" className={field}>
            {CONTACT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <textarea
            name="message"
            required
            rows={6}
            placeholder="Message"
            aria-label="Message"
            className="w-full border border-border bg-background p-4 text-sm outline-none focus:border-foreground"
          />
          <Button variant="editorialSolid"
            type="submit"
            disabled={busy}
            className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send message"}
          </Button>
        </form>

        <div className="space-y-8">
          <Office
            label="Accra"
            line={contact["accra"] ?? "Accra, Ghana"}
            phone={contact["phone_gh"]}
          />
          <Office
            label="Cape Town"
            line={contact["capetown"] ?? "Cape Town, South Africa"}
            phone={contact["phone_za"]}
          />
          <Office
            label="Johannesburg"
            line={contact["johannesburg"] ?? "Johannesburg, South Africa"}
            phone={contact["phone_za"]}
          />
          {contact["email"] && (
            <div>
              <p className="brew-eyebrow text-muted-foreground">Email</p>
              <a
                href={`mailto:${contact["email"]}`}
                className="mt-2 block text-sm hover:underline"
              >
                {contact["email"]}
              </a>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
