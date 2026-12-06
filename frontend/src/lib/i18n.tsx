import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "am" | "om";
export const LANGS: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromo" },
];

const dict = {
  tagline: {
    en: "No Mother Left Without Care",
    am: "እንክብካቤ ያላገኘች እናት አትኖርም",
    om: "Haati Kunuunsa Malee Hin Hafin",
  },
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
  babySize: {
    en: "Your baby is the size of a papaya",
    am: "ልጅዎ የፓፓያ ያህል ነው",
    om: "Daa'imni kee guddina paappaayaa qaba",
  },
  tip: {
    en: "Tip: drink 8–10 glasses of water and rest on your left side.",
    am: "ምክር: 8–10 ብርጭቆ ውሃ ይጠጡ በግራ ጎንዎ ያርፉ።",
    om: "Gorsa: bishaan burcuqoo 8–10 dhugi, cinaa bitaan boqodhu.",
  },
  sos: { en: "Emergency SOS", am: "ድንገተኛ ጥሪ", om: "Waamicha Hatattamaa" },
  sosInfo: {
    en: "Heavy bleeding, severe headache, blurred vision, fever or reduced baby movement? Call now.",
    am: "ከባድ ደም መፍሰስ፣ ራስ ምታት፣ የዓይን ብዥታ፣ ትኩሳት ወይም የልጅ እንቅስቃሴ መቀነስ? አሁን ይደውሉ።",
    om: "Dhiiga baay'ee, mataa dhukkubbii, ija dimimmisuu, ho'a ykn sochii daa'imaa xiqqaachuu? Amma bilbili.",
  },
  upcoming: { en: "Upcoming ANC visits", am: "የሚመጡ የቅድመ ወሊድ ጉብኝቶች", om: "Daawwannaa ANC dhufan" },
  viewAll: { en: "View all", am: "ሁሉንም ይመልከቱ", om: "Hunda ilaali" },
  nearbyTitle: {
    en: "Nearby hospitals & health facilities",
    am: "አቅራቢያ ሆስፒታሎችና ጤና ተቋማት",
    om: "Hospitaalota fi dhaabbilee fayyaa dhiyoo",
  },
  locating: {
    en: "Finding your location…",
    am: "አካባቢዎን በመፈለግ ላይ…",
    om: "Bakka kee barbaadaa jira…",
  },
  locDenied: {
    en: "Location unavailable — showing Addis Ababa.",
    am: "አካባቢ አልተገኘም — አዲስ አበባ ይታያል።",
    om: "Bakki hin argamne — Finfinnee agarsiisaa jira.",
  },
  directions: { en: "Directions", am: "አቅጣጫ", om: "Kallattii" },
  all: { en: "All", am: "ሁሉም", om: "Hunda" },
  hospital: { en: "Hospital", am: "ሆስፒታል", om: "Hospitaala" },
  clinic: { en: "Clinic", am: "ክሊኒክ", om: "Kiliinikii" },
  center: { en: "Health center", am: "ጤና ጣቢያ", om: "Buufata Fayyaa" },
  markRead: {
    en: "Mark all as read",
    am: "ሁሉንም እንደተነበበ ምልክት",
    om: "Hunda akka dubbifametti mallatteessi",
  },
  settings: { en: "Settings", am: "ቅንብሮች", om: "Qindaa'ina" },
  language: { en: "Language", am: "ቋንቋ", om: "Afaan" },
  notifLang: { en: "Notification language", am: "የማሳወቂያ ቋንቋ", om: "Afaan beeksisaa" },
  pregnancy: { en: "Pregnancy tracker", am: "የእርግዝና መከታተያ", om: "Hordoffii ulfaa" },
  lmp: { en: "Last menstrual period", am: "የመጨረሻ የወር አበባ", om: "Laguu dhumaa" },
  dueDate: { en: "Due date", am: "የመውለጃ ቀን", om: "Guyyaa da'umsaa" },
  privacy: { en: "Data & privacy", am: "መረጃ እና ግላዊነት", om: "Daataa fi dhuunfaa" },
  shareData: {
    en: "Share my records with my health worker",
    am: "መረጃዬን ለጤና ባለሙያዬ አጋራ",
    om: "Galmee koo hojjetaa fayyaa kootiif qoodi",
  },
  emailAlerts: { en: "Email reminders", am: "የኢሜይል ማስታወሻ", om: "Yaadachiisa imeelii" },
  darkMode: { en: "Dark mode", am: "ጨለማ ገጽታ", om: "Haala dukkanaa" },
  save: { en: "Save changes", am: "ለውጦችን አስቀምጥ", om: "Jijjiirama olkaa'i" },
  logout: { en: "Log out", am: "ውጣ", om: "Ba'i" },
  home: { en: "Home", am: "መነሻ", om: "Fuula duraa" },
  aboutUs: { en: "About us", am: "ስለ እኛ", om: "Waa'ee keenya" },
  getStarted: { en: "Get started", am: "ይጀምሩ", om: "Jalqabi" },
  exploreAbout: { en: "Learn about us", am: "ስለ እኛ ይወቁ", om: "Waa'ee keenya beeki" },
  heroEyebrow: {
    en: "Maternal care, made simple",
    am: "የእናቶች እንክብካቤ በቀላሉ",
    om: "Kunuunsa haadhaa, salphaatti",
  },
  heroTitle1: {
    en: "Care for every mother,",
    am: "ለእያንዳንዱ እናት እንክብካቤ፣",
    om: "Haadha hundaaf kunuunsa,",
  },
  heroTitle2: { en: "at every step.", am: "በእያንዳንዱ እርምጃ።", om: "tarkaanfii hunda irratti." },
  heroDescription: {
    en: "Mama's Line brings pregnancy tracking, appointment and medicine reminders, and nearby health support together in one calm, easy-to-use place.",
    am: "Mama's Line የእርግዝና መከታተያ፣ የቀጠሮና የመድኃኒት አስታዋሾች እና አቅራቢያ የጤና ድጋፍ ካለው በአንድ ቀላል ቦታ ያዋህዳል።",
    om: "Mama's Line hordoffii ulfaa, yaadachiisa beellamaa fi qorichaa, fi deeggarsa fayyaa dhiyoo bakka tokkotti salphaatti walitti fidaa.",
  },
  threeLanguages: { en: "Available in 3 languages", am: "በ3 ቋንቋዎች ይገኛል", om: "Afaanota 3'n jira" },
  privateByDesign: { en: "Private by design", am: "ግላዊነትዎ የተጠበቀ ነው", om: "Dhuunfaa kee eegama" },
  pregnancyJourney: { en: "Your pregnancy journey", am: "የእርግዝና ጉዞዎ", om: "Imala ulfaa kee" },
  careEveryDay: { en: "Supported every day", am: "በየቀኑ ድጋፍ", om: "Guyyaa hunda deeggarama" },
  whyEyebrow: { en: "Care that stays close", am: "ቅርብ የሆነ እንክብካቤ", om: "Kunuunsa dhiyoo ta'e" },
  whyTitle: {
    en: "Everything you need, all in one place",
    am: "የሚያስፈልግዎት ሁሉ በአንድ ቦታ",
    om: "Wantoonni barbaachisu hundi bakka tokkotti",
  },
  whyDescription: {
    en: "Clear guidance and gentle reminders help you feel more prepared throughout pregnancy, without making your day more complicated.",
    am: "ግልጽ መመሪያዎችና ለባፍ አስታዋሾች በእርግዝና ሂደት ይበልጥ ዝግጁ እንዲሆኑ ይረዳዎታል።",
    om: "Qajeelfama ifaafi yaadachiisa laafaa ulfaa keessan keessa of qopheessuuf isin gargaara.",
  },
  featureTrackTitle: { en: "Follow your pregnancy", am: "እርግዝናዎን ይከታተሉ", om: "Ulfaa kee hordofi" },
  featureTrackDesc: {
    en: "See your current week, due date and simple guidance for each stage of your journey.",
    am: "የእርግዝና ሳምንትዎን፣ የመውለጃ ቀንዎን እና ለእያንዳንዱ ደረጃ ቀላል መመሪያ ይመልከቱ።",
    om: "Torban ulfaa, guyyaa da'umsaa fi qajeelfama tarkaanfii hundaaf ilaali.",
  },
  featureRemindersTitle: {
    en: "Never miss what matters",
    am: "አስፈላጊውን አያምልጥዎት",
    om: "Wantoota barbaachisoo hin dagatin",
  },
  featureRemindersDesc: {
    en: "Keep ANC visits, medicines and important care notes organized with timely reminders.",
    am: "የቅድመ ወሊድ ቀጠሮዎችን፣ መድኃኒቶችን እና አስፈላጊ ማስታወሻዎችን በአስታዋሾች ያደራጁ።",
    om: "Beellama ANC, qoricha fi yaadachiisa barbaachisaa yeroo isaa irratti qindeessi.",
  },
  featureFindCareTitle: {
    en: "Find care nearby",
    am: "አቅራቢያ እንክብካቤ ያግኙ",
    om: "Kunuunsa dhiyoo argadhu",
  },
  featureFindCareDesc: {
    en: "Explore nearby hospitals, health centers and clinics when you need in-person support.",
    am: "በቀጥታ ድጋፍ ሲያስፈልግዎ አቅራቢያ ሆስፒታሎችን፣ ጤና ጣቢያዎችን እና ክሊኒኮችን ያግኙ።",
    om: "Hospitaala, buufata fayyaa fi kilinika dhiyoo yeroo deeggarsi barbaachisu argadhu.",
  },
  madeForDailyLife: {
    en: "Made for daily life",
    am: "ለዕለት ተዕለት ሕይወት",
    om: "Jireenya guyyaa guyaaf",
  },
  popularTools: { en: "Popular tools", am: "ተወዳጅ መሳሪያዎች", om: "Meeshaalee bebbadamoo" },
  popularToolsDesc: {
    en: "Simple, helpful tools to make everyday pregnancy care a little easier.",
    am: "የዕለት ተዕለት የእርግዝና እንክብካቤን ቀላል የሚያደርጉ ቀላል መሳሪያዎች።",
    om: "Meeshaalee salphoo kunuunsa ulfaa guyyaa guyya salphisu.",
  },
  toolDueDate: { en: "Due Date Calculator", am: "የመውለጃ ቀን ማስያ", om: "Herrega Guyyaa Da'umsaa" },
  toolWeek: { en: "Pregnancy Week Tracker", am: "የእርግዝና ሳምንት መከታተያ", om: "Hordoffii Torban Ulfaa" },
  toolAppointments: {
    en: "ANC Visit Planner",
    am: "የቅድመ ወሊድ ቀጠሮ አቀናጅ",
    om: "Qindeessaa Beellama ANC",
  },
  toolMedicine: { en: "Medicine Reminder", am: "የመድኃኒት አስታዋሽ", om: "Yaadachiisa Qorichaa" },
  toolBirthPlan: {
    en: "Birth Plan Checklist",
    am: "የወሊድ እቅድ ዝርዝር",
    om: "Tarree Pilaanii Da'umsaa",
  },
  toolGrowth: { en: "Baby Growth Guide", am: "የሕፃን እድገት መመሪያ", om: "Qajeelfama Guddina Daa'imaa" },
  simpleFromDayOne: {
    en: "Simple from day one",
    am: "ከመጀመሪያው ቀን ቀላል",
    om: "Jalqaba irraa salphaa",
  },
  howItWorksTitle: {
    en: "Start feeling supported in three simple steps",
    am: "በሦስት ቀላል ደረጃዎች ድጋፍ ይጀምሩ",
    om: "Tarkaanfii salphaa sadiin deeggarsa argachuu jalqabi",
  },
  howItWorksDesc: {
    en: "Create your personal care space, choose your language and keep the information that matters close at hand.",
    am: "የግል እንክብካቤ ቦታዎን ይፍጠሩ፣ ቋንቋዎን ይምረጡ እና አስፈላጊ መረጃን በእጅዎ ይይዙ።",
    om: "Bakka kunuunsa ofii uumi, afaan kee filadhu, odeeffannoo barbaachisaa ofitti dhiyeessi.",
  },
  howStep1Title: { en: "Create your account", am: "መለያዎን ይፍጠሩ", om: "Herrega kee uumi" },
  howStep1Desc: {
    en: "Tell us a little about you and choose English, Amharic or Afaan Oromo.",
    am: "ስለራስዎ ጥቂት መረጃ ያካፍሉ እና እንግሊዝኛ፣ አማርኛ ወይም አፋን ኦሮሞ ይምረጡ።",
    om: "Waa'ee ofii kee xiqqoo nuuf himi, Ingiliffa, Amaaraa ykn Afaan Oromo filadhu.",
  },
  howStep2Title: {
    en: "Add your pregnancy details",
    am: "የእርግዝና መረጃዎን ያክሉ",
    om: "Odeeffannoo ulfaa kee dabali",
  },
  howStep2Desc: {
    en: "Your week, due date and care plan come together on one clear home screen.",
    am: "የእርግዝና ሳምንትዎ፣ የመውለጃ ቀንዎ እና የእንክብካቤ እቅድዎ በአንድ ግልጽ ገጽ ይታያሉ።",
    om: "Torban, guyyaa da'umsaa fi pilaanii kunuunsaa fuula tokko irratti ifatti argamu.",
  },
  howStep3Title: {
    en: "Keep care within reach",
    am: "እንክብካቤን በቅርብ ይይዙ",
    om: "Kunuunsa ofitti dhiyeessi",
  },
  howStep3Desc: {
    en: "Check reminders, follow your progress and find nearby facilities whenever you need them.",
    am: "አስታዋሾችን ይመልከቱ፣ እድገትዎን ይከታተሉ እና በሚፈልጉበት ጊዜ አቅራቢያ ተቋማትን ያግኙ።",
    om: "Yaadachiisa ilaali, guddina kee hordofi, dhaabbilee dhiyoo yeroo barbaaddu argadhu.",
  },
  homeCtaTitle: {
    en: "A little more confidence for every day of pregnancy",
    am: "በእርግዝና ዕለታት ሁሉ ትንሽ ተጨማሪ እራስ መተማመን",
    om: "Guyyaa ulfaa hundaaf amanama dabalataa",
  },
  homeCtaDesc: {
    en: "Join Mama's Line and keep the guidance, reminders and local care information you need in one place.",
    am: "Mama's Line ይቀላቀሉ እና የሚያስፈልግዎትን መመሪያ፣ አስታዋሾች እና የአካባቢ እንክብካቤ መረጃ በአንድ ቦታ ይይዙ።",
    om: "Mama's Line makami, qajeelfama, yaadachiisa fi odeeffannoo kunuunsa naannoo bakka tokkotti qabadhu.",
  },
  aboutHeroEyebrow: { en: "About Mama's Line", am: "ስለ Mama's Line", om: "Waa'ee Mama's Line" },
  aboutHeroTitle: {
    en: "Technology with a human heart",
    am: "በሰው ልብ የተመራ ቴክኖሎጂ",
    om: "Teeknooloojjii onnee namaa qabu",
  },
  aboutHeroDescription: {
    en: "We believe every mother deserves clear information, timely support and compassionate care—wherever she lives and whatever language she speaks.",
    am: "እያንዳንዷ እናት ግልጽ መረጃ፣ በወቅቱ ድጋፍ እና አፋባሪ እንክብካቤ መገባት እንዳለባት እናምናለሁ—የትም ብትኖር እና ምንም ቋንቋ ብትናገር።",
    om: "Haati hundi odeeffannoo ifaa, deeggarsa yeroo isaa fi kunuunsa araaraa argachuu qaba jennee amanna—bakkas jirtu, afaans dubbattu.",
  },
  ourPurpose: { en: "Our purpose", am: "ዓላማችን", om: "Kaayyoo keenya" },
  missionCardTitle: {
    en: "No mother should feel alone on her care journey.",
    am: "ምንም እናት በእንክብካቤ ጉዞዋ ብቻዋ መሆን የለባትም።",
    om: "Haati hin tokko imala kunuunsaa keessa of duwwaa ta'uu hin qabu.",
  },
  builtForCommunities: {
    en: "Built with Ethiopian communities in mind",
    am: "ለኢትዮጵያ ማህበረሰቦች ተዘጋጅቷል",
    om: "Hawaasota Itoophiyaaf yaaduun qophaa'e",
  },
  missionEyebrow: { en: "Why we exist", am: "ለምን እንገኛለን", om: "Maalif jirru" },
  missionTitle: {
    en: "Making essential care easier to understand and reach",
    am: "አስፈላጊ እንክብካቤን ለመረዳት እና ለማግኘት ማቀለል",
    om: "Kunuunsa barbaachisaa salphaatti hubachuu fi argachuuf",
  },
  missionDescription: {
    en: "Pregnancy can bring many questions, appointments and new routines. Mama's Line turns those moving parts into one clear experience that helps mothers stay informed and prepared.",
    am: "እርግዝና ብዙ ጥያቄዎች፣ ቀጠሮዎች እና አዲስ ሥርዓቶች ሊያመጣ ይችላል። Mama's Line እነዚህን ሁሉ እናቶች መረጃ እና ዝግጁነት እንዲኖራቸው በአንድ ግልጽ ልምድ ያዋህዳል።",
    om: "Ulfi gaaffii, beellama fi sirna haaraa baay'ee fiduu danda'a. Mama's Line wantoota kana haadholti odeeffannoo fi qophii qabaachuu isaaniif muuxannoo ifaa tokko godha.",
  },
  missionDescription2: {
    en: "We design for real life: familiar languages, straightforward screens and practical tools that support—not replace—care from qualified health professionals.",
    am: "ለእውን ሕይወት እንነዳለን፦ የተለመዱ ቋንቋዎች፣ ቀላል ገጾች እና ከባለሙያዎች እንክብካቤ ጋር የሚሠሩ ተግባራዊ መሳሪያዎች—ሊተኩት ሳይሆን የሚደግፉት።",
    om: "Jireenya dhugaaaf qopheessina: afaan beekamaa, fuula salphaa fi meeshaalee kunuunsa ogeessota fayyaa deeggaran—bakka hin bu'ine.",
  },
  whatGuidesUs: { en: "What guides us", am: "የሚመሩን", om: "Wanti nu qajeelchu" },
  valuesTitle: {
    en: "Care is more than a feature",
    am: "እንክብካቤ ከአገልግሎት በላይ ነው",
    om: "Kunuunsi tajaajila qofa miti",
  },
  valueCompassionTitle: { en: "Compassion first", am: "ምህረት በመጀመሪያ", om: "Araara dura" },
  valueCompassionDesc: {
    en: "Every word and screen is designed to feel calm, respectful and encouraging.",
    am: "እያንዳንዱ ቃልና ገጽ ሰላም፣ ክብር እና ሐሳብ ሰጭ እንዲሆን ተዘጋጅቷል።",
    om: "Jechi fi fuulli hundi nagaa, ulfinaa fi jajjabeessa ta'uuf qophaa'e.",
  },
  valueAccessTitle: { en: "Access for everyone", am: "ለሁሉም ተደራሽነት", om: "Argachuu nama hundaaf" },
  valueAccessDesc: {
    en: "Language and simple navigation help more families use essential care information.",
    am: "ቋንቋ እና ቀላል ዳሰሳ ብዙ ቤተሰቦች አስፈላጊ መረጃ እንዲጠቀሙ ይረዳሉ።",
    om: "Afaan fi karaa salphaan maatii hedduun odeeffannoo fayyaa fayyadamuu isaan gargaara.",
  },
  valueTrustTitle: { en: "Trust and privacy", am: "እምነት እና ግላዊነት", om: "Amanamaa fi dhuunfaa" },
  valueTrustDesc: {
    en: "Personal information should be handled thoughtfully and kept under your control.",
    am: "የግል መረጃ በጥንቃቄ መያዝ እና በእርስዎ ቁጥጥር ሥር መሆን አለበት።",
    om: "Odeeffannoon dhuunfaa of eeggannoon qabamuu fi to'annoo kee jala ta'uu qaba.",
  },
  forMothersTitle: { en: "For expectant mothers", am: "ለነፍሰ ጡር እናቶች", om: "Haadholta ulfaaaf" },
  forMothersDesc: {
    en: "A friendly daily companion for pregnancy progress, ANC appointments, medicine schedules and nearby facilities.",
    am: "ለእርግዝና እድገት፣ ለቅድመ ወሊድ ቀጠሮዎች፣ ለመድኃኒት መርሃ ግብሮች እና ለአቅራቢያ ተቋማት ወዳጃዊ የዕለት ተዕለት አጋር።",
    om: "Hiriyaa guyyaa guyya guddina ulfaa, beellama ANC, yeroo qorichaa fi dhaabbilee dhiyooof.",
  },
  forWorkersTitle: { en: "For health workers", am: "ለጤና ባለሙያዎች", om: "Hojjettoota fayyaaf" },
  forWorkersDesc: {
    en: "A clearer way to support mothers with timely information, visit reminders and continuity of care.",
    am: "እናቶችን በወቅታዊ መረጃ፣ የቀጠሮ አስታዋሾች እና በተለጠፈ እንክብካቤ ለመደገፍ ግልጽ መንገድ።",
    om: "Haadholta odeeffannoo yeroo isaa, yaadachiisa beellamaa fi itti fufa kunuunsaa deeggaruuf karaa ifaa.",
  },
  languagePromiseTitle: {
    en: "Care speaks your language",
    am: "እንክብካቤ ቋንቋዎን ይናገራል",
    om: "Kunuunsi afaan kee dubbata",
  },
  languagePromiseDesc: {
    en: "Mama's Line is available in English, Amharic and Afaan Oromo, so more mothers can understand their care with confidence.",
    am: "Mama's Line በእንግሊዝኛ፣ በአማርኛ እና በአፋን ኦሮሞ ይገኛል፤ ብዙ እናቶች እንክብካቤያቸውን በእምነት እንዲረዱ ያስችላል።",
    om: "Mama's Line afaan Ingiliffa, Amaaraa fi Afaan Oromo'n jira; haadholti hedduun kunuunsa isaanii amanamaan hubachuu danda'u.",
  },
  aboutCtaTitle: {
    en: "Let care feel a little closer",
    am: "እንክብካቤ ይበልጥ ቅርብ ይሁን",
    om: "Kunuunsi ofii kee dhiyoo haa ta'u",
  },
  aboutCtaDesc: {
    en: "Create your account and explore a simpler way to keep pregnancy care organized.",
    am: "መለያዎን ይፍጠሩ እና የእርግዝና እንክብካቤን ማደራጀት ቀላል የሚሆንበትን መንገድ ይመልከቱ።",
    om: "Herrega kee uumii kunuunsa ulfaa qindeessuuf karaa salphaa ilaali.",
  },
  welcomeBack: { en: "Welcome back", am: "እንኳን ደህና መጡ", om: "Baga deebitan" },
  loginDescription: {
    en: "Sign in to continue to your pregnancy care, reminders and nearby support.",
    am: "ወደ እርግዝና እንክብካቤዎ፣ አስታዋሾችዎ እና አቅራቢያ ድጋፍዎ ለመቀጠል ይግቡ።",
    om: "Gara kunuunsa ulfaa, yaadachiisa fi deeggarsa dhiyoo keetii seenuuf itti fufi.",
  },
  keepPrivate: { en: "Keep it private", am: "ግላዊ ይያዙት", om: "Dhuunfaa isaa eegi" },
  authPanelTitle: {
    en: "Your care, right where you need it.",
    am: "እንክብካቤዎ፣ በሚያስፈልግዎት ቦታ።",
    om: "Kunuunsi kee bakka barbaaddutti.",
  },
  authPanelDescription: {
    en: "Return to the guidance, reminders and local health information that help you feel prepared.",
    am: "ዝግጁ እንዲሆኑ ወደሚረዱ መመሪያዎች፣ አስታዋሾች እና የአካባቢ ጤና መረጃ ይመለሱ።",
    om: "Gara qajeelfama, yaadachiisa fi odeeffannoo fayyaa naannoo of qopheessu keetti deebi'i.",
  },
  personalReminders: { en: "Personal reminders", am: "የግል አስታዋሾች", om: "Yaadachiisa dhuunfaa" },
  localSupport: { en: "Local support", am: "የአካባቢ ድጋፍ", om: "Deeggarsa naannoo" },
  footerDescription: {
    en: "A simple, multilingual companion that helps mothers keep pregnancy information, reminders and nearby care within reach.",
    am: "የእርግዝና መረጃ፣ አስታዋሾች እና አቅራቢያ እንክብካቤ በቀላሉ እንዲገኙ የሚረዳ ባለብዙ ቋንቋ አጋር።",
    om: "Hiriyaa afaan hedduu haadholti odeeffannoo ulfaa, yaadachiisa fi kunuunsa dhiyoo argachuu isaaniif salphisu.",
  },
  quickLinks: { en: "Quick links", am: "ፈጣን አገናኞች", om: "Liinkii saffisaa" },
  languagesAvailable: { en: "Languages available", am: "የሚገኙ ቋንቋዎች", om: "Afaanota jiran" },
  madeWithCare: {
    en: "Made with care for mothers",
    am: "ለእናቶች በፍቅር የተሠራ",
    om: "Haadholtaaf jaalalaan hojjetame",
  },
  takeNow: { en: "Today", am: "ዛሬ", om: "Har'a" },
  noPregnancyYet: {
    en: "Add your pregnancy details to start tracking your week, due date and tips.",
    am: "የእርግዝና መረጃዎን ይጨምሩ ሳምንትዎን፣ የመውለጃ ቀንዎን እና ምክሮችን ለመከታተል።",
    om: "Odeeffannoo ulfaa kee dabali; torban, guyyaa da'umsaa fi gorsa hordofuuf.",
  },
  addPregnancy: { en: "Add pregnancy", am: "እርግዝና ጨምር", om: "Ulfaa dabali" },
  lmpLabel: {
    en: "First day of last period (LMP)",
    am: "የመጨረሻ የወር አበባ የመጀመሪያ ቀን",
    om: "Guyyaa jalqabaa laguu dhumaa (LMP)",
  },
  orDue: { en: "or due date", am: "ወይም የመውለጃ ቀን", om: "ykn guyyaa da'umsaa" },
  notes: { en: "Notes (optional)", am: "ማስታወሻ (አማራጭ)", om: "Yaadachoo (filannoo)" },
  loginFailed: { en: "Login failed", am: "መግባት አልተሳካም", om: "Seentu hin milkoofne" },
  registerFailed: { en: "Registration failed", am: "��ስምርት አልተሳካም", om: "Galmeessi hin milkoofne" },
  myPregnancies: { en: "My pregnancies", am: "እርግዝናዎቼ", om: "Ulfota koo" },
  noVisits: { en: "No upcoming visits yet", am: "ተከታይ ቀጠሮ የለም", om: "Beellama ittaanuu hin jiru" },
  addAppointment: { en: "Add appointment", am: "ቀጠሮ ጨምር", om: "Beellama dabali" },
  appointmentTitle: {
    en: "What is it for? (e.g. ANC check-up)",
    am: "ለምን ነው? (ለምሳሌ የቅድመ ወሊድ ቀጠሮ)",
    om: "Maaf caalmaa? (fkn qorannoo ANC)",
  },
  appointmentPlace: { en: "Place (optional)", am: "ቦታ (አማራጭ)", om: "Bakka (filannoo)" },
  appointmentDate: { en: "Date", am: "ቀን", om: "Guyyaa" },
  appointmentTime: { en: "Time", am: "ሰዓት", om: "Sa'aatii" },
  cancelAppointment: { en: "Cancel", am: "ሰርዝ", om: "Haqu" },
  cancelledLabel: { en: "Cancelled", am: "ተሰርዟል", om: "Haafame" },
  noAppointments: {
    en: "No appointments yet — add your first plan.",
    am: "ቀጠሮ የለም — የመጀመሪያውን ዕቅድ ይጨምሩ።",
    om: "Beellama hin jiru — pilaanii jalqabaa dabali.",
  },
  suggestedVisits: {
    en: "Suggested ANC visits",
    am: "የሚመከሩ የቅድመ ወሊድ ጉብኝቶች",
    om: "Daawwannaa ANC gorfaman",
  },
  suggestedDisclaimer: {
    en: "These are suggestions from the WHO ANC schedule based on your pregnancy dates — a personal planning guide, not hospital-confirmed appointments.",
    am: "እነዚህ በእርግዝና ቀናትዎ ላይ በተመሠረቱ የ WHO መርሃ ግብር ሃሳቦች ናቸው — የግል ዕቅድ መመሪያ ብቻ ሲሆኑ ከሆስፒታል የተረጋገጡ ቀጠሮዎች አይደሉም።",
    om: "Kunneen odeeffannoo ulfaa kee irratti hundee'anii WHO'n gorfaman — pilaanii dhuunfaa qofa, beellama hospitaalaan mirkaneesse miti.",
  },
  suggestedBadge: { en: "Suggested", am: "የሚመከር", om: "Gorfame" },
  yourPlans: { en: "Your appointment plans", am: "የቀጠሮ ዕቅዶችዎ", om: "Pilaanota beellamaa kee" },
  plansNote: {
    en: "Appointments here are your personal plans, not hospital-confirmed bookings.",
    am: "እዚህ ያሉት ቀጠሮዎች የግል ዕቅዶችዎ ናቸው፣ ከሆስፒታል የተረጋገጡ ቦታዎች አይደሉም።",
    om: "Beellamni asitti argamu pilaanii dhuunfaa kee ti, bakka hospitaalaan mirkaneessame miti.",
  },
  comingSoon: { en: "Coming soon", am: "በቅርቡ", om: "Dhiyaana" },
  comingSoonMed: {
    en: "Medication reminders are coming soon. For now, keep taking Iron + Folic acid and Calcium as advised.",
    am: "የመድኃኒት አስታዋሾች በቅርቡ ይመጣሉ። እስከ ዚያ የተመከረውን ብረት + ፎሊክ አሲድና ካልሲየም መውሰድዎን ይቀጥሉ።",
    om: "Yaadachiisa qorichaa dhiyaana. Yeroo ammaa siddaa + foolik asiidii fi kaalsiyum akka gorfameetti fudhadhu.",
  },
  comingSoonAdvisor: {
    en: "The AI advisor is coming soon to answer your pregnancy questions any time.",
    am: "AI ምክሩ ስለ እርግዝና ጥያቄዎችዎን በማንኛውም ጊዜ ለመመለስ በቅርቡ ይመጣል።",
    om: "Gorsa AI dhiyaana; gaaffii ulfaa kee yeroo hunda deebisuuf.",
  },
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
