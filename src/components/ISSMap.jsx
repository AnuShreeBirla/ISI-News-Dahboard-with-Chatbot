import { useEffect, useRef } from 'react';
import L from 'leaflet';

// Fix Leaflet default marker icons for Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const ISS_ICON = L.divIcon({
  className: '',
  html: `
    <div style="
      display:flex;align-items:center;justify-content:center;
      width:44px;height:44px;
      background:radial-gradient(circle,rgba(99,102,241,0.3),transparent 70%);
      border-radius:50%;
    ">
      <span style="font-size:28px;filter:drop-shadow(0 0 8px rgba(99,102,241,1));">🛸</span>
    </div>`,
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -24],
});



export default function ISSMap({ positions, issData, loading }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const issMarkerRef = useRef(null);
  const trailLayerRef = useRef(null);


  // Init map once
  useEffect(() => {
    if (mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      center: [0, 0],
      zoom: 3,
      zoomControl: true,
      attributionControl: true,
    });

    // Dark satellite tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com">CARTO</a>',
      maxZoom: 18,
    }).addTo(map);

    // ISS marker
    issMarkerRef.current = L.marker([0, 0], { icon: ISS_ICON }).addTo(map);
    issMarkerRef.current.bindPopup('', { className: 'iss-popup' });

    // Trail layer group
    trailLayerRef.current = L.layerGroup().addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update ISS position and trail
  useEffect(() => {
    if (!mapInstanceRef.current || !issData) return;

    const map = mapInstanceRef.current;
    const { lat, lon } = issData;
    const latlng = [lat, lon];

    // Move ISS marker
    issMarkerRef.current.setLatLng(latlng);
    issMarkerRef.current.setPopupContent(`
      <div style="font-family:monospace;padding:4px 2px">
        <div style="font-size:13px;font-weight:700;margin-bottom:6px;color:#a5b4fc">🛸 ISS Position</div>
        <div style="font-size:11px;color:#e2e8f0;line-height:1.7">
          <span style="color:#94a3b8">LAT</span> ${lat.toFixed(4)}°<br/>
          <span style="color:#94a3b8">LON</span> ${lon.toFixed(4)}°<br/>
          <span style="color:#94a3b8">ALT</span> ~408 km
        </div>
      </div>
    `);

    // Smooth pan to ISS
    map.panTo(latlng, { animate: true, duration: 1.5 });

    // Rebuild trail
    trailLayerRef.current.clearLayers();

    if (positions.length > 1) {
      // Polyline
      const line = L.polyline(
        positions.map((p) => [p.lat, p.lon]),
        {
          color: '#6366f1',
          weight: 2.5,
          opacity: 0.7,
          dashArray: '6 4',
          lineJoin: 'round',
        }
      );
      trailLayerRef.current.addLayer(line);

      // Trail dots
      positions.slice(0, -1).forEach((p, i) => {
        const frac = (i + 1) / positions.length;
        const dot = L.circleMarker([p.lat, p.lon], {
          radius: 4 + frac * 3,
          color: '#818cf8',
          fillColor: '#818cf8',
          fillOpacity: 0.2 + frac * 0.6,
          weight: 1,
          opacity: 0.3 + frac * 0.6,
        });
        dot.bindPopup(`
          <div style="font-family:monospace;font-size:11px;color:#e2e8f0;padding:2px">
            <b style="color:#a5b4fc">Trail Point ${i + 1}</b><br/>
            ${p.lat.toFixed(4)}°, ${p.lon.toFixed(4)}°<br/>
            <span style="color:#94a3b8">${new Date(p.ts).toLocaleTimeString()}</span>
          </div>
        `);
        trailLayerRef.current.addLayer(dot);
      });
    }
  }, [issData, positions]);

  return (
    <div className="rounded-2xl border border-white/10 dark:border-white/5 overflow-hidden shadow-lg h-full relative">
      {/* Header overlay */}
      <div className="absolute top-0 left-0 right-0 z-[400] flex items-center justify-between px-4 py-2.5 bg-gradient-to-b from-black/70 to-transparent pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_6px_rgba(74,222,128,0.8)]" />
          <span className="text-xs font-semibold text-white">LIVE TRACKING</span>
        </div>
        <span className="text-xs text-slate-300 font-mono">
          {positions.length} positions tracked
        </span>
      </div>

      {/* Map container */}
      <div ref={mapRef} style={{ height: '100%', width: '100%', minHeight: '420px' }} />

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-[500]">
          <div className="text-center">
            <div className="text-4xl mb-3 animate-spin-slow">🛸</div>
            <p className="text-sm text-indigo-300 font-mono">Acquiring ISS signal…</p>
          </div>
        </div>
      )}
    </div>
  );
}
