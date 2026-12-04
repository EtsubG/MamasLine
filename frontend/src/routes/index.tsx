import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Baby,
  BellRing,
  CalendarCheck,
  CalendarDays,
  Check,
  ClipboardCheck,
  HeartPulse,
  Languages,
  MapPin,
  Pill,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import heroImage from "@/assets/mamas-line-hero.png.asset.json";
import { MarketingLayout } from "@/components/app/marketing-layout";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mama's Line — Compassionate care for every mother" },
      {
        name: "description",
        content:
          "Track pregnancy, remember ANC visits and medicines, and find nearby care in English, Amharic and Afaan Oromo.",
      },
      { property: "og:title", content: "Mama's Line — No mother left without care" },
      {
        property: "og:description",
        content:
          "Simple, multilingual maternal care support for every step of the pregnancy journey.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useI18n();
  const features = [
    { icon: HeartPulse, title: t("featureTrackTitle"), text: t("featureTrackDesc") },
    { icon: BellRing, title: t("featureRemindersTitle"), text: t("featureRemindersDesc") },
    { icon: MapPin, title: t("featureFindCareTitle"), text: t("featureFindCareDesc") },
  ];
  const tools = [
    { icon: CalendarDays, title: t("toolDueDate"), color: "bg-primary/10 text-primary" },
    { icon: Baby, title: t("toolWeek"), color: "bg-accent/60 text-accent-foreground" },
    {
      icon: CalendarCheck,
      title: t("toolAppointments"),
      color: "bg-secondary text-secondary-foreground",
    },
    { icon: Pill, title: t("toolMedicine"), color: "bg-teal/10 text-teal" },
    {
      icon: ClipboardCheck,
      title: t("toolBirthPlan"),
      color: "bg-destructive/10 text-destructive",
    },
    { icon: Stethoscope, title: t("toolGrowth"), color: "bg-primary/10 text-primary" },
  ];
  const steps = [
    { number: "01", title: t("howStep1Title"), text: t("howStep1Desc") },
    { number: "02", title: t("howStep2Title"), text: t("howStep2Desc") },
    { number: "03", title: t("howStep3Title"), text: t("howStep3Desc") },
  ];

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden bg-secondary/35">
        <div className="pointer-events-none absolute -left-32 top-24 size-80 rounded-full bg-accent/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-10 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-24">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-primary shadow-sm">
              <Sparkles className="size-4" />
              {t("heroEyebrow")}
            </div>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              {t("heroTitle1")} <span className="text-primary">{t("heroTitle2")}</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
              {t("heroDescription")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-13 rounded-full px-7 text-base shadow-soft">
                <Link to="/register">
                  {t("getStarted")}
                  <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-13 rounded-full border-primary/20 bg-card px-7 text-base text-primary hover:bg-secondary"
              >
                <Link to="/about">{t("exploreAbout")}</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
              <span className="flex items-center gap-2">
                <Languages className="size-4 text-primary" />
                {t("threeLanguages")}
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" />
                {t("privateByDesign")}
              </span>
            </div>
          </div>

          <div className="relative lg:pl-4">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-primary/5" />
            <div className="relative overflow-hidden rounded-[2rem] border bg-card shadow-lift">
              <img
                src={heroImage.url}
                alt="Mama's Line supporting a mother with pregnancy care on her phone"
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 left-5 flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-lift sm:left-10">
              <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                <HeartPulse className="size-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{t("pregnancyJourney")}</p>
                <p className="font-bold">{t("careEveryDay")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            {t("whyEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            {t("whyTitle")}
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">{t("whyDescription")}</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="group rounded-3xl border bg-card p-7 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-soft"
            >
              <div className="flex items-start justify-between">
                <span className="grid size-13 place-items-center rounded-2xl bg-secondary text-primary">
                  <feature.icon className="size-6" />
                </span>
                <span className="text-sm font-bold text-muted-foreground/50">0{index + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-bold">{feature.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
                {t("madeForDailyLife")}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                {t("popularTools")}
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">{t("popularToolsDesc")}</p>
            </div>
            <Button asChild variant="outline" className="w-fit rounded-full px-5">
              <Link to="/register">
                {t("getStarted")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {tools.map((tool) => (
              <Link
                key={tool.title}
                to="/register"
                className="group rounded-3xl border bg-background p-5 text-center transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:bg-card hover:shadow-soft"
              >
                <span
                  className={`mx-auto grid size-16 place-items-center rounded-2xl ${tool.color}`}
                >
                  <tool.icon className="size-7" />
                </span>
                <h3 className="mt-4 min-h-10 text-sm font-bold leading-5">{tool.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            {t("simpleFromDayOne")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            {t("howItWorksTitle")}
          </h2>
          <p className="mt-5 max-w-md leading-7 text-muted-foreground">{t("howItWorksDesc")}</p>
          <Button asChild className="mt-7 rounded-full px-6">
            <Link to="/register">
              {t("register")}
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <ol className="space-y-4">
          {steps.map((step) => (
            <li key={step.number} className="flex gap-5 rounded-3xl border bg-card p-6 sm:p-7">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">
                {step.number}
              </span>
              <div>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-5 pb-20 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-hero px-6 py-14 text-center text-primary-foreground shadow-soft sm:px-12 sm:py-16">
          <div className="absolute -left-20 -top-24 size-64 rounded-full border-[40px] border-primary-foreground/10" />
          <div className="absolute -bottom-28 -right-16 size-72 rounded-full border-[45px] border-primary-foreground/10" />
          <div className="relative mx-auto max-w-2xl">
            <Check className="mx-auto size-8" />
            <h2 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              {t("homeCtaTitle")}
            </h2>
            <p className="mt-4 leading-7 text-primary-foreground/85">{t("homeCtaDesc")}</p>
            <Button asChild size="lg" variant="secondary" className="mt-8 h-12 rounded-full px-7">
              <Link to="/register">
                {t("getStarted")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
