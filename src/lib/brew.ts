export const AGENCY = "BREW MODEL MANAGEMENT";

export const CATEGORIES = [
  "Women",
  "Men",
  "New Faces",
  "Commercial",
  "Editorial",
] as const;

export const LOCATIONS = ["Accra", "Cape Town", "Johannesburg", "Other"] as const;

export const PROJECT_TYPES = [
  "Campaign",
  "Editorial",
  "Commercial",
  "Runway",
  "Social Media",
  "Film",
  "Other",
] as const;

export const CURRENCIES = [
  { code: "USD", label: "USD", symbol: "$" },
  { code: "GHS", label: "GHS", symbol: "GH₵" },
  { code: "ZAR", label: "ZAR", symbol: "R" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

const BUDGET_TIERS_USD = [1000, 5000, 15000, 50000];
const RATES: Record<CurrencyCode, number> = { USD: 1, GHS: 12, ZAR: 18 };

function fmt(symbol: string, amount: number) {
  return `${symbol}${amount.toLocaleString("en-US")}`;
}

export function budgetRangesFor(currency: CurrencyCode): string[] {
  const c = CURRENCIES.find((x) => x.code === currency) ?? CURRENCIES[0];
  const tiers = BUDGET_TIERS_USD.map((t) => t * RATES[c.code]);
  return [
    `Under ${fmt(c.symbol, tiers[0]!)}`,
    `${fmt(c.symbol, tiers[0]!)} - ${fmt(c.symbol, tiers[1]!)}`,
    `${fmt(c.symbol, tiers[1]!)} - ${fmt(c.symbol, tiers[2]!)}`,
    `${fmt(c.symbol, tiers[2]!)} - ${fmt(c.symbol, tiers[3]!)}`,
    `${fmt(c.symbol, tiers[3]!)}+`,
    "To be discussed",
  ];
}

export const BUDGET_RANGES = budgetRangesFor("USD");


export const BOOKING_STATUSES = [
  "new",
  "contacted",
  "pending",
  "confirmed",
  "completed",
  "cancelled",
] as const;

export const APPLICATION_STATUSES = ["new", "reviewing", "approved", "rejected"] as const;

export const AVAILABILITY = [
  { value: "available", label: "Available" },
  { value: "limited", label: "Limited Availability" },
  { value: "unavailable", label: "Unavailable" },
] as const;

export const IMAGE_KINDS = ["portrait", "full body", "editorial", "campaign", "polaroid"] as const;

export const CONTACT_CATEGORIES = [
  "General enquiry",
  "Model booking",
  "Model application",
  "Partnership",
  "Media",
  "Other",
] as const;

export function availabilityLabel(value: string) {
  return AVAILABILITY.find((a) => a.value === value)?.label ?? "Available";
}

export function publicAvailability(value: string) {
  return value === "unavailable" ? "CURRENTLY UNAVAILABLE" : "AVAILABLE FOR BOOKINGS";
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

export type PublicModel = {
  id: string;
  slug: string;
  name: string;
  categories: string[];
  location: string;
  bio: string | null;
  cover_image: string | null;
  height: string | null;
  bust: string | null;
  waist: string | null;
  hips: string | null;
  shoe: string | null;
  hair: string | null;
  eyes: string | null;
  dress_size: string | null;
  age: string | null;
  instagram: string | null;
  tiktok: string | null;
  availability: string;
  show_availability: boolean;
  featured: boolean;
  new_face: boolean;
  sort_order: number;
};

export function isMenModel(categories: readonly string[] | null | undefined) {
  return (categories ?? []).some((c) => {
    const v = c.trim().toLowerCase();
    return v === "men" || v === "male" || v === "man";
  });
}

export function measurementLabels(categories: readonly string[] | null | undefined) {
  return isMenModel(categories)
    ? { bust: "Chest", dress: "Suit size", dressShort: "Suit" }
    : { bust: "Bust", dress: "Dress size", dressShort: "Dress" };
}
