import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search } from 'lucide-react';

const DEFAULT_CENTER = [11.9416, 79.8083]; // Puducherry / South India default view

const PIN_ICON = L.divIcon({
  className: 'dt-map-pin',
  html: `<div style="width:28px;height:28px;border-radius:9999px 9999px 9999px 0;background:#2C1E16;border:3px solid #D4A853;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(44,30,22,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:8px;height:8px;border-radius:9999px;background:#FAF6EE;"></div></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

export default function InteractiveDeliveryMap({ coords, onPickLocation }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  onPickRef.current = onPickLocation;

  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialLatLng = coords ? [coords.lat, coords.lon] : DEFAULT_CENTER;
    const map = L.map(containerRef.current, {
      center: initialLatLng,
      zoom: coords ? 16 : 6,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      onPickRef.current?.(lat, lng);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !coords) return;

    const latLng = [coords.lat, coords.lon];
    if (!markerRef.current) {
      const marker = L.marker(latLng, { icon: PIN_ICON, draggable: true }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        onPickRef.current?.(pos.lat, pos.lng);
      });
      markerRef.current = marker;
    } else {
      markerRef.current.setLatLng(latLng);
    }

    const targetZoom = coords.accuracy && coords.accuracy > 5000 ? 11 : 16;
    map.setView(latLng, Math.max(map.getZoom(), targetZoom), { animate: true });
  }, [coords]);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const q = encodeURIComponent(`${query.trim()}, India`);
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&limit=1`
      );
      const data = await res.json();
      if (Array.isArray(data) && data[0]) {
        const lat = Number(data[0].lat);
        const lon = Number(data[0].lon);
        mapRef.current?.setView([lat, lon], 16, { animate: true });
        onPickRef.current?.(lat, lon);
      }
    } catch {
      // ignore network error
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-espresso-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search your area, street, or PIN code (e.g. Ariyankuppam 605007)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-ivory-100 border border-gold-200 text-xs focus:outline-none focus:border-gold-500"
          />
        </div>
        <button
          type="button"
          onClick={handleSearch}
          disabled={searching}
          className="px-4 py-2 rounded-xl bg-espresso-900 hover:bg-gold-600 text-ivory-100 text-xs transition-colors whitespace-nowrap"
        >
          {searching ? 'Searching...' : 'Find'}
        </button>
      </div>

      <div
        ref={containerRef}
        className="w-full h-64 rounded-2xl overflow-hidden border border-gold-300 bg-ivory-200 z-0"
      />
      <p className="text-[11px] text-espresso-600">
        Tip: Press anywhere on the map (or drag the pin) to set your exact doorstep &amp; auto-fill your street and PIN code.
      </p>
    </div>
  );
}
