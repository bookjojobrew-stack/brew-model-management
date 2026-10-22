import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { isMinor } from "@/lib/security-utils";
import { applicationFormSchema } from "@/lib/submission-schemas";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { signSubmissionPaths, adminDeleteModel } from "@/lib/admin.functions";
import { adminDecideAccountRequest, adminDeleteAccountRequest } from "@/lib/accounts.functions";
import { notifyModelDashboardUpdate, notifyApplicationDecision } from "@/lib/notifications.functions";
import { MessageThread } from "@/components/site/MessageThread";
import { ShootCalendar } from "@/components/site/ShootCalendar";
import { ModelGalleryManager } from "@/components/site/ModelGalleryManager";
import { WorkProjectsManager } from "@/components/site/WorkProjectsManager";
import { SeoOpportunities } from "@/components/site/SeoOpportunities";
import { ScoutApplications } from "@/components/site/ScoutApplications";
import {
  AdminBreadcrumb,
  AdminHubCards,
  AdminNav,
  ADMIN_VIEWS,
  sectionTitle,
  type AdminView,
} from "@/components/site/AdminNav";

import { DashboardShell, StatCard, fieldClass, btnClass, Section, Empty, Table, Td } from "@/components/site/DashboardShell";
import { measurementLabels } from "@/lib/brew";

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: (search: { view?: string }): { view: AdminView } => {
    const raw = (search.view ?? "hub") as AdminView;
    return { view: ADMIN_VIEWS.includes(raw) ? raw : "hub" };
  },

  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Admin Dashboard | Brew Model Management" },
      { name: "description", content: "Agency administration for models, jobs and payments." },
      { property: "og:title", content: "Admin Dashboard | Brew Model Management" },
      { property: "og:description", content: "Manage models, jobs and payments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboard,
});


const JOB_STATUSES = ["upcoming", "confirmed", "completed", "cancelled"] as const;
const PAYMENT_STATUSES = ["pending", "paid", "overdue"] as const;
const BOOKING_STATUSES = ["new", "contacted", "quoted", "confirmed", "closed", "cancelled"] as const;
const APPLICATION_STATUSES = ["new", "reviewing", "shortlisted", "approved", "rejected"] as const;
const CURRENCY_CODES = ["USD", "GHS", "ZAR"] as const;
const PAYMENT_METHODS = ["Bank transfer", "Mobile money", "Cheque"] as const;

function money(amount: number, currency: string) {
  return `${currency} ${Number(amount).toLocaleString("en-US")}`;
}

