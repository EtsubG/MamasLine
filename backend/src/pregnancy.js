const DAY = 24 * 60 * 60 * 1000;

export function toDateOnly(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

// Core pregnancy math. lmp is a Date (UTC midnight).
export function pregnancyStats(lmp, now = new Date()) {
  const due = new Date(lmp.getTime() + 280 * DAY);
  const daysPregnant = Math.floor((now.getTime() - lmp.getTime()) / DAY);
  const week = Math.min(42, Math.max(0, Math.floor(daysPregnant / 7)));
  const dayOfWeek = ((daysPregnant % 7) + 7) % 7;
  const daysToDue = Math.ceil((due.getTime() - now.getTime()) / DAY);
  const trimester =
    week < 13 ? 1 : week < 27 ? 2 : week <= 40 ? 3 : 4; // 4 = past due
  const progress = Math.min(100, Math.max(0, (daysPregnant / 280) * 100));
  return { due, week, dayOfWeek, daysPregnant, daysToDue, trimester, progress };
}

// Week-appropriate content (baby size + tip), keyed by week.
const WEEK_CONTENT = [
  { from: 1, to: 4, size: "a poppy seed", tip: { en: "Take folic acid daily and avoid alcohol and smoking.", am: "የፎሊክ አሲድ በየቀኑ ይውሰዱ አልኮልና ሲጋራ ይተዉ።", om: "Foolik asiidii guyyaa guyya fudhadhu; alcohol fi tamboo dhiisi." } },
  { from: 5, to: 8, size: "a raspberry", tip: { en: "Morning sickness is common. Eat small, frequent meals and drink water.", am: "የጠዋት ማዘናባት የተለመደ ነው። ትንንሽ በተደጋጋሚ ምግቦችን ይውሰዱ እና ውሃ ይጠጡ።", om: "Dhukkubsii ganama guyyaa tajaajila. Nyaata xixiqqaa yeroo hedduu nyaadhu, bishaan dhuugi." } },
  { from: 9, to: 12, size: "a lime", tip: { en: "Book your first ANC visit before week 12. Eat iron-rich foods like lentils.", am: "የመጀመሪያውን የቅድመ ወሊድ ቀጠሮ ከሳምንት 12 በፊት ያድርጉ። እንደ ምስር የብረት ምግቦችን ይመገቡ።", om: "Daawwannaa ANC jalqabaa torban 12 dura qindeessi. Soorata siddaa caalmaa qaban nyaadhu." } },
  { from: 13, to: 16, size: "a lemon", tip: { en: "Second trimester energy often returns. Keep walking and attend your ANC visits.", am: "በሁለተኛው ሶስት ወር ኃይል ይመለሳል። መራመድን ይቀጥሉ እና የቅድመ ወሊድ ቀጠሮዎችን ይከታተሉ።", om: "Energiiin kurmaanaa lammaffaa deebi'uu danda'a. Sochii itti fufi, daawwannaa ANC hordofi." } },
  { from: 17, to: 20, size: "a mango", tip: { en: "You may feel the first kicks. Sleep on your left side to help blood flow.", am: "የመጀመሪያ ልጅዎን ስነስታ ሊሰማዎ ይችላል። ደም መፍሰስን ለማገዝ በግራ ጎንዎ ያርፉ።", om: "Sochii daa'imaa isa jalqabaa eeruu danda'a. Dhiiga kurnyaaf cinaa bitaan boqodhu." } },
  { from: 21, to: 24, size: "a papaya", tip: { en: "Drink 8–10 glasses of water a day and watch for swelling or headache.", am: "በቀን 8–10 ብርጭቆ ውሃ ይጠጡ እና ማብጠርን ወይም ራስ ምታትን ይከታተሉ።", om: "Bishaan burcuqoo 8–10 guyyaatti dhugi; tuq-tuqii ykn dhukkubbii mataa hordofi." } },
  { from: 25, to: 28, size: "an eggplant", tip: { en: "Ask about blood sugar and blood pressure checks. Keep taking iron daily.", am: "ስንዝረት እና የደም ግፊት ፍተሻዎችን ይጠይቁ። ብረት በየቀኑ መውሰድዎን ይቀጥሉ።", om: "Sukkaaraa fi dhiibbaa dhiigaa qorannoo gaafadhu. Siddaa guyyaa guyya fudhadhu." } },
  { from: 29, to: 32, size: "a butternut squash", tip: { en: "Third trimester: count baby movements daily and rest when you can.", am: "ሦስተኛ ሶስት ወር፦ የልጅ እንቅስቃሴን በየቀኑ ይቁጠሩ እና ሲችሉ ያርፉ።", om: "Kurmaana sadaffaa: sochii daa'imaa guyyaa guyya lakkoofsuu, yeroo dandaattu boqodhu." } },
  { from: 33, to: 36, size: "a pineapple", tip: { en: "Prepare your birth plan and a transport plan for the due date.", am: "የወሊድ ዕቅድዎን እና ለመውለጃው ቀን የትራንስፖርት ዕቅድ ያዘጋጁ።", om: "Pilaanii da'umsaa fi pilaanii geejjibaa guyyaa da'umsaaf qopheessi." } },
  { from: 37, to: 40, size: "a watermelon", tip: { en: "Full term! Go to the clinic right away for bleeding, fever or reduced movement.", am: "ሙሉ ጊዜ፤ ለደም መፍሰስ፣ ትኩሳት ወይም የቀነሰ እንቅስቃሴ ወዲያውኑ ወደ ክሊኒክ ይሂዱ።", om: "Yeroo guutuu! Dhiiga, ho'a ykn sochii hir'achuu irratti kiliinikiitti dhokdora." } },
  { from: 41, to: 42, size: "a watermelon", tip: { en: "Past your due date — talk to your provider about next steps.", am: "የመውለጃ ቀንዎ አልፏል — ከባለሙያዎ ጋር ቀጣይ እርምጃዎችን ይነጋገሩ።", om: "Guyyaa da'umsaa dabre — tarkaanfii ittaanuu waliin ogeessaa kee haasayi." } },
];

export function weekContent(week) {
  return (
    WEEK_CONTENT.find((c) => week >= c.from && week <= c.to) ?? WEEK_CONTENT[WEEK_CONTENT.length - 1]
  );
}

// WHO 8-contact ANC schedule.
export const ANC_WEEKS = [12, 20, 26, 30, 34, 36, 38, 40];

export function ancVisits(lmp, now = new Date()) {
  return ANC_WEEKS.map((w, i) => {
    const date = new Date(lmp.getTime() + w * 7 * DAY);
    return {
      n: i + 1,
      week: w,
      date: fmtDate(date),
      past: date.getTime() < now.getTime(),
    };
  });
}

export const STANDARD_MEDS = [
  { name: "Iron + Folic acid", dose: "1 tablet", time: "08:00" },
  { name: "Calcium", dose: "500 mg", time: "20:00" },
];
