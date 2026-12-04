export type FacilityType = "hospital" | "clinic" | "center";
export type Facility = {
  id: string;
  name: string;
  type: FacilityType;
  dLat: number;
  dLng: number;
  phone: string;
};

// Sample facilities placed relative to the user's location (frontend layout only).
export const facilities: Facility[] = [
  {
    id: "1",
    name: "St. Paul's Hospital",
    type: "hospital",
    dLat: 0.012,
    dLng: -0.008,
    phone: "+251 11 275 0125",
  },
  {
    id: "2",
    name: "Tikur Anbessa Hospital",
    type: "hospital",
    dLat: -0.018,
    dLng: 0.014,
    phone: "+251 11 551 1211",
  },
  {
    id: "3",
    name: "Bole Health Center",
    type: "center",
    dLat: 0.006,
    dLng: 0.011,
    phone: "+251 11 661 2233",
  },
  {
    id: "4",
    name: "Hiwot Maternal Clinic",
    type: "clinic",
    dLat: -0.004,
    dLng: -0.006,
    phone: "+251 91 123 4567",
  },
  {
    id: "5",
    name: "Arada Health Center",
    type: "center",
    dLat: 0.021,
    dLng: 0.019,
    phone: "+251 11 157 8890",
  },
  {
    id: "6",
    name: "Selam Family Clinic",
    type: "clinic",
    dLat: -0.011,
    dLng: -0.02,
    phone: "+251 92 765 4321",
  },
];

export const visits = [
  {
    title: "ANC visit 4 — check-up & ultrasound",
    place: "Bole Health Center",
    date: "Dec 9",
    time: "09:30",
  },
  { title: "Blood test (Hb, sugar)", place: "St. Paul's Hospital", date: "Dec 16", time: "11:00" },
  { title: "ANC visit 5", place: "Bole Health Center", date: "Jan 6", time: "10:00" },
];

export const meds = [
  { name: "Iron + Folic acid", dose: "1 tablet", time: "08:00" },
  { name: "Calcium", dose: "500 mg", time: "20:00" },
];

export type Notif = {
  id: string;
  kind: "anc" | "med" | "danger";
  title: string;
  body: string;
  time: string;
  unread: boolean;
};
export const notifications: Notif[] = [
  {
    id: "n1",
    kind: "anc",
    title: "ANC visit tomorrow",
    body: "Bole Health Center at 09:30. Bring your ANC card.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n2",
    kind: "med",
    title: "Time for Iron + Folic acid",
    body: "Take 1 tablet with water after breakfast.",
    time: "5h ago",
    unread: true,
  },
  {
    id: "n3",
    kind: "danger",
    title: "Know the danger signs",
    body: "Severe headache or blurred vision needs urgent care.",
    time: "1d ago",
    unread: true,
  },
  {
    id: "n4",
    kind: "med",
    title: "Calcium reminder",
    body: "Take 500 mg in the evening.",
    time: "2d ago",
    unread: false,
  },
];

export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371,
    toR = (d: number) => (d * Math.PI) / 180;
  const dLat = toR(bLat - aLat),
    dLng = toR(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toR(aLat)) * Math.cos(toR(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
