
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  Hospital,
  LocateFixed,
  Navigation,
  Phone,
  Stethoscope,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AppShell } from "@/components/app/app-shell";
import { RequireAuth } from "@/lib/auth/auth-context";
import { useI18n, type TKey } from "@/lib/i18n";
import { api, distanceKm, type Facility, type FacilityType } from "@/lib/api";

const FacilityMap = lazy(() => import("@/components/app/facility-map"));

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Nearby facilities — Mama's Line" },
      {
        name: "description",
        content: "Find hospitals, clinics and health centers near you.",
      },
    ],
  }),
  component: () => (
    <RequireAuth>
      <MapPage />
    </RequireAuth>
  ),
});

const typeIcon: Record<FacilityType, typeof Hospital> = {
  hospital: Hospital,
  clinic: Stethoscope,
  center: Building2,
};

type LocationStatus = "locating" | "ok" | "denied";

function MapPage() {
  const { t } = useI18n();

  const [pos, setPos] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<LocationStatus>("locating");
  const [filter, setFilter] = useState<FacilityType | "all">("all");
  const [selected, setSelected] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus("denied");
      return;
    }

    setStatus("locating");
    setPos(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPos([
          position.coords.latitude,
          position.coords.longitude,
        ]);
        setStatus("ok");
      },
      (error) => {
        console.error("Location request failed:", error);
        setStatus("denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      },
    );
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

const {
  data,
  isLoading,
  isError,
  error,
  refetch,
} = useQuery({
  queryKey: ["nearby-facilities", pos?.[0], pos?.[1]],
  queryFn: () =>
    api<{ facilities: Facility[] }>(
      `/api/facilities/nearby?lat=${pos![0]}&lng=${pos![1]}`,
    ),
  enabled: status === "ok" && pos !== null,
  staleTime: 5 * 60 * 1000,
  retry: false,
  refetchOnWindowFocus: false,
});
  const list = useMemo(
    () =>
      (data?.facilities ?? [])
        .filter((facility) => filter === "all" || facility.type === filter)
        .map((facility) => ({
          ...facility,
          km: distanceKm(
            pos![0],
            pos![1],
            facility.lat,
            facility.lng,
          ),
        }))
        .sort((a, b) => a.km - b.km),
    [data, pos, filter],
  );

  const onSelect = useCallback((id: string) => {
    setSelected(id);
  }, []);

  const filters: (FacilityType | "all")[] = [
    "all",
    "hospital",
    "clinic",
    "center",
  ];

  return (
    <AppShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{t("nearbyTitle")}</h1>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <LocateFixed className="size-4" />

              {status === "locating" && "Getting your location..."}
              {status === "ok" && "Showing facilities near your location"}
              {status === "denied" && "Your location is unavailable"}
            </p>
          </div>

          {status === "ok" && (
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                    filter === f
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-card hover:border-primary"
                  }`}
                >
                  {t(f as TKey)}
                </button>
              ))}
            </div>
          )}
        </div>

        {status === "locating" && (
          <div className="rounded-2xl border bg-card p-8 text-center">
            <LocateFixed className="mx-auto mb-3 size-8 animate-pulse text-primary" />
            <p className="font-medium">Finding your location...</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Please allow location access in your browser.
            </p>
          </div>
        )}

        {status === "denied" && (
          <div className="rounded-2xl border bg-card p-8 text-center">
            <LocateFixed className="mx-auto mb-3 size-8 text-muted-foreground" />
            <h2 className="font-semibold">Location access is needed</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Mama's Line needs your location to find nearby hospitals,
              clinics and health centres. Check your browser's location
              permission and try again.
            </p>
            <button
              onClick={requestLocation}
              className="mt-4 rounded-xl bg-primary px-5 py-2.5 font-medium text-primary-foreground"
            >
              Try again
            </button>
          </div>
        )}

        {status === "ok" && (
          <>
            {isLoading && (
              <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
                Searching for nearby healthcare facilities...
              </p>
            )}

            {isError && (
              <div className="rounded-xl border bg-card p-4">
                <p className="text-sm text-destructive">
                  {error instanceof Error
                    ? error.message
                    : "Could not load nearby facilities."}
                </p>
                <button
                  onClick={() => refetch()}
                  className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                >
                  Try again
                </button>
              </div>
            )}

            {!isLoading && !isError && list.length === 0 && (
              <div className="rounded-xl border bg-card p-6 text-center">
                <p className="font-medium">No facilities found nearby</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another category or check again later.
                </p>
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div className="h-[420px] overflow-hidden rounded-3xl border bg-muted lg:h-[640px]">
                <ClientOnly
                  fallback={
                    <div className="grid h-full place-items-center text-muted-foreground">
                      Loading map...
                    </div>
                  }
                >
                  <Suspense fallback={null}>
                    {pos && (
                      <FacilityMap
                        center={pos}
                        points={list}
                        selected={selected}
                        onSelect={onSelect}
                      />
                    )}
                  </Suspense>
                </ClientOnly>
              </div>

              <ul className="space-y-3 lg:max-h-[640px] lg:overflow-y-auto lg:pr-1">
                {list.map((facility) => {
                  const Icon = typeIcon[facility.type];

                  return (
                    <li
                      key={facility.id}
                      className={`rounded-2xl border bg-card p-4 transition hover:shadow-soft ${
                        selected === facility.id
                          ? "border-primary ring-2 ring-primary/20"
                          : ""
                      }`}
                    >
                      <button
                        onClick={() => setSelected(facility.id)}
                        className="w-full text-left"
                      >
                        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                          <span className="grid size-10 place-items-center rounded-xl bg-secondary text-primary">
                            <Icon className="size-5" />
                          </span>

                          <div className="min-w-0">
                            <p className="font-semibold">{facility.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {t(facility.type)}
                            </p>
                          </div>

                          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                            {facility.km.toFixed(1)} km
                          </span>
                        </div>
                      </button>

                      <div className="mt-3 flex flex-wrap gap-2 text-sm">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${facility.lat},${facility.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-foreground"
                        >
                          <Navigation className="size-4" />
                          {t("directions")}
                        </a>

                        {facility.phone && (
                          <a
                            href={`tel:${facility.phone}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium"
                          >
                            <Phone className="size-4" />
                            {facility.phone}
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
