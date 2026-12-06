import { getSession } from "./auth/session";

export const API_URL = import.meta.env["VITE_API_URL"] ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function api<T>(
  path: string,
  opts: { method?: string; body?: unknown } = {},
): Promise<T> {
  const session = getSession();
  const res = await fetch(`${API_URL}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      ...(opts.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
    },
    ...(opts.body !== undefined ? { body: JSON.stringify(opts.body) } : {}),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  return data as T;
}

/* ---------- API types ---------- */

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "mother" | "health_worker" | "admin";
  language: "en" | "am" | "om";
};

export type Tip = { en: string; am: string; om: string };

export type PregnancySummary = {
  id: string;
  lmpDate: string;
  dueDate: string;
  week: number;
  dayOfWeek: number;
  daysPregnant: number;
  daysToDue: number;
  trimester: 1 | 2 | 3 | 4;
  trimesterLabel: string;
  progress: number;
  babySize: string;
  tip: Tip;
  suggestedVisits: SuggestedVisit[];
  meds: { name: string; dose: string; time: string }[];
};

export type Notification = {
  id: string;
  kind: "anc" | "med" | "danger";
  title: string;
  body: string;
  created_at: string;
  read_at: string | null;
  unread: boolean;
};

export type FacilityType = "hospital" | "clinic" | "center";
export type Facility = {
  id: string;
  name: string;
  type: FacilityType;
  lat: number;
  lng: number;
  phone: string;
};

export type Appointment = {
  id: string;
  title: string;
  place: string | null;
  date: string;
  time: string | null;
  notes: string | null;
  cancelled: boolean;
  cancelled_at: string | null;
  created_at: string;
};

export type SuggestedVisit = {
  title: string;
  date: string;
  time: string | null;
  isoDate: string;
  suggested: true;
};

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

// "2026-12-09" -> "Dec 9" (for compact date badges).
export function fmtDay(dateStr: string): string {
  return new Date(`${dateStr}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371,
    toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(bLat - aLat),
    dLng = toR(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toR(aLat)) * Math.cos(toR(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
