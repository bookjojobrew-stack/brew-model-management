export const AGENCY = "BREW MODEL MANAGEMENT";

export const CATEGORIES = [
  "Women",
  "Men",
  "New Faces",
  "Commercial",
  "Editorial",
] as const;

export const LOCATIONS = ["Accra", "Cape Town", "Other"] as const;

export const PROJECT_TYPES = [
  "Campaign",
  "Editorial",
  "Commercial",
  "Runway",
  "Social Media",
  "Film",
  "Other",
] as const;

export const BUDGET_RANGES = [
  "Under $1,000",
  "$1,000 – $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+",
  "To be discussed",
] as const;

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
