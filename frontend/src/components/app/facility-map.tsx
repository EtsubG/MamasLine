import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type MapPoint = { id: string; name: string; lat: number; lng: number };

export default function FacilityMap({
  center,
  points,
  selected,
  onSelect,
}: {
  center: [number, number];
  points: MapPoint[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current).setView(center, 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(m);
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    return () => {
      m.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current,
      g = layer.current;
    if (!m || !g) return;
    m.setView(center, m.getZoom());
    g.clearLayers();
    L.circleMarker(center, {
      radius: 9,
      color: "#fff",
      weight: 3,
      fillColor: "#1d6fd6",
      fillOpacity: 1,
    })
      .addTo(g)
      .bindTooltip("You");
    points.forEach((p) => {
      const on = p.id === selected;
      L.circleMarker([p.lat, p.lng], {
        radius: on ? 12 : 8,
        color: "#fff",
        weight: 2,
        fillColor: on ? "#e0434a" : "#1aa3b8",
        fillOpacity: 1,
      })
        .addTo(g)
        .bindTooltip(p.name)
        .on("click", () => onSelect(p.id));
    });
    const s = points.find((p) => p.id === selected);
    if (s) m.panTo([s.lat, s.lng]);
  }, [center, points, selected, onSelect]);

  return <div ref={el} className="h-full w-full" />;
}
