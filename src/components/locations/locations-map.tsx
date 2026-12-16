"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";

export type MapStore = { slug: string; city: string; state: string; address: string; phone: string; lat: number; lng: number };

/** Leaflet + OpenStreetMap tiles. Leaflet is imported inside the effect, so it never runs on the server and loads only when this component mounts. */
export function LocationsMap({ stores, className }: { stores: MapStore[]; className?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const state = useRef<{ map: import("leaflet").Map; layer: import("leaflet").LayerGroup; L: typeof import("leaflet") } | null>(null);
  const latest = useRef(stores);

  function draw() {
    const s = state.current;
    if (!s) return;
    const { L, map, layer } = s;
    layer.clearLayers();
    const icon = L.divIcon({ className: "store-dot", iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -11] });
    for (const st of latest.current) {
      const m = L.marker([st.lat, st.lng], { icon, title: `${st.city}, ${st.state}`, alt: `${st.city}, ${st.state}` });
      const pop = document.createElement("div");
      const h = document.createElement("strong");
      h.textContent = `${st.city}, ${st.state}`;
      const a = document.createElement("a");
      a.href = `/locations/${st.slug}/`;
      a.textContent = "View Store Page";
      a.style.display = "block";
      pop.append(h, document.createElement("br"), st.address, document.createElement("br"), a);
      m.bindPopup(pop);
      m.addTo(layer);
    }
    if (latest.current.length > 0) map.fitBounds(latest.current.map((x) => [x.lat, x.lng] as [number, number]), { padding: [30, 30], maxZoom: 10 });
  }

  useEffect(() => {
    let dead = false;
    let cleanup = () => {};
    import("leaflet").then((L) => {
      if (dead || !el.current) return;
      const map = L.map(el.current, { scrollWheelZoom: false }).setView([39.5, -98.35], 4);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
      state.current = { map, layer: L.layerGroup().addTo(map), L };
      draw();
      cleanup = () => {
        map.remove();
        state.current = null;
      };
    });
    return () => {
      dead = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    latest.current = stores;
    draw();
  }, [stores]);

  return <div ref={el} role="region" aria-label="Map of store locations" className={className} />;
}
