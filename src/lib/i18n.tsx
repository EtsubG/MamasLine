import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "am" | "om";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromo" },
];

const dict = {
  tagline: { en: "No Mother Left Without Care", am: "እንክብካቤ ያላገኘች እናት አትኖርም", om: "Haati Kunuunsa Malee Hin Hafin" },
  login: { en: "Log in", am: "ግባ", om: "Seeni" },
  register: { en: "Create account", am: "መለያ ፍጠር", om: "Herrega Uumi" },
  email: { en: "Email", am: "ኢሜይል", om: "Imeelii" },
  password: { en: "Password", am: "የይለፍ ቃል", om: "Jecha Iccitii" },
  fullName: { en: "Full name", am: "ሙሉ ስም", om: "Maqaa Guutuu" },
  phone: { en: "Phone (optional)", am: "ስልክ (አማራጭ)", om: "Bilbila (filannoo)" },
  prefLang: { en: "Preferred language", am: "የሚመርጡት ቋንቋ", om: "Afaan Filatame" },
  role: { en: "I am a", am: "እኔ", om: "Ani" },
  mother: { en: "Expectant Mother", am: "ነፍሰ ጡር እናት", om: "Haadha Ulfaa" },
  worker: { en: "Health Worker", am: "የጤና ባለሙያ", om: "Hojjetaa Fayyaa" },
  admin: { en: "Admin", am: "አስተዳዳሪ", om: "Bulchaa" },
  demo: { en: "Quick demo access", am: "ፈጣን ሙከራ", om: "Yaalii Saffisaa" },
  noAccount: { en: "New here?", am: "አዲስ ነዎት?", om: "Haaraa dhaa?" },
  haveAccount: { en: "Already have an account?", am: "መለያ አለዎት?", om: "Herrega qabdaa?" },
  dashboard: { en: "Home", am: "መነሻ", om: "Mana" },
  appointments: { en: "Appointments", am: "ቀጠሮ", om: "Beellama" },
  medications: { en: "Medications", am: "መድኃኒት", om: "Qoricha" },
  map: { en: "Nearby Map", am: "ካርታ", om: "Kaartaa" },
  advisor: { en: "AI Advisor", am: "AI ምክር", om: "Gorsa AI" },
  notifications: { en: "Notifications", am: "ማሳወቂያዎች", om: "Beeksisa" },
  profile: { en: "Profile", am: "መገለጫ", om: "Piroofaayilii" },
  hello: { en: "Good morning", am: "እንደምን አደሩ", om: "Akkam bultan" },
  week: { en: "Week", am: "ሳምንት", om: "Torban" },
  trimester: { en: "Second trimester", am: "ሁለተኛ ሶስት ወር", om: "Kurmaana lammaffaa" },
  daysToDue: { en: "days to due date", am: "ቀናት እስከ መውለጃ", om: "guyyaa hanga da'umsaa" },
  babySize: { en: "Your baby is the size of a papaya", am: "ልጅዎ የፓፓያ ያህል ነው", om: "Daa'imni kee guddina paappaayaa qaba" },
  tip: { en: "Tip: drink 8–10 glasses of water and rest on your left side.", am: "ምክር: 8–10 ብርጭቆ ውሃ ይጠጡ በግራ ጎንዎ ያርፉ።", om: "Gorsa: bishaan burcuqoo 8–10 dhugi, cinaa bitaan boqodhu." },
  sos: { en: "Emergency SOS", am: "ድንገተኛ ጥሪ", om: "Waamicha Hatattamaa" },
  sosInfo: { en: "Heavy bleeding, severe headache, blurred vision, fever or reduced baby movement? Call now.", am: "ከባድ ደም መፍሰስ፣ ራስ ምታት፣ የዓይን ብዥታ፣ ትኩሳት ወይም የልጅ እንቅስቃሴ መቀነስ? አሁን ይደውሉ።", om: "Dhiiga baay'ee, mataa dhukkubbii, ija dimimmisuu, ho'a ykn sochii daa'imaa xiqqaachuu? Amma bilbili." },
  upcoming: { en: "Upcoming ANC visits", am: "የሚመጡ የቅድመ ወሊድ ጉብኝቶች", om: "Daawwannaa ANC dhufan" },
  viewAll: { en: "View all", am: "ሁሉንም ይመልከቱ", om: "Hunda ilaali" },
  nearbyTitle: { en: "Nearby hospitals & health facilities", am: "አቅራቢያ ሆስፒታሎችና ጤና ተቋማት", om: "Hospitaalota fi dhaabbilee fayyaa dhiyoo" },
  locating: { en: "Finding your location…", am: "አካባቢዎን በመፈለግ ላይ…", om: "Bakka kee barbaadaa jira…" },
  locDenied: { en: "Location unavailable — showing Addis Ababa.", am: "አካባቢ አልተገኘም — አዲስ አበባ ይታያል።", om: "Bakki hin argamne — Finfinnee agarsiisaa jira." },
  directions: { en: "Directions", am: "አቅጣጫ", om: "Kallattii" },
  all: { en: "All", am: "ሁሉም", om: "Hunda" },
  hospital: { en: "Hospital", am: "ሆስፒታል", om: "Hospitaala" },
  clinic: { en: "Clinic", am: "ክሊኒክ", om: "Kiliinikii" },
  center: { en: "Health center", am: "ጤና ጣቢያ", om: "Buufata Fayyaa" },
  markRead: { en: "Mark all as read", am: "ሁሉንም እንደተነበበ ምልክት", om: "Hunda akka dubbifametti mallatteessi" },
  settings: { en: "Settings", am: "ቅንብሮች", om: "Qindaa'ina" },
  language: { en: "Language", am: "ቋንቋ", om: "Afaan" },
  notifLang: { en: "Notification language", am: "የማሳወቂያ ቋንቋ", om: "Afaan beeksisaa" },
  pregnancy: { en: "Pregnancy tracker", am: "የእርግዝና መከታተያ", om: "Hordoffii ulfaa" },
  lmp: { en: "Last menstrual period", am: "የመጨረሻ የወር አበባ", om: "Laguu dhumaa" },
  dueDate: { en: "Due date", am: "የመውለጃ ቀን", om: "Guyyaa da'umsaa" },
  privacy: { en: "Data & privacy", am: "መረጃ እና ግላዊነት", om: "Daataa fi dhuunfaa" },
  shareData: { en: "Share my records with my health worker", am: "መረጃዬን ለጤና ባለሙያዬ አጋራ", om: "Galmee koo hojjetaa fayyaa kootiif qoodi" },
  emailAlerts: { en: "Email reminders", am: "የኢሜይል ማስታወሻ", om: "Yaadachiisa imeelii" },
  darkMode: { en: "Dark mode", am: "ጨለማ ገጽታ", om: "Haala dukkanaa" },
  save: { en: "Save changes", am: "ለውጦችን አስቀምጥ", om: "Jijjiirama olkaa'i" },
  logout: { en: "Log out", am: "ውጣ", om: "Ba'i" },
  takeNow: { en: "Today", am: "ዛሬ", om: "Har'a" },
} satisfies Record<string, Record<Lang, string>>;

export type TKey = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }>({
  lang: "en",
  setLang: () => {},
  t: (k) => dict[k].en,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("ml-lang");
    if (saved === "en" || saved === "am" || saved === "om") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("ml-lang", l);
  };
  return <Ctx.Provider value={{ lang, setLang, t: (k) => dict[k][lang] }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
