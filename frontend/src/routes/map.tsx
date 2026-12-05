import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, Hospital, LocateFixed, Navigation, Phone, Stethoscope } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app/app-shell";
import { RequireAuth } from "@/lib/auth/auth-context";
import { useI18n, type TKey } from "@/lib/i18n";
import { api, distanceKm, type Facility, type FacilityType } from "@/lib/api";

const FacilityMap = lazy(() => import("@/components/app/facility-map"));

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Nearby facilities — Mama's Line" },
      { name: "description", content: "Find hospitals, clinics and health centers near you." },
      { property: "og:title", content: "Nearby facilities — Mama's Line" },
      {
        property: "og:description",
        content: "Find hospitals, clinics and health centers near you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <RequireAuth>
      <MapPage />
    </RequireAuth>
  ),
});

// Honest fallback: if we can't get the user's real position we say so and
// show facilities around central Addis Ababa.
const ADDIS: [number, number] = [9.0108, 38.7613];
const typeIcon: Record<FacilityType, typeof Hospital> = {
  hospital: Hospital,
  clinic: Stethoscope,
  center: Building2,
};

function MapPage() {
  const { t } = useI18n();
  const { data } = useQuery({
    queryKey: ["facilities"],
    queryFn: () => api<{ facilities: Facility[] }>("/api/facilities"),
  });

  const [pos, setPos] = useState<[number, number]>(ADDIS);
  const [status, setStatus] = useState<"locating" | "ok" | "denied">("locating");
  const [filter, setFilter] = useState<FacilityType | "all">("all");
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos([p.coords.latitude, p.coords.longitude]);
        setStatus("ok");
      },
      () => setStatus("denied"),
      { timeout: 8000, enableHighAccuracy: true },
    );
  }, []);

  const list = useMemo(
    () =>
      (data?.facilities ?? [])
        .filter((f) => filter === "all" || f.type === filter)
        .map((f) => ({ ...f, km: distanceKm(pos[0], pos[1], f.lat, f.lng) }))
        .sort((a, b) => a.km - b.km),
    [data, pos, filter],
  );
  const onSelect = useCallback((id: string) => setSelected(id), []);
  const filters: (FacilityType | "all")[] = ["all", "hospital", "clinic", "center"];

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{t("nearbyTitle")}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <LocateFixed className="size-4" />
              {t(status === "locating" ? "locating" : "locDenied")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${filter === f ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
              >
                {t(f as TKey)}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="h-[420px] overflow-hidden rounded-3xl border bg-muted lg:h-[640px]">
            <ClientOnly
              fallback={
                <div className="grid h-full place-items-center text-muted-foreground">
                  {t("locating")}
                </div>
              }
            >
              <Suspense fallback={null}>
                <FacilityMap center={pos} points={list} selected={selected} onSelect={onSelect} />
              </Suspense>
            </ClientOnly>
          </div>
          <ul className="space-y-3 lg:max-h-[640px] lg:overflow-y-auto lg:pr-1">
            {list.map((f) => {
              const Icon = typeIcon[f.type];
              return (
                <li key={f.id}>
                  <button
                    onClick={() => setSelected(f.id)}
                    className={`w-full rounded-2xl border bg-card p-4 text-left transition hover:shadow-soft ${selected === f.id ? "border-primary ring-2 ring-primary/20" : ""}`}
                  >
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{f.name}</p>
                        <p className="text-sm text-muted-foreground">{t(f.type)}</p>
                      </div>
                      <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                        {f.km.toFixed(1)} km
                      </span>
                    </div>
                    <div className="mt-3 flex gap-2 text-sm">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${f.lat},${f.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground"
                      >
                        <Navigation className="size-4" />
                        {t("directions")}
                      </a>
                      <a
                        href={`tel:${f.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium"
                      >
                        <Phone className="size-4" />
                        {f.phone}
                      </a>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
