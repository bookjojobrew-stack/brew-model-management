import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CONTACT_CATEGORIES } from "@/lib/brew";
import { notifyContactMessage } from "@/lib/notifications.functions";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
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
  }),
  component: ContactPage,
});

const field =
  "h-12 w-full border border-border bg-background px-4 text-sm outline-none focus:border-foreground";

function ContactPage() {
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
    const { error } = await supabase.from("contact_messages").insert(payload);
    if (error) {
      setBusy(false);
      toast.error("Message could not be sent. Please try again.");
      return;
    }
    try {
      await notifyContactMessage({ data: payload });
    } catch {
      // stored in the database even if the notification email fails
    }
    setBusy(false);
    form.reset();
    toast.success("Thank you, we'll be in touch shortly.");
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
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-12 items-center justify-center bg-foreground px-8 brew-eyebrow text-background disabled:opacity-50"
          >
            {busy ? "Sending…" : "Send message"}
          </button>
        </form>

        <div className="space-y-8">
          <div>
            <p className="brew-eyebrow text-muted-foreground">Accra</p>
            <p className="mt-2 text-sm">Accra, Ghana</p>
          </div>
          <div>
            <p className="brew-eyebrow text-muted-foreground">Cape Town</p>
            <p className="mt-2 text-sm">Cape Town, South Africa</p>
          </div>
          <div>
            <p className="brew-eyebrow text-muted-foreground">Johannesburg</p>
            <p className="mt-2 text-sm">Johannesburg, South Africa</p>
          </div>
        </div>
      </div>
    </main>
  );
}
