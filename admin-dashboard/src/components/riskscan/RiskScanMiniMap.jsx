import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DEFAULT_CENTER = [19.076, 72.8777];

export default function RiskScanMiniMap({ radiusKm = 5 }) {
  const ref = useRef(null);
  const mapRef = useRef(null);
  const circleRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current, {
      center: DEFAULT_CENTER,
      zoom: 11,
      zoomControl: false,
      dragging: true,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      attribution: '© OSM © CARTO',
    }).addTo(map);
    mapRef.current = map;
    setMapReady(true);

    return () => {
      setMapReady(false);
      circleRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    const map = mapRef.current;
    const rMeters = Math.max(500, (Number(radiusKm) || 0) * 1000);

    if (!circleRef.current) {
      circleRef.current = L.circle(DEFAULT_CENTER, {
        radius: rMeters,
        color: '#f97316',
        weight: 2,
        fillColor: '#f97316',
        fillOpacity: 0.12,
      }).addTo(map);
    } else {
      circleRef.current.setRadius(rMeters);
    }

    map.fitBounds(circleRef.current.getBounds(), { padding: [14, 14] });
  }, [mapReady, radiusKm]);

  return (
    <div className="h-52 w-full overflow-hidden rounded-2xl border border-surface-200 shadow-sm">
      <div ref={ref} className="h-full w-full" />
    </div>
  );
}
