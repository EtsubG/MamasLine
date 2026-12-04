import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Baby,
  Globe2,
  HeartHandshake,
  LockKeyhole,
  MapPinned,
  Stethoscope,
  Users,
} from "lucide-react";
import { MarketingLayout } from "@/components/app/marketing-layout";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About us — Mama's Line" },
      {
        name: "description",
        content:
          "Learn why Mama's Line makes maternal care information, reminders and nearby support easier to reach.",
      },
      { property: "og:title", content: "About Mama's Line — Care that stays close" },
      {
        property: "og:description",
        content:
          "Our mission is simple: no mother left without care, in the language she knows best.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useI18n();
  const values = [
    { icon: HeartHandshake, title: t("valueCompassionTitle"), text: t("valueCompassionDesc") },
    { icon: Globe2, title: t("valueAccessTitle"), text: t("valueAccessDesc") },
    { icon: LockKeyhole, title: t("valueTrustTitle"), text: t("valueTrustDesc") },
  ];

  return (
    <MarketingLayout>
      <section className="relative overflow-hidden bg-secondary/35 px-5 py-20 text-center sm:px-8 sm:py-24">
        <div className="pointer-events-none absolute left-1/2 top-0 size-96 -translate-x-1/2 rounded-full bg-accent/35 blur-3xl" />
        <div className="relative mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
            {t("aboutHeroEyebrow")}
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-[-0.04em] sm:text-5xl">
            {t("aboutHeroTitle")}
          </h1>
          <p className="mt-6 text-base leading-8 text-muted-foreground sm:text-lg">
            {t("aboutHeroDescription")}
          </p>
          <div className="mt-8 inline-flex items-center gap-2 rounded-full border bg-card px-5 py-3 text-sm font-semibold shadow-sm">
            <HeartHandshake className="size-5 text-primary" />
            {t("tagline")}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div className="relative overflow-hidden rounded-[2rem] bg-hero p-8 text-primary-foreground shadow-soft sm:p-12">
          <div className="absolute -right-20 -top-20 size-64 rounded-full border-[35px] border-primary-foreground/10" />
          <Baby className="relative size-12" />
          <p className="relative mt-10 text-sm font-bold uppercase tracking-[0.2em] text-primary-foreground/75">
            {t("ourPurpose")}
          </p>
          <p className="relative mt-4 text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
            {t("missionCardTitle")}
          </p>
          <div className="relative mt-10 flex items-center gap-3 border-t border-primary-foreground/20 pt-6 text-sm">
            <MapPinned className="size-5" />
            {t("builtForCommunities")}
          </div>
        </div>
        <div className="lg:pl-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            {t("missionEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
            {t("missionTitle")}
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">{t("missionDescription")}</p>
          <p className="mt-4 leading-8 text-muted-foreground">{t("missionDescription2")}</p>
        </div>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
              {t("whatGuidesUs")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              {t("valuesTitle")}
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((value) => (
              <article
                key={value.title}
                className="rounded-3xl border bg-background p-8 text-center"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
                  <value.icon className="size-7" />
                </span>
                <h3 className="mt-6 text-xl font-bold">{value.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-[2rem] border bg-card p-8 sm:p-10">
            <span className="grid size-14 place-items-center rounded-2xl bg-accent/60 text-accent-foreground">
              <Baby className="size-7" />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold">{t("forMothersTitle")}</h2>
            <p className="mt-4 leading-8 text-muted-foreground">{t("forMothersDesc")}</p>
            <Button asChild variant="link" className="mt-5 h-auto px-0">
              <Link to="/register">
                {t("getStarted")}
                <ArrowRight />
              </Link>
            </Button>
          </article>
          <article className="rounded-[2rem] border bg-card p-8 sm:p-10">
            <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
              <Stethoscope className="size-7" />
            </span>
            <h2 className="mt-6 text-2xl font-extrabold">{t("forWorkersTitle")}</h2>
            <p className="mt-4 leading-8 text-muted-foreground">{t("forWorkersDesc")}</p>
            <Button asChild variant="link" className="mt-5 h-auto px-0">
              <Link to="/register">
                {t("register")}
                <ArrowRight />
              </Link>
            </Button>
          </article>
        </div>

        <div className="mt-6 flex flex-col items-start gap-6 rounded-[2rem] bg-secondary/60 p-8 sm:p-10 md:flex-row md:items-center">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-card text-primary shadow-sm">
            <Users className="size-7" />
          </span>
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold">{t("languagePromiseTitle")}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{t("languagePromiseDesc")}</p>
          </div>
          <div className="rounded-2xl border bg-card px-5 py-4 text-sm font-bold leading-7 shadow-sm">
            English · አማርኛ
            <br />
            Afaan Oromo
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 text-center sm:px-8 sm:pb-24">
        <h2 className="text-3xl font-extrabold tracking-[-0.03em]">{t("aboutCtaTitle")}</h2>
        <p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">{t("aboutCtaDesc")}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 rounded-full px-7">
            <Link to="/register">
              {t("getStarted")}
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-7">
            <Link to="/login">{t("login")}</Link>
          </Button>
        </div>
      </section>
    </MarketingLayout>
  );
}