function slugify(v: string) {
  return v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function AdminDashboard() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { view } = Route.useSearch();
  const openView = (v: AdminView) => {
    void navigate({ to: "/admin", search: { view: v } });
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };
  const [busy, setBusy] = useState(false);

  const [openBooking, setOpenBooking] = useState<string | null>(null);
  const [openApp, setOpenApp] = useState<string | null>(null);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string | null>>({});
  const [bankModel, setBankModel] = useState<string>("");
  const [cmsModel, setCmsModel] = useState<string>("");
  const [cmsCategories, setCmsCategories] = useState<Record<string, string>>({});
  const [newModelCategory, setNewModelCategory] = useState<string>("Women");
  const [messageModel, setMessageModel] = useState<string>("");
  const [calendarModel, setCalendarModel] = useState<string>("");
  const [galleryModel, setGalleryModel] = useState<string>("");
  const [openShoot, setOpenShoot] = useState<string | null>(null);
  const [openPayout, setOpenPayout] = useState<string | null>(null);
  const [editingJob, setEditingJob] = useState<string | null>(null);


  const signPaths = useServerFn(signSubmissionPaths);
  const decideAccount = useServerFn(adminDecideAccountRequest);
  const removeModel = useServerFn(adminDeleteModel);
  const removeAccountRequest = useServerFn(adminDeleteAccountRequest);
  const notifyModel = useServerFn(notifyModelDashboardUpdate);
  const notifyDecision = useServerFn(notifyApplicationDecision);

  /** Fire-and-forget email so the model knows their dashboard changed. */
  const notifyDashboard = (modelId: string, headline: string, detail?: string) => {
    void notifyModel({ data: { model_id: modelId, headline, detail: detail ?? "" } }).catch(() => undefined);
  };


  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const { data: auth } = await supabase.auth.getUser();
      const roles = await supabase.from("user_roles").select("role").eq("user_id", auth.user?.id ?? "");
      const isAdmin = (roles.data ?? []).some((r) => r.role === "admin" || r.role === "staff");
      if (!isAdmin) return { isAdmin: false as const, models: [], jobs: [], payments: [], bookings: [], applications: [], accountRequests: [], profiles: [], messages: [], payoutDetails: [], shootRequests: [], castings: [] };
      const [models, jobs, payments, profiles, bookings, applications, payoutDetails, castings] = await Promise.all([
        supabase.from("models").select("*").order("name"),
        supabase.from("jobs").select("*").order("job_date", { ascending: false }),
        supabase.from("payments").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, email, full_name").order("created_at"),
        supabase.from("bookings").select("*").order("created_at", { ascending: false }),
        supabase.from("applications").select("*").order("created_at", { ascending: false }),
        supabase.from("model_payout_details").select("*"),
        supabase.from("castings").select("*").order("casting_date", { ascending: true }),
      ]);
      const messages = await supabase.from("messages").select("id, model_id, sender_role, read_at, body, created_at");
      const shootRequests = await supabase
        .from("model_calendar_events")
        .select("*")
        .eq("kind", "shoot")
        .order("start_date", { ascending: true });
      // Never request decision_token here: approval links are minted and consumed
      // server-side only, so the token must not travel to any browser session.
      const accountRequests = await supabase
        .from("account_requests")
        .select(
          "id, user_id, full_name, email, status, decided_at, decided_by, admin_notes, verified_at, created_at, updated_at",
        )
        .order("created_at", { ascending: false });

      return {
        isAdmin: true as const,
        profiles: profiles.data ?? [],
        models: models.data ?? [],
        jobs: jobs.data ?? [],
        payments: payments.data ?? [],
        bookings: bookings.data ?? [],
        applications: applications.data ?? [],
        payoutDetails: payoutDetails.data ?? [],
        accountRequests: accountRequests.data ?? [],
        messages: messages.data ?? [],
        shootRequests: shootRequests.data ?? [],
        castings: castings.data ?? [],
      };
    },
  });


  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-dashboard"] });

  if (isLoading) {
    return <DashboardShell title="Admin"><p className="text-sm text-muted-foreground">Loading…</p></DashboardShell>;
  }

  if (!data?.isAdmin) {
    return (
      <DashboardShell title="Admin">
        <Empty>
          This account does not have agency administrator access.{" "}
          <Link to="/dashboard" className="underline underline-offset-4">Go to your dashboard</Link>.
        </Empty>
      </DashboardShell>
    );
  }

  const models = data.models;
  const profiles = data.profiles;
  const linkedIds = new Set(models.map((m) => m.user_id).filter(Boolean) as string[]);
  const unlinkedProfiles = profiles.filter((p) => !linkedIds.has(p.id));
  const accountLabel = (id: string | null) => {
    if (!id) return ", ";
    const p = profiles.find((x) => x.id === id);
    return p ? (p.email ?? p.full_name ?? id) : id;
  };

  /** Link any unclaimed applications matching this account's email so they show in the model's portal. */
  const linkApplicationsFor = async (userId: string) => {
    const email = profiles.find((p) => p.id === userId)?.email;
    if (!email) return;
    await supabase.from("applications").update({ user_id: userId }).eq("email", email).is("user_id", null);
  };

  const linkAccount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("models").update({ user_id: d["user_id"]! }).eq("id", d["model_id"]!);
    if (!error) await linkApplicationsFor(d["user_id"]!);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account linked.");
    form.reset();
    refresh();
  };

  const addCasting = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d["end_date"] && d["end_date"] < (d["casting_date"] ?? "")) {
      toast.error("The end date cannot be before the casting date.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("castings").insert({
      title: d["title"]!,
      client: d["client"] || null,
      location: d["location"] || null,
      country: d["country"] || "Ghana",
      casting_date: d["casting_date"]!,
      end_date: d["end_date"] || null,
      criteria: d["criteria"] || null,
      description: d["description"] || null,
      published: d["published"] === "on",
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Casting saved.");
    form.reset();
    refresh();
  };

  const toggleCasting = async (id: string, published: boolean) => {
    setBusy(true);
    const { error } = await supabase.from("castings").update({ published }).eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const deleteCasting = async (id: string) => {
    setBusy(true);
    const { error } = await supabase.from("castings").delete().eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const unlinkAccount = async (modelId: string) => {
    const { error } = await supabase.from("models").update({ user_id: null }).eq("id", modelId);
    if (error) { toast.error(error.message); return; }
    toast.success("Account unlinked.");
    refresh();
  };
  const deleteModel = async (modelId: string, name: string) => {
    const ok = window.confirm(
      `Delete ${name}? This permanently removes their profile, gallery, jobs, payments, messages, calendar, payout details and login account.`,
    );
    if (!ok) return;
    setBusy(true);
    try {
      const result = await removeModel({ data: { model_id: modelId } });
      setBusy(false);
      if (!result.ok) { toast.error(result.message); return; }
      toast.success(result.message);
      refresh();
    } catch {
      setBusy(false);
      toast.error("Could not delete this model. Please try again.");
    }
  };

  const deleteApplication = async (id: string, name: string) => {
    if (!window.confirm(`Delete the application from ${name}? This cannot be undone.`)) return;
    setBusy(true);
    const { error } = await supabase.from("applications").delete().eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Application deleted.");
    setOpenApp(null);
    refresh();
  };

  const deleteBooking = async (id: string, reference: string) => {
    if (!window.confirm(`Delete booking enquiry ${reference}? This cannot be undone.`)) return;
    setBusy(true);
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Booking enquiry deleted.");
    setOpenBooking(null);
    refresh();
  };

  const deleteAccountRequest = async (id: string, email: string) => {
    if (!window.confirm(`Delete the registration for ${email}? Their unapproved login is removed too.`)) return;
    setBusy(true);
    try {
      const result = await removeAccountRequest({ data: { id } });
      if (!result.ok) toast.error(result.message);
      else toast.success(result.message);
    } catch {
      toast.error("Could not delete this registration.");
    }
    setBusy(false);
    refresh();
  };

  const nameOf = (id: string) => models.find((m) => m.id === id)?.name ?? ", ";

  const addModel = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("models").insert({
      name: d["name"]!,
      slug: slugify(d["name"]!),
      location: d["location"] || "Accra",
      categories: d["category"] ? [d["category"]] : [],
      age: d["age"] || null,
      height: d["height"] || null,
      bust: d["bust"] || null,
      waist: d["waist"] || null,
      hips: d["hips"] || null,
      dress_size: d["dress_size"] || null,
      instagram: d["instagram"] || null,
      user_id: d["user_id"] ? d["user_id"] : null,
      new_face: d["new_face"] === "on",
      published: d["published"] === "on",
    });
    if (!error && d["user_id"]) await linkApplicationsFor(d["user_id"]);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Model profile created.");
    form.reset();
    setNewModelCategory("Women");
    refresh();
  };

  const addJob = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      model_id: d["model_id"]!,
      title: d["title"]!,
      client: d["client"] || null,
      location: d["location"] || null,
      job_date: d["job_date"] || null,
      start_time: d["start_time"] || null,
      end_time_of_day: d["end_time_of_day"] || null,
      status: d["status"] || "upcoming",
      rate_amount: Number(d["rate_amount"] || 0),
      currency: d["currency"] || "USD",
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    notifyDashboard(
      d["model_id"]!,
      "A new job was added to your dashboard.",
      [d["title"], d["job_date"], d["start_time"] ? `call time ${d["start_time"]}` : "", d["location"]].filter(Boolean).join(", "),
    );
    toast.success("Job added.");
    form.reset();
    refresh();
  };

  const addPayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("payments").insert({
      model_id: d["model_id"]!,
      job_id: d["job_id"] ? d["job_id"] : null,
      amount: Number(d["amount"] || 0),
      currency: d["currency"] || "USD",
      status: d["status"] || "pending",
      paid_at: d["paid_at"] || null,
      method: d["method"] || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Payment recorded.");
    form.reset();
    refresh();
  };

  const updateJobStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("jobs").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  /** Full edit of an existing job, saved from the inline row form. */
  const updateJob = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase
      .from("jobs")
      .update({
        model_id: d["model_id"]!,
        title: d["title"]!,
        client: d["client"] || null,
        location: d["location"] || null,
        job_date: d["job_date"] || null,
        end_date: d["end_date"] || null,
        start_time: d["start_time"] || null,
        end_time_of_day: d["end_time_of_day"] || null,
        status: d["status"] || "upcoming",
        rate_amount: Number(d["rate_amount"] || 0),
        currency: d["currency"] || "USD",
        notes: d["notes"] || null,
      })
      .eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    notifyDashboard(
      d["model_id"]!,
      "A job on your dashboard was updated.",
      [d["title"], d["job_date"], d["start_time"] ? `call time ${d["start_time"]}` : "", d["location"]].filter(Boolean).join(", "),
    );
    setEditingJob(null);
    toast.success("Job updated.");
    refresh();
  };

  const deleteJob = async (id: string, title: string) => {
    if (!window.confirm(`Delete the job "${title}"? This cannot be undone.`)) return;
    setBusy(true);
    const { error } = await supabase.from("jobs").delete().eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Job deleted.");
    refresh();
  };



  const updatePaymentStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("payments")
      .update({ status, paid_at: status === "paid" ? new Date().toISOString().slice(0, 10) : null })
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const bookings = data.bookings;
  const openBookings = bookings.filter((b) => b.status !== "closed" && b.status !== "cancelled");

  const updateBooking = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const saveBooking = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase
      .from("bookings")
      .update({
        status: d["status"]!,
        contact_person: d["contact_person"] || "",
        company: d["company"] || "",
        email: d["email"] || "",
        phone: d["phone"] || null,
        country: d["country"] || null,
        brand: d["brand"] || null,
        project_type: d["project_type"] || null,
        preferred_model: d["preferred_model"] || null,
        models_required: d["models_required"] || null,
        duration: d["duration"] || null,
        usage_rights: d["usage_rights"] || null,
        description: d["description"] || null,
        assigned_models: d["assigned_models"] || null,
        admin_notes: d["admin_notes"] || null,
        shoot_date: d["shoot_date"] || null,
        shoot_location: d["shoot_location"] || null,
        budget_range: d["budget_range"] || null,
      })

      .eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Booking updated.");
    refresh();
  };

  const applications = data.applications;
  const pendingApps = applications.filter((a) => a.status !== "approved" && a.status !== "rejected");

  const viewApplication = async (app: (typeof applications)[number]) => {
    if (openApp === app.id) { setOpenApp(null); return; }
    setOpenApp(app.id);
    const paths = [app.headshot_url, app.fullbody_url, app.headshot_original_url, app.fullbody_original_url]
      .filter((p): p is string => Boolean(p) && !photoUrls[p!]);
    if (paths.length === 0) return;
    try {
      const signed = await signPaths({ data: { paths } });
      setPhotoUrls((prev) => ({ ...prev, ...signed }));
    } catch {
      toast.error("Could not load application photos.");
    }
  };

  const saveApplication = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const guardianConsent = applications.find((a) => a.id === id)?.guardian_consent ?? false;
    const parsedApplication = applicationFormSchema.safeParse({ ...d, guardian_consent: guardianConsent });
    if (!parsedApplication.success) { toast.error(parsedApplication.error.issues[0]?.message ?? "Please check the application."); return; }
    setBusy(true);
    const previousStatus = applications.find((a) => a.id === id)?.status;
    const { error } = await supabase
      .from("applications")
      .update({
        status: d["status"]!,
        full_name: d["full_name"] || "",
        email: d["email"] || "",
        phone: d["phone"] || null,
        guardian_full_name: parsedApplication.data.guardian_full_name || null,
        guardian_email: parsedApplication.data.guardian_email || null,
        guardian_phone: parsedApplication.data.guardian_phone || null,
        age: d["age"] || null,
        date_of_birth: d["date_of_birth"] || null,
        gender: d["gender"] || null,
        city: d["city"] || null,
        country: d["country"] || null,
        height: d["height"] || null,
        bust: d["bust"] || null,
        waist: d["waist"] || null,
        hips: d["hips"] || null,
        shoe: d["shoe"] || null,
        hair: d["hair"] || null,
        eyes: d["eyes"] || null,
        instagram: parsedApplication.data.instagram || null,
        tiktok: parsedApplication.data.tiktok || null,
        profile_url: d["profile_url"] || null,
        languages: d["languages"] || null,
        prior_agency: d["prior_agency"] || null,
        availability: d["availability"] || null,
        experience: d["experience"] || null,
        motivation: d["motivation"] || null,
        admin_notes: d["admin_notes"] || null,
      })
      .eq("id", id);

    setBusy(false);
    if (error) { toast.error(error.message); return; }
    const nextStatus = d["status"]!;
    if ((nextStatus === "approved" || nextStatus === "rejected") && nextStatus !== previousStatus) {
      const linkedModel = models.find((m) => m.user_id && applications.find((a) => a.id === id)?.user_id === m.user_id);
      void notifyDecision({
        data: { application_id: id, decision: nextStatus, model_id: linkedModel?.id, detail: d["admin_notes"] || undefined },
      }).catch(() => undefined);
    }
    toast.success("Application updated.");
    refresh();
  };

  const approveApplication = async (app: (typeof applications)[number]) => {
    setBusy(true);
    const { data: created, error } = await supabase.from("models").insert({
      name: app.full_name,
      slug: slugify(app.full_name),
      location: app.city || "Accra",
      age: app.age ?? null,
      height: app.height ?? null,
      bust: app.bust ?? null,
      waist: app.waist ?? null,
      hips: app.hips ?? null,
      shoe: app.shoe ?? null,
      hair: app.hair ?? null,
      eyes: app.eyes ?? null,
      instagram: app.instagram ?? null,
      tiktok: app.tiktok ?? null,
      published: false,
    }).select("id").single();
    if (!error) {
      await supabase.from("applications").update({ status: "approved" }).eq("id", app.id);
      void notifyDecision({
        data: { application_id: app.id, decision: "approved", model_id: created?.id },
      }).catch(() => undefined);
    }
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`${app.full_name} approved, emailed and added as an unpublished model profile.`);
    refresh();
  };

  const saveBankDetails = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase
      .from("model_payout_details")
      .upsert({
        model_id: d["model_id"]!,
        bank_name: d["bank_name"] || null,
        bank_account_name: d["bank_account_name"] || null,
        bank_account_number: d["bank_account_number"] || null,
        bank_branch_code: d["bank_branch_code"] || null,
        mobile_money_number: d["mobile_money_number"] || null,
        payout_notes: d["payout_notes"] || null,
      }, { onConflict: "model_id" });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Bank details saved.");
    refresh();
  };

  const approvePayment = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const { data: auth } = await supabase.auth.getUser();
    setBusy(true);
    const { error } = await supabase
      .from("payments")
      .update({
        amount: Number(d["amount"] || 0),
        currency: d["currency"] || "USD",
        paid_at: d["paid_at"] || null,
        status: "paid",
        approved_at: new Date().toISOString(),
        approved_by: auth.user?.id ?? null,
        method: d["method"] || null,
        payout_destination: d["payout_destination"] || null,
      })
      .eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    const paidModel = data.payments.find((row) => row.id === id)?.model_id;
    if (paidModel) {
      notifyDashboard(
        paidModel,
        "A payment on your dashboard was updated.",
        `${d["currency"] || "USD"} ${Number(d["amount"] || 0).toLocaleString("en-US")} marked paid on ${d["paid_at"]}.`,
      );
    }
    toast.success("Payout approved, the model's earnings are updated.");
    setOpenPayout(null);
    refresh();
  };

  const saveModelProfile = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase
      .from("models")
      .update({
        name: d["name"]!,
        email: d["email"]?.trim().toLowerCase() || null,
        slug: d["slug"] ? slugify(d["slug"]) : slugify(d["name"]!),
        location: d["location"] || "Accra",
        categories: (d["categories"] ?? "").split(",").map((c) => c.trim()).filter(Boolean),
        bio: d["bio"] || null,
        cover_image: d["cover_image"] || null,
        age: d["age"] || null,
        height: d["height"] || null,
        bust: d["bust"] || null,
        waist: d["waist"] || null,
        hips: d["hips"] || null,
        shoe: d["shoe"] || null,
        hair: d["hair"] || null,
        eyes: d["eyes"] || null,
        dress_size: d["dress_size"] || null,
        instagram: d["instagram"] || null,
        tiktok: d["tiktok"] || null,
        youtube: d["youtube"] || null,
        facebook: d["facebook"] || null,
        x_url: d["x_url"] || null,
        website: d["website"] || null,
        video_url: d["video_url"] || null,
        availability: d["availability"] || "available",
        sort_order: Number(d["sort_order"] || 0),
        published: d["published"] === "on",
        featured: d["featured"] === "on",
        new_face: d["new_face"] === "on",
      })
      .eq("id", id);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Model profile saved.");
    refresh();
  };

  const decideAccountRequest = async (id: string, decision: "approve" | "reject") => {
    setBusy(true);
    try {
      const result = await decideAccount({ data: { id, decision } });
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    } catch {
      toast.error("Could not update this registration.");
    }
    setBusy(false);
    refresh();
  };

  const patchModel = async (id: string, patch: { sort_order?: number; published?: boolean; new_face?: boolean; featured?: boolean }) => {
    const { error } = await supabase.from("models").update(patch).eq("id", id);
    if (error) { toast.error(error.message); return; }
    refresh();
  };

  const createJobFromBooking = async (
    e: React.FormEvent<HTMLFormElement>,
    booking: (typeof data.bookings)[number],
  ) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true);
    const { error } = await supabase.from("jobs").insert({
      model_id: d["model_id"]!,
      title: d["title"] || `${booking.company}, ${booking.project_type ?? "Booking"}`,
      client: booking.company,
      project_type: booking.project_type,
      location: d["location"] || booking.shoot_location,
      job_date: d["job_date"] || booking.shoot_date,
      end_date: d["end_date"] || null,
      status: d["status"] || "confirmed",
      rate_amount: Number(d["rate_amount"] || 0),
      currency: d["currency"] || "USD",
      notes: `From booking ${booking.reference}${booking.budget_range ? ` · budget ${booking.budget_range}` : ""}`,
    });
    if (!error) {
      await supabase
        .from("bookings")
        .update({ status: "confirmed", assigned_models: nameOf(d["model_id"]!) })
        .eq("id", booking.id);
    }
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Job created, it now shows on the model's dashboard.");
    form.reset();
    refresh();
  };


  const shootRequests = data.shootRequests ?? [];
  const pendingShoots = shootRequests.filter((s) => s.status === "pending");

  /** Confirm a shoot date, (re)assign the model, log the job and the fee owed. */
  const approveShoot = async (
    e: React.FormEvent<HTMLFormElement>,
    shoot: (typeof shootRequests)[number],
  ) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const modelId = d["model_id"] || shoot.model_id;
    const startDate = d["start_date"] || shoot.start_date;
    const fee = Number(d["rate_amount"] || 0);
    const currency = d["currency"] || "USD";
    const title = d["title"] || shoot.title || "Confirmed shoot";
    setBusy(true);

    const { error: evErr } = await supabase
      .from("model_calendar_events")
      .update({
        model_id: modelId,
        start_date: startDate,
        start_time: d["start_time"] || null,
        end_date: d["end_date"] || shoot.end_date,
        title,
        status: "confirmed",
        notes: d["notes"] || shoot.notes,
      })
      .eq("id", shoot.id);
    if (evErr) { setBusy(false); toast.error(evErr.message); return; }

    const { data: job, error: jobErr } = await supabase
      .from("jobs")
      .insert({
        model_id: modelId,
        title,
        client: d["client"] || null,
        location: d["location"] || null,
        job_date: startDate,
        start_time: d["start_time"] || null,
        end_date: d["end_date"] || null,
        status: "confirmed",
        rate_amount: fee,
        currency,
        notes: "Confirmed from a calendar shoot request",
      })
      .select("id")
      .maybeSingle();
    if (jobErr) { setBusy(false); toast.error(jobErr.message); return; }

    if (fee > 0) {
      await supabase.from("payments").insert({
        model_id: modelId,
        job_id: job?.id ?? null,
        amount: fee,
        currency,
        status: "pending",
      });
    }

    await supabase.from("messages").insert({
      model_id: modelId,
      sender_role: "admin",
      sender_name: "Brew Agency",
      body: `Your shoot on ${startDate} is confirmed${fee > 0 ? `, fee ${currency} ${fee.toLocaleString("en-US")}.` : "."}`,
    });

    notifyDashboard(
      modelId,
      "A shoot on your dashboard was confirmed.",
      `${title} on ${startDate}${d["start_time"] ? `, call time ${d["start_time"]}` : ""}.`,
    );
    setBusy(false);
    setOpenShoot(null);
    toast.success("Shoot confirmed, it now shows on the model's dashboard calendar.");
    refresh();
  };

  const declineShoot = async (id: string) => {
    const { error } = await supabase.from("model_calendar_events").update({ status: "declined" }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Shoot request declined.");
    refresh();
  };

  const payoutDetails = data.payoutDetails ?? [];
  const payoutOf = (modelId: string) => payoutDetails.find((p) => p.model_id === modelId);
  const selectedBankModel = models.find((m) => m.id === bankModel);
  const selectedBankDetails = selectedBankModel ? payoutOf(selectedBankModel.id) : undefined;
  const selectedCalendarModel = models.find((m) => m.id === calendarModel);
  const selectedGalleryModel = models.find((m) => m.id === galleryModel);
  const selectedCmsModel = models.find((m) => m.id === cmsModel);
  const cmsLabels = measurementLabels(
    (selectedCmsModel
      ? (cmsCategories[selectedCmsModel.id] ?? selectedCmsModel.categories.join(", "))
      : ""
    ).split(","),
  );
  const payoutFor = (modelId: string) => {
    const p = payoutOf(modelId);
    if (!p) return "";
    if (p.bank_name || p.bank_account_number) {
      return `${p.bank_name ?? ""} ${p.bank_account_number ?? ""}`.trim();
    }
    return p.mobile_money_number ? `MoMo ${p.mobile_money_number}` : "";
  };

  const threadMessages = data.messages ?? [];
  const unreadFromModels = threadMessages.filter((m) => m.sender_role === "model" && !m.read_at);
  const unreadByModel = new Map<string, number>();
  for (const m of unreadFromModels) unreadByModel.set(m.model_id, (unreadByModel.get(m.model_id) ?? 0) + 1);
  const lastMessageByModel = new Map<string, { body: string; created_at: string }>();
  for (const m of threadMessages) {
    const prev = lastMessageByModel.get(m.model_id);
    if (!prev || m.created_at > prev.created_at) {
      lastMessageByModel.set(m.model_id, { body: m.body, created_at: m.created_at });
    }
  }
  const selectedThreadModel = models.find((m) => m.id === messageModel);


  const accountRequests = data.accountRequests ?? [];
  const pendingAccounts = accountRequests.filter((r) => r.status === "pending");
  const decidedAccounts = accountRequests.filter((r) => r.status !== "pending");

  const paidTotal = data.payments.filter((p) => p.status === "paid").reduce((a, p) => a + Number(p.amount), 0);
  const pendingPayments = data.payments.filter((p) => p.status !== "paid");
  const activeModels = models.filter((m) => m.published).length;
  const today = new Date().toISOString().slice(0, 10);
  const upcomingJobs = data.jobs.filter((j) => (j.job_date ?? "") >= today);
  const completedJobs = data.jobs.filter((j) => j.status === "completed");

  const counts: Partial<Record<AdminView, number>> = {
    models: models.length,
    applications: pendingApps.length,
    jobs: openBookings.length + upcomingJobs.length,
    castings: pendingShoots.length,
    payments: pendingPayments.length,
    settings: pendingAccounts.length,
  };

  return (
    <DashboardShell
      title={view === "hub" ? "Admin Dashboard" : sectionTitle(view)}
      {...(view === "hub" ? { subtitle: "Brew Models agency management" } : {})}
    >

      <div className="pb-24 md:pb-0">
        <AdminNav view={view} onOpen={openView} counts={counts} />
        <AdminBreadcrumb view={view} onHome={() => openView("hub")} />

        {view === "hub" && (
          <div className="space-y-10">
            <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
              <button type="button" onClick={() => openView("models")} className="bg-background text-left">
                <StatCard label="Models" value={String(models.length)} hint={`${activeModels} active`} />
              </button>
              <button type="button" onClick={() => openView("applications")} className="bg-background text-left">
                <StatCard label="Applications" value={String(applications.length)} hint={`${pendingApps.length} pending`} />
              </button>
              <button type="button" onClick={() => openView("jobs")} className="bg-background text-left">
                <StatCard label="Jobs" value={String(data.jobs.length)} hint={`${upcomingJobs.length} upcoming`} />
              </button>
              <button type="button" onClick={() => openView("payments")} className="bg-background text-left">
                <StatCard label="Paid out" value={paidTotal.toLocaleString("en-US")} hint={`${pendingPayments.length} pending`} />
              </button>
              <button type="button" onClick={() => openView("jobs")} className="bg-background text-left">
                <StatCard label="Open bookings" value={String(openBookings.length)} hint={`${bookings.length} total`} />
              </button>
              <button type="button" onClick={() => openView("models")} className="bg-background text-left">
                <StatCard label="Unread messages" value={String(unreadFromModels.length)} hint="From models" />
              </button>
              <button type="button" onClick={() => openView("castings")} className="bg-background text-left">
                <StatCard label="Shoot requests" value={String(pendingShoots.length)} hint="Awaiting confirmation" />
              </button>
              <button type="button" onClick={() => openView("settings")} className="bg-background text-left">
                <StatCard label="Pending accounts" value={String(pendingAccounts.length)} hint="Awaiting approval" />
              </button>
            </div>

            <AdminHubCards counts={counts} onOpen={openView} />
          </div>
        )}

      <Section title="Shoot approvals" show={view === "castings"}>

        {shootRequests.length === 0 ? (
          <Empty>No shoot dates requested yet.</Empty>
        ) : (
          <Table head={["Date", "Model", "Shoot", "Status", ""]}>
            {shootRequests.map((s) => (
              <Fragment key={s.id}>
                <tr className="border-t border-border">
                  <Td>{s.start_date}{s.end_date && s.end_date !== s.start_date ? ` → ${s.end_date}` : ""}</Td>
                  <Td>{nameOf(s.model_id)}</Td>
                  <Td>{s.title ?? "Shoot"}</Td>
                  <Td className="text-xs uppercase tracking-[0.15em]">{s.status}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-4">
                      <button
                        type="button"
                        onClick={() => setOpenShoot(openShoot === s.id ? null : s.id)}
                        className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                      >
                        {openShoot === s.id ? "Close" : s.status === "confirmed" ? "Re-approve" : "Approve"}
                      </button>
                      {s.status !== "declined" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => declineShoot(s.id)}
                          className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4 opacity-70"
                        >
                          Decline
                        </button>
                      )}
                    </div>
                  </Td>
                </tr>
                {openShoot === s.id && (
                  <tr className="border-t border-border bg-muted/30">
                    <td colSpan={5} className="p-6">
                      <form onSubmit={(e) => approveShoot(e, s)} className="grid gap-3 md:grid-cols-4">
                        <select name="model_id" aria-label="Assign model" defaultValue={s.model_id} className={fieldClass}>
                          {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                        <input name="title" aria-label="Shoot title" placeholder="Shoot title" defaultValue={s.title ?? ""} className={fieldClass} />
                        <input name="start_date" type="date" required aria-label="Shoot date" defaultValue={s.start_date} className={fieldClass} />
                        <input name="start_time" type="text" placeholder="Call time, e.g. 9:00 AM" aria-label="Call time" defaultValue={s.start_time ?? ""} className={fieldClass} />
                        <input name="end_date" type="date" aria-label="End date" defaultValue={s.end_date ?? ""} className={fieldClass} />
                        <input name="client" aria-label="Client" placeholder="Client" className={fieldClass} />
                        <input name="location" aria-label="Location" placeholder="Location" className={fieldClass} />
                        <input name="rate_amount" type="number" min="0" step="0.01" aria-label="Model fee" placeholder="Model fee (earnings)" className={fieldClass} />
                        <select name="currency" aria-label="Currency" className={fieldClass}>
                          {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <textarea name="notes" aria-label="Notes" placeholder="Notes for the model" defaultValue={s.notes ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-4`} />
                        <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>
                          Confirm shoot &amp; update earnings
                        </button>
                      </form>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Casting calendar" show={view === "castings"}>
        <form onSubmit={addCasting} className="grid gap-3 border border-border p-5 md:grid-cols-3">
          <input name="title" required placeholder="Casting title, e.g. Swimwear campaign casting" aria-label="Casting title" className={fieldClass} />
          <input name="client" placeholder="Client (optional)" aria-label="Client" className={fieldClass} />
          <select name="country" aria-label="Country" defaultValue="Ghana" className={fieldClass}>
            <option value="Ghana">Ghana</option>
            <option value="South Africa">South Africa</option>
          </select>
          <input name="location" placeholder="Venue / city, e.g. Osu, Accra" aria-label="Location" className={fieldClass} />
          <input name="casting_date" type="date" required aria-label="Casting date" className={fieldClass} />
          <input name="end_date" type="date" aria-label="End date (optional)" className={fieldClass} />
          <input name="criteria" placeholder="Criteria, e.g. Women 18-25, height 175cm+" aria-label="Casting criteria" className={`${fieldClass} md:col-span-2`} />
          <label className="flex min-h-[44px] items-center gap-3 text-sm">
            <input type="checkbox" name="published" defaultChecked /> Publish to Ghana page and model portals
          </label>
          <textarea name="description" rows={3} placeholder="Details for models (optional)" aria-label="Description" className="w-full border border-border bg-background p-3 text-sm outline-none focus:border-foreground md:col-span-3" />
          <button type="submit" disabled={busy} className={`${btnClass} md:col-span-3`}>
            {busy ? "Saving…" : "Add casting"}
          </button>
        </form>

        {data.castings.length === 0 ? (
          <Empty>No castings listed yet.</Empty>
        ) : (
          <Table head={["Date", "Casting", "Location", "Status", ""]}>
            {data.castings.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <Td>{c.casting_date}{c.end_date && c.end_date !== c.casting_date ? ` → ${c.end_date}` : ""}</Td>
                <Td>{c.title}{c.client ? `, ${c.client}` : ""}</Td>
                <Td>{[c.location, c.country].filter(Boolean).join(", ") || "-"}</Td>
                <Td className="text-xs uppercase tracking-[0.15em]">{c.published ? "Published" : "Draft"}</Td>
                <Td>
                  <div className="flex flex-wrap gap-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => toggleCasting(c.id, !c.published)}
                      className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                    >
                      {c.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteCasting(c.id)}
                      className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4 opacity-70"
                    >
                      Delete
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Model inbox" show={view === "models"}>
        {models.length === 0 ? (
          <Empty>Add a model profile to start a conversation.</Empty>
        ) : (
          <div className="grid gap-px bg-border lg:grid-cols-[300px_1fr]">
            <ul className="max-h-[520px] overflow-y-auto bg-background">
              {models.map((m) => {
                const unread = unreadByModel.get(m.id) ?? 0;
                const last = lastMessageByModel.get(m.id);
                const active = messageModel === m.id;
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => setMessageModel(m.id)}
                      className={`w-full border-b border-border px-5 py-4 text-left transition-colors ${active ? "bg-foreground text-background" : "hover:bg-muted/50"}`}
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-sm">{m.name}</span>
                        {unread > 0 && (
                          <span className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] ${active ? "bg-background text-foreground" : "bg-foreground text-background"}`}>
                            {unread}
                          </span>
                        )}
                      </span>
                      <span className={`mt-1 block truncate text-xs ${active ? "opacity-70" : "text-muted-foreground"}`}>
                        {last ? last.body : "No messages yet"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="bg-background p-0 lg:p-6">
              {selectedThreadModel ? (
                <MessageThread
                  key={selectedThreadModel.id}
                  modelId={selectedThreadModel.id}
                  viewerRole="admin"
                  senderName="Brew Agency"
                  emptyLabel={`No messages with ${selectedThreadModel.name} yet.`}
                />
              ) : (
                <Empty>Select a model to open their inbox and send a message.</Empty>
              )}
            </div>
          </div>
        )}
      </Section>


      <Section title="Pending accounts" show={view === "settings"}>
        {pendingAccounts.length === 0 ? (
          <Empty>No registrations are waiting for approval.</Empty>
        ) : (
          <Table head={["Requested", "Name", "Email", "Status", "Actions"]}>
            {pendingAccounts.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <Td>{r.created_at?.slice(0, 10)}</Td>
                <Td>{r.full_name ?? ", "}</Td>
                <Td className="break-all">{r.email}</Td>
                <Td className="text-xs uppercase tracking-[0.15em]">{r.status}</Td>
                <Td>
                  <div className="flex flex-wrap gap-4">
                    <button type="button" disabled={busy} onClick={() => decideAccountRequest(r.id, "approve")} className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4">Approve</button>
                    <button type="button" disabled={busy} onClick={() => decideAccountRequest(r.id, "reject")} className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4 opacity-70">Reject</button>
                    <button type="button" disabled={busy} onClick={() => deleteAccountRequest(r.id, r.email)} className="text-xs uppercase tracking-[0.15em] text-destructive underline underline-offset-4">Delete</button>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        )}
        {decidedAccounts.length > 0 && (
          <div className="mt-6 border border-border p-6">
            <p className="brew-eyebrow opacity-60">Decided registrations</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {decidedAccounts.slice(0, 12).map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 break-all">
                  <span>
                    {r.email}, {r.status}
                    {r.decided_at ? ` on ${r.decided_at.slice(0, 10)}` : ""}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteAccountRequest(r.id, r.email)}
                    className="text-xs uppercase tracking-[0.15em] text-destructive underline underline-offset-4 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section title="Booking enquiries" show={view === "jobs"}>
        {bookings.length === 0 ? <Empty>No booking enquiries yet.</Empty> : (
          <Table head={["Ref", "Received", "Client", "Contact", "Shoot", "Status", ""]}>
            {bookings.map((b) => (
              <Fragment key={b.id}>
                <tr className="border-t border-border">
                  <Td>{b.reference}</Td>
                  <Td>{b.created_at?.slice(0, 10)}</Td>
                  <Td>{b.company || b.contact_person}</Td>
                  <Td>{b.email}</Td>
                  <Td>{b.shoot_date ?? "TBC"}</Td>
                  <Td>
                    <select
                      aria-label="Booking status"
                      value={b.status}
                      onChange={(e) => updateBooking(b.id, e.target.value)}
                      className="h-9 border border-border bg-background px-2 text-xs uppercase tracking-[0.15em]"
                    >
                      {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Td>
                  <Td>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setOpenBooking(openBooking === b.id ? null : b.id)}
                        className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                      >
                        {openBooking === b.id ? "Close" : "View"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteBooking(b.id, b.reference)}
                        className="text-xs uppercase tracking-[0.15em] text-destructive underline underline-offset-4 disabled:opacity-50"
                      >
                        Delete
                      </button>
                      {b.status !== "closed" && (
                        <button
                          type="button"
                          onClick={() => updateBooking(b.id, "closed")}
                          className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                        >
                          Mark closed
                        </button>
                      )}
                    </div>
                  </Td>
                </tr>
                {openBooking === b.id && (
                  <tr className="border-t border-border bg-muted/30">
                    <td colSpan={7} className="p-6">
                      <dl className="grid gap-3 text-sm md:grid-cols-3">
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Reference</dt><dd>{b.reference}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Received</dt><dd>{b.created_at ? new Date(b.created_at).toLocaleString() : "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Status</dt><dd>{b.status}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Contact person</dt><dd>{b.contact_person}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Company</dt><dd>{b.company || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Brand</dt><dd>{b.brand || "-"}</dd></div>
                        <div>
                          <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Email</dt>
                          <dd><a href={`mailto:${b.email}`} className="underline underline-offset-4">{b.email}</a></dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Phone</dt>
                          <dd>{b.phone ? <a href={`tel:${b.phone}`} className="underline underline-offset-4">{b.phone}</a> : "-"}</dd>
                        </div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Country</dt><dd>{b.country || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Project type</dt><dd>{b.project_type || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Preferred model</dt><dd>{b.preferred_model || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Models required</dt><dd>{b.models_required || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Shoot date</dt><dd>{b.shoot_date ?? "TBC"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Shoot location</dt><dd>{b.shoot_location || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Duration</dt><dd>{b.duration || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Usage rights</dt><dd>{b.usage_rights || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Budget</dt><dd>{b.budget_range || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Consent given</dt><dd>{b.consent ? "Yes" : "No"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Assigned models</dt><dd>{b.assigned_models || "-"}</dd></div>
                        <div className="md:col-span-3"><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Brief</dt><dd className="whitespace-pre-wrap">{b.description || "-"}</dd></div>
                        {b.reference_urls?.length ? (
                          <div className="md:col-span-3">
                            <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Reference links</dt>
                            <dd className="flex flex-col gap-1">
                              {b.reference_urls.map((u) => (
                                <a key={u} href={u} target="_blank" rel="noreferrer" className="break-all underline underline-offset-4">{u}</a>
                              ))}
                            </dd>
                          </div>
                        ) : null}
                        <div className="md:col-span-3"><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Internal notes</dt><dd className="whitespace-pre-wrap">{b.admin_notes || "-"}</dd></div>
                      </dl>


                      <form onSubmit={(e) => saveBooking(e, b.id)} className="mt-6 grid gap-3 md:grid-cols-3">
                        <select name="status" aria-label="Status" defaultValue={b.status} className={fieldClass}>
                          {BOOKING_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <input name="contact_person" aria-label="Contact person" placeholder="Contact person" defaultValue={b.contact_person ?? ""} className={fieldClass} />
                        <input name="company" aria-label="Company" placeholder="Company" defaultValue={b.company ?? ""} className={fieldClass} />
                        <input name="email" type="email" aria-label="Email" placeholder="Email" defaultValue={b.email ?? ""} className={fieldClass} />
                        <input name="phone" aria-label="Phone" placeholder="Phone" defaultValue={b.phone ?? ""} className={fieldClass} />
                        <input name="country" aria-label="Country" placeholder="Country" defaultValue={b.country ?? ""} className={fieldClass} />
                        <input name="brand" aria-label="Brand" placeholder="Brand" defaultValue={b.brand ?? ""} className={fieldClass} />
                        <input name="project_type" aria-label="Project type" placeholder="Project type" defaultValue={b.project_type ?? ""} className={fieldClass} />
                        <input name="preferred_model" aria-label="Preferred model" placeholder="Preferred model" defaultValue={b.preferred_model ?? ""} className={fieldClass} />
                        <input name="models_required" aria-label="Models required" placeholder="Models required" defaultValue={b.models_required ?? ""} className={fieldClass} />
                        <input name="duration" aria-label="Duration" placeholder="Duration" defaultValue={b.duration ?? ""} className={fieldClass} />
                        <input name="usage_rights" aria-label="Usage rights" placeholder="Usage rights" defaultValue={b.usage_rights ?? ""} className={fieldClass} />
                        <textarea name="description" aria-label="Brief" placeholder="Brief" defaultValue={b.description ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-3`} />

                        <input name="shoot_date" type="date" aria-label="Shoot date" defaultValue={b.shoot_date ?? ""} className={fieldClass} />
                        <input name="shoot_location" aria-label="Shoot location" placeholder="Shoot location" defaultValue={b.shoot_location ?? ""} className={fieldClass} />
                        <input name="budget_range" aria-label="Budget" placeholder="Budget" defaultValue={b.budget_range ?? ""} className={fieldClass} />
                        <input name="assigned_models" aria-label="Assigned models" placeholder="Assigned models" defaultValue={b.assigned_models ?? ""} className={fieldClass} />
                        <textarea name="admin_notes" aria-label="Internal notes" placeholder="Internal notes" defaultValue={b.admin_notes ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-3`} />
                        <button type="submit" disabled={busy} className={`${btnClass} md:col-span-3`}>Save booking</button>
                      </form>

                      <form onSubmit={(e) => createJobFromBooking(e, b)} className="mt-6 grid gap-3 border-t border-border pt-6 md:grid-cols-4">
                        <p className="brew-eyebrow opacity-60 md:col-span-4">Convert to job</p>
                        <select name="model_id" required aria-label="Model for job" className={fieldClass}>
                          <option value="">Assign model…</option>
                          {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                        <input name="title" placeholder="Job title" aria-label="Job title" defaultValue={`${b.company}, ${b.project_type ?? "Booking"}`} className={fieldClass} />
                        <input name="job_date" type="date" aria-label="Job start date" defaultValue={b.shoot_date ?? ""} className={fieldClass} />
                        <input name="end_date" type="date" aria-label="Job end date" className={fieldClass} />
                        <input name="location" placeholder="Location" aria-label="Job location" defaultValue={b.shoot_location ?? ""} className={fieldClass} />
                        <input name="rate_amount" type="number" min="0" step="0.01" placeholder="Agreed fee" aria-label="Agreed fee" className={fieldClass} />
                        <select name="currency" aria-label="Job currency" className={fieldClass}>
                          {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <select name="status" aria-label="Job status" defaultValue="confirmed" className={fieldClass}>
                          {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>Create job from booking</button>
                      </form>

                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </Table>
        )}
      </Section>


      <Section title="Scout applications" show={view === "applications"}>
        <ScoutApplications />
      </Section>

      <Section title="Model applications" show={view === "applications"}>
        {applications.length === 0 ? <Empty>No applications yet.</Empty> : (
          <div className="grid gap-4">
            {applications.map((a) => (
              <div key={a.id} className="border border-border">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 p-4 md:p-5">
                  <div className="min-w-0">
                    <p className="brew-display truncate text-lg">{a.full_name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[a.created_at?.slice(0, 10), a.age ? `Age ${a.age}` : null, a.city, a.status]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="mt-1 break-all text-xs text-muted-foreground">{a.email}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => viewApplication(a)}
                      className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                    >
                      {openApp === a.id ? "Close" : "Review"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteApplication(a.id, a.full_name)}
                      className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] text-destructive underline underline-offset-4 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {openApp === a.id && (
                  <div className="border-t border-border bg-muted/30 p-4 md:p-6">

                      <div className="grid gap-6 md:grid-cols-2">
                        {[
                          { label: "Headshot", web: a.headshot_url, original: a.headshot_original_url },
                          { label: "Full length", web: a.fullbody_url, original: a.fullbody_original_url },
                        ].map((photo) => (
                          <div key={photo.label}>
                            <p className="brew-eyebrow opacity-60">{photo.label}</p>
                            {photo.web && photoUrls[photo.web] ? (
                              <img
                                src={photoUrls[photo.web]!}
                                alt={`${a.full_name} ${photo.label.toLowerCase()}`}
                                className="mt-2 h-80 w-full border border-border object-cover"
                                loading="lazy"
                              />
                            ) : (
                              <p className="mt-2 text-xs text-muted-foreground">Loading photo…</p>
                            )}
                            {photo.original && photoUrls[photo.original] ? (
                              <a
                                href={photoUrls[photo.original]!}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-block text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                              >
                                Original file
                              </a>
                            ) : null}
                          </div>
                        ))}
                      </div>

                      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 md:grid-cols-4">
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Received</dt><dd>{a.created_at ? new Date(a.created_at).toLocaleString() : "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Status</dt><dd>{a.status}</dd></div>
                        <div>
                          <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Email</dt>
                          <dd><a href={`mailto:${a.email}`} className="break-all underline underline-offset-4">{a.email}</a></dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Phone</dt>
                          <dd>{a.phone ? <a href={`tel:${a.phone}`} className="underline underline-offset-4">{a.phone}</a> : "-"}</dd>
                        </div>
                        {a.guardian_full_name && <>
                          <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Guardian full name</dt><dd>{a.guardian_full_name}</dd></div>
                          <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Guardian email</dt><dd className="break-all">{a.guardian_email}</dd></div>
                          <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Guardian phone</dt><dd>{a.guardian_phone}</dd></div>
                          <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Guardian consent</dt><dd>{a.guardian_consent ? 'Confirmed' : 'Not provided'}</dd></div>
                        </>}
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Age</dt><dd>{a.age || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Date of birth</dt><dd>{a.date_of_birth || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Gender</dt><dd>{a.gender || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">City</dt><dd>{a.city || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Country</dt><dd>{a.country || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Height</dt><dd>{a.height || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Bust / chest</dt><dd>{a.bust || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Waist</dt><dd>{a.waist || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Hips</dt><dd>{a.hips || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Shoe</dt><dd>{a.shoe || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Hair</dt><dd>{a.hair || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Eyes</dt><dd>{a.eyes || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Instagram</dt><dd>{a.instagram || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">TikTok</dt><dd>{a.tiktok || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Languages</dt><dd>{a.languages || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Previous agency</dt><dd>{a.prior_agency || "-"}</dd></div>
                        <div><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Availability</dt><dd>{a.availability || "-"}</dd></div>
                        <div className="md:col-span-2">
                          <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Portfolio link</dt>
                          <dd>{a.profile_url ? <a href={a.profile_url} target="_blank" rel="noreferrer" className="break-all underline underline-offset-4">{a.profile_url}</a> : "-"}</dd>
                        </div>
                        {a.extra_urls?.length ? (
                          <div className="md:col-span-4">
                            <dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Additional links</dt>
                            <dd className="flex flex-col gap-1">
                              {a.extra_urls.map((u) => (
                                <a key={u} href={u} target="_blank" rel="noreferrer" className="break-all underline underline-offset-4">{u}</a>
                              ))}
                            </dd>
                          </div>
                        ) : null}
                        <div className="md:col-span-4"><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Experience</dt><dd className="whitespace-pre-wrap">{a.experience || "-"}</dd></div>
                        <div className="md:col-span-4"><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">About me</dt><dd className="whitespace-pre-wrap">{a.motivation || "-"}</dd></div>
                        <div className="md:col-span-4"><dt className="text-xs uppercase tracking-[0.15em] text-muted-foreground">Internal notes</dt><dd className="whitespace-pre-wrap">{a.admin_notes || "-"}</dd></div>
                      </dl>

                      <form onSubmit={(e) => saveApplication(e, a.id)} className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                        <p className="brew-eyebrow opacity-60 md:col-span-3">Edit application</p>
                        <select name="status" aria-label="Application status" defaultValue={a.status} className={fieldClass}>
                          {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <input name="full_name" aria-label="Full name" placeholder="Full name" defaultValue={a.full_name ?? ""} className={fieldClass} />
                        <input name="email" type="email" aria-label="Email" placeholder="Email" defaultValue={a.email ?? ""} className={fieldClass} />
                        <input name="phone" aria-label="Phone" placeholder="Phone" defaultValue={a.phone ?? ""} className={fieldClass} />
                        <input name="age" aria-label="Age" placeholder="Age" defaultValue={a.age ?? ""} className={fieldClass} />
                        <input name="date_of_birth" type="date" aria-label="Date of birth" defaultValue={a.date_of_birth ?? ""} className={fieldClass} />
                        {(a.guardian_full_name || isMinor(a.age ?? undefined, a.date_of_birth ?? undefined)) && <>
                          <input name="guardian_full_name" required minLength={2} maxLength={200} aria-label="Guardian full name" placeholder="Guardian full name" defaultValue={a.guardian_full_name ?? ""} className={fieldClass} />
                          <input name="guardian_email" type="email" required maxLength={200} aria-label="Guardian email" placeholder="Guardian email" defaultValue={a.guardian_email ?? ""} className={fieldClass} />
                          <input name="guardian_phone" type="tel" required minLength={5} maxLength={60} aria-label="Guardian phone" placeholder="Guardian phone" defaultValue={a.guardian_phone ?? ""} className={fieldClass} />
                        </>}
                        <input name="gender" aria-label="Gender" placeholder="Gender" defaultValue={a.gender ?? ""} className={fieldClass} />
                        <input name="city" aria-label="City" placeholder="City" defaultValue={a.city ?? ""} className={fieldClass} />
                        <input name="country" aria-label="Country" placeholder="Country" defaultValue={a.country ?? ""} className={fieldClass} />
                        <input name="height" aria-label="Height" placeholder="Height" defaultValue={a.height ?? ""} className={fieldClass} />
                        <input name="bust" aria-label="Bust or chest" placeholder="Bust / chest" defaultValue={a.bust ?? ""} className={fieldClass} />
                        <input name="waist" aria-label="Waist" placeholder="Waist" defaultValue={a.waist ?? ""} className={fieldClass} />
                        <input name="hips" aria-label="Hips" placeholder="Hips" defaultValue={a.hips ?? ""} className={fieldClass} />
                        <input name="shoe" aria-label="Shoe size" placeholder="Shoe size" defaultValue={a.shoe ?? ""} className={fieldClass} />
                        <input name="hair" aria-label="Hair" placeholder="Hair" defaultValue={a.hair ?? ""} className={fieldClass} />
                        <input name="eyes" aria-label="Eyes" placeholder="Eyes" defaultValue={a.eyes ?? ""} className={fieldClass} />
                        <input name="instagram" aria-label="Instagram" placeholder="Instagram" defaultValue={a.instagram ?? ""} className={fieldClass} />
                        <input name="tiktok" aria-label="TikTok" placeholder="TikTok" defaultValue={a.tiktok ?? ""} className={fieldClass} />
                        <input name="languages" aria-label="Languages" placeholder="Languages" defaultValue={a.languages ?? ""} className={fieldClass} />
                        <input name="prior_agency" aria-label="Previous agency" placeholder="Previous agency" defaultValue={a.prior_agency ?? ""} className={fieldClass} />
                        <input name="availability" aria-label="Availability" placeholder="Availability" defaultValue={a.availability ?? ""} className={fieldClass} />
                        <input name="profile_url" aria-label="Portfolio link" placeholder="Portfolio link" defaultValue={a.profile_url ?? ""} className={`${fieldClass} md:col-span-2`} />
                        <textarea name="experience" aria-label="Experience" placeholder="Experience" defaultValue={a.experience ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-3`} />
                        <textarea name="motivation" aria-label="About me" placeholder="About me" defaultValue={a.motivation ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-3`} />
                        <textarea name="admin_notes" aria-label="Notes" placeholder="Internal notes" defaultValue={a.admin_notes ?? ""} className={`${fieldClass} h-24 py-3 md:col-span-3`} />
                        <button type="submit" disabled={busy} className={btnClass}>Save application</button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => approveApplication(a)}
                          className="h-11 border border-foreground px-6 text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-70 disabled:opacity-50"
                        >
                          Approve into profile
                        </button>
                      </form>

                  </div>
                )}
              </div>
            ))}
          </div>

        )}
      </Section>

      <Section title="Create model profile" show={view === "models"}>
        <form onSubmit={addModel} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <input name="name" required placeholder="Full name" aria-label="Full name" className={fieldClass} />
          <select name="location" aria-label="Location" className={fieldClass} defaultValue="Accra">
            <option>Accra</option>
            <option>Cape Town</option>
            <option>Johannesburg</option>
            <option>Other</option>
          </select>
          <select
            name="category"
            aria-label="Category"
            className={fieldClass}
            value={newModelCategory}
            onChange={(e) => setNewModelCategory(e.target.value)}
          >
            <option value="Women">Women</option>
            <option value="Men">Men</option>
          </select>
          <input name="age" placeholder="Age" aria-label="Age" className={fieldClass} />
          <input name="height" placeholder="Height" aria-label="Height" className={fieldClass} />
          <input
            name="bust"
            placeholder={measurementLabels([newModelCategory]).bust}
            aria-label={measurementLabels([newModelCategory]).bust}
            className={fieldClass}
          />
          <input name="waist" placeholder="Waist" aria-label="Waist" className={fieldClass} />
          <input name="hips" placeholder="Hips" aria-label="Hips" className={fieldClass} />
          <input
            name="dress_size"
            placeholder={measurementLabels([newModelCategory]).dress}
            aria-label={measurementLabels([newModelCategory]).dress}
            className={fieldClass}
          />
          <input name="instagram" placeholder="Instagram handle" aria-label="Instagram handle" className={fieldClass} />
          <input name="user_id" placeholder="Login user ID (optional)" aria-label="Login user ID" className={fieldClass} />
          <label className="flex items-center gap-3 px-1 text-xs uppercase tracking-[0.15em]">
            <input type="checkbox" name="published" className="h-4 w-4" />
            Publish now
          </label>
          <label className="flex items-center gap-3 px-1 text-xs uppercase tracking-[0.15em]">
            <input type="checkbox" name="new_face" className="h-4 w-4" />
            New face
          </label>
          <button type="submit" disabled={busy} className={`${btnClass} md:col-span-2`}>Create</button>
        </form>
      </Section>



      <Section title="Model accounts" show={view === "settings"}>
        <form onSubmit={linkAccount} className="grid gap-3 border border-border p-6 md:grid-cols-3">
          <select name="user_id" required aria-label="Registered account" className={fieldClass}>
            <option value="">Registered account…</option>
            {unlinkedProfiles.map((p) => (
              <option key={p.id} value={p.id}>{p.email ?? p.full_name ?? p.id}</option>
            ))}
          </select>
          <select name="model_id" required aria-label="Model profile" className={fieldClass}>
            <option value="">Model profile…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <button type="submit" disabled={busy} className={btnClass}>Link account</button>
        </form>
        <div className="mt-4">
          {models.length === 0 ? <Empty>No model profiles yet.</Empty> : (
            <Table head={["Model", "Linked account", "", ""]}>
              {models.map((m) => (
                <tr key={m.id} className="border-t border-border">
                  <Td>
                    <Link to="/admin/models/$id" params={{ id: m.id }} className="underline underline-offset-4">
                      {m.name}
                    </Link>
                  </Td>
                  <Td>{accountLabel(m.user_id)}</Td>
                  <Td>
                    {m.user_id ? (
                      <button
                        type="button"
                        onClick={() => unlinkAccount(m.id)}
                        className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                      >
                        Unlink
                      </button>
                    ) : ", "}
                  </Td>
                  <Td>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => deleteModel(m.id, m.name)}
                      className="text-xs uppercase tracking-[0.15em] text-destructive underline underline-offset-4 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </Td>
                </tr>
              ))}
            </Table>
          )}
        </div>
      </Section>

      <Section title="Model profiles, content editor" show={view === "models"}>
        <div className="border border-border p-6">
          <select
            aria-label="Model to edit"
            value={cmsModel}
            onChange={(e) => setCmsModel(e.target.value)}
            className={fieldClass}
          >
            <option value="">Select a model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>

          {selectedCmsModel ? (
            <form key={selectedCmsModel.id} onSubmit={(e) => saveModelProfile(e, selectedCmsModel.id)} className="mt-4 grid gap-3 md:grid-cols-4">
              <input name="name" required placeholder="Name" aria-label="Name" defaultValue={selectedCmsModel.name} className={fieldClass} />
              <input name="slug" placeholder="URL slug" aria-label="URL slug" defaultValue={selectedCmsModel.slug} className={fieldClass} />
              <input name="email" type="email" placeholder="Login email (model signs up with this)" aria-label="Model login email" defaultValue={(selectedCmsModel as { email?: string | null }).email ?? ""} className={`${fieldClass} md:col-span-2`} />
              <select name="location" aria-label="Location" defaultValue={selectedCmsModel.location} className={fieldClass}>
                <option>Accra</option>
                <option>Cape Town</option>
                <option>Johannesburg</option>
                <option>Other</option>
              </select>
              <input
                name="categories"
                placeholder="Categories (comma separated)"
                aria-label="Categories"
                value={cmsCategories[selectedCmsModel.id] ?? selectedCmsModel.categories.join(", ")}
                onChange={(e) => setCmsCategories((prev) => ({ ...prev, [selectedCmsModel.id]: e.target.value }))}
                className={fieldClass}
              />
              <input name="cover_image" placeholder="Cover image URL" aria-label="Cover image URL" defaultValue={selectedCmsModel.cover_image ?? ""} className={`${fieldClass} md:col-span-4`} />
              <input name="age" placeholder="Age" aria-label="Age" defaultValue={selectedCmsModel.age ?? ""} className={fieldClass} />
              <input name="height" placeholder="Height" aria-label="Height" defaultValue={selectedCmsModel.height ?? ""} className={fieldClass} />
              <input
                name="bust"
                placeholder={cmsLabels.bust}
                aria-label={cmsLabels.bust}
                defaultValue={selectedCmsModel.bust ?? ""}
                className={fieldClass}
              />
              <input name="waist" placeholder="Waist" aria-label="Waist" defaultValue={selectedCmsModel.waist ?? ""} className={fieldClass} />
              <input name="hips" placeholder="Hips" aria-label="Hips" defaultValue={selectedCmsModel.hips ?? ""} className={fieldClass} />
              <input name="shoe" placeholder="Shoe" aria-label="Shoe" defaultValue={selectedCmsModel.shoe ?? ""} className={fieldClass} />
              <input
                name="dress_size"
                placeholder={cmsLabels.dress}
                aria-label={cmsLabels.dress}
                defaultValue={selectedCmsModel.dress_size ?? ""}
                className={fieldClass}
              />
              <input name="hair" placeholder="Hair" aria-label="Hair" defaultValue={selectedCmsModel.hair ?? ""} className={fieldClass} />
              <input name="eyes" placeholder="Eyes" aria-label="Eyes" defaultValue={selectedCmsModel.eyes ?? ""} className={fieldClass} />
              <input name="instagram" placeholder="Instagram" aria-label="Instagram" defaultValue={selectedCmsModel.instagram ?? ""} className={fieldClass} />
              <input name="tiktok" placeholder="TikTok" aria-label="TikTok" defaultValue={selectedCmsModel.tiktok ?? ""} className={fieldClass} />
              <input name="youtube" placeholder="YouTube" aria-label="YouTube" defaultValue={selectedCmsModel.youtube ?? ""} className={fieldClass} />
              <input name="x_url" placeholder="X (Twitter)" aria-label="X" defaultValue={selectedCmsModel.x_url ?? ""} className={fieldClass} />
              <input name="facebook" placeholder="Facebook" aria-label="Facebook" defaultValue={selectedCmsModel.facebook ?? ""} className={fieldClass} />
              <input name="website" placeholder="Website" aria-label="Website" defaultValue={selectedCmsModel.website ?? ""} className={fieldClass} />
              <input name="video_url" placeholder="Video link (YouTube, Vimeo or MP4)" aria-label="Video link" defaultValue={selectedCmsModel.video_url ?? ""} className={`${fieldClass} md:col-span-4`} />
              <select name="availability" aria-label="Availability" defaultValue={selectedCmsModel.availability} className={fieldClass}>
                <option value="available">available</option>
                <option value="on job">on job</option>
                <option value="unavailable">unavailable</option>
              </select>
              <textarea name="bio" placeholder="Bio" aria-label="Bio" defaultValue={selectedCmsModel.bio ?? ""} className={`${fieldClass} h-28 py-3 md:col-span-4`} />
              <input name="sort_order" type="number" placeholder="Homepage order" aria-label="Homepage order" defaultValue={String(selectedCmsModel.sort_order)} className={fieldClass} />
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.15em]">
                <input type="checkbox" name="published" defaultChecked={selectedCmsModel.published} /> Published
              </label>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.15em]">
                <input type="checkbox" name="featured" defaultChecked={selectedCmsModel.featured} /> Featured
              </label>
              <label className="flex items-center gap-2 text-xs uppercase tracking-[0.15em]">
                <input type="checkbox" name="new_face" defaultChecked={selectedCmsModel.new_face} /> New face
              </label>
              <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>Save profile</button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Choose a model to edit their public profile content.</p>
          )}
        </div>
      </Section>

      <Section title="Homepage Models grid" show={view === "models"}>
        <p className="mb-4 text-sm text-muted-foreground">
          Only the published models you switch to "On homepage" appear in the homepage grid, up to 12, in this order. Lower numbers appear first. If none are chosen, the first 12 published models are used.
        </p>
        {models.length === 0 ? <Empty>No model profiles yet.</Empty> : (
          <Table head={["Order", "Model", "Location", "Visibility", "On homepage", "New face", ""]}>
            {[...models].sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)).map((m) => (
              <tr key={m.id} className="border-t border-border">
                <Td>
                  <input
                    type="number"
                    aria-label={`Order for ${m.name}`}
                    defaultValue={String(m.sort_order)}
                    onBlur={(e) => {
                      const v = Number(e.target.value || 0);
                      if (v !== m.sort_order) patchModel(m.id, { sort_order: v });
                    }}
                    className="h-9 w-20 border border-border bg-background px-2 text-sm"
                  />
                </Td>
                <Td>{m.name}{m.featured && m.published ? <span className="ml-2 text-[10px] uppercase tracking-[0.2em] opacity-50">grid</span> : null}</Td>
                <Td>{m.location}</Td>
                <Td>
                  <button
                    type="button"
                    onClick={() => patchModel(m.id, { published: !m.published })}
                    className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                  >
                    {m.published ? "Published" : "Hidden"}
                  </button>
                </Td>
                <Td>
                  <button
                    type="button"
                    aria-label={`${m.featured ? "Remove" : "Add"} ${m.name} on the homepage grid`}
                    onClick={() => patchModel(m.id, { featured: !m.featured })}
                    className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                  >
                    {m.featured ? "Shown" : "Not shown"}
                  </button>
                </Td>
                <Td>
                  <button
                    type="button"
                    onClick={() => patchModel(m.id, { new_face: !m.new_face })}
                    className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                  >
                    {m.new_face ? "Yes" : "No"}
                  </button>
                </Td>

                <Td>
                  <button
                    type="button"
                    onClick={() => setCmsModel(m.id)}
                    className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                  >
                    Edit
                  </button>
                </Td>
              </tr>
            ))}
          </Table>
        )}
      </Section>

      <Section title="Model gallery" show={view === "portfolio"}>
        {models.length === 0 ? (
          <Empty>Add a model profile to manage their gallery.</Empty>
        ) : (
          <div className="space-y-6">
            <label className="block">
              <span className="brew-eyebrow opacity-60">Model</span>
              <select
                value={galleryModel}
                onChange={(e) => setGalleryModel(e.target.value)}
                aria-label="Model gallery"
                className="mt-2 h-12 w-full max-w-sm border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
              >
                <option value="">Select a model…</option>
                {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            {selectedGalleryModel ? (
              <ModelGalleryManager
                key={selectedGalleryModel.id}
                modelId={selectedGalleryModel.id}
                modelName={selectedGalleryModel.name}
              />
            ) : (
              <Empty>Select a model to upload and order the photos shown on their public profile.</Empty>
            )}
          </div>
        )}
      </Section>

      <Section title="Our Work projects" show={view === "portfolio"}>
        <WorkProjectsManager />
      </Section>

      <Section title="Agency numbers" show={view === "analytics"}>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-background"><StatCard label="Models" value={String(models.length)} hint={`${activeModels} published`} /></div>
          <div className="bg-background"><StatCard label="New applications" value={String(pendingApps.length)} hint={`${applications.length} total`} /></div>
          <div className="bg-background"><StatCard label="Approved applications" value={String(applications.filter((a) => a.status === "approved").length)} /></div>
          <div className="bg-background"><StatCard label="Jobs" value={String(data.jobs.length)} hint={`${upcomingJobs.length} upcoming`} /></div>
          <div className="bg-background"><StatCard label="Completed jobs" value={String(completedJobs.length)} /></div>
          <div className="bg-background"><StatCard label="Payments recorded" value={String(data.payments.length)} hint={`${pendingPayments.length} pending`} /></div>
          <div className="bg-background"><StatCard label="Paid out" value={paidTotal.toLocaleString("en-US")} hint="Mixed currencies" /></div>
          <div className="bg-background"><StatCard label="Booking enquiries" value={String(bookings.length)} hint={`${openBookings.length} open`} /></div>
        </div>
      </Section>

      <Section title="SEO opportunities" show={view === "analytics"}>

        <SeoOpportunities />
      </Section>

      <Section title="Model calendars" show={view === "models"}>

        {models.length === 0 ? (
          <Empty>Add a model profile to view calendars.</Empty>
        ) : (
          <div className="space-y-6">
            <label className="block">
              <span className="brew-eyebrow opacity-60">Model</span>
              <select
                value={calendarModel}
                onChange={(e) => setCalendarModel(e.target.value)}
                aria-label="Model calendar"
                className="mt-2 h-12 w-full max-w-sm border border-border bg-background px-4 text-sm outline-none focus:border-foreground"
              >
                <option value="">Select a model…</option>
                {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </label>
            {selectedCalendarModel ? (
              <ShootCalendar
                key={selectedCalendarModel.id}
                modelId={selectedCalendarModel.id}
                viewerRole="admin"
                emptyLabel={`No booked days for ${selectedCalendarModel.name} yet.`}
              />
            ) : (
              <Empty>Select a model to see their booked days, blocked dates and shoot history.</Empty>
            )}
          </div>
        )}
      </Section>

      <Section title="Bank details" show={view === "payments"}>

        <div className="border border-border p-6">
          <select
            aria-label="Model for bank details"
            value={bankModel}
            onChange={(e) => setBankModel(e.target.value)}
            className={fieldClass}
          >
            <option value="">Select a model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>

          {selectedBankModel ? (
            <form key={selectedBankModel.id} onSubmit={saveBankDetails} className="mt-4 grid gap-3 md:grid-cols-3">
              <input type="hidden" name="model_id" value={selectedBankModel.id} />
              <input name="bank_name" placeholder="Bank name" aria-label="Bank name" defaultValue={selectedBankDetails?.bank_name ?? ""} className={fieldClass} />
              <input name="bank_account_name" placeholder="Account name" aria-label="Account name" defaultValue={selectedBankDetails?.bank_account_name ?? ""} className={fieldClass} />
              <input name="bank_account_number" placeholder="Account number" aria-label="Account number" defaultValue={selectedBankDetails?.bank_account_number ?? ""} className={fieldClass} />
              <input name="bank_branch_code" placeholder="Branch / sort code" aria-label="Branch code" defaultValue={selectedBankDetails?.bank_branch_code ?? ""} className={fieldClass} />
              <input name="mobile_money_number" placeholder="Mobile money number" aria-label="Mobile money number" defaultValue={selectedBankDetails?.mobile_money_number ?? ""} className={fieldClass} />
              <input name="payout_notes" placeholder="Payout notes" aria-label="Payout notes" defaultValue={selectedBankDetails?.payout_notes ?? ""} className={fieldClass} />
              <button type="submit" disabled={busy} className={`${btnClass} md:col-span-3`}>Save bank details</button>
            </form>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Choose a model to record or update payout details.</p>
          )}
        </div>
      </Section>

      <Section title="Add job" show={view === "jobs"}>
        <form onSubmit={addJob} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <select name="model_id" required aria-label="Model" className={fieldClass}>
            <option value="">Model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input name="title" required placeholder="Job title" aria-label="Job title" className={fieldClass} />
          <input name="client" placeholder="Client" aria-label="Client" className={fieldClass} />
          <input name="location" placeholder="Location" aria-label="Job location" className={fieldClass} />
          <input name="job_date" type="date" aria-label="Job date" className={fieldClass} />
          <input name="start_time" type="text" placeholder="Call time, e.g. 9:00 AM" aria-label="Call time" className={fieldClass} />
          <input name="end_time_of_day" type="text" placeholder="Wrap time, e.g. 5:00 PM" aria-label="Wrap time" className={fieldClass} />
          <input name="rate_amount" type="number" min="0" step="0.01" placeholder="Rate" aria-label="Rate" className={fieldClass} />
          <select name="currency" aria-label="Currency" className={fieldClass}>
            {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select name="status" aria-label="Status" className={fieldClass}>
            {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>Add job</button>
        </form>
      </Section>

      <Section title="Jobs" show={view === "jobs"}>
        {data.jobs.length === 0 ? <Empty>No jobs yet.</Empty> : (
          <Table head={["Date", "Time", "Model", "Job", "Client", "Rate", "Status", ""]}>
            {data.jobs.map((j) => (
              <Fragment key={j.id}>
                <tr className="border-t border-border">
                  <Td>{j.job_date ?? "TBC"}</Td>
                  <Td>{[j.start_time, j.end_time_of_day].filter(Boolean).join(" to ") || "TBC"}</Td>
                  <Td>{nameOf(j.model_id)}</Td>
                  <Td>{j.title}</Td>
                  <Td>{j.client ?? ", "}</Td>
                  <Td>{money(Number(j.rate_amount), j.currency)}</Td>
                  <Td>
                    <select
                      aria-label="Job status"
                      value={j.status}
                      onChange={(e) => updateJobStatus(j.id, e.target.value)}
                      className="h-9 border border-border bg-background px-2 text-xs uppercase tracking-[0.15em]"
                    >
                      {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Td>
                  <Td>
                    <div className="flex gap-4 text-xs uppercase tracking-[0.15em]">
                      <button
                        type="button"
                        onClick={() => setEditingJob(editingJob === j.id ? null : j.id)}
                        className="underline underline-offset-4"
                      >
                        {editingJob === j.id ? "Close" : "Edit"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteJob(j.id, j.title)}
                        className="underline underline-offset-4 opacity-70"
                      >
                        Delete
                      </button>
                    </div>
                  </Td>
                </tr>
                {editingJob === j.id && (
                  <tr className="border-t border-border bg-muted/30">
                    <td colSpan={8} className="p-4">
                      <form onSubmit={(e) => updateJob(e, j.id)} className="grid gap-3 md:grid-cols-4">
                        <select name="model_id" required aria-label="Model" defaultValue={j.model_id} className={fieldClass}>
                          {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                        <input name="title" required aria-label="Job title" defaultValue={j.title} className={fieldClass} />
                        <input name="client" placeholder="Client" aria-label="Client" defaultValue={j.client ?? ""} className={fieldClass} />
                        <input name="location" placeholder="Location" aria-label="Job location" defaultValue={j.location ?? ""} className={fieldClass} />
                        <input name="job_date" type="date" aria-label="Job date" defaultValue={j.job_date ?? ""} className={fieldClass} />
                        <input name="end_date" type="date" aria-label="Job end date" defaultValue={j.end_date ?? ""} className={fieldClass} />
                        <input name="start_time" type="text" placeholder="Call time, e.g. 9:00 AM" aria-label="Call time" defaultValue={j.start_time ?? ""} className={fieldClass} />
                        <input name="end_time_of_day" type="text" placeholder="Wrap time, e.g. 5:00 PM" aria-label="Wrap time" defaultValue={j.end_time_of_day ?? ""} className={fieldClass} />
                        <input name="rate_amount" type="number" min="0" step="0.01" aria-label="Rate" defaultValue={String(j.rate_amount)} className={fieldClass} />
                        <select name="currency" aria-label="Currency" defaultValue={j.currency} className={fieldClass}>
                          {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <select name="status" aria-label="Status" defaultValue={j.status} className={fieldClass}>
                          {JOB_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                        <input name="notes" placeholder="Notes" aria-label="Notes" defaultValue={j.notes ?? ""} className={fieldClass} />
                        <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>Save job</button>
                      </form>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}

          </Table>
        )}
      </Section>

      <Section title="Record payment" show={view === "payments"}>
        <form onSubmit={addPayment} className="grid gap-3 border border-border p-6 md:grid-cols-4">
          <select name="model_id" required aria-label="Model" className={fieldClass}>
            <option value="">Model…</option>
            {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select name="job_id" aria-label="Job" className={fieldClass}>
            <option value="">Job (optional)…</option>
            {data.jobs.map((j) => <option key={j.id} value={j.id}>{j.title}, {nameOf(j.model_id)}</option>)}
          </select>
          <input name="amount" type="number" min="0" step="0.01" required placeholder="Amount" aria-label="Amount" className={fieldClass} />
          <select name="currency" aria-label="Currency" className={fieldClass}>
            {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select name="status" aria-label="Payment status" className={fieldClass}>
            {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <input name="paid_at" type="date" aria-label="Paid on" className={fieldClass} />
          <select name="method" aria-label="Payment method" defaultValue="Bank transfer" className={fieldClass}>
            {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <button type="submit" disabled={busy} className={btnClass}>Record</button>
        </form>
      </Section>

      <Section title="Payments" show={view === "payments"}>
        {data.payments.length === 0 ? <Empty>No payments yet.</Empty> : (
          <Table head={["Model", "Amount", "Paid on", "Destination", "Status", "Approval"]}>
            {data.payments.map((p) => (
              <Fragment key={p.id}>
                <tr className="border-t border-border">
                  <Td>{nameOf(p.model_id)}</Td>
                  <Td>{money(Number(p.amount), p.currency)}</Td>
                  <Td>{p.paid_at ?? ", "}</Td>
                  <Td>{p.payout_destination ?? payoutFor(p.model_id) ?? ", "}</Td>
                  <Td>
                    <select
                      aria-label="Payment status"
                      value={p.status}
                      onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                      className="h-9 border border-border bg-background px-2 text-xs uppercase tracking-[0.15em]"
                    >
                      {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Td>
                  <Td>
                    <div className="flex gap-4">
                      {p.approved_at ? (
                        <span className="text-xs uppercase tracking-[0.15em] opacity-70">Approved {p.approved_at.slice(0, 10)}</span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setOpenPayout(openPayout === p.id ? null : p.id)}
                        className="inline-flex min-h-[44px] items-center text-xs uppercase tracking-[0.15em] underline underline-offset-4"
                      >
                        {openPayout === p.id ? "Close" : p.approved_at ? "Edit payout" : "Approve payout"}
                      </button>
                    </div>
                  </Td>
                </tr>
                {openPayout === p.id && (
                  <tr className="border-t border-border bg-muted/30">
                    <td colSpan={6} className="p-6">
                      <form onSubmit={(e) => approvePayment(e, p.id)} className="grid gap-3 md:grid-cols-4">
                        <input name="amount" type="number" min="0" step="0.01" required aria-label="Payout amount" placeholder="Payout amount" defaultValue={String(p.amount)} className={fieldClass} />
                        <select name="currency" aria-label="Payout currency" defaultValue={p.currency} className={fieldClass}>
                          {CURRENCY_CODES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <input name="paid_at" type="date" required aria-label="Payout date" defaultValue={p.paid_at ?? new Date().toISOString().slice(0, 10)} className={fieldClass} />
                        <select name="method" aria-label="Payout method" defaultValue={p.method ?? "Bank transfer"} className={fieldClass}>
                          {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
                        </select>
                        <input name="payout_destination" aria-label="Payout destination" placeholder="Payout destination" defaultValue={p.payout_destination ?? payoutFor(p.model_id)} className={fieldClass} />
                        <button type="submit" disabled={busy} className={`${btnClass} md:col-span-4`}>
                          {p.approved_at ? "Update payout" : "Approve payout"}
                        </button>
                      </form>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}

          </Table>
        )}
      </Section>
      </div>
    </DashboardShell>
  );
}
